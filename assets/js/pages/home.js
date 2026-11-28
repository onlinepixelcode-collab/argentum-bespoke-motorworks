/* Homepage — Glass Studio direction */
(function () {
  const { $, $$, RM, I } = window.AGUI;
  const H = AG.fmt;
  const P = (n) => `assets/photo/${n}.jpg`;
  const arrow = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const G = () => window.gsap && window.ScrollTrigger && !RM;
  if (G()) gsap.registerPlugin(ScrollTrigger);

  /* ---------- hero ---------- */
  const word = $('#hxWord');
  word.innerHTML = word.textContent.split('').map((c) => `<span>${c}</span>`).join('');
  function heroIn() {
    if (!G()) return;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hx__img, .hx__refl', { opacity: 0, duration: 1.4, ease: 'power2.out' }, 0.15)
      .from('#hxWord span', { yPercent: 110, opacity: 0, duration: 1.6, stagger: 0.05 }, 0.2)
      .from('.hx__stat', { x: 40, opacity: 0, duration: 1.2, stagger: 0.12 }, 1.0)
      .from('.hx__light', { opacity: 0, duration: 1.4 }, 0.4);
    gsap.to('#hxWord', { yPercent: -40, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hx', start: 'top top', end: 'bottom top', scrub: true } });
  }
  document.addEventListener('ag:ready', heroIn, { once: true });

  /* ---------- partners ---------- */
  const partner = (n) => `<span class="partner"><span class="badge-round">${n.split(' ').map((w) => w[0]).join('').slice(0, 3)}</span>${n}</span>`;
  const plist = [...AG.BIZ.partners, '1-year warranty', ...AG.BIZ.partners, 'Courtesy car · no deposit'];
  if ($('#partners')) { $('#partners').innerHTML = plist.map(partner).join(''); $('#partners2').innerHTML = plist.map(partner).join(''); }

  /* ---------- statement: words light up as you scroll ---------- */
  const big = $('#stBig') || document.createElement('div');
  const wrapWords = (el) => { [...el.childNodes].forEach((n) => { if (n.nodeType === 3) { const f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach((w) => { if (!w.trim()) { f.appendChild(document.createTextNode(w)); return; } const s = document.createElement('span'); s.className = 'w'; s.textContent = w; f.appendChild(s); }); n.replaceWith(f); } else if (n.nodeType === 1) wrapWords(n); }); };
  wrapWords(big);
  const words = $$('.w', big);
  if (G()) {
    if (document.querySelector('.st')) ScrollTrigger.create({ trigger: '.st', start: 'top 70%', end: 'bottom 60%', scrub: true, onUpdate: (st) => { const k = Math.round(st.progress * words.length * 1.2); words.forEach((w, i) => w.style.opacity = i < k ? 1 : 0.14); } });
  } else words.forEach((w) => w.style.opacity = 1);

  /* ---------- approach: stacked cards — each card sinks back as the next slides over it ---------- */
  function stackFX() {
    if (!G()) return;
    const cards = gsap.utils.toArray(".stk__card");
    cards.forEach((card, i) => {
      const bg = card.querySelector(".stk__bg");
      gsap.fromTo(bg, { scale: 1.18 }, { scale: 1.02, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "top 12px", scrub: true } });
      const inner = card.querySelector(".stk__panel, .stk__l");
      if (inner) gsap.fromTo(inner, { y: 90, opacity: 0 }, { y: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: card, start: "top 75%", end: "top 15%", scrub: true } });
      const next = cards[i + 1]; if (!next) return;
      gsap.fromTo(card, { scale: 1, filter: "brightness(1)", borderRadius: 34 }, { scale: 0.9, filter: "brightness(0.82)", borderRadius: 44, ease: "none", scrollTrigger: { trigger: next, start: "top bottom", end: "top 12px", scrub: true } });
    });
  }
  document.addEventListener("ag:ready", stackFX, { once: true });

  /* ---------- services: pinned studio index ---------- */
  const SV = [
    { id: 'ppf', name: 'Paint protection', em: 'film', img: 'matte-headlight', pkg: 'ppf-quarter' },
    { id: 'ceramic', name: 'Ceramic', em: 'coating', img: 'beading-black', pkg: 'cer-deluxe' },
    { id: 'detailing', name: 'Detailing', em: '& correction', img: 'foam-x6', pkg: 'det-correction' },
    { id: 'wrap', name: 'Vinyl', em: 'wraps', img: 'matte-led', pkg: 'wrap-premium' },
    { id: 'aesthetics', name: 'Lighting', em: '& glass', img: 'headlight-halo', pkg: 'aes-smoked', also: 'aes-glass', blurb: 'Medium smoked lights, hydrophobic glass coating and lens protection — the details that finish a build.', tag: 'The finishing details' },
    { id: 'aesthetics', name: 'Interior', em: 'care', img: 'interior-tan', pkg: 'aes-leather', blurb: 'Leather and plastics coating that keeps cabins rich, supple and easy to clean for the long haul.', tag: 'Cabin protection' },
  ];
  const svFrom = (s) => { if (s.id === 'aesthetics') return AG.pkg(s.pkg).price.all; return AG.minPrice(AG.service(s.id)); };
  const svHTML = (s, i) => {
    const sv = AG.service(s.id), pk = AG.pkg(s.pkg) || {}, extra = s.also ? (AG.pkg(s.also) || {}).covers || [] : [];
    const inc = [...(pk.covers || []), ...extra].slice(0, 4);
    const from = svFrom(s);
    return `<div class="in"><span class="svx__tag">${s.tag || sv.tag}</span><p>${s.blurb || sv.blurb}</p>
      <ul class="svx__inc">${inc.map((c) => `<li>${c}</li>`).join('')}</ul>
      <div class="svx__foot"><div class="svx__meta"><div><small>From</small><b>${from ? H(from) : 'Quoted'}</b></div><div><small>In studio</small><b>${pk.days || 1} day${(pk.days || 1) > 1 ? 's' : ''}</b></div></div>
      <div class="svx__acts"><a class="btn" href="${sv.slug}">Explore</a><a class="btn btn--primary" href="reserve.html?service=${s.id}&pkg=${s.pkg}">Book</a></div></div></div>`;
  };
  $('#svList').innerHTML = SV.map((s, i) => `<li><button type="button" class="svx__row" role="tab" data-i="${i}" aria-selected="false"><span>0${i + 1}</span><b>${s.name} <em>${s.em}</em></b><small>${svFrom(s) ? 'from ' + H(svFrom(s)) : 'Quoted'}</small><i></i></button></li>`).join('');
  $('#svPics').innerHTML = SV.map((s, i) => `<img src="${P(s.img)}" alt="${s.name} ${s.em}" loading="lazy" data-i="${i}">`).join('');
  let svCur = -1;
  const setSv = (i) => {
    if (i === svCur) return; svCur = i;
    $$('.svx__row').forEach((el, k) => { el.classList.toggle('is-on', k === i); el.setAttribute('aria-selected', k === i); if (k !== i) el.style.setProperty('--f', k < i ? 1 : 0); });
    $$('#svPics img').forEach((el, k) => el.classList.toggle('is-on', k === i));
    $('#svN').textContent = '0' + (i + 1);
    $('#svCard').innerHTML = svHTML(SV[i], i);
  };
  setSv(0);
  let svST = null;
  $('#svList').addEventListener('click', (e) => {
    const b = e.target.closest('.svx__row'); if (!b) return; const i = +b.dataset.i;
    if (svST && window.__lenis) { const y = svST.start + (svST.end - svST.start) * ((i + 0.5) / SV.length); window.__lenis.scrollTo(y, { duration: 1 }); } else setSv(i);
  });
  $('#svList').addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return; e.preventDefault();
    const bs = $$('.svx__row'); const k = (bs.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length; bs[k].focus(); bs[k].click();
  });
  document.addEventListener('ag:ready', () => {
    if (!window.gsap || !window.ScrollTrigger || window.AGUI?.RM) return;
    gsap.matchMedia().add('(min-width: 901px)', () => {
      svST = ScrollTrigger.create({ trigger: '.svx', start: 'top top', end: () => '+=' + innerHeight * 3, pin: '.svx', anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: (st) => { const p = st.progress * SV.length; const i = Math.min(SV.length - 1, Math.floor(p)); setSv(i); const r = $$('.svx__row')[i]; if (r) r.style.setProperty('--f', Math.min(1, p - i)); } });
      return () => { svST = null; };
    });
  }, { once: true });

  /* ---------- marque: words rise in, then the line zooms through the screen ---------- */
  if (G() && document.querySelector('.tr--zoom')) {
    const words = document.querySelectorAll('.tr__w');
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#tr', start: 'top top', end: '+=170%', pin: true, scrub: 0.8, anticipatePin: 1 } });
    tl.fromTo('.tr__lbl', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' }, 0)
      .fromTo(words, { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.07, duration: 0.35, ease: 'power3.out' }, 0.05)
      .to({}, { duration: 0.25 })
      .to('.tr__lbl', { opacity: 0, duration: 0.15 }, '>-0.05')
      .to('.tr__txt', { scale: 16, duration: 1, ease: 'power2.in' }, '<')
      .to('.tr__txt', { opacity: 0, duration: 0.25, ease: 'none' }, '>-0.3');
  }

  /* ---------- finishes gallery (illustrative photography) ---------- */
  const GAL = [
    ['fin-headlight', 'Optics & lenses', 'Headlight PPF · smoked lights'],
    ['fin-huracan', 'Supercars', 'Full-body PPF · film ceramic'],
    ['fin-964-paint', 'Paint correction', 'Multi-stage polish · ceramic'],
    ['fin-orange-side', 'Colour & gloss', 'Gloss PPF · colour-change vinyl'],
    ['porsche-rain', 'Ceramic beading', 'Diamond ceramic · glass coating'],
    ['fin-white-night', 'Pearl & white', 'Stealth PPF · satin finishes'],
  ];
  $('#galTrack').insertAdjacentHTML('beforeend', GAL.map((g, i) => `<a class="gal__card" href="services.html"><span class="gal__ph"><img src="${P(g[0])}" alt="${g[1]} — illustrative photography" loading="lazy"><em>0${i + 1}</em><i><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></span><span class="gal__cap"><b>${g[1]}</b><span>${g[2]}</span></span><span class="gal__tag">Illustrative photography</span></a>`).join(''));
  // drag to scroll
  (() => { const t = $('#galTrack'); let down = false, x0 = 0, s0 = 0; t.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; x0 = e.clientX; s0 = t.scrollLeft; t.style.scrollSnapType = 'none'; }); addEventListener('pointerup', () => { down = false; t.style.scrollSnapType = ''; }); t.addEventListener('pointermove', (e) => { if (down) t.scrollLeft = s0 - (e.clientX - x0); }); t.addEventListener('click', (e) => { if (Math.abs(t.scrollLeft - s0) > 6) e.preventDefault(); }, true); })();

  /* ---------- prices ---------- */
  const PX = [['ceramic', 'cer-deluxe', 'Ceramic coating'], ['ppf', 'ppf-quarter', 'Paint protection film'], ['wrap', 'wrap-premium', 'Premium vinyl wrap'], ['aesthetics', 'aes-glass', 'Glass & lights']];
  $('#px').innerHTML = PX.map(([s, p, n]) => { const pk = AG.pkg(p); return `<a class="card card--link" href="${AG.service(s).slug}"><span class="label label--plain muted">${AG.service(s).tag}</span><h3>${n}</h3><p class="small mb-0">${pk.covers.slice(0, 2).join(' · ')}</p><span class="price"><small>From</small>${H(AG.priceOf(pk, 'hatch'))}</span></a>`; }).join('');

  /* ---------- courtesy switch ---------- */
  const picks = ['cla', 'corolla', 'baleno-a', 'swift'].map((id) => AG.FLEET.find((f) => f.id === id)).filter(Boolean);
  const setCar = (c) => {
    const img = $('#ctImg'); img.style.opacity = 0; img.style.transform = 'scale(1.04)';
    setTimeout(() => { img.src = c.img; img.alt = c.name + ' courtesy car'; img.style.opacity = 1; img.style.transform = 'none'; }, 250);
    $('#ctPrice').innerHTML = `${c.name} · from <b>${H(c.rate)}</b>/day excl. VAT`;
    $$('#ctSwitch .chip').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === c.id));
  };
  $('#ctSwitch').innerHTML = picks.map((c) => `<button class="chip" data-id="${c.id}" aria-pressed="false">${c.name.replace(/ (Auto|Manual)$/, '')}</button>`).join('');
  $$('#ctSwitch .chip').forEach((b) => b.addEventListener('click', () => setCar(picks.find((c) => c.id === b.dataset.id))));
  if (picks[0]) setCar(picks[0]);

  /* ---------- more scroll choreography ---------- */
  function scrollFX() {
    if (!G()) return;
    const mm = gsap.matchMedia();
    // gallery: pin and slide the cards left as you scroll down (tablet + desktop)
    mm.add("(min-width: 761px)", () => {
      const sec = document.querySelector(".gal"), track = $("#galTrack");
      track.classList.add("is-pinned");
      const dist = () => { const cs = track.querySelectorAll(".gal__card"), last = cs[cs.length - 1]; const end = last ? last.offsetLeft + last.offsetWidth + parseFloat(getComputedStyle(track).paddingRight || 0) : track.scrollWidth; return Math.max(0, end - innerWidth); };
      const tw = gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: sec, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1, onUpdate: (st) => { const n = GAL.length, k = Math.min(n, 1 + Math.floor(st.progress * n)); const b = $("#galBar"), c = $("#galN"); if (b) b.style.width = (16 + st.progress * 84) + "%"; if (c) c.textContent = "0" + k; } } });
      gsap.utils.toArray(".gal__card").forEach((c, i) => gsap.fromTo(c.querySelector("img"), { scale: 1.22, xPercent: 6 }, { scale: 1.04, xPercent: -6, ease: "none", scrollTrigger: { trigger: sec, start: "top top", end: () => "+=" + dist(), scrub: true } }));
      return () => track.classList.remove("is-pinned");
    });
    const scrubIn = (el, from, to, opts = {}) => gsap.fromTo(el, from, { ...to, ease: "none", scrollTrigger: { trigger: opts.trigger || el, start: opts.start || "top bottom", end: opts.end || "top 30%", scrub: true } });
    // framed sections grow into place
    [".cfgT__frame", ".rvx__frame", ".fin"].forEach((s) => { const el = document.querySelector(s); if (el) scrubIn(el, { scale: 0.88, borderRadius: 64, opacity: 0.6 }, { scale: 1, borderRadius: 34, opacity: 1 }); });
    // configurator image slow zoom-out + text drift
    if (document.querySelector(".cfgT")) scrubIn(".cfgT__word", { xPercent: 20 }, { xPercent: -10 }, { trigger: ".cfgT", end: "bottom top" });
    // cohesion: clip reveal on the photo
    scrubIn(".co__img", { clipPath: "inset(18% 22% 18% 0% round 30px)" }, { clipPath: "inset(0% 0% 0% 0% round 30px)" }, { end: "top 25%" });
    // prices: cards rise in sequence
    gsap.utils.toArray("#px .card").forEach((c, i) => scrubIn(c, { y: 120 + i * 40, rotateX: 18, opacity: 0 }, { y: 0, rotateX: 0, opacity: 1 }, { trigger: "#px", start: "top bottom", end: "top 45%" }));
    // courtesy: the car drives in
    scrubIn("#ctStage", { scale: 0.92, opacity: 0.4 }, { scale: 1, opacity: 1 }, { trigger: ".ct", start: "top 85%", end: "top 30%" });
    // reviews: stars & cards float up
    gsap.utils.toArray(".rvx__card").forEach((c, i) => scrubIn(c, { x: 80 + i * 30, opacity: 0 }, { x: 0, opacity: 1 }, { trigger: ".rvx", start: "top 80%", end: "top 20%" }));
    // final: background parallax already; headline scales down to rest
    scrubIn(".fin .display", { scale: 1.15, letterSpacing: "0.02em" }, { scale: 1, letterSpacing: "-0.035em" }, { trigger: ".fin", end: "center center" });
    AGUI.refreshScroll && AGUI.refreshScroll();
  }
  document.addEventListener("ag:ready", scrollFX, { once: true });
})();

/* header switches to light glass while it sits over a light section */
(() => {
  const hdr = () => document.querySelector('.hdr');
  const lights = () => document.querySelectorAll('[data-light]');
  let raf = 0;
  const check = () => {
    raf = 0; const h = hdr(); if (!h) return;
    const y = h.getBoundingClientRect().top + h.offsetHeight / 2;
    const on = [...lights()].some((s) => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
    h.classList.toggle('on-light', false); void on; // sections now follow the theme
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(check); }, { passive: true });
  addEventListener('ag:ready', check); setTimeout(check, 800);
})();

/* about: words light up as you scroll */
(() => {
  const el = document.getElementById('abTxt'); if (!el) return;
  const hot = ['paint', 'protection', 'film,', 'ceramic', 'coatings', 'vinyl', 'wraps.'];
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w${hot.includes(w) ? ' o' : ''}">${w}</span>`).join(' ');
  const go = () => {
    const words = el.querySelectorAll('.w');
    if (!window.gsap || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) { words.forEach((w) => (w.style.opacity = 1)); return; }
    gsap.to(words, { opacity: 1, stagger: 0.06, ease: 'none', scrollTrigger: { trigger: '.ab', start: 'top 70%', end: 'bottom 70%', scrub: true } });
    window.AGUI && AGUI.refreshScroll && AGUI.refreshScroll();
  };
  if (window.__agReady) go(); else document.addEventListener('ag:ready', go, { once: true });
})();

/* welcome: protection films drop in, then hover; stack tilts with the pointer */
(() => {
  const scene = document.getElementById('wlScene'), stack = document.getElementById('wlStack'); if (!scene || !stack) return;
  const films = stack.querySelectorAll('.wl__film');
  const N = 16; films.forEach((f) => { const w = document.createElement('div'); w.className = 'wl__wave'; w.style.setProperty('--n', N); w.innerHTML = Array.from({ length: N }, (_, i) => `<span style="--i:${i}"></span>`).join(''); f.prepend(w); });
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const settle = () => films.forEach((f) => f.classList.add('is-float'));
  const go = () => {
    if (RM || !window.gsap || !window.ScrollTrigger) { settle(); return; }
    gsap.set(films, { '--fz': 140, opacity: 0 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.wl', start: 'top 75%', end: 'top 15%', scrub: 0.8 }, onComplete: settle });
    tl.to(films[0], { '--fz': 0, opacity: 1, ease: 'power3.out', duration: 1 }, 0)
      .to(films[1], { '--fz': 0, opacity: 1, ease: 'power3.out', duration: 1 }, 0.35);
    ScrollTrigger.create({ trigger: '.wl', start: 'top 15%', onEnter: settle });
    window.AGUI && AGUI.refreshScroll && AGUI.refreshScroll();
  };
  if (window.__agReady) go(); else document.addEventListener('ag:ready', go, { once: true });
  if (!RM && matchMedia('(pointer: fine)').matches) {
    scene.addEventListener('pointermove', (e) => { const r = scene.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; stack.classList.add('is-tilt'); stack.style.setProperty('--tx', (-y * 10).toFixed(2) + 'deg'); stack.style.setProperty('--ty', (x * 12).toFixed(2) + 'deg'); });
    scene.addEventListener('pointerleave', () => { stack.style.setProperty('--tx', '0deg'); stack.style.setProperty('--ty', '0deg'); });
  }
})();

/* approach cards: progress rail, photo caption and "next step" line */
(() => {
  const cards = [...document.querySelectorAll('.stk__card:not(.stk__card--intro)')]; if (!cards.length) return;
  const names = cards.map((c) => (c.querySelector('.stk__t') || {}).textContent?.replace(/\.$/, '') || '');
  const time = ['Every car', 'Every car', 'As needed', 'PPF · ceramic', '1-yr warranty'];
  cards.forEach((c, i) => {
    const panel = c.querySelector('.stk__panel'); if (!panel || panel.querySelector('.stk__rail')) return;
    const rail = document.createElement('div'); rail.className = 'stk__rail'; rail.setAttribute('aria-hidden', 'true');
    rail.innerHTML = cards.map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'on' : ''}"></i>`).join('');
    panel.prepend(rail);
    const step = panel.querySelector('.stk__step');
    if (step) { const meta = document.createElement('div'); meta.className = 'stk__meta'; step.replaceWith(meta); meta.appendChild(step); const tm = document.createElement('span'); tm.className = 'stk__time'; tm.textContent = time[i] || ''; meta.appendChild(tm); }
    const next = document.createElement('div'); next.className = 'stk__next';
    next.innerHTML = i < cards.length - 1 ? `<span>Next · <b>${names[i + 1]}</b></span><span class="go">0${i + 2} <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 5v14M6 13l6 6 6-6"/></svg></span>` : `<span>Then it's <b>yours.</b></span><a href="reserve.html">Reserve your slot <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>`;
    panel.appendChild(next);
    const chip = document.createElement('div'); chip.className = 'stk__chip'; chip.setAttribute('aria-hidden', 'true');
    chip.innerHTML = `<em>0${i + 1}</em>${names[i]}`;
    c.appendChild(chip);
  });
})();

/* approach cards v4: chapter index, checklist as glass strip on the photo, photo number and caption */
(() => {
  const cards = [...document.querySelectorAll('.stk__card:not(.stk__card--intro)')]; if (!cards.length) return;
  const names = cards.map((c) => (c.querySelector('.stk__t') || {}).textContent?.replace(/\.$/, '') || '');
  const caps = ['Paint-depth & swirl light', 'Foam, iron & clay', 'Machine correction', 'PPF & ceramic', 'Studio-light handover'];
  cards.forEach((c, i) => {
    if (c.querySelector('.stk__idx2')) return;
    const panel = c.querySelector('.stk__panel'); const meta = panel && panel.querySelector('.stk__meta');
    const idx = document.createElement('ol'); idx.className = 'stk__idx2'; idx.setAttribute('aria-hidden', 'true');
    idx.innerHTML = names.map((n, k) => `<li class="${k < i ? 'done' : k === i ? 'on' : ''}">${n}</li>`).join('');
    if (meta) meta.after(idx); else if (panel) panel.prepend(idx);
    const list = panel && panel.querySelector('.stk__list');
    if (list) { const spec = document.createElement('div'); spec.className = 'stk__spec'; spec.innerHTML = [...list.querySelectorAll('li')].map((li) => `<span>${li.textContent}</span>`).join(''); c.appendChild(spec); }
    const shade = document.createElement('div'); shade.className = 'stk__shade'; c.appendChild(shade);
    const num = document.createElement('div'); num.className = 'stk__pnum'; num.setAttribute('aria-hidden', 'true'); num.textContent = '0' + (i + 1); c.appendChild(num);
    const cap = document.createElement('div'); cap.className = 'stk__pcap'; cap.setAttribute('aria-hidden', 'true'); cap.textContent = caps[i] || ''; c.appendChild(cap);
  });
  // gentle reveal of the checklist chips as each card settles
  const go = () => {
    if (!window.gsap || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cards.forEach((c) => { const chips = c.querySelectorAll('.stk__spec span'); if (!chips.length) return;
      gsap.fromTo(chips, { y: 18, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 40%', toggleActions: 'play none none reverse' } }); });
    window.AGUI && AGUI.refreshScroll && AGUI.refreshScroll();
  };
  if (window.__agReady) go(); else document.addEventListener('ag:ready', go, { once: true });
})();

/* approach: scroll-played timeline */
(() => {
  const list = document.getElementById('tlList'); if (!list) return;
  const STEPS = [
    ['Inspect', 'We read the paint before we touch it.', ['Paint-depth readings on every panel', 'Swirl-light inspection', 'Walk-around and photo record with you'], 'step-inspect', 'Paint-depth & swirl light'],
    ['Decontaminate', 'Everything bonded to the clear coat, lifted away.', ['pH-neutral snow foam and two-bucket wash', 'Iron-fallout and tar removal', 'Clay-bar finish'], 'step-decon', 'Foam, iron & clay'],
    ['Correct', 'The finish we protect is the finish you love.', ['Staged machine polishing', 'Swirls, haze and holograms removed', 'Panel wipe before protection'], 'fin-964-paint', 'Machine correction'],
    ['Protect', 'Laid by gloved hands, cut to every edge.', ['Self-healing PPF, ceramic, or both', 'Edges wrapped and sealed', 'Controlled curing'], 'step-protect', 'PPF & ceramic'],
    ['Deliver', 'Handed back under studio light.', ['Final studio-light inspection', 'Aftercare guide and maintenance plan', '1-year warranty in My Garage'], 'step-deliver', 'Studio-light handover'],
  ];
  const img = (n) => `assets/photo/${n}.jpg`;
  list.insertAdjacentHTML('beforeend', STEPS.map((s, i) => `<li class="tl__item" data-i="${i}"><span class="tl__k">0${i + 1}</span><b>${s[0]}</b><p>${s[1]}</p><span class="tl__m"><img src="${img(s[3])}" alt="" loading="lazy"></span><span class="tl__mc">${s[2].map((c) => `<span>${c}</span>`).join('')}</span></li>`).join(''));
  document.getElementById('tlPics').innerHTML = STEPS.map((s, i) => `<img src="${img(s[3])}" alt="${s[0]}" loading="lazy" class="${i ? '' : 'is-on'}">`).join('');
  const items = [...list.querySelectorAll('.tl__item')], pics = [...document.querySelectorAll('#tlPics img')];
  const num = document.getElementById('tlNum'), cap = document.getElementById('tlCap'), chips = document.getElementById('tlChips'), fill = document.getElementById('tlFill'), bar = document.getElementById('tlBar');
  let cur = -1;
  const set = (i) => {
    if (i === cur) return; cur = i;
    items.forEach((el, k) => { el.classList.toggle('on', k === i); el.classList.toggle('done', k < i); });
    pics.forEach((el, k) => el.classList.toggle('is-on', k === i));
    num.textContent = '0' + (i + 1); cap.textContent = STEPS[i][4];
    chips.innerHTML = STEPS[i][2].map((c) => `<span>${c}</span>`).join('');
  };
  set(0);
  const n = STEPS.length;
  let st = null;
  list.addEventListener('click', (e) => { const it = e.target.closest('.tl__item'); if (!it) return; const i = +it.dataset.i;
    if (st && window.__lenis) window.__lenis.scrollTo(st.start + (st.end - st.start) * ((i + 0.5) / n), { duration: 1 }); else set(i); });
  const go = () => {
    if (!window.gsap || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) { fill.style.height = '100%'; items.forEach((el) => el.classList.add('done')); return; }
    gsap.matchMedia().add('(min-width: 901px)', () => {
      st = ScrollTrigger.create({ trigger: '.tl', start: 'top top', end: () => '+=' + innerHeight * 3.2, pin: '.tl', anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: (s) => { const p = s.progress, x = p * n, i = Math.min(n - 1, Math.floor(x)); set(i);
          fill.style.height = Math.min(100, (i / (n - 1)) * 100 + (x - i) * (100 / (n - 1)) * (i < n - 1 ? 1 : 0)) + '%';
          bar.style.transform = `scaleX(${Math.min(1, x - i).toFixed(3)})`; } });
      return () => { st = null; };
    });
    gsap.matchMedia().add('(max-width: 900px)', () => {
      items.forEach((el) => el.classList.add('on'));
      ScrollTrigger.create({ trigger: list, start: 'top 70%', end: 'bottom 60%', scrub: true, onUpdate: (s) => { fill.style.height = (s.progress * 100).toFixed(1) + '%'; } });
    });
    window.AGUI && AGUI.refreshScroll && AGUI.refreshScroll();
  };
  if (window.__agReady) go(); else document.addEventListener('ag:ready', go, { once: true });
})();
