(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EN = document.documentElement.lang === 'en';

  /* ---------- seeded value noise ---------- */
  function makeNoise(seed) {
    let s = seed >>> 0;
    const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const P = 256, perm = new Uint8Array(P * 2), val = new Float32Array(P);
    for (let i = 0; i < P; i++) { perm[i] = i; val[i] = rnd(); }
    for (let i = P - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [perm[i], perm[j]] = [perm[j], perm[i]]; }
    for (let i = 0; i < P; i++) perm[i + P] = perm[i];
    const sm = t => t * t * (3 - 2 * t);
    const v = (x, y) => val[perm[(x & 255) + perm[y & 255]]];
    const n = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      const u = sm(xf), w = sm(yf);
      const a = v(xi, yi), b = v(xi + 1, yi), c = v(xi, yi + 1), d = v(xi + 1, yi + 1);
      return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
    };
    return (x, y) => { let t = 0, amp = .55, f = 1; for (let o = 0; o < 5; o++) { t += n(x * f, y * f) * amp; amp *= .5; f *= 2.03; } return t; };
  }

  /* ---------- marching squares ---------- */
  function contours(field, cols, rows, level, cell) {
    const segs = [];
    const lerp = (a, b) => (level - a) / (b - a);
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const a = field[j * cols + i], b = field[j * cols + i + 1];
      const c = field[(j + 1) * cols + i + 1], d = field[(j + 1) * cols + i];
      const idx = (a > level) | ((b > level) << 1) | ((c > level) << 2) | ((d > level) << 3);
      if (idx === 0 || idx === 15) continue;
      const x = i * cell, y = j * cell;
      const T = [x + lerp(a, b) * cell, y], R = [x + cell, y + lerp(b, c) * cell];
      const B = [x + lerp(d, c) * cell, y + cell], L = [x, y + lerp(a, d) * cell];
      switch (idx) {
        case 1: case 14: segs.push(L, T); break;
        case 2: case 13: segs.push(T, R); break;
        case 3: case 12: segs.push(L, R); break;
        case 4: case 11: segs.push(R, B); break;
        case 6: case 9: segs.push(T, B); break;
        case 7: case 8: segs.push(L, B); break;
        case 5: segs.push(L, T, R, B); break;
        case 10: segs.push(T, R, B, L); break;
      }
    }
    return segs;
  }

  function drawMap(canvas, opt) {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = w * dpr; canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cell = w < 700 ? 7 : 9;
    const cols = Math.ceil(w / cell) + 2, rows = Math.ceil(h / cell) + 2;
    const noise = makeNoise(opt.seed);
    const field = new Float32Array(cols * rows);
    const sc = opt.scale / Math.max(w, 900);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      // a ridge running diagonally gives the sheet a sense of terrain
      const ridge = .18 * Math.sin((i * cell * .6 + j * cell) / w * 2.2);
      field[j * cols + i] = noise(i * cell * sc, j * cell * sc) + ridge;
    }

    // km grid
    const g = opt.grid;
    ctx.strokeStyle = opt.gridColor; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = g; x < w; x += g) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, h); }
    for (let y = g; y < h; y += g) { ctx.moveTo(0, y + .5); ctx.lineTo(w, y + .5); }
    ctx.stroke();

    const levels = [];
    for (let l = .12; l < 1.2; l += .045) levels.push(l);

    const paint = (k) => {
      const l = levels[k];
      const index = k % 5 === 0;
      ctx.strokeStyle = opt.line;
      ctx.globalAlpha = index ? .9 : .5;
      ctx.lineWidth = index ? 1.5 : .8;
      const s = contours(field, cols, rows, l, cell);
      ctx.beginPath();
      for (let n = 0; n < s.length; n += 2) { ctx.moveTo(s[n][0], s[n][1]); ctx.lineTo(s[n + 1][0], s[n + 1][1]); }
      ctx.stroke();
      ctx.globalAlpha = 1;
    };

    levels.forEach((_, k) => paint(k));
    if (opt.animate && !reduce) canvas.classList.add('is-revealing');
  }

  const seed = (Math.random() * 1e9) | 0;
  const hero = document.querySelector('.sheet__map');
  const radio = document.querySelector('.radio__map');
  const heroOpt = { seed, scale: 3.2, grid: 120, gridColor: 'rgba(78,91,59,.22)', line: '#9A7448', animate: true };
  const radioOpt = { seed: seed + 7, scale: 2.6, grid: 120, gridColor: 'rgba(227,230,218,.08)', line: '#7E8A70', animate: false };

  const ticks = () => {
    const top = document.querySelector('.sheet__ticks--top');
    const left = document.querySelector('.sheet__ticks--left');
    const sheet = document.querySelector('.sheet');
    if (!top || !sheet) return;
    const r = sheet.getBoundingClientRect();
    top.innerHTML = '';
    for (let x = 120, n = 0; x < r.width - 40; x += 120, n++) {
      const s = document.createElement('span'); s.style.left = (x - 20) + 'px';
      s.textContent = '39°' + String(8 + n).padStart(2, '0') + '′'; top.appendChild(s);
    }
    if (!left) return;
    left.innerHTML = '';
    for (let y = 120, n = 0; y < r.height - 40; y += 120, n++) {
      const s = document.createElement('span'); s.style.top = (y - 20) + 'px';
      s.textContent = '38°' + String(44 - n).padStart(2, '0') + '′'; left.appendChild(s);
    }
  };

  const draw = (animate) => {
    heroOpt.animate = animate;
    if (hero) drawMap(hero, heroOpt);
    if (radio) drawMap(radio, radioOpt);
    ticks();
  };
  draw(true);
  let rt, lastW = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === lastW) return; // ignore mobile URL-bar height changes
    lastW = innerWidth;
    clearTimeout(rt); rt = setTimeout(() => draw(false), 180);
  });

  /* ---------- crosshair with coordinates ---------- */
  const sheet = document.querySelector('.sheet');
  const read = document.querySelector('.crosshair__read');
  if (sheet && read && matchMedia('(hover:hover)').matches) {
    const LAT = 38.6810, LON = 39.2264, SPAN = .09;
    sheet.addEventListener('pointermove', e => {
      const r = sheet.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      sheet.style.setProperty('--cx', x + 'px');
      sheet.style.setProperty('--cy', y + 'px');
      const lat = LAT + SPAN * (.5 - y / r.height);
      const lon = LON + SPAN * 1.6 * (x / r.width - .5);
      read.innerHTML = lat.toFixed(4) + (EN ? ' N' : ' K') + '<br>' + lon.toFixed(4) + (EN ? ' E' : ' D');
    });
  }

  /* ---------- in-page links scroll without writing #hash to the URL,
     so a refresh always opens the page from the top ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash) {
    history.replaceState(null, '', location.pathname + location.search);
    scrollTo(0, 0);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const id = a.getAttribute('href').slice(1);
    const el = id ? document.getElementById(id) : document.body;
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (el.classList.contains('op')) {
      el.classList.remove('is-arrived'); void el.offsetWidth; el.classList.add('is-arrived');
    }
    if (el.tabIndex < 0 && !/^(A|BUTTON|INPUT)$/.test(el.tagName)) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  });

  /* ---------- Elazığ clock ---------- */
  const clock = document.getElementById('clock');
  const fmt = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });
  const tick = () => { if (clock) clock.textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 15000);

  /* ---------- active section in status bar ---------- */
  const links = [...document.querySelectorAll('.status__links a')];
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(a => a.removeAttribute('aria-current'));
      const a = map.get(en.target.id); if (a) a.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });

  /* ---------- videos play only while visible ---------- */
  document.querySelectorAll('.shot video').forEach(v => {
    if (reduce) { v.controls = true; return; }
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    }, { threshold: .35 }).observe(v);
  });

  /* ---------- roadwatch detections appear when in view ---------- */
  const route = document.querySelector('.route');
  if (route) {
    const road = route.querySelector('.route__road');
    const len = road.getTotalLength();
    [.13, .33, .55, .74, .93].forEach((f, i) => {
      const g = route.querySelectorAll('.route__hits > g')[i];
      const p = road.getPointAtLength(len * f);
      if (g) g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
    });
  }
  if (route) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { route.classList.add('is-on'); o.disconnect(); } }, { threshold: .5 }).observe(route);
})();
