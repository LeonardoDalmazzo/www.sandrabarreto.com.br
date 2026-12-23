/* Consentimento explícito para medição, inclusive com storage bloqueado. */
(() => {
  'use strict';
  const banner = document.querySelector('[data-cookie-banner]');
  if (!banner) return;
  const initialDelayMs = 3000;
  let pendingBanner;
  // O aviso antigo não citava publicidade. Solicitar uma nova escolha.
  const storageKey = 'site_measurement_consent_v1';
  const readChoice = () => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved === 'accepted' || saved === 'rejected' ? saved : null;
    } catch {
      return undefined;
    }
  };
  let storedChoice = readChoice();
  let choice = storedChoice ?? null;
  let returnFocus = null;
  const permissions = () => {
    const accepted = choice === 'accepted';
    return { analytics: accepted, ads: accepted };
  };
  const notify = () => document.dispatchEvent(new CustomEvent('site:consent-changed', {
    detail: permissions()
  }));
  const updateOffset = () => document.body.style.setProperty('--cookie-height', `${banner.offsetHeight}px`);
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(updateOffset) : null;
  const show = () => {
    clearTimeout(pendingBanner);
    banner.hidden = false;
    document.body.classList.add('has-cookie-banner');
    updateOffset();
    observer?.observe(banner);
  };
  const hide = () => {
    clearTimeout(pendingBanner);
    banner.hidden = true;
    document.body.classList.remove('has-cookie-banner');
    observer?.disconnect();
  };
  const applyChoice = next => {
    const wasAccepted = choice === 'accepted';
    choice = next;
    const accepted = choice === 'accepted';
    if (wasAccepted !== accepted) notify();
    if (choice === null) show();
    else hide();
    // Se a gravação falhou, mantém a recusa em memória em vez de restaurar um aceite antigo.
    if (wasAccepted && !accepted && storedChoice !== 'accepted') window.location.reload();
  };
  const syncChoice = () => {
    const saved = readChoice();
    if (saved === undefined || saved === storedChoice) return;
    storedChoice = saved;
    applyChoice(saved);
  };
  const choose = next => {
    try {
      localStorage.setItem(storageKey, next);
      storedChoice = next;
    } catch { /* Preferência apenas nesta página. */ }
    applyChoice(next);
    (returnFocus || document.querySelector('.brand'))?.focus({ preventScroll: true });
  };
  banner.querySelector('[data-cookie-accept]').addEventListener('click', () => choose('accepted'));
  banner.querySelector('[data-cookie-reject]').addEventListener('click', () => choose('rejected'));
  document.querySelectorAll('[data-cookie-settings]').forEach(button => {
    button.addEventListener('click', () => {
      returnFocus = button;
      show();
      banner.querySelector('[data-cookie-reject]').focus({ preventScroll: true });
    });
  });
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) syncChoice();
  });
  window.addEventListener('focus', syncChoice);
  window.addEventListener('pageshow', syncChoice);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncChoice();
  });
  window.siteMeasurementConsent = {
    getPermissions() {
      // O clique pode chegar antes de a aba processar o evento storage.
      syncChoice();
      return permissions();
    }
  };
  // Apenas o aviso é adiado. As permissões iniciais valem desde a abertura.
  if (choice === null) pendingBanner = setTimeout(show, initialDelayMs);
  notify();
})();
