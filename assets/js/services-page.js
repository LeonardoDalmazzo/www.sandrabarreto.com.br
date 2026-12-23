/* Mensagem de WhatsApp específica para cada atendimento da página de serviços. */
(() => {
  'use strict';

  class ServiceWhatsAppInquiry {
    constructor(link) {
      this.link = link;
      this.link.addEventListener('click', event => this.openInquiry(event));
    }

    openInquiry(event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

      const serviceName = this.link.dataset.serviceInquiry;
      if (!serviceName) return;

      const destination = new URL(this.link.href);
      destination.searchParams.set('text', `Olá, estava no seu site e queria mais informações sobre "${serviceName}".`);
      event.preventDefault();
      window.open(destination.href, '_blank', 'noopener,noreferrer');
    }
  }

  document.querySelectorAll('[data-service-inquiry]').forEach(link => new ServiceWhatsAppInquiry(link));
})();
