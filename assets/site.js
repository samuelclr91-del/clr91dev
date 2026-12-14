/* clr91dev — language, navigation, scroll reveals, lazy video, the Omnly Mac stage and the
   sticky story. Everything degrades to a static page without JavaScript, and motion stops
   when the visitor prefers reduced motion. */
(() => {
  const root = document.documentElement;
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduce = reduceQuery.matches;
  const STORE = 'clr91dev-site-language';

  /* ---------- Language ---------- */
  const labels = {
    pause: { en: 'Pause animation', es: 'Pausar animación' },
    play: { en: 'Play animation', es: 'Reproducir animación' }
  };
  let language = 'en';
  function applyLanguage(next) {
    language = next === 'es' ? 'es' : 'en';
    root.lang = language;
    document.querySelectorAll('[data-en][data-es]').forEach(el => { el.textContent = el.dataset[language]; });
    document.querySelectorAll('[data-alt-en][data-alt-es]').forEach(el => { el.alt = language === 'es' ? el.dataset.altEs : el.dataset.altEn; });
    document.querySelectorAll('[data-label-en][data-label-es]').forEach(el => { el.setAttribute('aria-label', language === 'es' ? el.dataset.labelEs : el.dataset.labelEn); });
    document.querySelectorAll('[data-src-en][data-src-es]').forEach(el => {
      const source = language === 'es' ? el.dataset.srcEs : el.dataset.srcEn;
      if (el.tagName === 'VIDEO') {
        const poster = language === 'es' ? el.dataset.posterEs : el.dataset.posterEn;
        if (poster) el.poster = poster;
        if (el.dataset.loaded) { const playing = !el.paused; el.src = source; if (playing) el.play().catch(() => {}); }
        el.dataset.src = source;
      } else if (el.getAttribute('src') !== source) {
        el.src = source;
      }
    });
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === language)));
    const description = document.querySelector('meta[name="description"][data-en]');
    if (description) description.content = description.dataset[language];
    document.querySelectorAll('[data-media-toggle]').forEach(syncToggleLabel);
    try { localStorage.setItem(STORE, language); } catch (_) {}
  }
  let initial = (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
  try { const saved = localStorage.getItem(STORE); if (saved === 'en' || saved === 'es') initial = saved; } catch (_) {}
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => applyLanguage(b.dataset.lang)));

  /* ---------- Navigation ---------- */
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('nav-menu');
  function closeMenu(focus) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
    if (focus) toggle.focus();
  }
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
  });
  menu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => closeMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') closeMenu(true); });

  /* ---------- Reveal on scroll ---------- */
  const revealed = document.querySelectorAll('.reveal, .reveal-scale');
  if (reduce || !('IntersectionObserver' in window)) {
    revealed.forEach(el => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });
    revealed.forEach(el => io.observe(el));
  }

  /* ---------- Toggles for anything that moves by itself ---------- */
  function syncToggleLabel(button) {
    const playing = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-label', (playing ? labels.pause : labels.play)[language]);
  }
  function setToggle(button, playing) {
    if (!button) return;
    button.setAttribute('aria-pressed', String(playing));
    syncToggleLabel(button);
  }

  /* ---------- Videos: load and play only while on screen ---------- */
  const videos = [...document.querySelectorAll('video[data-autoplay]')];
  function load(video) {
    if (video.dataset.loaded) return;
    video.src = video.dataset.src;
    video.dataset.loaded = '1';
  }
  function play(video) {
    load(video);
    const p = video.play();
    if (p) p.catch(() => {});
  }
  videos.forEach(video => {
    video.muted = true;
    const button = video.parentElement.querySelector('[data-media-toggle]');
    setToggle(button, !reduce);
    button?.addEventListener('click', () => {
      if (video.paused) { video.dataset.userPaused = ''; play(video); setToggle(button, true); }
      else { video.pause(); video.dataset.userPaused = '1'; setToggle(button, false); }
    });
  });
  if ('IntersectionObserver' in window) {
    const vio = new IntersectionObserver(entries => {
      entries.forEach(({ target: video, isIntersecting }) => {
        const button = video.parentElement.querySelector('[data-media-toggle]');
        if (isIntersecting && !reduce && !video.dataset.userPaused) { play(video); setToggle(button, true); }
        else if (!isIntersecting && !video.paused) { video.pause(); }
      });
    }, { threshold: .3 });
    videos.forEach(v => vio.observe(v));
  }

  /* ---------- Omnly Mac stage ---------- */
  function setStage(stage, state) {
    if (!stage) return;
    const panel = state === 'music' ? null : state;
    stage.dataset.panelOpen = String(Boolean(panel));
    stage.dataset.music = String(state === 'music' || stage.dataset.alwaysMusic === 'true');
    stage.dataset.shelf = String(state === 'music');
    if (panel) stage.querySelectorAll('.mac-panel img').forEach(img => img.classList.toggle('is-active', img.dataset.panel === panel));
  }
  document.querySelectorAll('.mac-stage[data-cycle]').forEach(stage => {
    const states = stage.dataset.cycle.split(' ');
    const button = stage.parentElement.querySelector('[data-media-toggle]');
    let index = 0, timer = null, visible = false, userPaused = false;
    setStage(stage, states[0]);
    const tick = () => { index = (index + 1) % states.length; setStage(stage, states[index]); };
    const start = () => { if (!timer && visible && !reduce && !userPaused) { timer = setInterval(tick, 3400); stage.classList.remove('is-paused'); } };
    const stop = () => { clearInterval(timer); timer = null; stage.classList.add('is-paused'); };
    setToggle(button, !reduce);
    button?.addEventListener('click', () => {
      userPaused = Boolean(timer);
      if (timer) stop(); else { userPaused = false; start(); }
      setToggle(button, Boolean(timer));
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; visible ? start() : stop(); }, { threshold: .35 }).observe(stage);
    }
    stage.addEventListener('reduce-motion', () => { stop(); setStage(stage, states[0]); setToggle(button, false); });
  });

  /* ---------- Sticky story (Omnly page) ---------- */
  const storyStage = document.querySelector('.story-stage .mac-stage');
  const steps = document.querySelectorAll('.story-step');
  if (storyStage && steps.length && 'IntersectionObserver' in window) {
    setStage(storyStage, steps[0].dataset.state);
    steps[0].classList.add('is-active');
    const sio = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        steps.forEach(s => s.classList.toggle('is-active', s === entry.target));
        setStage(storyStage, entry.target.dataset.state);
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(s => sio.observe(s));
  }

  /* ---------- Gentle parallax: phones rise, portrait settles ---------- */
  const parallax = [...document.querySelectorAll('[data-parallax]')];
  let ticking = false;
  function update() {
    ticking = false;
    const vh = window.innerHeight;
    nav?.classList.toggle('is-scrolled', window.scrollY > 4);
    if (reduce) return;
    parallax.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)));
      const kind = el.dataset.parallax;
      if (kind === 'zoom') el.style.setProperty('--zoom', (1.03 + p * .05).toFixed(4));
      else {
        el.style.setProperty('--lift', `${(p * 46).toFixed(1)}px`);
        el.style.setProperty('--lift-back', `${(p * 90).toFixed(1)}px`);
        el.style.setProperty('--side-lift', `${(8 + p * 6).toFixed(2)}%`);
      }
    });
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  reduceQuery.addEventListener?.('change', e => {
    reduce = e.matches;
    if (reduce) {
      revealed.forEach(el => el.classList.add('is-in'));
      videos.forEach(v => { v.pause(); setToggle(v.parentElement.querySelector('[data-media-toggle]'), false); });
      document.querySelectorAll('.mac-stage[data-cycle]').forEach(s => s.dispatchEvent(new Event('reduce-motion')));
      parallax.forEach(el => { el.style.removeProperty('--lift'); el.style.removeProperty('--lift-back'); el.style.removeProperty('--zoom'); el.style.removeProperty('--side-lift'); });
    }
  });

  applyLanguage(initial);
  update();
})();
