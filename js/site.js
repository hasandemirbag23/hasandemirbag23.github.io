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
    // on a phone the same terrain is shown smaller, not zoomed in
    const sc = opt.scale / (w < 700 ? w * .72 : Math.max(w, 900));
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      // a ridge running diagonally gives the sheet a sense of terrain
      const ridge = .18 * Math.sin((i * cell * .6 + j * cell) / w * 2.2);
      field[j * cols + i] = noise(i * cell * sc, j * cell * sc) + ridge;
    }

    // km grid
    const g = gridOf(w, opt);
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

  function gridOf(w, opt) { return w < 700 ? Math.round(opt.grid * .75) : opt.grid; }

  const ticks = () => {
    const top = document.querySelector('.sheet__ticks--top');
    const left = document.querySelector('.sheet__ticks--left');
    const sheet = document.querySelector('.sheet');
    if (!top || !sheet) return;
    const r = sheet.getBoundingClientRect();
    top.innerHTML = '';
    const gs = gridOf(r.width, heroOpt);
    for (let x = gs, n = 0; x < r.width - 40; x += gs, n++) {
      const s = document.createElement('span'); s.style.left = (x - 20) + 'px';
      s.textContent = '39°' + String(8 + n).padStart(2, '0') + '′'; top.appendChild(s);
    }
    if (!left) return;
    left.innerHTML = '';
    for (let y = gs, n = 0; y < r.height - 40; y += gs, n++) {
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
  const goTo = el => {
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (el.classList.contains('op')) {
      el.classList.remove('is-arrived'); void el.offsetWidth; el.classList.add('is-arrived');
    }
    if (el.tabIndex < 0 && !/^(A|BUTTON|INPUT)$/.test(el.tagName)) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };

  /* ---------- smoke: soft noise sprites bloom out of the impact, cover the screen, then thin out ---------- */
  let sprites = null;
  const makeSprites = () => {
    const out = [], S = 160;
    const tones = [[52, 57, 51, 96, 102, 94], [70, 75, 68, 128, 133, 124], [150, 154, 144, 205, 208, 198], [176, 179, 170, 226, 228, 220]];
    tones.forEach((t, k) => {
      const c = document.createElement('canvas'); c.width = c.height = S;
      const g = c.getContext('2d'), img = g.createImageData(S, S), d = img.data;
      const nz = makeNoise(4100 + k * 131), sh = makeNoise(7300 + k * 57);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const dx = x / S * 2 - 1, dy = y / S * 2 - 1, r = Math.hypot(dx, dy), i = (y * S + x) * 4;
        if (r >= 1) { d[i + 3] = 0; continue; }
        const n = nz(x / 30 + k * 9, y / 30), m = sh(x / 22, y / 22 + k * 5);
        const a = Math.max(0, Math.min(1, (n - .2) * 2)) * Math.pow(1 - r, 1.35);
        d[i] = t[0] + (t[3] - t[0]) * m; d[i + 1] = t[1] + (t[4] - t[1]) * m; d[i + 2] = t[2] + (t[5] - t[2]) * m;
        d[i + 3] = a * 255;
      }
      g.putImageData(img, 0, 0); out.push(c);
    });
    return out;
  };

  /* smoke bursts out of the impact, flows to the right and becomes the dossier itself:
     the cloud stays, breathing, and the project is shown inside it */
  let cloud = null;
  const smokeInto = (sx, sy, op, trigger) => {
    sprites = sprites || makeSprites();
    cloud?.kill();
    const sr = sheetEl.getBoundingClientRect();
    const cx = sr.left + sx, cy = sr.top + sy;
    const panel = openDossier(op, trigger, sx, sy, true);
    dossier.classList.add('has-smoke');
    const pr = panel.getBoundingClientRect();
    const W = innerWidth, H = innerHeight, Q = .5, R = Math.hypot(W, H);
    const cv = document.createElement('canvas');
    cv.className = 'smoke'; cv.width = Math.ceil(W * Q); cv.height = Math.ceil(H * Q);
    document.body.appendChild(cv);
    const g = cv.getContext('2d');

    // soft dark bed under the text, edges feathered with a shadow blur
    const bed = document.createElement('canvas'); bed.width = cv.width; bed.height = cv.height;
    { const b = bed.getContext('2d'), m = 70 * Q, off = 10000;
      b.shadowColor = 'rgba(20,24,20,.93)'; b.shadowBlur = 80 * Q; b.shadowOffsetX = off;
      b.fillStyle = '#000';
      // where the panel meets the screen edge the cloud runs off-screen instead of thinning out
      const l = pr.left < 40 ? -200 : pr.left + 18, tp = pr.top < 40 ? -200 : pr.top + 18;
      const r = W - pr.right < 40 ? W + 200 : pr.right - 18, bt = H - pr.bottom < 40 ? H + 200 : pr.bottom - 18;
      for (let k = 0; k < 2; k++) b.fillRect(l * Q - off, tp * Q, (r - l) * Q, (bt - tp) * Q);
      void m; }

    const cols = Math.max(3, Math.round(pr.width / 120)), rows = Math.max(4, Math.round(pr.height / 120));
    const cw = pr.width / cols, ch = pr.height / rows, cell = Math.hypot(cw, ch);
    const parts = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const edge = i === 0 || j === 0 || i === cols - 1 || j === rows - 1;
      parts.push({
        ang: Math.random() * Math.PI * 2, burst: R * (.05 + Math.random() * .16),
        tx: pr.left + (i + .2 + Math.random() * .6) * cw, ty: pr.top + (j + .2 + Math.random() * .6) * ch,
        s0: R * (.03 + Math.random() * .03), s1: cell * (edge ? 2.1 : 1.8) * (1 + Math.random() * .35),
        rot: Math.random() * 6.28, vr: (Math.random() - .5) * .12,
        wob: Math.random() * 6.28, amp: 10 + Math.random() * 22, per: 3.5 + Math.random() * 3,
        spr: sprites[Math.random() < .78 ? (Math.random() * 2) | 0 : 2],
        go: .28 + Math.random() * .3, peak: edge ? .6 + Math.random() * .25 : .7 + Math.random() * .25,
      });
    }
    for (let i = 0; i < 10; i++) parts.push({
      ang: Math.random() * 6.28, burst: R * (.04 + Math.random() * .1), loose: true,
      s0: R * .04, s1: R * (.12 + Math.random() * .08), rot: Math.random() * 6.28, vr: (Math.random() - .5) * .6,
      spr: sprites[(Math.random() * 2) | 0], fade: .7 + Math.random() * .6, peak: .8,
    });
    const pcx = pr.left + pr.width / 2, pcy = pr.top + pr.height / 2;
    const T0 = performance.now(), REVEAL = 1.5;            // after every puff has reached its place
    let revealed = false, leaveAt = 0, raf = 0;
    const ease = (t, tau) => 1 - Math.exp(-t / tau);
    const smooth = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
    const frame = now => {
      const t = (now - T0) / 1000;
      const out = leaveAt ? smooth((now - leaveAt) / 900) : 0;
      if (leaveAt && out >= 1) { cv.remove(); cloud = null; return; }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      const bedA = smooth((t - .7) / .7) * (1 - out);
      if (bedA > 0) { g.globalAlpha = bedA; g.drawImage(bed, 0, 0); }
      g.setTransform(Q, 0, 0, Q, 0, 0);
      for (const p of parts) {
        const bx = cx + Math.cos(p.ang) * p.burst * ease(t, .22), by = cy + Math.sin(p.ang) * p.burst * ease(t, .22) - 40 * Math.min(t, 1.5);
        let x, y, size, a = p.peak * Math.min(1, t / .12);
        if (!p.loose) {
          const f = smooth((t - p.go) / .75);
          const wx = Math.sin(t * 6.28 / p.per + p.wob) * p.amp, wy = Math.cos(t * 6.28 / (p.per * 1.3) + p.wob) * p.amp * .7;
          x = bx + (p.tx + wx - bx) * f + Math.sin(t * 2.3 + p.wob) * 18 * (1 - f);
          y = by + (p.ty + wy - by) * f + Math.cos(t * 1.9 + p.wob) * 18 * (1 - f);
          size = (p.s0 + (p.s1 - p.s0) * smooth((t - .05) / .9)) * (1 + .05 * Math.sin(t * 1.3 + p.wob));
          x += (x - pcx) * .35 * out; y += (y - pcy) * .35 * out - 50 * out;
          size *= 1 + .4 * out; a *= 1 - out;
        } else {
          x = bx; y = by - 30 * t; size = p.s0 + (p.s1 - p.s0) * ease(t, .8);
          a *= 1 - smooth((t - p.fade) / .8);
        }
        if (a <= .01) continue;
        g.globalAlpha = a;
        g.save(); g.translate(x, y); g.rotate(p.rot + p.vr * t);
        g.drawImage(p.spr, -size / 2, -size / 2, size, size);
        g.restore();
      }
      g.globalAlpha = 1;
      if (t < .45) {
        const f = 1 - t / .45, fg = g.createRadialGradient(cx, cy, 0, cx, cy, 150 + t * 280);
        fg.addColorStop(0, `rgba(255,214,140,${.85 * f})`); fg.addColorStop(.4, `rgba(214,92,40,${.5 * f})`); fg.addColorStop(1, 'rgba(194,59,34,0)');
        g.globalCompositeOperation = 'lighter'; g.fillStyle = fg; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
      }
      if (!revealed && t >= REVEAL) { revealed = true; revealDossier(sx, sy); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    cloud = {
      leave() { if (!leaveAt) leaveAt = performance.now(); },
      kill() { cancelAnimationFrame(raf); cv.remove(); cloud = null; },
    };
  };

  /* ---------- project dossier: opens where the missile landed ---------- */
  const L = EN
    ? { close: 'Close', go: 'Go to the section on the page', file: 'FILE', media: 'Images' }
    : { close: 'Kapat', go: 'Sayfadaki bölüme git', file: 'DOSYA', media: 'Görseller' };
  let dossier = null, lastTrigger = null;
  const buildDossier = () => {
    const d = document.createElement('div');
    d.className = 'dossier'; d.hidden = true;
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'dossier-t');
    d.innerHTML = `<div class="dossier__scene" aria-hidden="true"></div>
      <div class="dossier__panel">
        <div class="dossier__head"><div><p class="dossier__kicker"></p><h2 class="dossier__title" id="dossier-t"></h2></div>
        <button type="button" class="dossier__close">${L.close}</button></div>
        <p class="dossier__what"></p>
        <div class="dossier__gallery" aria-label="${L.media}"><div class="dossier__stage"></div><p class="dossier__cap"></p><div class="dossier__thumbs" role="tablist"></div></div>
        <div class="dossier__text"></div>
        <div class="dossier__facts"></div>
        <div class="dossier__actions"></div>
      </div>`;
    document.body.appendChild(d);
    d.querySelector('.dossier__close').addEventListener('click', () => closeDossier());
    d.querySelector('.dossier__scene').addEventListener('click', () => closeDossier());
    d.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); closeDossier(); }
      if (e.key === 'Tab') {                                            // keep focus inside
        const f = [...d.querySelectorAll('button, a[href], video[controls]')].filter(n => n.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
        else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
      }
    });
    return d;
  };

  const slidesOf = op => {
    const out = [];
    op.querySelectorAll('.op__body figure').forEach(fig => {
      const cap = fig.querySelector('figcaption')?.textContent.trim() || '';
      const v = fig.querySelector('video');
      if (v) { out.push({ kind: 'video', src: v.getAttribute('src'), poster: v.getAttribute('poster'), label: v.getAttribute('aria-label') || cap, cap }); return; }
      const svg = fig.querySelector('svg');
      if (svg) { out.push({ kind: 'svg', node: svg, label: cap, cap }); return; }
      const imgs = fig.querySelectorAll('img');
      imgs.forEach(im => out.push({ kind: 'img', img: im, label: im.alt, cap: imgs.length > 1 ? im.alt : cap }));
    });
    return out;
  };

  const showSlide = (d, slides, i) => {
    const stage = d.querySelector('.dossier__stage'), s = slides[i];
    stage.querySelectorAll('video').forEach(v => v.pause());
    stage.replaceChildren();
    let node;
    if (s.kind === 'video') {
      node = document.createElement('video');
      Object.assign(node, { src: s.src, poster: s.poster || '', muted: true, loop: true, playsInline: true, autoplay: !reduce, controls: reduce });
      node.setAttribute('aria-label', s.label);
      if (!reduce) node.play().catch(() => {});
    } else if (s.kind === 'svg') {
      node = document.createElement('div'); node.className = 'route is-on dossier__svg';
      node.appendChild(s.node.cloneNode(true));
      node.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
      node.querySelector('svg').removeAttribute('aria-labelledby'); node.querySelector('svg').setAttribute('aria-label', s.label);
    } else {
      node = s.img.cloneNode(true); node.loading = 'eager';
      if (node.srcset) node.sizes = '(max-width: 980px) 100vw, 46rem';
    }
    stage.appendChild(node);
    const w = s.img ? +s.img.getAttribute('width') : 0, h = s.img ? +s.img.getAttribute('height') : 0;
    stage.classList.toggle('is-tall', !!(w && h && h > w));                // phone screenshots get a taller frame
    d.querySelector('.dossier__cap').textContent = s.cap;
    d.querySelectorAll('.dossier__thumbs button').forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
  };

  const fillDossier = (d, op, num) => {
    d.querySelector('.dossier__kicker').textContent = `${L.file} ${String(num).padStart(2, '0')}`;
    d.querySelector('.dossier__title').textContent = op.querySelector('.op__name').textContent;
    d.querySelector('.dossier__what').textContent = op.querySelector('.op__what')?.textContent || '';
    const slides = slidesOf(op), thumbs = d.querySelector('.dossier__thumbs');
    thumbs.replaceChildren(...slides.map((s, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', s.label);
      const src = s.kind === 'video' ? s.poster : s.kind === 'img' ? s.img.getAttribute('src') : null;
      if (src) { const im = new Image(); im.src = src; im.alt = ''; b.appendChild(im); } else b.textContent = '⌁';
      b.addEventListener('click', () => showSlide(d, slides, i));
      return b;
    }));
    thumbs.onkeydown = e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const bs = [...thumbs.children], i = bs.findIndex(b => b.getAttribute('aria-selected') === 'true');
      const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length;
      showSlide(d, slides, j); bs[j].focus(); e.preventDefault();
    };
    d.querySelector('.dossier__gallery').hidden = !slides.length;
    thumbs.hidden = slides.length < 2;
    if (slides.length) showSlide(d, slides, 0);
    d.querySelector('.dossier__text').replaceChildren(...[...op.querySelectorAll('.op__body > p')].map(p => p.cloneNode(true)));
    const facts = d.querySelector('.dossier__facts'); facts.replaceChildren();
    const meta = op.querySelector('.op__meta'), tags = op.querySelector('.tags');
    if (meta) facts.appendChild(meta.cloneNode(true));
    if (tags) facts.appendChild(tags.cloneNode(true));
    const acts = d.querySelector('.dossier__actions'); acts.replaceChildren();
    op.querySelectorAll('.op__file a.btn').forEach(a => acts.appendChild(a.cloneNode(true)));
    const go = document.createElement('a'); go.href = '#' + op.id; go.className = 'dossier__goto'; go.textContent = L.go;
    go.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); closeDossier(true); setTimeout(() => goTo(op), reduce ? 0 : 380); });
    acts.appendChild(go);
  };

  const zoomTo = (x, y) => {
    if (!sheetEl || x == null) return;
    const sr = sheetEl.getBoundingClientRect(), sc = dossier.querySelector('.dossier__scene').getBoundingClientRect();
    if (sc.width < 40) return;                                            // narrow screens: panel covers everything
    const tx = sc.left + sc.width / 2 - sr.left, ty = Math.min(sc.top + sc.height / 2, sr.bottom) - sr.top;
    const s = 1.9;
    sheetEl.style.setProperty('--zoom', `translate(${tx - s * x}px, ${ty - s * y}px) scale(${s})`);
    const sc2 = document.createElement('div'); sc2.className = 'scorch'; sc2.style.left = x + 'px'; sc2.style.top = y + 'px';
    fxLayer.appendChild(sc2); requestAnimationFrame(() => sc2.classList.add('is-on'));
    sheetEl.classList.add('is-zoomed');
  };

  const openDossier = (op, trigger, x, y, forming) => {
    dossier = dossier || buildDossier();
    lastTrigger = trigger;
    const num = [...document.querySelectorAll('.waypoints li')].findIndex(li => li.contains(trigger)) + 1;
    fillDossier(dossier, op, num || 1);
    dossier.hidden = false;
    document.documentElement.classList.add('has-dossier');
    dossier.querySelector('.dossier__panel').scrollTop = 0;
    // hide the panel at once (no fade from its last state), so it only ever appears once, at the end
    const pnl = dossier.querySelector('.dossier__panel');
    pnl.style.transition = 'none';
    dossier.classList.toggle('is-forming', !!forming);
    void pnl.offsetWidth;
    pnl.style.transition = '';
    if (!forming) zoomTo(x, y);
    requestAnimationFrame(() => { dossier.classList.add('is-open'); if (!forming) dossier.querySelector('.dossier__close').focus({ preventScroll: true }); });
    return dossier.querySelector('.dossier__panel');
  };

  const revealDossier = (x, y) => {
    if (!dossier || dossier.hidden || !dossier.classList.contains('is-forming')) return;
    dossier.classList.remove('is-forming');
    zoomTo(x, y);
    dossier.querySelector('.dossier__close').focus({ preventScroll: true });
  };

  const closeDossier = leaving => {
    if (!dossier || dossier.hidden) return;
    dossier.classList.remove('is-open', 'is-forming');
    cloud?.leave();
    setTimeout(() => dossier.classList.remove('has-smoke'), 450);
    dossier.querySelectorAll('video').forEach(v => v.pause());
    sheetEl?.classList.remove('is-zoomed');
    fxLayer?.querySelectorAll('.scorch').forEach(n => { n.classList.remove('is-on'); setTimeout(() => n.remove(), 700); });
    setTimeout(() => { dossier.hidden = true; document.documentElement.classList.remove('has-dossier'); }, reduce ? 0 : 420);
    if (!leaving) lastTrigger?.focus({ preventScroll: true });
  };

  /* ---------- clicking a map marker: a missile lands on it, then we go ---------- */
  const sheetEl = document.querySelector('.sheet');
  let fxLayer = null;
  if (sheetEl) { fxLayer = document.createElement('div'); fxLayer.className = 'sheet__fx'; sheetEl.appendChild(fxLayer); }
  let striking = false;
  const strike = (mark, done) => {
    const sr = sheetEl.getBoundingClientRect(), mr = mark.getBoundingClientRect();
    const x = mr.left + mr.width / 2 - sr.left, y = mr.top + mr.height / 2 - sr.top;
    const dx = Math.min(sr.width * .35, 420), dy = y + 120;          // comes in from upper right
    const ang = Math.atan2(dy, -dx) * 180 / Math.PI - 90;
    const fx = document.createElement('div');
    fx.className = 'strike'; fx.style.left = x + 'px'; fx.style.top = y + 'px';
    fx.innerHTML = '<span class="strike__trail"></span><svg class="strike__missile" viewBox="0 0 16 56" aria-hidden="true">'
      + '<path d="M8 56 C4 50 4 44 4 40 V8 H12 V40 C12 44 12 50 8 56Z" fill="#1B211C"/>'
      + '<path d="M8 56 C5.5 52 4.6 48 4.3 45 H11.7 C11.4 48 10.5 52 8 56Z" fill="#C23B22"/>'
      + '<path d="M4 8 L0 0 H4Z M12 8 L16 0 H12Z M6.5 8 H9.5 V0 H6.5Z" fill="#1B211C"/>'
      + '<path d="M5 8 Q8 0 11 8Z" fill="#C98A1B"/></svg>'
      + '<span class="strike__flash"></span><span class="strike__ring"></span><span class="strike__ring strike__ring--2"></span>';
    fxLayer.appendChild(fx);
    const body = fx.querySelector('.strike__missile'), trail = fx.querySelector('.strike__trail');
    const len = Math.hypot(dx, dy);
    body.style.rotate = ang + 'deg'; trail.style.rotate = ang + 'deg';
    const fall = 620;
    body.animate([{ translate: `${dx}px ${-dy}px` }, { translate: '0 0' }], { duration: fall, easing: 'cubic-bezier(.55,0,1,.6)', fill: 'forwards' });
    trail.animate([{ translate: `${dx}px ${-dy}px`, height: '0px', opacity: .7 },
                   { translate: '0 0', height: Math.min(len, 260) + 'px', opacity: .55 }],
                  { duration: fall, easing: 'cubic-bezier(.55,0,1,.6)', fill: 'forwards' });
    setTimeout(() => {
      fx.classList.add('is-hit');
      body.remove();
      trail.animate([{ opacity: .55 }, { opacity: 0 }], { duration: 500, fill: 'forwards' });
      mark.closest('li').classList.add('is-hit');
      sheetEl.animate([{ translate: '0 0' }, { translate: '-5px 3px' }, { translate: '4px -3px' }, { translate: '-2px 2px' }, { translate: '0 0' }],
                      { duration: 320, easing: 'ease-out' });
    }, fall);
    setTimeout(() => done(x, y), fall + 90);
    setTimeout(() => { fx.remove(); mark.closest('li').classList.remove('is-hit'); striking = false; }, fall + 1400);
  };

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const id = a.getAttribute('href').slice(1);
    const el = id ? document.getElementById(id) : document.body;
    if (!el) return;
    e.preventDefault();
    const mark = a.closest('.waypoints') && a.querySelector('.wp-mark');
    if (mark && sheetEl && !reduce && typeof sheetEl.animate === 'function') {
      if (striking) return;
      striking = true;
      strike(mark, (x, y) => (el.classList.contains('op') ? smokeInto(x, y, el, a) : goTo(el)));
    } else if (mark && el.classList.contains('op')) openDossier(el, a);
    else goTo(el);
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
