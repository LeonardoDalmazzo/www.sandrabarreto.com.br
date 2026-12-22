"""Testa a home em Chrome ou WebKit, sem enviar mensagens ou navegar para serviços externos."""
import argparse
import json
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
    for width, height in ((1902, 909), (390, 844), (3840, 2160)):
        page.set_viewport_size({'width': width, 'height': height})
        for path in paths.all():
            # Verifica a pintura do SVG já redimensionado, inclusive após o reinício.
            frames = path.evaluate("""path => {
                const [animation] = path.getAnimations();
                const {duration, iterations} = animation.effect.getTiming();
                if (iterations !== Infinity) return [];
                animation.pause();
                const length = path.getTotalLength();
                const point = fraction => path.getPointAtLength(length * fraction);
                const entry = point(innerWidth < 736 ? .32 : .06);
                const exit = point(.94);
                return Array.from({length: 111}, (_, index) => {
                    animation.currentTime = duration * index / 100;
                    const style = getComputedStyle(path);
                    return {
                        offset: parseFloat(style.strokeDashoffset),
                        opacity: Number(style.opacity),
                        entry: path.isPointInStroke(entry),
                        exit: path.isPointInStroke(exit)
                    };
                });
            }""")
            assert len(frames) == 111
            assert frames[10]['entry'] and frames[90]['exit'], width
            assert not any(frame['exit'] for frame in frames[:40] + frames[100:]), width
            assert not any(frame['entry'] for frame in frames[60:100]), width
            assert frames[0]['opacity'] == frames[100]['opacity'] == 0
            assert 0 < frames[5]['opacity'] < frames[50]['opacity']
            assert 0 < frames[95]['opacity'] < frames[50]['opacity']
            steps = [frames[i]['offset'] - frames[i + 1]['offset'] for i in range(99)]
            assert min(steps) > 0 and max(steps) - min(steps) < .01, (width, min(steps), max(steps))
            assert frames[10] == frames[110], width
    page.emulate_media(reduced_motion='reduce')
    assert paths.evaluate_all("paths => paths.every(path => !path.getAnimations().length)")


def check_services(page):
    prices = {
        'Podologia': 140, 'Unha encravada': 200, 'Podologia com hidratação': 150,
        'Podologia com esmaltação': 160, 'Manicure': 50,
        'Tratamento de Micoses e Onicomicose': None,
        'Verruga Plantar (Olho de Peixe / HPV)': None,
        'Órtese Ungueal (Correção)': None,
        'Cuidado para Pés Diabéticos': None,
        'Reflexologia Podal': None,
    }
    business = json.loads(page.locator('script[type="application/ld+json"]').text_content())
    offers = business['hasOfferCatalog']['itemListElement']
    assert len(offers) == len(prices)
    assert {item['itemOffered']['name']: item.get('price') for item in offers} == prices

    rows = page.locator('#servicos .price-row')
    expect(rows).to_have_count(len(prices))
    for row, (name, price) in zip(rows.all(), prices.items()):
        label = row.locator('summary > span').first
        assert label.inner_text().splitlines()[0].strip() == name, name
        expect(row.locator('.price')).to_have_text('Consultar' if price is None else f'R$ {price}')
        link = row.locator('a[data-quote]' if price is None else 'a[data-booking]')
        expect(link).to_have_attribute('href', 'https://wa.me/5511952851860')
    rows.first.locator('summary').click()
    expect(rows.first.locator('[data-booking]')).to_be_visible()
    rows.last.locator('summary').press('Enter')
    expect(page.locator('.price-row[open]')).to_have_count(1)
    expect(rows.last.locator('[data-quote]')).to_be_visible()


def check_layout(page):
    page.evaluate("document.fonts.ready")
    for width in (320, 375, 390, 560, 736, 768, 960, 1024, 1280, 1440, 1920, 3840):
        page.set_viewport_size({'width': width, 'height': max(768, int(width * .5625))})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
        assert page.locator('h1').evaluate("""el =>
            el.offsetHeight < 2.3 * parseFloat(getComputedStyle(el).fontSize)"""), width
        assert page.locator('[data-menu-toggle]').is_visible() == (width < 1024), width

    page.set_viewport_size({'width': 390, 'height': 844})
    # Aguarda o evento de mudança do breakpoint antes de abrir o menu.
    page.evaluate("new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))")
    toggle = page.locator('[data-menu-toggle]')
    toggle.press('Enter')
    expect(page.locator('#mobile-navigation a').first).to_be_focused()
    expect(page.locator('.main-menu a[href="#sobre"]')).to_have_text('Sobre')
    page.keyboard.press('Escape')
    expect(toggle).to_be_focused()
    expect(toggle).to_have_attribute('aria-expanded', 'false')
    page.locator('.hero-actions a[href="#servicos"]').click()
    expect(page.locator('.main-menu [aria-current]')).to_have_attribute('href', '#servicos')
    check_services(page)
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
