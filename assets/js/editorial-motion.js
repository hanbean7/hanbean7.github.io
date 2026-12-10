/* One-time editorial reveals. Content is visible by default, even without JS. */
(() => {
  if (!('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const groups = [
    ['.editorial-home .section > .editorial-label .editorial-rule', 'rule'],
    ['.editorial-home .section > h2, .editorial-project main h2', 'heading'],
    ['.editorial-home .project-thumbnail img, .editorial-home .current-build-image img', 'image'],
    ['.editorial-home #skills .skills-grid > div', 'skill'],
    ['.editorial-footer-motto', 'motto'],
    ['.editorial-footer-name', 'wordmark']
  ];
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      observer.unobserve(el);
      if (el.contains(document.activeElement)) continue;
      el.classList.add('editorial-reveal-active');
    }
  }, { threshold: 0, rootMargin: '0px 0px 24px 0px' });

  for (const [selector, type] of groups) {
    document.querySelectorAll(selector).forEach((el, index) => {
      // Never hide or replay content already on screen when the page opens.
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.dataset.editorialReveal = type;
      if (type === 'skill') el.style.setProperty('--reveal-delay', (index % 4) * 55 + 'ms');
      observer.observe(el);
    });
  }
})();
