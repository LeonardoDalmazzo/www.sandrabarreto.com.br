"""Verifica a medição em Chrome local com uma biblioteca Google simulada.

O teste usa o Playwright já disponível e intercepta toda a rede externa.
"""
import functools
import http.server
import json
import threading
from contextlib import closing
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
spec = spec_from_file_location('mobile', ROOT / 'scripts/measure-mobile.py')
mobile = module_from_spec(spec)
spec.loader.exec_module(mobile)

ADS_ID = 'AW-18578424521'
ADS_DESTINATION = f'{ADS_ID}/TDHQCOPNv7kdEMmF8ZpF'
GA4_ID = 'G-KE6TEXY684'
GOOGLE_LIBRARY = f'https://www.googletagmanager.com/gtag/js?id={ADS_ID}'
PREFERENCE_KEY = 'site_measurement_consent_v1'
REGIONAL_PAGE = '/pages/brooklin.html'
PARTNER_PAGE = '/pages/profissionais.html'
FORM_VALUES = {
    'name': 'Nome Ficticio de Teste',
    'email': 'registro-ficticio@example.invalid',
    'phone': '+1 202 555 0100',
    'license': 'CERTIFICACAO-FICTICIA',
    'address': 'Endereco Ficticio de Teste',
}

# A sessão de teste guarda atualizações que a biblioteca recebeu antes do reload.
GOOGLE_STUB = """(() => {
  const receive = command => {
    if (command[0] !== 'consent' || command[1] !== 'update') return;
    const updates = JSON.parse(sessionStorage.getItem('testConsentUpdates') || '[]');
    updates.push(command[2]);
    sessionStorage.setItem('testConsentUpdates', JSON.stringify(updates));
  };
  window.dataLayer.forEach(receive);
  const push = window.dataLayer.push.bind(window.dataLayer);
  window.dataLayer.push = (...commands) => {
    commands.forEach(receive);
    return push(...commands);
  };
  window.testGoogleTagReady = true;
})();"""


class TrackingHandler(mobile.QuietHandler):
    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            # O navegador pode navegar enquanto ainda baixa recursos locais.
            pass


def simulate_google(route):
    route.fulfill(status=200, content_type='application/javascript', body=GOOGLE_STUB)


def intercept_network(context, base, *, google_pending=None, omit_partner_script=False):
    libraries, errors = [], []

    def intercept(route):
        url = urlsplit(route.request.url)
        if route.request.url.startswith(base + '/'):
            if omit_partner_script and url.path == '/assets/js/professionals.js':
                route.abort()
            else:
                route.continue_()
        elif route.request.url == GOOGLE_LIBRARY:
            libraries.append(route.request.url)
            if google_pending is None:
                simulate_google(route)
            else:
                google_pending.append(route)
        elif url.scheme == 'https' and url.netloc == 'wa.me':
            route.fulfill(status=200, content_type='text/html',
                          body='<title>WhatsApp interceptado</title>')
        else:
            if url.netloc == 'www.googletagmanager.com':
                errors.append(f'Carregador Google adicional em {url.path}')
            route.abort()

    context.route('**/*', intercept)
    context.on('weberror', lambda error: errors.append(str(error.error)))
    return libraries, errors


def commands(page):
    return page.evaluate("""() => (window.dataLayer || [])
      .filter(entry => typeof entry[0] === 'string').map(entry => Array.from(entry))""")


def measured_events(page):
    return [command[1:] for command in commands(page) if command[0] == 'event']


def assert_no_measurement(page):
    assert measured_events(page) == [], 'A página gerou eventos sem clique elegível'
    assert page.evaluate("""() => !(window.dataLayer || [])
      .some(entry => entry.event === 'contact_click')""")


def assert_consent(consent, state):
    assert consent['analytics_storage'] == state
    assert consent['ad_storage'] == state
    assert consent['ad_user_data'] == state
    assert consent['ad_personalization'] == 'denied'


def assert_tag_ready(page):
    page.wait_for_function('window.testGoogleTagReady === true')
    setup = [command for command in commands(page)
             if command[0] == 'config' or command[:2] == ['set', 'user_data']]
    assert [command[:2] for command in setup] == [['set', 'user_data'], ['config', ADS_ID]], setup
    assert setup[0][2] == {}
    assert page.locator('script[src*="googletagmanager.com/gtag/js"]').count() == 1


def open_whatsapp(context, control):
    with context.expect_page() as opened:
        control.click()
    popup = opened.value
    popup.wait_for_url('https://wa.me/**', wait_until='domcontentloaded')
    url = urlsplit(popup.url)
    popup.close()
    return url


def verify_whatsapp_click(context, control, placement):
    page = control.page
    before = len(measured_events(page))
    destination = open_whatsapp(context, control)
    events = measured_events(page)[before:]
    assert len(events) == 2, events
    assert [event[1] for event in events if event[0] == 'conversion'] == [
        {'send_to': ADS_DESTINATION},
    ], events
    assert [event[1] for event in events if event[0] == 'contact_click'] == [{
        'send_to': GA4_ID,
        'contact_method': 'whatsapp',
        'contact_placement': placement,
    }], events
    return destination


def home_floating_button(page):
    page.locator('#servicos').evaluate("section => section.scrollIntoView({behavior: 'instant'})")
    button = page.locator('.whatsapp-float')
    button.wait_for(state='visible')
    return button


def verify_home_contacts(context, home):
    # A mensagem só acompanha a navegação, fora dos links que a tag pode ler.
    links = home.locator('a[href^="https://wa.me/"]')
    assert links.evaluate_all("links => links.every(link => !link.search)")
    for control, placement in (
        (home_floating_button(home).locator('i'), 'floating'),
        (home.locator('header .button-header'), 'header'),
        (home.locator('.hero .button-hero'), 'hero'),
        (home.locator('#servicos .button-cta'), 'services'),
        (home.locator('#contato .button-contact'), 'contact'),
    ):
        destination = verify_whatsapp_click(context, control, placement)
        assert destination.path == '/5511952851860'
        assert parse_qs(destination.query).get('text'), placement
    assert links.evaluate_all("links => links.every(link => !link.search)")

    before_phone = len(measured_events(home))
    phone = home.locator('a[href^="tel:"]').first
    phone.evaluate("""link => link.addEventListener('click', event => event.preventDefault(),
                                                    {once: true})""")
    phone.click()
    assert measured_events(home)[before_phone:] == [['contact_click', {
        'send_to': GA4_ID,
        'contact_method': 'phone',
        'contact_placement': 'content',
    }]]

    home.set_viewport_size({'width': 390, 'height': 844})
    before_menu = measured_events(home)
    home.locator('[data-menu-toggle]').click()
    menu = home.locator('#mobile-navigation')
    menu.locator('a[href="#servicos"]').click()
    menu.wait_for(state='hidden')
    assert measured_events(home) == before_menu
    verify_whatsapp_click(context, home.locator('header .button-header'), 'header')


def verify_regional_contacts(context, page):
    for selector, placement in (
        ('.whatsapp-float i', 'floating'),
        ('header .button-header', 'header'),
        ('.footer-phone', 'footer'),
        ('#contato .button-contact[href^="https://wa.me/"]', 'contact'),
        ('#servicos .button-cta', 'services'),
        ('#valores .button-cta', 'pricing'),
        ('.button-hero', 'hero'),
    ):
        verify_whatsapp_click(context, page.locator(selector).first, placement)

    page.set_viewport_size({'width': 390, 'height': 844})
    page.locator('[data-menu-toggle]').click()
    verify_whatsapp_click(context, page.locator('#mobile-navigation .button-header'), 'header')
    assert page.locator('#mobile-navigation').is_hidden()


def verify_tracking(browser, base):
    with closing(browser.new_context(service_workers='block', viewport={'width': 1440, 'height': 900})) as context:
        libraries, errors = intercept_network(context, base)
        home = context.new_page()
        home.goto(base + '/')
        banner = home.locator('[data-cookie-banner]')
        assert banner.is_hidden()
        defaults = [command[2] for command in commands(home) if command[:2] == ['consent', 'default']]
        assert len(defaults) == 1
        assert_consent(defaults[0], 'denied')
        open_whatsapp(context, home_floating_button(home))
        assert_no_measurement(home)
        assert libraries == []

        home.evaluate("localStorage.setItem('cookie_consent', 'true')")
        home.reload()
        assert banner.is_hidden()
        banner.wait_for(state='visible', timeout=6000)
        assert libraries == []
        home.locator('[data-cookie-reject]').click()
        home.reload()
        assert home.locator('[data-cookie-banner]').is_hidden()
        open_whatsapp(context, home_floating_button(home))
        assert_no_measurement(home)
        assert libraries == []

        home.locator('[data-cookie-settings]').click()
        home.locator('[data-cookie-accept]').click()
        assert_tag_ready(home)
        assert_no_measurement(home)
        updates = home.evaluate("JSON.parse(sessionStorage.getItem('testConsentUpdates'))")
        assert_consent(updates[-1], 'granted')
        home.locator('[data-cookie-settings]').click()
        home.locator('[data-cookie-accept]').click()
        assert_tag_ready(home)
        assert libraries == [GOOGLE_LIBRARY]

        verify_home_contacts(context, home)
        regional = context.new_page()
        regional.goto(base + REGIONAL_PAGE)
        assert_tag_ready(regional)
        assert_no_measurement(regional)
        verify_regional_contacts(context, regional)

        regional.goto(base + '/pages/manicure.html')
        assert_tag_ready(regional)
        assert libraries == [GOOGLE_LIBRARY] * 3
        assert_no_measurement(regional)
        assert not errors, errors


def assert_revocation_reached_tag(page, previous_updates):
    page.wait_for_function("""previous => JSON
      .parse(sessionStorage.getItem('testConsentUpdates') || '[]').length > previous""",
                           arg=previous_updates)
    updates = page.evaluate("JSON.parse(sessionStorage.getItem('testConsentUpdates'))")
    assert_consent(updates[-1], 'denied')


def verify_consent_sync(browser, base):
    with closing(browser.new_context(service_workers='block')) as context:
        libraries, errors = intercept_network(context, base)
        first = context.new_page()
        second = context.new_page()
        second.clock.install()
        first.goto(base + '/')
        second.goto(base + '/')
        first.locator('[data-cookie-settings]').click()
        first.locator('[data-cookie-reject]').wait_for(state='visible', timeout=1000)
        first.locator('[data-cookie-accept]').click()
        assert_tag_ready(first)
        assert_tag_ready(second)
        second.clock.fast_forward(3500)
        assert second.locator('[data-cookie-banner]').is_hidden()
        before = [page.evaluate("JSON.parse(sessionStorage.getItem('testConsentUpdates')).length")
                  for page in (first, second)]
        first.locator('[data-cookie-settings]').click()
        first.locator('[data-cookie-reject]').click()
        for page, previous_updates in zip((first, second), before):
            assert_revocation_reached_tag(page, previous_updates)
            assert page.locator('[data-cookie-banner]').is_hidden()
            open_whatsapp(context, home_floating_button(page))
            assert_no_measurement(page)
        assert libraries == [GOOGLE_LIBRARY, GOOGLE_LIBRARY]
        assert not errors, errors


def verify_preference_refresh(browser, base):
    # Escrever na mesma aba não emite storage nela. Simula os eventos de retomada.
    with closing(browser.new_context(service_workers='block')) as context:
        _, errors = intercept_network(context, base)
        page = context.new_page()
        page.bring_to_front()
        for resume in (
            "window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}))",
            "document.dispatchEvent(new Event('visibilitychange'))",
        ):
            page.goto(base + '/')
            if page.locator('[data-cookie-banner]').is_hidden():
                page.locator('[data-cookie-settings]').click()
            page.locator('[data-cookie-accept]').click()
            assert_tag_ready(page)
            previous = page.evaluate("JSON.parse(sessionStorage.getItem('testConsentUpdates')).length")
            page.evaluate("(key) => localStorage.setItem(key, 'rejected')", PREFERENCE_KEY)
            page.evaluate(resume)
            assert_revocation_reached_tag(page, previous)
            open_whatsapp(context, home_floating_button(page))
            assert_no_measurement(page)
        assert not errors, errors


def verify_consent_purposes(browser, base):
    with closing(browser.new_context(service_workers='block')) as context:
        _, errors = intercept_network(context, base)
        for detail, expected in (
            ({'analytics': True, 'ads': False}, [['contact_click', {
                'send_to': GA4_ID,
                'contact_method': 'whatsapp',
                'contact_placement': 'floating',
            }]]),
            ({'analytics': False, 'ads': True}, [['conversion', {'send_to': ADS_DESTINATION}]]),
        ):
            page = context.new_page()
            page.goto(base + '/')
            # O banner concede as duas permissões em conjunto. Exercita a API
            # interna para verificar que cada acionamento usa o consentimento aplicável.
            page.evaluate("""detail => {
              window.siteMeasurementConsent.getPermissions = () => detail;
              document.dispatchEvent(new CustomEvent('site:consent-changed', {detail}));
            }""", detail)
            assert_tag_ready(page)
            updates = page.evaluate("JSON.parse(sessionStorage.getItem('testConsentUpdates'))")
            assert updates[-1] == {
                'analytics_storage': 'granted' if detail['analytics'] else 'denied',
                'ad_storage': 'granted' if detail['ads'] else 'denied',
                'ad_user_data': 'granted' if detail['ads'] else 'denied',
                'ad_personalization': 'denied',
            }
            assert_no_measurement(page)
            open_whatsapp(context, home_floating_button(page))
            assert measured_events(page) == expected, measured_events(page)
            page.close()
        assert not errors, errors


def verify_slow_blog(browser, base):
    with closing(browser.new_context(service_workers='block')) as context:
        pending = []
        libraries, errors = intercept_network(context, base, google_pending=pending)
        page = context.new_page()
        article = base + '/pages/blog/post-1.html'
        page.goto(article)
        page.locator('[data-cookie-accept]').click()
        page.wait_for_function('!!document.querySelector(\'script[src*="gtag/js"]\')')
        verify_whatsapp_click(context, page.locator('main a[href^="https://wa.me/"]'), 'blog')
        assert page.url == article
        assert not page.evaluate('window.testGoogleTagReady')
        queued = measured_events(page)
        assert len(pending) == 1
        simulate_google(pending.pop())
        assert_tag_ready(page)
        assert measured_events(page) == queued
        assert libraries == [GOOGLE_LIBRARY]
        assert not errors, errors


def fill_partner_form(page):
    form = page.locator('[data-professional-form]')
    for name, value in FORM_VALUES.items():
        form.locator(f'[name="{name}"]').fill(value)
    return form


def verify_partner_form(browser, base):
    with closing(browser.new_context(service_workers='block')) as context:
        _, errors = intercept_network(context, base)
        page = context.new_page()
        page.goto(base + PARTNER_PAGE)
        page.locator('[data-cookie-accept]').click()
        assert_tag_ready(page)
        form = fill_partner_form(page)
        for control in (form.locator('[type="submit"]'), form.locator('[data-professional-retry]')):
            destination = open_whatsapp(context, control)
            message = parse_qs(destination.query).get('text', [''])[0]
            assert all(value in message for value in FORM_VALUES.values())
            assert page.url == base + PARTNER_PAGE
            assert_no_measurement(page)
            surface = page.evaluate("""() => JSON.stringify([
              Array.from(document.querySelectorAll('*')).flatMap(element =>
                Array.from(element.attributes, attribute => attribute.value)
              ),
              window.dataLayer
            ])""")
            assert not any(value in surface for value in FORM_VALUES.values())
            assert form.locator('a[href*="wa.me"]').count() == 0
        assert not errors, errors

    with closing(browser.new_context(service_workers='block')) as context:
        intercept_network(context, base, omit_partner_script=True)
        page = context.new_page()
        page.goto(base + PARTNER_PAGE)
        form = fill_partner_form(page)
        form.locator('[type="submit"]').click()
        assert page.url == base + PARTNER_PAGE
        assert len(context.pages) == 1
        assert_no_measurement(page)

    with closing(browser.new_context(java_script_enabled=False, service_workers='block')) as context:
        intercept_network(context, base)
        page = context.new_page()
        page.goto(base + PARTNER_PAGE)
        assert open_whatsapp(context, page.locator('.form-fallback a')).query == ''


def verify_storage_and_layout(browser, base):
    with closing(browser.new_context(service_workers='block', reduced_motion='reduce')) as context:
        _, errors = intercept_network(context, base)
        context.add_init_script("Object.defineProperty(window, 'localStorage', {get() {throw new Error('blocked')}})")
        page = context.new_page()
        page.clock.install()
        page.goto(base + '/')
        banner = page.locator('[data-cookie-banner]')
        page.clock.fast_forward(2000)
        assert banner.is_hidden()
        page.clock.fast_forward(1100)
        assert banner.is_visible()
        assert banner.evaluate("el => getComputedStyle(el).position") == 'fixed'
        for width, height in ((320, 568), (390, 844), (768, 1024), (1024, 768), (1440, 900), (1920, 1080)):
            page.set_viewport_size({'width': width, 'height': height})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
            notice = banner.bounding_box()
            assert abs(notice['y'] + notice['height'] - height) < 1, notice
            for selector in ('[data-cookie-accept]', '[data-cookie-reject]'):
                box = page.locator(selector).bounding_box()
                assert box['x'] >= 0 and box['x'] + box['width'] <= width, (width, box)
                assert box['y'] + box['height'] <= height, (height, box)
        floating = home_floating_button(page).bounding_box()
        assert floating['y'] + floating['height'] <= banner.bounding_box()['y']
        page.locator('[data-cookie-accept]').click()
        assert_tag_ready(page)
        assert page.locator('[data-cookie-banner]').is_hidden()
        verify_whatsapp_click(context, home_floating_button(page), 'floating')
        assert not errors, errors


def verify_attribution_before_consent(browser, base):
    with closing(browser.new_context(service_workers='block')) as context:
        libraries, errors = intercept_network(context, base)
        page = context.new_page()
        query = '?gclid=teste-gclid&gbraid=teste-gbraid&wbraid=teste-wbraid'
        page.goto(base + '/' + query + '#manicure')
        page.wait_for_url(base + '/pages/manicure.html' + query)
        assert page.evaluate('Object.keys(localStorage)') == []
        assert libraries == []
        page.goto(base + REGIONAL_PAGE + query)
        page.locator('[data-cookie-reject]').click()
        page.locator('header a[href$="manicure.html"]').first.click()
        page.wait_for_url(base + '/pages/manicure.html')
        assert page.evaluate('Object.keys(localStorage)') == [PREFERENCE_KEY]
        assert libraries == []
        assert not errors, errors


def verify_revocation_without_storage_write(browser, base):
    with closing(browser.new_context(service_workers='block')) as context:
        libraries, errors = intercept_network(context, base)
        page = context.new_page()
        page.goto(base + '/')
        page.locator('[data-cookie-accept]').click()
        assert_tag_ready(page)
        previous = page.evaluate("JSON.parse(sessionStorage.getItem('testConsentUpdates')).length")
        page.evaluate("""() => {
          const readableStorage = window.localStorage;
          Object.defineProperty(window, 'localStorage', {value: {
            getItem: key => readableStorage.getItem(key),
            setItem() { throw new Error('storage write blocked'); }
          }});
          window.testStorageWriteBlocked = true;
        }""")
        page.locator('[data-cookie-settings]').click()
        page.locator('[data-cookie-reject]').click()
        assert_revocation_reached_tag(page, previous)
        assert page.evaluate('window.testStorageWriteBlocked === true')
        assert page.evaluate('key => localStorage.getItem(key)', PREFERENCE_KEY) == 'accepted'
        open_whatsapp(context, home_floating_button(page))
        assert_no_measurement(page)
        assert libraries == [GOOGLE_LIBRARY]
        assert not errors, errors


def main():
    handler = functools.partial(TrackingHandler, directory=str(ROOT))
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}'
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(
                executable_path=mobile.chrome_path(), headless=True,
                args=['--proxy-server=http://127.0.0.1:1', '--disable-quic'],
            )
            with closing(browser):
                scenarios = (
                    verify_tracking, verify_consent_sync, verify_preference_refresh,
                    verify_consent_purposes, verify_slow_blog, verify_partner_form,
                    verify_storage_and_layout, verify_revocation_without_storage_write,
                    verify_attribution_before_consent,
                )
                for scenario in scenarios:
                    scenario(browser, base)
                print(json.dumps({'result': 'OK', 'chromium': browser.version,
                                  'checks': [scenario.__name__ for scenario in scenarios]}))
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    main()
