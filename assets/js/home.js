(() => {
  'use strict';

  class SectionNavigation {
    constructor(header) {
      this.progress = header.querySelector('[data-progress]');
      this.links = [...header.querySelectorAll('nav a')];
      this.active = this.links.find(link => link.hasAttribute('aria-current'));
      this.targets = this.links.map(link => document.querySelector(link.hash));
      const update = () => {
        if (this.pending) return;
        this.pending = requestAnimationFrame(() => {
          this.render(header.offsetHeight);
          this.pending = null;
        });
      };

      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      if ('ResizeObserver' in window) new ResizeObserver(update).observe(document.body);
      update();
    }

    render(headerHeight) {
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
      this.progress.style.transform = `scaleX(${progress})`;

      let active = this.links[0];
      this.targets.forEach((section, index) => {
        if (section.getBoundingClientRect().top <= headerHeight + 8) active = this.links[index];
      });
      if (progress >= .999) active = this.links.at(-1);
      if (active === this.active) return;
      this.active?.removeAttribute('aria-current');
      active.setAttribute('aria-current', 'location');
      this.active = active;
    }
  }

  class HomeMotion {
    constructor(hero) {
      const visibility = new IntersectionObserver(([entry]) => {
        hero.toggleAttribute('data-paused', !entry.isIntersecting);
      });
      visibility.observe(hero);

      const reveal = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-entering');
          reveal.unobserve(entry.target);
        }
      });
      document.querySelectorAll('[data-reveal]').forEach(element => reveal.observe(element));
    }
  }

  class WhatsAppBooking {
    constructor(link) {
      link.addEventListener('click', event => {
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        // Mantém a mensagem fora do link lido pela medição automática.
        const url = new URL(link.href);
        url.searchParams.set('text', 'Olá, Sandra! ' + this.message(link.dataset));
        event.preventDefault();
        window.open(url.href, '_blank', 'noopener,noreferrer');
      });
    }

    message(data) {
      if (data.quote) return `Quanto custa ${data.quote}?`;
      if (data.booking) return `Gostaria de agendar um horário para ${data.booking}.`;
      if ('question' in data) return 'Tenho uma dúvida sobre os serviços.';
      if ('availability' in data) return 'Quero consultar os horários disponíveis.';
      return 'Gostaria de agendar um horário.';
    }
  }

  // Reabre as preferências junto ao rodapé, mantendo a posição de leitura.
  const notice = document.querySelector('[data-cookie-banner]');
  document.querySelector('[data-cookie-settings]').addEventListener('click', () => {
    document.querySelector('.site-footer').before(notice);
    notice.querySelector('[data-cookie-reject]').focus({ preventScroll: true });
    notice.scrollIntoView({ block: 'nearest' });
  });

  notice.addEventListener('click', event => {
    if (notice.closest('main') && event.target.closest('button')) {
      document.getElementById('servicos').focus({ preventScroll: event.detail !== 0 });
    }
  });

  document.querySelectorAll('a[href^="https://wa.me/"]').forEach(link => new WhatsAppBooking(link));
  new SectionNavigation(document.querySelector('[data-header]'));
  if ('IntersectionObserver' in window) new HomeMotion(document.querySelector('.hero'));
})();
