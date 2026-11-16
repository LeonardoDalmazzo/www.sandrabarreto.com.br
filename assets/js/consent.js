/* Consentimento explícito para medição, inclusive com storage bloqueado. */
(() => {
  'use strict';
  const banner = document.querySelector('[data-cookie-banner]');
  if (!banner) return;
  // O aviso antigo não citava publicidade. Solicitar uma nova escolha.
  const storageKey = 'site_measurement_consent_v1';
  let choice = null;
  let returnFocus = null;
  try { choice = localStorage.getItem(storageKey); } catch { /* Preferência apenas nesta página. */ }
  let accepted = choice === 'accepted';
  const notify = () => document.dispatchEvent(new CustomEvent('site:consent-changed', {
    detail: { accepted }
  }));
  notify();
  const updateOffset = () => document.body.style.setProperty('--cookie-height', `${banner.offsetHeight}px`);
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(updateOffset) : null;
  const show = () => {
    banner.hidden = false;
    document.body.classList.add('has-cookie-banner');
    updateOffset();
    observer?.observe(banner);
  };
  const choose = value => {
    const revoking = accepted && !value;
    accepted = value;
    try { localStorage.setItem(storageKey, value ? 'accepted' : 'rejected'); } catch { /* Não impede fechar o aviso. */ }
    notify();
    banner.hidden = true;
    document.body.classList.remove('has-cookie-banner');
    observer?.disconnect();
    (returnFocus || document.querySelector('.brand'))?.focus({ preventScroll: true });
    // Descarrega também os scripts externos já carregados nesta página.
    if (revoking) window.location.reload();
  };
  banner.querySelector('[data-cookie-accept]').addEventListener('click', () => choose(true));
  banner.querySelector('[data-cookie-reject]').addEventListener('click', () => choose(false));
  document.querySelectorAll('[data-cookie-settings]').forEach(button => {
    button.addEventListener('click', () => {
      returnFocus = button;
      show();
      banner.querySelector('[data-cookie-reject]').focus({ preventScroll: true });
    });
  });
  if (choice !== 'accepted' && choice !== 'rejected') show();
})();
