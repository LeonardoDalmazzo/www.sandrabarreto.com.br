/* O envio é confirmado pelo visitante no WhatsApp; não há armazenamento de cadastros. */
(() => {
  'use strict';
  const form = document.querySelector('[data-professional-form]');
  if (!form) return;
  const status = form.querySelector('[data-form-status]');
  const locate = form.querySelector('[data-location]');
  locate.addEventListener('click', () => {
    if (!navigator.geolocation) {
      status.textContent = 'Seu navegador não oferece localização. Preencha o endereço manualmente.';
      return;
    }
    locate.disabled = true;
    locate.setAttribute('aria-busy', 'true');
    status.textContent = 'Obtendo sua localização…';
    const finish = () => { locate.disabled = false; locate.removeAttribute('aria-busy'); };
    navigator.geolocation.getCurrentPosition(position => {
      form.elements.address.value = `Lat: ${position.coords.latitude.toFixed(5)}, Long: ${position.coords.longitude.toFixed(5)}`;
      status.textContent = 'Localização preenchida. Confira os dados antes de enviar.';
      finish();
    }, () => {
      status.textContent = 'Não foi possível obter a localização. Você pode preencher o endereço manualmente.';
      finish();
    }, { timeout: 10000, maximumAge: 60000 });
  });
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'back-link';
  retry.dataset.professionalRetry = '';
  retry.textContent = 'Abrir mensagem no WhatsApp';

  const openWhatsApp = () => {
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const message = ['Olá! Gostaria de me cadastrar para uma parceria profissional.', '', `Nome: ${values.get('name')}`, `E-mail: ${values.get('email')}`, `Telefone: ${values.get('phone')}`, `Certificação/Conselho: ${values.get('license')}`, `Endereço: ${values.get('address') || 'Não informado'}`].join('\n');
    const url = new URL('https://wa.me/5511952851860');
    url.searchParams.set('text', message);
    // Abre o WhatsApp diretamente e mantém a URL da mensagem fora do DOM.
    window.open(url.href, '_blank', 'noopener,noreferrer');
    if (!retry.isConnected) {
      status.replaceChildren(document.createTextNode('Confira a mensagem e confirme o envio no WhatsApp. '), retry);
    }
  };

  retry.addEventListener('click', openWhatsApp);
  form.addEventListener('submit', event => {
    event.preventDefault();
    openWhatsApp();
  });
})();
