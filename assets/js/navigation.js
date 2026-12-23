/* Menu acessível e compatibilidade com os endereços da versão anterior. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const base = new URL('../../', document.currentScript.src);
  const routes = {
    manicure: 'pages/manicure.html',
    'privacy-policy': 'pages/politica-de-privacidade.html',
    'terms-of-service': 'pages/termos-de-uso.html',
    profissionais: 'pages/profissionais.html',
  };
  const regions = ['podologa-perto-de-mim', 'moema', 'campo-limpo', 'itaim', 'brooklin', 'zona-sul', 'perto-de-mim', 'unha-encravada-perto-de-mim', 'unha-de-gel-moema', 'reflexologia-brooklin', 'podologia-perto-de-mim-aberto-agora', 'podologia-perto-de-mim-bem-avaliada', 'micose-unha-perto-de-mim', 'verruga-plantar-perto-de-mim', 'parana', 'rio-de-janeiro', 'rio-grande-do-sul', 'goias', 'distrito-federal'];
  regions.forEach(region => { routes[region] = `pages/${region}.html`; });
  [1, 2, 3, 4, 5].forEach(id => { routes[`post-${id}`] = `pages/blog/post-${id}.html`; });
  function resolveLegacyLink() {
    const route = routes[window.location.hash.slice(1)];
    if (!route) return;
    const destination = new URL(route, base);
    destination.search = window.location.search;
    window.location.replace(destination.href);
  }
  resolveLegacyLink();
  window.addEventListener('hashchange', resolveLegacyLink);

  const toggle = document.querySelector('[data-menu-toggle]');
  if (!toggle) return;
  const menu = document.getElementById(toggle.getAttribute('aria-controls'));
  const symbol = toggle.querySelector('i');
  function setOpen(open, restoreFocus = false) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    symbol.classList.toggle('fa-bars', !open);
    symbol.classList.toggle('fa-xmark', open);
    if (restoreFocus) toggle.focus();
  }
  toggle.addEventListener('click', event => {
    setOpen(menu.hidden);
    if (!menu.hidden && event.detail === 0) menu.querySelector('a')?.focus();
  });
  menu.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) setOpen(false, true);
  });
  document.addEventListener('click', event => {
    if (!menu.hidden && !event.target.closest('.site-header')) setOpen(false);
  });
  document.addEventListener('focusin', event => {
    if (!menu.hidden && !event.target.closest('.site-header')) setOpen(false);
  });
  const desktop = toggle.dataset.desktopWidth || '1200px';
  window.matchMedia(`(min-width: ${desktop})`).addEventListener('change', () => setOpen(false));
})();
