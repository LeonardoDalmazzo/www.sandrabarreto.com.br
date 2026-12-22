"""Testa a home em Chrome ou WebKit, sem enviar mensagens ou navegar para serviços externos."""
import argparse
from contextlib import closing
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import parse_qs

from playwright.sync_api import sync_playwright, expect


ROOT = Path(__file__).resolve().parents[1]


class StaticSite(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def check_motion(page):
    paths = page.locator('.step-trails path')
    expect(paths).to_have_count(2)
    page.emulate_media(reduced_motion='no-preference')
    page.wait_for_function("document.querySelector('.step-trails path').getAnimations().length > 0")
    for path in paths.all():
        samples = path.evaluate("""path => {
            const [animation] = path.getAnimations();
            const {duration, delay, iterations} = animation.effect.getTiming();
            animation.pause();
            const frames = [0, .3, .6, .85, .99, 1.3].map(step => {
                animation.currentTime = delay + duration * step;
                const style = getComputedStyle(path);
                return [Number(style.opacity), parseFloat(style.strokeDashoffset)];
            });
            animation.play();
            return iterations === Infinity ? frames : [];
        }""")
        start, drawing, drawn, fading, end, next_cycle = samples
        assert start[0] == end[0] == 0 and drawing == next_cycle, samples
        assert 0 < fading[0] < drawn[0] and drawing[1] > drawn[1] > fading[1], samples
    page.emulate_media(reduced_motion='reduce')
    assert paths.evaluate_all("paths => paths.every(path => !path.getAnimations().length)")


def check_layout(page):
    page.evaluate("document.fonts.ready")
    for width in (320, 375, 390, 560, 736, 768, 960, 1024, 1280, 1440, 1920, 3840):
        page.set_viewport_size({'width': width, 'height': max(768, int(width * .5625))})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
        assert page.locator('h1').evaluate("""el =>
            el.offsetHeight < 2.3 * parseFloat(getComputedStyle(el).fontSize)"""), width
        assert page.locator('[data-menu-toggle]').is_visible() == (width < 1024), width

    page.set_viewport_size({'width': 390, 'height': 844})
    toggle = page.locator('[data-menu-toggle]')
    toggle.press('Enter')
    expect(page.locator('#mobile-navigation a').first).to_be_focused()
    page.keyboard.press('Escape')
    expect(toggle).to_be_focused()
    expect(toggle).to_have_attribute('aria-expanded', 'false')
    page.locator('.hero-actions a[href="#servicos"]').click()
    expect(page.locator('.main-menu [aria-current]')).to_have_attribute('href', '#servicos')
    assert page.locator('.price-row').count() == 5
    page.locator('.price-row summary').first.click()
    page.locator('.price-row summary').last.press('Enter')
    expect(page.locator('.price-row[open]')).to_have_count(1)
    expect(page.locator('.price-row[open] [data-booking]')).to_be_visible()
    page.locator('[data-scroll-top]').click()
    expect(page.locator('.brand').first).to_be_focused()
    page.wait_for_function('scrollY === 0')


def check_contact(page):
    form = page.locator('[data-contact-form]')
    submit = form.locator('[type="submit"]')
    status = form.locator('[role="status"]')
    fallback = form.locator('[data-mail-alternative]')
    expect(fallback).to_be_hidden()
    submit.click()
    expect(form.locator('input[name="nome"]')).to_be_focused()

    def intercept(route):
        request = route.request
        assert request.method == 'POST' and request.headers['accept'] == 'application/json'
        assert '?' not in request.url and request.url.endswith('/api/contact/index.php')
        data = parse_qs(request.post_data, keep_blank_values=True)
        assert data['email'] == ['pessoa@example.invalid'] and data['website'] == ['']
        if data['telefone'] == ['12']:
            route.fulfill(status=422, json={'ok': False, 'message': 'Revise os campos.',
                                            'errors': {'telefone': 'Informe o DDD.'}})
        elif data['telefone'] == ['']:
            route.fulfill(status=503, json={'ok': False, 'message': 'Indisponível.'})
        else:
            route.fulfill(status=200, json={'ok': True, 'message': 'Mensagem enviada.'})

    page.route('**/api/contact/index.php', intercept)
    form.locator('[name="nome"]').fill('Pessoa Teste')
    form.locator('[name="email"]').fill('pessoa@example.invalid')
    phone = form.locator('[name="telefone"]')
    phone.fill('12')
    message = form.locator('[name="mensagem"]')
    message.fill('Quais horários estão disponíveis?')
    submit.click()
    expect(phone).to_have_attribute('aria-invalid', 'true')
    expect(phone).to_be_focused()
    phone.fill('')
    submit.click()
    expect(fallback).to_be_visible()
    expect(message).not_to_have_value('')
    phone.fill('11988880000')
    submit.click()
    expect(status).to_have_text('Mensagem enviada.')
    expect(message).to_have_value('')
    expect(fallback).to_be_hidden()
    assert 'pessoa@example.invalid' not in page.evaluate('JSON.stringify(window.dataLayer)')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--webkit', action='store_true')
    args = parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(StaticSite, directory=str(ROOT))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/'
        try:
            with sync_playwright() as p:
                engine = p.webkit.launch() if args.webkit else p.chromium.launch(channel='chrome')
                with closing(engine):
                    page = engine.new_page(reduced_motion='reduce')
                    errors = []
                    page.on('pageerror', lambda error: errors.append(str(error)))
                    page.route('https://**', lambda route: route.abort())
                    page.goto(url)
                    check_motion(page)
                    check_layout(page)
                    check_contact(page)
                    assert not errors, errors
                    print(f'OK: {engine.browser_type.name}, 12 larguras, animação, menu, preços e contato simulado.')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
