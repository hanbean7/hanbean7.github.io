/* Native rubber-band colors and reload position, independent of motion settings. */
(() => {
  const root = document.documentElement;
  const key = 'editorial-scroll:' + location.pathname + location.search;
  const navigation = performance.getEntriesByType('navigation')[0];
  let saved = null;
  try {
    if (navigation?.type === 'reload') {
      const record = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (record && record.hash === location.hash && Number.isFinite(record.y)) saved = record;
    }
  } catch (_) {}
  let restoring = saved !== null;
  let frame = 0;
  const originalRestoration = history.scrollRestoration;
  if (restoring) {
    history.scrollRestoration = 'manual';
    root.classList.add('editorial-restoring-scroll');
  }

  function paintCanvas() {
    const max = Math.max(0, root.scrollHeight - root.clientHeight);
    // Use a generous footer zone and hysteresis so Safari toolbar resizing
    // cannot repeatedly flip the canvas during rubber-band scrolling.
    const remaining = max - window.scrollY;
    const wasDark = root.classList.contains('editorial-at-bottom');
    const dark = max > 0 && (remaining <= (wasDark ? 480 : 320) || window.scrollY > max);
    root.classList.toggle('editorial-at-bottom', dark);
    let theme = document.querySelector('meta[name="theme-color"]');
    if (!theme) { theme = document.createElement('meta'); theme.name = 'theme-color'; document.head.append(theme); }
    const color = dark ? '#111111' : '#ffffff';
    if (theme.content !== color) theme.content = color;
  }
  function savePosition() {
    if (restoring) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({
        y: Math.max(0, Math.min(window.scrollY, Math.max(0, root.scrollHeight - root.clientHeight))),
        hash: location.hash
      }));
    } catch (_) {}
  }
  function update() {
    frame = 0;
    paintCanvas();
    savePosition();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function finishRestore() {
    if (!restoring) return;
    restoring = false;
    root.classList.remove('editorial-restoring-scroll');
    history.scrollRestoration = originalRestoration;
    update();
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('hashchange', schedule);
  window.addEventListener('pageshow', schedule);
  window.addEventListener('pagehide', savePosition);
  paintCanvas();

  if (restoring) {
    // Do not override a visitor who starts scrolling before loading finishes.
    window.addEventListener('touchstart', finishRestore, { passive: true, once: true });
    window.addEventListener('wheel', finishRestore, { passive: true, once: true });
    const loaded = document.readyState === 'complete' ? Promise.resolve() :
      new Promise(resolve => window.addEventListener('load', resolve, { once: true }));
    loaded.then(() => document.fonts ? document.fonts.ready : undefined).then(() => {
      if (!restoring) return;
      window.scrollTo(0, saved.y);
      requestAnimationFrame(finishRestore);
    }).catch(finishRestore);
  } else {
    schedule();
  }
})();

/* Motion is decorative only: never conceal project content or controls. */
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window)) return;
  const lines = document.querySelectorAll('.editorial-home .section > .editorial-label .editorial-rule');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (motion.matches) continue;
      if (entry.isIntersecting) entry.target.classList.add('editorial-line-entered');
      else if (entry.boundingClientRect.bottom < 0 || entry.boundingClientRect.top > innerHeight)
        entry.target.classList.remove('editorial-line-entered');
    }
  }, {rootMargin:'0px 0px -8% 0px'});
  lines.forEach(el => observer.observe(el));
})();

/* Reading progress is visual only; no layout changes. */
(() => {
  const bar = document.querySelector('.editorial-reading-progress');
  if (!bar) return;
  let frame = 0;
  function update() {
    frame = 0;
    const root = document.documentElement;
    const max = root.scrollHeight - root.clientHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.max(0,Math.min(1,scrollY/max)) : 0) + ')';
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  addEventListener('load',schedule);
  update();
})();

/* Native modal image viewer. Existing swipe gallery remains untouched. */
(() => {
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  const sources = [
    ['.roomba-carousel', '.carousel-slide:not([aria-hidden="true"]) img'],
    ['.metro-workbench', 'img'],
    ['.arduino-overview-graphic', 'img']
  ];
  const dialog = document.createElement('dialog');
  dialog.className = 'editorial-lightbox';
  dialog.setAttribute('aria-label','Full-size project image');
  const close = document.createElement('button');
  close.type = 'button'; close.className = 'editorial-lightbox-close'; close.textContent = 'Close ×';
  const image = document.createElement('img');
  const caption = document.createElement('p');
  const original = document.createElement('a');
  original.target = '_blank'; original.rel = 'noopener noreferrer'; original.textContent = 'Open original image ↗';
  dialog.append(close,image,caption,original);
  document.body.append(dialog);
  let opener;
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if(e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { document.documentElement.classList.remove('editorial-modal-open'); if(opener) opener.focus({preventScroll:true}); });
  for(const [selector, imgSelector] of sources) {
    const group = document.querySelector(selector);
    if(!group) continue;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'editorial-view-image'; button.textContent = 'View full-size image ↗';
    group.after(button);
    button.addEventListener('click', () => {
      const source = group.querySelector(imgSelector) || group.querySelector('img');
      if(!source) return;
      opener = button; image.src = source.currentSrc || source.src; image.alt = source.alt;
      caption.textContent = source.alt; original.href = image.src;
      dialog.showModal(); document.documentElement.classList.add('editorial-modal-open'); close.focus();
    });
  }
})();

/* Active section navigation, without changing URL hashes or scroll position. */
(() => {
  if(!document.body.classList.contains('editorial-home')) return;
  const links = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const pairs = links.map(link => [link,document.getElementById(link.hash.slice(1))]).filter(pair => pair[1]);
  let frame = 0;
  function update() {
    frame = 0;
    let active = null;
    for(const [link,section] of pairs) if(section.getBoundingClientRect().top <= innerHeight * .35) active = link;
    for(const [link] of pairs) {
      if(link === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update);}
  addEventListener('scroll',schedule,{passive:true}); addEventListener('resize',schedule,{passive:true}); update();
})();
