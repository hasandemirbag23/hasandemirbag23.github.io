(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  const heroOpt = { seed, scale: 3, grid: 120, gridColor: 'rgba(78,91,59,.22)', line: '#9A7448', animate: true };
  const radioOpt = { seed: seed + 7, scale: 2.6, grid: 120, gridColor: 'rgba(227,230,218,.08)', line: '#7E8A70', animate: false };

  const ticks = () => {
    const top = document.querySelector('.sheet__ticks--top');
    const sheet = document.querySelector('.sheet');
    if (!top || !sheet) return;
    top.innerHTML = '';
    const w = sheet.getBoundingClientRect().width;
    for (let x = 120, n = 0; x < w - 40; x += 120, n++) {
      const s = document.createElement('span'); s.style.left = (x - 20) + 'px';
      s.textContent = '39°' + String(8 + n).padStart(2, '0') + '′'; top.appendChild(s);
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
      read.innerHTML = lat.toFixed(4) + ' K<br>' + lon.toFixed(4) + ' D';
    });
  }

  /* ---------- waypoints, route line, auto tour ---------- */
  const wps = [...document.querySelectorAll('.wp')];
  const hq = document.querySelector('.hq');
  const routeLine = document.querySelector('.sheet__route-path');
  
  let active = -1, tour = null, touched = false;

  const center = el => {
    const r = el.getBoundingClientRect(), b = sheet.getBoundingClientRect();
    return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2];
  };
  const drawRoute = i => {
    if (!routeLine || !hq || i < 0) return;
    const [x1, y1] = center(hq.querySelector('.hq__mark'));
    const [x2, y2] = center(wps[i].querySelector('.wp__glyph'));
    const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - Math.abs(x2 - x1) * .18;
    routeLine.setAttribute('d', `M${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`);
    const len = routeLine.getTotalLength();
    routeLine.style.setProperty('--len', len);
    routeLine.classList.remove('is-hidden', 'is-drawing');
    void routeLine.getBoundingClientRect();
    if (!reduce) routeLine.classList.add('is-drawing');
  };
  const activate = i => {
    if (i === active) return;
    wps.forEach((w, k) => {
      const on = k === i;
      w.classList.toggle('is-active', on);
      const card = w.querySelector('.wp__card');
      card.setAttribute('aria-hidden', on ? 'false' : 'true');
      card.querySelector('.wp__open').tabIndex = on ? 0 : -1;
    });
    active = i;
    if (i < 0) routeLine && routeLine.classList.add('is-hidden'); else drawRoute(i);
  };
  const stopTour = () => { touched = true; clearInterval(tour); tour = null; };

  wps.forEach((w, i) => {
    const mark = w.querySelector('.wp__mark');
    w.addEventListener('pointerenter', () => { stopTour(); activate(i); });
    mark.addEventListener('focus', () => { stopTour(); activate(i); });
  });
  if (sheet && wps.length) {
    sheet.addEventListener('keydown', e => { if (e.key === 'Escape') activate(-1); });
    addEventListener('resize', () => { if (active >= 0) drawRoute(active); });
    const startTour = () => {
      if (reduce || touched || tour || matchMedia('(max-width: 980px)').matches) return;
      let k = 0; activate(0);
      tour = setInterval(() => { k = (k + 1) % wps.length; activate(k); }, 3800);
    };
    setTimeout(startTour, reduce ? 0 : 1500);
    // pause the tour while the map is off screen
    new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) { clearInterval(tour); tour = null; }
      else if (!touched) startTour();
    }).observe(sheet);
  }

  /* ---------- gentle parallax of the terrain ---------- */
  const wrap = document.querySelector('.sheet__mapwrap');
  if (wrap && sheet && !reduce && matchMedia('(hover:hover)').matches) {
    sheet.addEventListener('pointermove', e => {
      const r = sheet.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
      wrap.style.transform = `translate(${(-dx * 14).toFixed(1)}px, ${(-dy * 10).toFixed(1)}px)`;
    });
    sheet.addEventListener('pointerleave', () => { wrap.style.transform = ''; });
  }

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
