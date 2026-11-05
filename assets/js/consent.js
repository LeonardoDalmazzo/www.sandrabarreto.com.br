/* Mantém a preferência anterior, inclusive em navegadores com storage bloqueado. */
(() => {
  'use strict';
  const banner = document.querySelector('[data-cookie-banner]');
  if (!banner) return;
  let accepted = false;
  try { accepted = localStorage.getItem('cookie_consent') === 'true'; } catch { /* A preferência vale apenas nesta página quando o armazenamento não está disponível. */ }
  if (accepted) return;
  banner.hidden = false;
  document.body.classList.add('has-cookie-banner');
  const updateOffset = () => document.body.style.setProperty('--cookie-height', `${banner.offsetHeight}px`);
  updateOffset();
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(updateOffset) : null;
  observer?.observe(banner);
  banner.querySelector('[data-cookie-accept]').addEventListener('click', () => {
    try { localStorage.setItem('cookie_consent', 'true'); } catch { /* Não impede fechar o aviso. */ }
    banner.hidden = true;
    document.body.classList.remove('has-cookie-banner');
    observer?.disconnect();
    document.querySelector('.brand')?.focus({ preventScroll: true });
  });
})();
