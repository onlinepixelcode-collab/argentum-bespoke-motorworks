/* Detailing page — Mud to Mirror (scroll-scrubbed layers) + Erase the Swirls (canvas) */
(function () {
  const { $, $$, RM } = window.AGUI;
  const esc = AGSVC.esc;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- packages (quote-only) ---------- */
  const S = AG.service('detailing');
  $('#detPk').innerHTML = S.packages.map((p, i) => `<article class="card">
    <span class="quote-note">0${i + 1} · ${p.days} day${p.days > 1 ? 's' : ''}</span>
    <h3>${esc(p.name)}</h3>
    <p class="price"><small>Price</small>Quoted after inspection</p>
    <ul class="list-check">${p.covers.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    <div class="row"><a class="btn btn--primary btn--sm" href="reserve.html?service=detailing&pkg=${p.id}" data-cursor="BOOK">Request this</a><button class="btn btn--sm" data-open-concierge="quote">Ask a question</button></div>
  </article>`).join('');

  /* =====================================================================
     MUD TO MIRROR
     ===================================================================== */
  const CH = [
    ['DIRTY', 'Every car arrives with a story.', 'Road film, brake dust and coastal grime baked onto the paint — the starting point for every detail.'],
    ['FOAM', 'Snow foam, never a sponge.', 'Thick foam dwells and softens the grit so it slides off the panel instead of being dragged across it.'],
    ['RINSE', 'Rinsed from the top down.', 'Water sheets away the foam and loosened dirt, roof to sills, without anything touching the paint.'],
    ['DECON', 'Iron fallout bleeds purple.', 'Chemical decon dissolves embedded brake dust, tar remover follows, and clay lifts what is left.'],
    ['CORRECT', 'Swirls polished out.', 'Machine correction under inspection lights brings back the depth that wash marks stole.'],
    ['PROTECT', 'Locked in for good.', 'Ceramic or film seals the finish you now see — the mirror you collect is the mirror you keep.'],
  ];
  const sec = $('#m2m');
  if (sec) {
    const stage = $('#m2mStage'), photo = $('.m2m__photo', stage), grime = $('.m2m__grime', stage), foam = $('.m2m__foam', stage), iron = $('.m2m__iron', stage);
    const car = $('.m2m__car', stage), water = $('.m2m__water', stage), haze = $('.m2m__haze', stage), gloss = $('.m2m__gloss', stage), sheen = $('.m2m__sheen', stage);
    const final = $('.m2m__final', sec);
    const text = $('#m2mText'), chBox = $('#m2mCh'), gWrap = $('#m2mGauge');
    gWrap.innerHTML = AGUI.gaugeSVG({ dots: false });
    text.innerHTML = CH.map((c, i) => `<div data-i="${i}"><h2>${c[1]}</h2><p>${c[2]}</p></div>`).join('');
    chBox.innerHTML = CH.map((c, i) => `<button type="button" data-i="${i}"><small>0${i + 1}</small>${c[0]}</button>`).join('');
    // car silhouette in image space (m3-front.jpg, 1350×1800), normalised
    const IMG_W = 1350, IMG_H = 1800, POS = [0.5, 0.45];
    const CAR = [[0.04, 0.37], [0.12, 0.31], [0.3, 0.27], [0.6, 0.215], [0.85, 0.185], [1, 0.175], [1, 0.84], [0.8, 0.84], [0.72, 0.77], [0.5, 0.735], [0.3, 0.705], [0.12, 0.665], [0.065, 0.625], [0.04, 0.5]];
    let map = null;
    const cover = () => { const b = stage.getBoundingClientRect(); const s = Math.max(b.width / IMG_W, b.height / IMG_H); const w = IMG_W * s, h = IMG_H * s; return { W: b.width, H: b.height, s, ox: (b.width - w) * POS[0], oy: (b.height - h) * POS[1], w, h }; };
    const P = (pt) => [map.ox + pt[0] * map.w, map.oy + pt[1] * map.h];
    const carPath = (ctx, d) => { ctx.beginPath(); CAR.forEach((p, i) => { const [x, y] = P(p); i ? ctx.lineTo(x * d, y * d) : ctx.moveTo(x * d, y * d); }); ctx.closePath(); };
    function paintGrime(c, d) {
      const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height);
      ctx.save(); carPath(ctx, d); ctx.clip();
      const [x0, y0] = P([0, 0.17]), [x1, y1] = P([1, 0.86]);
      const top = y0 * d, bot = y1 * d, L = x0 * d, R = x1 * d, Hh = bot - top;
      // road film
      let g = ctx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, 'rgba(118,104,86,.38)'); g.addColorStop(.6, 'rgba(98,84,66,.5)'); g.addColorStop(1, 'rgba(70,58,44,.72)');
      ctx.fillStyle = g; ctx.fillRect(L, top, R - L, Hh);
      // splatter, heavier low down
      for (let i = 0; i < 900; i++) {
        const t = Math.pow(Math.random(), .55); const y = top + Hh * t; const x = rnd(L, R); const r = rnd(1, 9) * d * (0.4 + t);
        ctx.fillStyle = `rgba(${60 + rnd(0, 40) | 0},${50 + rnd(0, 30) | 0},${36 + rnd(0, 20) | 0},${rnd(.12, .45) * t + .05})`;
        ctx.beginPath(); ctx.ellipse(x, y, r, r * rnd(.5, 1), rnd(0, 3), 0, 7); ctx.fill();
      }
      // drip streaks
      ctx.lineCap = 'round';
      for (let i = 0; i < 140; i++) { const x = rnd(L, R), y = top + Hh * rnd(.05, .7), l = rnd(20, 120) * d; ctx.strokeStyle = `rgba(80,66,50,${rnd(.08, .25)})`; ctx.lineWidth = rnd(1, 4) * d; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rnd(-4, 4) * d, y + l); ctx.stroke(); }
      // light dust speckle
      for (let i = 0; i < 2200; i++) { ctx.fillStyle = `rgba(215,200,175,${rnd(.08, .3)})`; ctx.fillRect(rnd(L, R), top + Hh * Math.random(), rnd(.6, 1.8) * d, rnd(.6, 1.8) * d); }
      ctx.restore();
    }
    function paintFoam(c, d) {
      const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height);
      ctx.save(); carPath(ctx, d); ctx.clip();
      const [x0, y0] = P([0, 0.17]), [x1, y1] = P([1, 0.86]); const top = y0 * d, bot = y1 * d, L = x0 * d, R = x1 * d, Hh = bot - top;
      ctx.fillStyle = 'rgba(244,246,249,.86)'; ctx.fillRect(L, top, R - L, Hh);
      for (let i = 0; i < 4200; i++) {
        const x = rnd(L, R), y = rnd(top, bot), r = rnd(2, 10) * d;
        const g = ctx.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r);
        g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.7, 'rgba(238,241,246,.45)'); g.addColorStop(1, 'rgba(210,216,226,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      }
      // bubble rims for texture
      ctx.strokeStyle = 'rgba(175,185,198,.22)'; ctx.lineWidth = .6 * d;
      for (let i = 0; i < 2600; i++) { const r = rnd(.8, 3.2) * d; ctx.beginPath(); ctx.arc(rnd(L, R), rnd(top, bot), r, 0, 7); ctx.stroke(); }
      ctx.restore();
      // drips under the sills
      ctx.fillStyle = 'rgba(245,247,250,.8)';
      for (let i = 0; i < 40; i++) { const t = rnd(.1, .9); const [x, y] = P([t, 0.705 + (t > .72 ? .1 : t * .04)]); const w = rnd(3, 8) * d; ctx.beginPath(); ctx.ellipse(x * d, y * d + rnd(4, 18) * d, w, w * rnd(1.4, 2.4), 0, 0, 7); ctx.fill(); }
    }
    function paintIron(c, d) {
      const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height);
      ctx.save(); carPath(ctx, d); ctx.clip();
      const [x0, y0] = P([0, 0.3]), [x1, y1] = P([1, 0.86]); const top = y0 * d, bot = y1 * d, L = x0 * d, R = x1 * d;
      for (let i = 0; i < 420; i++) {
        const t = Math.pow(Math.random(), .6); const x = rnd(L, R), y = top + (bot - top) * t, r = rnd(.8, 3.2) * d;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4); g.addColorStop(0, 'rgba(140,40,150,.7)'); g.addColorStop(.5, 'rgba(120,30,140,.28)'); g.addColorStop(1, 'rgba(120,30,140,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, 7); ctx.fill();
        if (Math.random() < .45) { ctx.strokeStyle = 'rgba(130,35,145,.22)'; ctx.lineWidth = r * .6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + rnd(10, 50) * d); ctx.stroke(); }
      }
      ctx.restore();
    }
    function layout() {
      map = cover();
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      [grime, foam, iron].forEach((c) => { c.width = Math.round(map.W * d); c.height = Math.round(map.H * d); });
      paintGrime(grime, d); paintFoam(foam, d); paintIron(iron, d);
      car.style.clipPath = 'polygon(' + CAR.map((p) => { const [x, y] = P(p); return `${x.toFixed(1)}px ${y.toFixed(1)}px`; }).join(',') + ')';
      setP(lastP);
    }
    const mask = (el, a, b) => { const v = `linear-gradient(180deg, transparent ${a}%, #000 ${a + 8}%, #000 ${b}%, transparent ${b + 8}%)`; el.style.webkitMaskImage = v; el.style.maskImage = v; };
    let lastP = 0, lastCh = -1;
    function setP(p) {
      lastP = p; const c = p * 6;
      const rinse = ss(1.95, 2.9, c);
      const dirt = 1 - rinse;
      const corr = ss(4, 5, c);
      photo.style.filter = `saturate(${(1 - .5 * dirt + .14 * corr).toFixed(3)}) brightness(${(1 - .2 * dirt + .05 * corr).toFixed(3)}) contrast(${(1 - .12 * dirt + .1 * corr).toFixed(3)}) sepia(${(.28 * dirt).toFixed(3)})`;
      // grime washes off top→bottom with the rinse front
      grime.style.opacity = dirt > 0.001 ? 1 : 0; mask(grime, rinse * 120 - 12, 200);
      // foam builds top→bottom, then rinses top→bottom
      const fin = ss(0.9, 1.75, c); foam.style.opacity = fin > 0 && rinse < 1 ? 1 : 0;
      mask(foam, ss(2.0, 2.95, c) * 120 - 12, fin * 112 - 8);
      foam.style.transform = `translateY(${(ss(1.2, 2.9, c) * 2).toFixed(2)}%)`;
      // water sheeting
      const w = ss(1.85, 2.15, c) * (1 - ss(3.0, 3.35, c)) + ss(3.55, 3.75, c) * (1 - ss(3.85, 4.05, c)) * .7;
      water.style.opacity = w.toFixed(3); water.style.backgroundPosition = `0 0, 0 ${(-p * 900).toFixed(1)}%`;
      // iron fallout bleeding purple, then rinsed
      iron.style.opacity = (ss(3.05, 3.45, c) * (1 - ss(3.6, 3.95, c))).toFixed(3);
      // haze before correction, removed behind the polishing light
      const gx = -30 + corr * 150;
      haze.style.opacity = (ss(2.6, 3, c) * (1 - corr) * .9).toFixed(3);
      gloss.style.opacity = (ss(3.95, 4.1, c) * (1 - ss(4.9, 5.05, c))).toFixed(3); gloss.style.setProperty('--gx', gx.toFixed(1));
      const pr = ss(5, 5.85, c);
      sheen.style.opacity = (ss(4.95, 5.1, c) * (1 - ss(5.85, 6, c) * .6)).toFixed(3); sheen.style.setProperty('--sx', (-30 + pr * 150).toFixed(1));
      final.style.opacity = ss(5.5, 5.95, c).toFixed(3); final.style.transform = `translateY(${((1 - ss(5.5, 5.95, c)) * 30).toFixed(1)}px)`;
      const ci = Math.min(5, Math.floor(c));
      if (ci !== lastCh) { lastCh = ci; $$('[data-i]', text).forEach((el) => el.classList.toggle('is-on', +el.dataset.i === ci)); }
      $$('button', chBox).forEach((b, i) => { b.classList.toggle('is-on', i === ci); b.style.setProperty('--f', clamp(c - i).toFixed(3)); b.setAttribute('aria-pressed', i === ci); });
      AGUI.setGauge(gWrap, p);
    }
    const scrollFor = (i) => { const top = sec.getBoundingClientRect().top + scrollY; const span = sec.offsetHeight - innerHeight; return top + span * ((i + .55) / 6); };
    chBox.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i;
      if (sec.classList.contains('is-static')) { setP((i + .9) / 6); return; }
      if (window.__lenis) __lenis.scrollTo(scrollFor(i), { duration: 1.6 }); else window.scrollTo({ top: scrollFor(i), behavior: 'smooth' });
    });
    if (RM) {
      // Reduced motion: no scroll-scrub; chapters are chosen with the buttons
      sec.classList.add('is-static');
      layout(); setP(.9 / 6);
    } else {
      layout();
      const onScroll = () => { const r = sec.getBoundingClientRect(); const span = sec.offsetHeight - innerHeight; setP(clamp(-r.top / span)); document.body.classList.toggle('m2m-on', r.top < innerHeight * .5 && r.bottom > innerHeight * .5); };
      addEventListener('scroll', onScroll, { passive: true }); onScroll();
    }
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 150); });
    if (photo.complete) layout(); else photo.addEventListener('load', layout);
  }

  /* =====================================================================
     ERASE THE SWIRLS
     ===================================================================== */
  const box = $('#sw'); if (!box) return;
  const cv = $('canvas', box), ctx = cv.getContext('2d'), pad = $('.sw__pad', box), pctEl = $('#swPct'), bar = $('.sw__bar', box);
  const GX = 48, GY = 30;
  let W = 0, H = 0, dpr = 1, weights, clean, total = 0, light = [0.6, 0.56], down = false, lastPt = null, autoRun = null, done = false;
  function gen() {
    const b = box.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = b.width; H = b.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
    weights = new Float32Array(GX * GY); clean = new Float32Array(GX * GY); total = 0; done = false;
    box.classList.remove('is-done'); cv.style.opacity = 1;
    const cx = W * light[0], cy = H * light[1], maxR = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
    const n = Math.round(Math.min(3200, W * H / 170));
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const r = maxR * .8 * Math.pow(Math.random(), .9) + 6; const th = Math.random() * Math.PI * 2;
      const span = rnd(.04, .22) * Math.min(1, 140 / r + .15);
      const fall = Math.exp(-r / (Math.min(W, H) * .42));
      const a = .04 + .5 * fall * rnd(.4, 1);
      ctx.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`; ctx.lineWidth = rnd(.35, .9);
      ctx.beginPath(); ctx.arc(cx, cy, r, th, th + span); ctx.stroke();
      const mx = cx + Math.cos(th + span / 2) * r, my = cy + Math.sin(th + span / 2) * r;
      if (mx >= 0 && mx < W && my >= 0 && my < H) { const k = (my / H * GY | 0) * GX + (mx / W * GX | 0); weights[k] += a * span * r; }
    }
    // a few random deep scratches
    for (let i = 0; i < 14; i++) { const x = rnd(0, W), y = rnd(0, H), l = rnd(20, 90), an = rnd(0, Math.PI); ctx.strokeStyle = `rgba(255,255,255,${rnd(.08, .2)})`; ctx.lineWidth = rnd(.4, .8); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); ctx.stroke(); const k = (y / H * GY | 0) * GX + (x / W * GX | 0); if (k >= 0 && k < weights.length) weights[k] += 6; }
    for (let i = 0; i < weights.length; i++) total += weights[i];
    box.style.setProperty('--lx', light[0] * 100 + '%'); box.style.setProperty('--ly', light[1] * 100 + '%');
    update();
  }
  const brushR = () => Math.max(34, Math.min(W, H) * .1);
  function stamp(x, y) {
    const R = brushR();
    ctx.globalCompositeOperation = 'destination-out';
    const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.6, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    const cw = W / GX, ch = H / GY;
    const x0 = Math.max(0, (x - R) / cw | 0), x1 = Math.min(GX - 1, (x + R) / cw | 0), y0 = Math.max(0, (y - R) / ch | 0), y1 = Math.min(GY - 1, (y + R) / ch | 0);
    for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) { const d = Math.hypot((gx + .5) * cw - x, (gy + .5) * ch - y) / R; if (d < 1) { const k = gy * GX + gx; clean[k] = Math.min(1, clean[k] + (1 - d) * .42); } }
  }
  function stroke(a, b) { const dist = Math.hypot(b[0] - a[0], b[1] - a[1]); const steps = Math.max(1, Math.ceil(dist / (brushR() * .3))); for (let i = 1; i <= steps; i++) stamp(a[0] + (b[0] - a[0]) * i / steps, a[1] + (b[1] - a[1]) * i / steps); }
  function pct() { let s = 0; for (let i = 0; i < weights.length; i++) s += weights[i] * clean[i]; return total ? s / total : 0; }
  function update() {
    const p = Math.round(pct() * 100); const shown = Math.min(100, p >= 96 ? 100 : p);
    pctEl.textContent = shown; bar.style.setProperty('--p', shown);
    if (shown >= 100 && !done) { done = true; cv.style.opacity = 0; box.classList.add('is-done'); }
  }
  const pt = (e) => { const b = box.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  box.addEventListener('pointerdown', (e) => { if (autoRun) return; down = true; box.setPointerCapture(e.pointerId); lastPt = pt(e); stamp(...lastPt); box.classList.add('is-active'); update(); movePad(lastPt); });
  box.addEventListener('pointermove', (e) => { const p = pt(e); movePad(p); if (!down) return; stroke(lastPt, p); lastPt = p; update(); });
  const end = () => { down = false; box.classList.remove('is-active'); };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  box.addEventListener('pointerenter', () => box.classList.add('is-hover'));
  function movePad(p) { pad.style.transform = `translate(${p[0]}px, ${p[1]}px)`; pad.style.left = 0; pad.style.top = 0; }
  $('#swAuto').addEventListener('click', () => {
    if (autoRun) return;
    if (RM) { for (let k = 0; k < clean.length; k++) clean[k] = 1; ctx.clearRect(0, 0, W, H); update(); return; }
    // serpentine polishing passes, like a real machine pattern
    const R = brushR(), rows = Math.ceil(H / (R * 1.1)) + 1, path = [];
    for (let r = 0; r < rows; r++) { const y = r * R * 1.1; path.push(r % 2 ? [W + R, y] : [-R, y], r % 2 ? [-R, y] : [W + R, y]); }
    const total = 3400, t0 = performance.now(); let prev = path[0]; box.classList.add('is-active');
    const segLen = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])); const L = segLen.reduce((a, b) => a + b, 0);
    const at = (d) => { for (let i = 0; i < segLen.length; i++) { if (d <= segLen[i]) { const t = d / segLen[i]; return [path[i][0] + (path[i + 1][0] - path[i][0]) * t, path[i][1] + (path[i + 1][1] - path[i][1]) * t]; } d -= segLen[i]; } return path[path.length - 1]; };
    const tick = (t) => { const k = Math.min(1, (t - t0) / total); const p = at(L * k); stroke(prev, p); prev = p; movePad(p); update(); if (k < 1) autoRun = requestAnimationFrame(tick); else { autoRun = null; box.classList.remove('is-active'); for (let i = 0; i < clean.length; i++) clean[i] = 1; update(); } };
    autoRun = requestAnimationFrame(tick);
  });
  $('#swReset').addEventListener('click', () => { if (autoRun) { cancelAnimationFrame(autoRun); autoRun = null; } gen(); });
  let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (!autoRun) gen(); }, 150); }).observe(box);
  gen();
})();
