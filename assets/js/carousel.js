/* Avaliações já presentes no HTML; JavaScript controla apenas a exibição. */
(() => {
  'use strict';
  document.querySelectorAll('[data-carousel]').forEach(carousel => {
    const slides = [...carousel.querySelectorAll('[data-review-slide]')];
    const dots = [...carousel.querySelectorAll('[data-review-dot]')];
    const pause = carousel.querySelector('[data-review-pause]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0;
    let paused = reducedMotion.matches;
    let hovered = false;
    let timer;
    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach((slide, position) => { slide.hidden = position !== index; });
      dots.forEach((dot, position) => dot.setAttribute('aria-pressed', String(position === index)));
    }
    function schedule() {
      window.clearInterval(timer);
      if (!paused && !hovered && !carousel.contains(document.activeElement) && !document.hidden) {
        timer = window.setInterval(() => show(index + 1), 6000);
      }
    }
    function syncPause() {
      pause.setAttribute('aria-pressed', String(paused));
      pause.textContent = paused ? 'Retomar avaliações' : 'Pausar avaliações';
      schedule();
    }
    carousel.querySelector('[data-review-prev]').addEventListener('click', () => { show(index - 1); schedule(); });
    carousel.querySelector('[data-review-next]').addEventListener('click', () => { show(index + 1); schedule(); });
    dots.forEach((dot, position) => dot.addEventListener('click', () => { show(position); schedule(); }));
    pause.addEventListener('click', () => { paused = !paused; syncPause(); });
    carousel.addEventListener('mouseenter', () => { hovered = true; schedule(); });
    carousel.addEventListener('mouseleave', () => { hovered = false; schedule(); });
    carousel.addEventListener('focusin', schedule);
    carousel.addEventListener('focusout', () => window.setTimeout(schedule, 0));
    carousel.addEventListener('keydown', event => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      show(index + (event.key === 'ArrowRight' ? 1 : -1));
      dots[index].focus();
    });
    reducedMotion.addEventListener('change', () => { paused = reducedMotion.matches; syncPause(); });
    document.addEventListener('visibilitychange', schedule);
    show(0);
    syncPause();
  });
})();
