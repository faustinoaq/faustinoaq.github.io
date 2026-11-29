(() => {
  'use strict';
  const root = document.documentElement;
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  const toggle = document.querySelector('.theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const currentTheme = () => root.dataset.theme || (preference.matches ? 'dark' : 'light');
  function updateThemeControl() {
    const dark = currentTheme() === 'dark';
    if (toggle) {
      toggle.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
      toggle.title = `Switch to ${dark ? 'light' : 'dark'} theme`;
    }
    const sym = toggle && toggle.querySelector('.theme-symbol');
    if (sym) sym.innerHTML = dark
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
      : '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>';
    if (themeColor) themeColor.content = dark ? '#0b1218' : '#eaf2f6';
  }
  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      const theme = currentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = theme;
      try { localStorage.setItem('theme', theme); } catch (error) { /* Storage is optional. */ }
      updateThemeControl();
    });
  }
  preference.addEventListener('change', updateThemeControl);
  window.addEventListener('storage', event => {
    if (event.key !== 'theme' && event.key !== null) return;
    if (event.newValue === 'dark' || event.newValue === 'light') root.dataset.theme = event.newValue;
    else delete root.dataset.theme;
    updateThemeControl();
  });
  updateThemeControl();

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('is-pending');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(element => {
      // Never hide content already visible on the initial screen.
      if (element.getBoundingClientRect().top > window.innerHeight) element.classList.add('is-pending');
      observer.observe(element);
    });
    reducedMotion.addEventListener('change', event => {
      if (event.matches) {
        observer.disconnect();
        document.querySelectorAll('.is-pending').forEach(element => element.classList.remove('is-pending'));
      }
    });
  }
})();

/* Obfuscated e-mail: the address is not in the HTML source and is only decoded and shown when someone clicks "Show email". */
(function(){
  function dec(v){try{return atob(v).split('').reverse().join('')}catch(e){return ''}}
  document.querySelectorAll('[data-mail]').forEach(function(a){
    a.addEventListener('click',function(e){
      if(a.getAttribute('href')&&a.getAttribute('href').indexOf('mailto:')===0)return;
      e.preventDefault();
      var addr=dec(a.getAttribute('data-mail'));if(!addr)return;
      var t=a.querySelector('.mail-text');if(t)t.textContent=addr;
      a.setAttribute('href','mailto:'+addr);a.setAttribute('aria-label','Email '+addr);
    });
  });
})();

// Hero video plays once, very slowly, and rests on its last frame.
(() => {
  const v = document.querySelector('.bg-video video');
  if (!v) return;
  const slow = () => { v.defaultPlaybackRate = 0.3; v.playbackRate = 0.3; };
  slow(); v.addEventListener('loadedmetadata', slow); v.addEventListener('play', slow);
})();
(function(){var v=document.querySelector('.bg-video video');if(v&&window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){v.removeAttribute('autoplay');v.pause();}})();

document.querySelectorAll('.places figure').forEach(f => {
  f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f.click(); } });
});
(() => {
  'use strict';
  document.querySelectorAll('[data-open]').forEach(btn => {
    const dlg = document.getElementById(btn.dataset.open);
    if (!dlg || typeof dlg.showModal !== 'function') return;
    btn.hidden = false;
    btn.addEventListener('click', () => { dlg.showModal(); document.body.style.overflow = 'hidden'; });
    dlg.addEventListener('close', () => { document.body.style.overflow = ''; btn.focus(); });
    dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  });
})();
(() => {
  'use strict';
  // Places: photos are dimmed; hover, focus, press or a tap on touch screens brings one to full color.
  const figs = [...document.querySelectorAll('.places figure')];
  figs.forEach(f => f.addEventListener('click', () => {
    const on = f.classList.contains('open');
    figs.forEach(x => x.classList.remove('open'));
    if (!on) f.classList.add('open');
  }));
  // Arrows below the strip for mouse users; hidden when everything fits.
  const strip = document.querySelector('.places');
  if (!strip) return;
  const nav = document.createElement('div');
  nav.className = 'places-nav';
  const mk = (dir, d) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'places-arrow';
    b.setAttribute('aria-label', dir === -1 ? 'Previous photos' : 'Next photos');
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
    b.addEventListener('click', () => {
      const step = (strip.querySelector('figure') || strip).getBoundingClientRect().width + 24;
      strip.scrollBy({ left: dir * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    return b;
  };
  const prev = mk(-1, 'M19 12H5M11 6l-6 6 6 6'), next = mk(1, 'M5 12h14M13 6l6 6-6 6');
  nav.append(prev, next);
  strip.insertAdjacentElement('afterend', nav);
  const sync = () => {
    const max = strip.scrollWidth - strip.clientWidth;
    nav.hidden = max <= 2;
    prev.disabled = strip.scrollLeft <= 2;
    next.disabled = strip.scrollLeft >= max - 2;
  };
  strip.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  addEventListener('load', sync);
  sync();
})();

(() => {
  'use strict';
  // Pin the top bar once the hero name has scrolled away.
  const bar = document.querySelector('.topbar');
  if (!bar) return;
  const onScroll = () => bar.classList.toggle('is-scrolled', window.scrollY > window.innerHeight * 0.55);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
(() => {
  'use strict';
  // CV links open a short summary modal; cv.html stays as the no-JS fallback.
  const dlg = document.getElementById('cv');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  let opener = null;
  document.querySelectorAll('a[data-cv]').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    opener = a;
    dlg.showModal();
    document.body.style.overflow = 'hidden';
  }));
  dlg.addEventListener('close', () => { document.body.style.overflow = ''; if (opener) opener.focus(); });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
})();
(() => {
  'use strict';
  // Places: some photos have a short looping clip. The photo stays for reduced motion
  // (and without JS); the clip only loads once the photo is close to the screen.
  const imgs = [...document.querySelectorAll('img[data-video]')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!imgs.length || reduced.matches || !('IntersectionObserver' in window)) return;
  const swap = img => {
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.setAttribute('aria-label', img.alt); v.setAttribute('role', 'img');
    v.width = img.width; v.height = img.height;
    v.poster = img.currentSrc || img.src;
    v.src = img.dataset.video;
    v.addEventListener('error', () => v.replaceWith(img));
    img.replaceWith(v);
    reduced.addEventListener('change', e => { if (e.matches) { v.pause(); v.replaceWith(img); } });
  };
  const io = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    io.unobserve(entry.target);
    swap(entry.target);
  }), { rootMargin: '300px' });
  imgs.forEach(img => io.observe(img));
})();
(() => {
  'use strict';
  // Hero birds: a small flock and two loners wander slowly over the sky of the video.
  // They are drawn on top of the video, but move with its camera, so they look like part of the scene.
  const box = document.querySelector('.birds');
  const video = document.querySelector('.bg-video video');
  if (!box || !video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // How far the scene in video/tech.mp4 has drifted (in source pixels of a 1280x720 frame),
  // measured every 0.2 s. The camera pans slowly to the right, so the city slides left.
  const PX = [-0.1,-0.4,-1,-2.6,-3.2,-4,-4.3,-4.9,-6.7,-7.7,-8.2,-8.6,-9.6,-11,-11.5,-12,-12.4,-12.7,-13.8,-15.3,-15.9,-16.3,-16.7,-18,-19.1,-19.7,-20.2,-20.4,-21.1,-22.1,-23.2,-23.8,-24.2,-24.6,-25,-26.2,-27.3,-27.8,-28.2,-28.6,-29.1,-30.1,-31.4];
  const PY = [0,0.3,0.5,0.3,0.2,0.3,0.4,0.5,0.6,0.7,1,1.3,1.4,1.4,1.4,1.4,1.4,1.5,1.8,1.6,1.8,2.1,2.1,2.4,2.4,2.7,2.9,2.9,2.9,3,3.1,3.3,3.5,3.6,3.7,3.8,3.8,3.7,3.7,3.7,3.6,3.7,3.8];
  const at = (arr, t) => { const f = Math.min(t / 0.2, arr.length - 1.001), i = Math.floor(f); return arr[i] + (arr[i + 1] - arr[i]) * (f - i); };

  const SVG = '<svg viewBox="0 0 40 14" aria-hidden="true"><path class="wing wing--l" d="M21.5 9.2C16 3 9 2 2 5c6-.4 11 1.200 17.200 6z"/><path class="wing wing--r" d="M18.500 9.200C24 3 31 2 38 5c-6-.4-11 1.200-17.200 6z"/><ellipse cx="20" cy="10" rx="2.800" ry="1.700"/></svg>';
  // flock: 0 = the small flock, 1 and 2 = loners on their own paths
  const spec = [
    { flock: 0, size: 32, ox: 0, oy: 0 }, { flock: 0, size: 26, ox: -46, oy: 18 }, { flock: 0, size: 23, ox: -80, oy: -8 },
    { flock: 0, size: 20, ox: -112, oy: 28 }, { flock: 1, size: 22 }, { flock: 2, size: 17 }
  ];
  const narrow = window.innerWidth < 600;
  const birds = spec.filter((b, i) => !narrow || i !== 3 && i !== 5).map((b, i) => {
    const el = document.createElement('span');
    el.className = 'bird'; el.style.width = (narrow ? b.size * .8 : b.size) + 'px';
    el.style.setProperty('--f', (1 + (i % 4) * 0.12).toFixed(2) + 's');
    el.innerHTML = SVG; box.appendChild(el);
    return Object.assign({ el, seed: i * 1.7 + 0.4, glideUntil: 0 }, b);
  });

  // Smooth wandering path for a flock: a slow loop across the upper sky, never a straight line.
  const path = (k, t, w, h) => {
    const s = [0, 2.1, 4.4][k], sp = [1, 0.8, 1.25][k];
    const x = 0.5 + 0.42 * Math.sin(t * 0.008 * sp + s) + 0.03 * Math.sin(t * 0.035 * sp + s * 3);
    const y = [0.24, 0.16, 0.32][k] + 0.05 * Math.sin(t * 0.018 * sp + s * 2) + 0.012 * Math.sin(t * 0.06 + s);
    return [x * w, y * h];
  };

  let w = 0, h = 0;
  const place = (b, t) => {
    let [x, y] = path(b.flock, t, w, h);
    if (b.flock === 0) {  // loose formation that breathes a little
      x += b.ox * (1 + 0.15 * Math.sin(t * 0.12 + b.seed)) + 4 * Math.sin(t * 0.2 + b.seed);
      y += b.oy * (1 + 0.2 * Math.sin(t * 0.1 + b.seed)) + 3 * Math.sin(t * 0.25 + b.seed * 2);
    }
    return [x, y];
  };

  let running = false, raf = 0;
  const frame = now => {
    const t = now / 1000; w = box.clientWidth; h = box.clientHeight;
    // video drawn with object-fit: cover, centered
    const k = Math.max(w / 1280, h / 720), vt = video.currentTime || 0;
    const camX = at(PX, vt) * k, camY = at(PY, vt) * k;
    birds.forEach(b => {
      const [x, y] = place(b, t), [x0, y0] = place(b, t - 2);
      // lean into the turn, gently; the slope comes from the path itself so it never jitters
      const tilt = Math.max(-12, Math.min(12, Math.atan2(y - y0, Math.abs(x - x0) + 2) * 57)) * (x >= x0 ? 1 : -1);
      b.el.style.transform = `translate(${(x + camX).toFixed(1)}px, ${(y + camY).toFixed(1)}px) rotate(${tilt.toFixed(1)}deg)`;
      // now and then a bird stops flapping and glides for a moment
      if (t > b.glideUntil + 2 && Math.random() < 0.004) b.glideUntil = t + 1 + Math.random() * 1.5;
      b.el.classList.toggle('is-gliding', t < b.glideUntil);
    });
    if (running) raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!running) { running = true; raf = requestAnimationFrame(frame); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => e.isIntersecting ? start() : stop()).observe(box);
  } else start();
})();
