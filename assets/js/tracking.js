/* Google Ads em modo básico: a tag só carrega após aceitação dos cookies. */
(() => {
  'use strict';
  const googleAdsId = 'AW-18578424521';
  const whatsappConversion = `${googleAdsId}/TDHQCOPNv7kdEMmF8ZpF`;
  let enabled = false;
  let loaded = false;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  const consentState = granted => ({
    analytics_storage: granted ? 'granted' : 'denied',
    ad_storage: granted ? 'granted' : 'denied',
    ad_user_data: granted ? 'granted' : 'denied',
    // O site divulga serviços de saúde; não habilitamos publicidade personalizada.
    ad_personalization: 'denied'
  });

  window.gtag('consent', 'default', consentState(false));
  window.gtag('set', 'ads_data_redaction', true);

  document.addEventListener('site:consent-changed', event => {
    enabled = event.detail.accepted === true;
    window.gtag('consent', 'update', consentState(enabled));
    if (!enabled || loaded) return;
    loaded = true;
    window.gtag('js', new Date());
    window.gtag('config', googleAdsId, { allow_ad_personalization_signals: false });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${googleAdsId}`;
    document.head.append(script);
  });

  document.addEventListener('click', event => {
    if (!enabled || !(event.target instanceof Element)) return;
    const link = event.target.closest('a[href]');
    // Mensagens de cadastro profissional não são contatos de pacientes.
    if (!link || link.closest('[data-professional-form]')) return;
    const url = new URL(link.href, window.location.href);
    const whatsapp = url.protocol === 'https:' &&
      (url.hostname === 'wa.me' ||
        (url.hostname === 'api.whatsapp.com' && url.pathname === '/send'));
    const telephone = url.protocol === 'tel:';
    if (!whatsapp && !telephone) return;

    let placement = 'content';
    if (link.matches('.whatsapp-float')) placement = 'floating';
    else if (link.closest('header')) placement = 'header';
    else if (link.closest('footer')) placement = 'footer';
    else if (link.closest('#contato')) placement = 'contact';

    // Não enviar URL, query string, texto da mensagem ou dados dos formulários.
    window.dataLayer.push({
      event: 'contact_click',
      contact_method: whatsapp ? 'whatsapp' : 'phone',
      contact_placement: placement
    });
    // Equivalente ao snippet fornecido pelo Ads, sem alterar a navegação do link.
    // Telefone é apenas um evento local até existir uma conversão própria.
    if (whatsapp) window.gtag('event', 'conversion', { send_to: whatsappConversion });
  });
})();
