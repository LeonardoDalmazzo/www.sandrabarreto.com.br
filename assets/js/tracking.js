/* Google Tag em modo básico, com destinos separados para Ads e Analytics. */
(() => {
  'use strict';
  const googleAdsId = 'AW-18578424521';
  const analyticsId = 'G-KE6TEXY684';
  const whatsappConversion = `${googleAdsId}/TDHQCOPNv7kdEMmF8ZpF`;
  let loaded = false;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  const consentState = ({ analytics = false, ads = false } = {}) => ({
    analytics_storage: analytics ? 'granted' : 'denied',
    ad_storage: ads ? 'granted' : 'denied',
    ad_user_data: ads ? 'granted' : 'denied',
    // O site divulga serviços de saúde; não habilitamos publicidade personalizada.
    ad_personalization: 'denied'
  });

  window.gtag('consent', 'default', consentState());
  window.gtag('set', 'ads_data_redaction', true);
  // A medição de cliques não deve usar dados fornecidos nos formulários.
  window.gtag('set', 'user_data', {});

  document.addEventListener('site:consent-changed', ({ detail }) => {
    window.gtag('consent', 'update', consentState(detail));
    if (loaded || (!detail.analytics && !detail.ads)) return;
    loaded = true;
    window.gtag('js', new Date());
    window.gtag('config', googleAdsId, { allow_ad_personalization_signals: false });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${googleAdsId}`;
    document.head.append(script);
  });

  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a[href]');
    // Mensagens de cadastro profissional não são contatos de pacientes.
    if (!link || link.closest('[data-professional-form]')) return;
    const url = new URL(link.href, window.location.href);
    const whatsapp = url.protocol === 'https:' &&
      (url.hostname === 'wa.me' ||
        (url.hostname === 'api.whatsapp.com' && url.pathname === '/send'));
    const telephone = url.protocol === 'tel:';
    if (!whatsapp && !telephone) return;

    const permissions = window.siteMeasurementConsent?.getPermissions();
    if (permissions?.ads && whatsapp) {
      window.gtag('event', 'conversion', { send_to: whatsappConversion });
    }
    if (!permissions?.analytics) return;

    window.gtag('event', 'contact_click', {
      send_to: analyticsId,
      contact_method: whatsapp ? 'whatsapp' : 'phone',
      contact_placement: contactPlacement(link)
    });
  });

  function contactPlacement(link) {
    if (link.matches('.whatsapp-float')) return 'floating';
    if (link.closest('header')) return 'header';
    if (link.closest('footer')) return 'footer';
    if (link.closest('#contato')) return 'contact';
    if (link.closest('.hero')) return 'hero';
    if (link.closest('#servicos')) return 'services';
    if (link.closest('#valores')) return 'pricing';
    if (link.closest('#blog') || window.location.pathname.includes('/pages/blog/')) return 'blog';
    return 'content';
  }
})();
