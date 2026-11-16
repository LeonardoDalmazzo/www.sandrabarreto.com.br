"""Verifica consentimento e eventos em Chrome local, sem enviar dados ao Google.

Ferramenta opcional: requer Playwright e Chrome, como measure-mobile.py.
"""
import functools
import http.server
import json
import tempfile
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright
from importlib.util import module_from_spec, spec_from_file_location

ROOT = Path(__file__).resolve().parent.parent
spec = spec_from_file_location('mobile', ROOT / 'scripts/measure-mobile.py')
mobile = module_from_spec(spec)
spec.loader.exec_module(mobile)


class TrackingHandler(mobile.QuietHandler):
    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            # Navegações e fechamento do Chrome cancelam recursos locais em curso.
            pass


def main():
    handler = functools.partial(TrackingHandler, directory=str(ROOT))
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}'
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=mobile.chrome_path(), headless=True)
            context = browser.new_context()
            requests = []
            errors = []

            def intercept(route):
                if route.request.url.startswith(base):
                    route.continue_()
                else:
                    requests.append(route.request.url)
                    route.fulfill(status=200, content_type='application/javascript', body='')

            context.route('**/*', intercept)
            page = context.new_page()
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(base)
            page.locator('[data-cookie-banner]').wait_for(state='visible')
            assert not requests, requests
            # O aceite do aviso antigo não deve autorizar a nova finalidade.
            page.evaluate("localStorage.setItem('cookie_consent', 'true')")
            page.reload()
            assert page.locator('[data-cookie-banner]').is_visible()
            page.locator('[data-cookie-reject]').click()
            page.reload()
            assert page.locator('[data-cookie-banner]').is_hidden()
            assert not requests, requests
            page.locator('[data-cookie-settings]').click()
            page.locator('[data-cookie-accept]').click()
            page.wait_for_function("!!document.querySelector('script[src*=\"gtag/js?id=\"]')")
            page.wait_for_load_state('networkidle')
            assert requests == ['https://www.googletagmanager.com/gtag/js?id=AW-18578424521'], requests
            conversions = "dataLayer.filter(item => item[0] === 'event' && item[1] === 'conversion').map(item => item[2])"
            assert not page.evaluate(conversions), 'Conversao disparou sem clique'
            page.evaluate("document.querySelector('.whatsapp-float i').click()")
            events = page.evaluate("dataLayer.filter(item => item.event === 'contact_click')")
            assert events == [{'event': 'contact_click', 'contact_method': 'whatsapp', 'contact_placement': 'floating'}], events
            assert page.evaluate(conversions) == [{'send_to': 'AW-18578424521/TDHQCOPNv7kdEMmF8ZpF'}]
            page.evaluate("""() => {
                const link = document.createElement('a');
                link.href = 'tel:+5511952851860';
                link.addEventListener('click', event => event.preventDefault());
                document.body.append(link);
                link.click();
            }""")
            assert len(page.evaluate(conversions)) == 1, 'Telefone disparou conversao de WhatsApp'
            page.goto(base + '/pages/blog/post-1.html')
            page.wait_for_load_state('networkidle')
            assert page.locator('[data-cookie-banner]').is_hidden()
            assert sum('googletagmanager.com/gtag/js' in url for url in requests) == 2, requests
            assert not page.evaluate(conversions), 'Conversao disparou ao navegar'
            page.goto(base + '/pages/profissionais.html')
            page.wait_for_load_state('networkidle')
            # Um link com dados de parceiro não deve gerar conversão de paciente.
            page.evaluate("""() => {
                const link = document.createElement('a');
                link.href = 'https://wa.me/5511952851860?text=nome%20privado';
                link.target = '_blank';
                link.textContent = 'Abrir mensagem';
                document.querySelector('[data-professional-form]').append(link);
                link.click();
            }""")
            assert not page.evaluate("dataLayer.some(item => item.event === 'contact_click')")
            assert not page.evaluate(conversions), 'Cadastro de parceiro disparou conversao'
            page.locator('[data-cookie-settings]').click()
            with page.expect_navigation():
                page.locator('[data-cookie-reject]').click()
            page.wait_for_load_state('networkidle')
            assert page.locator('[data-cookie-banner]').is_hidden()
            assert page.locator('script[src*="gtag/js?id="]').count() == 0
            page.evaluate("document.querySelector('.whatsapp-float i').click()")
            assert not page.evaluate(conversions), 'Conversao disparou apos recusa'

            # Sem armazenamento, a escolha ainda funciona durante a página atual.
            blocked = browser.new_context()
            blocked.route('**/*', intercept)
            blocked.add_init_script("Object.defineProperty(window, 'localStorage', {get() {throw new Error('blocked')}})")
            blocked_page = blocked.new_page()
            blocked_page.goto(base)
            blocked_page.locator('[data-cookie-accept]').click()
            assert blocked_page.locator('[data-cookie-banner]').is_hidden()

            # Layout do aviso em telas pequenas, intermediárias e grandes.
            screenshots = Path(tempfile.mkdtemp(prefix='sandra-tracking-'))
            for width in (320, 390, 768, 1024, 1440, 1920):
                page.set_viewport_size({'width': width, 'height': 900})
                page.goto(base)
                page.locator('[data-cookie-settings]').click()
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
                for selector in ('[data-cookie-accept]', '[data-cookie-reject]'):
                    box = page.locator(selector).bounding_box()
                    assert box['x'] >= 0 and box['x'] + box['width'] <= width, (width, box)
                if width in (390, 1440):
                    page.screenshot(path=str(screenshots / f'cookies-{width}.png'))
            assert not errors, errors
            print(json.dumps({'result': 'OK', 'checks': 'consentimento, destino Ads exato, evento unico por clique, sem conversao em pageview/telefone/parceiros, persistencia, revogacao, storage bloqueado e seis larguras', 'screenshots': str(screenshots)}, ensure_ascii=False))
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    main()
