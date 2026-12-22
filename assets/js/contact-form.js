(() => {
  'use strict';

  class EmailContact {
    constructor(form) {
      this.form = form;
      this.submit = form.querySelector('[type="submit"]');
      this.caption = this.submit.querySelector('span');
      this.label = this.caption.textContent;
      this.status = form.querySelector('[role="status"]');
      this.alternative = form.querySelector('[data-mail-alternative]');
      this.hints = new Map([...form.querySelectorAll('[data-error-for]')]
        .map(hint => [hint.dataset.errorFor, hint]));

      form.addEventListener('submit', event => this.send(event));
      form.addEventListener('input', event => {
        this.fieldError(event.target.name, '');
        if (!this.submit.disabled) this.feedback('');
      });
    }

    fieldError(name, message) {
      const field = this.form.elements.namedItem(name);
      const hint = this.hints.get(name);
      if (!field || !hint) return;
      hint.textContent = message;
      if (message) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    }

    feedback(message, failed = false, offerWhatsApp = false) {
      this.status.textContent = message;
      this.status.toggleAttribute('data-error', failed);
      this.alternative.hidden = !offerWhatsApp;
    }

    busy(active) {
      for (const name of this.hints.keys()) {
        this.form.elements.namedItem(name).readOnly = active;
      }
      this.submit.disabled = active;
      this.caption.textContent = active ? 'Enviando…' : this.label;
      this.form.setAttribute('aria-busy', String(active));
    }

    async send(event) {
      event.preventDefault();
      if (this.submit.disabled) return;
      this.busy(true);
      this.feedback('');
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      try {
        const response = await fetch(this.form.action, {
          method: 'POST',
          body: new URLSearchParams(new FormData(this.form)),
          headers: { Accept: 'application/json' },
          signal: controller.signal
        });
        const result = await response.json();
        if (response.ok && result.ok === true) {
          this.form.reset();
          this.feedback(result.message);
          return;
        }

        for (const name of this.hints.keys()) {
          this.fieldError(name, result.errors?.[name] || '');
        }
        const invalid = this.form.querySelector('[aria-invalid]');
        this.feedback(result.message, true, !invalid);
        invalid?.focus();
      } catch {
        this.feedback('Não foi possível confirmar o envio. Tente novamente ou fale pelo WhatsApp.', true, true);
      } finally {
        clearTimeout(timeout);
        this.busy(false);
      }
    }
  }

  document.querySelectorAll('[data-contact-form]').forEach(form => new EmailContact(form));
})();
