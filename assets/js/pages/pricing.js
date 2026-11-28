/* Packages & Pricing — V2: framed hero, sticky size switch, service chapters,
   tier comparison, glass builder with live total, assurances + FAQ.
   Every price comes from AG (data.js / Command Centre overrides). */
(function () {
  const { $, $$, RM } = window.AGUI;
  const esc = AGSVC.esc;
  const ARROW = '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h16M14 6l6 6-6 6"/></svg>';
  const CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  const TICK = '<span class="y" aria-label="Included"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12l5 5 9-10"/></svg></span>';
  const NO = '<span class="n" aria-label="Not included">—</span>';
  const q = new URLSearchParams(location.search);
  let size = AG.SIZES.some((s) => s.id === q.get('size')) ? q.get('size') : 'sedan';
  const sizeObj = () => AG.SIZES.find((s) => s.id === size);
  const varies = (p) => new Set(AG.SIZES.map((z) => AG.priceOf(p, z.id))).size > 1;
  const short = (p) => p.name.replace(/^PPF — /, '').replace(/ Ceramic (Coating|Protection)$/, '').replace(/ Base$/, '');
  const days = (n) => `${n} day${n > 1 ? 's' : ''} in studio`;

  /* chapter art direction (licensed mood photography, not client cars) */
  const ART = {
    ppf: { img: 'ppf-film', alt: 'Gloved hands smoothing a clear protective film across a blue painted panel', accent: 'Invisible armour.' },
    ceramic: { img: 'beading-black', alt: 'Water beading on dark grey paint beside a door handle', accent: 'Liquid glass.' },
    detailing: { img: 'foam-x6', alt: 'A grey SUV covered in thick snow foam during a pre-wash', accent: 'Mud to mirror.' },
    wrap: { img: 'matte-led', alt: 'Close-up of a matte grey bonnet and LED headlight', accent: 'Change everything.' },
    aesthetics: { img: 'interior-tan', alt: 'Tan leather sports seats and dashboard of a performance car', accent: 'The finishing touches.' },
  };
  // one recommended tier per service: AG data first (size-aware), then an editorial pick where AG has none
  const REC_FALLBACK = { detailing: 'det-correction' };
  const recOf = (s) => (s.packages.find((p) => p.recommended && p.recommended.includes(size)) || {}).id || REC_FALLBACK[s.id] || null;

  /* ---------- animated number ---------- */
  const tweens = new WeakMap();
  function countTo(el, to) {
    const from = +(el.dataset.v || 0); el.dataset.v = to;
    if (RM || !from || from === to) { el.textContent = AG.fmt(to); return; }
    cancelAnimationFrame(tweens.get(el)); const t0 = performance.now(), dur = 700;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = AG.fmt(from + (to - from) * e); if (k < 1) tweens.set(el, requestAnimationFrame(step)); };
    tweens.set(el, requestAnimationFrame(step));
    clearTimeout(el._t); el._t = setTimeout(() => { if (+el.dataset.v === to) el.textContent = AG.fmt(to); }, dur + 60); // rAF can stall in background tabs
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }

  /* ---------- hero stats ---------- */
  const from = Math.min(...AG.allPackages().map((p) => AG.priceOf(p, 'hatch')).filter((v) => v > 0));
  $('#pvStats').innerHTML = `
    <div class="pv__stat vglass--dark vglass"><b><small>From</small>${AG.fmt(from)}</b><span>Entry package</span></div>
    <div class="pv__stat vglass--dark vglass"><b>${AG.allPackages().length}</b><span>Published packages</span></div>
    <div class="pv__stat vglass--dark vglass"><b>1<small style="margin-left:6px">yr</small></b><span>Warranty on every service</span></div>`;

  /* ---------- size switches ---------- */
  const segHTML = AG.SIZES.map((s) => `<button type="button" data-size="${s.id}" aria-pressed="false" title="${esc(s.hint)}">${esc(s.label)}</button>`).join('');
  $('#prSize').innerHTML = segHTML; $('#bSize').innerHTML = segHTML;

  /* ---------- chapters ---------- */
  $('#prJump').innerHTML = AG.SERVICES.map((s) => `<a href="#grp-${s.id}">${esc(s.short)}</a>`).join('') + '<a href="#compare">Compare</a><a href="#builder">Builder</a>';
  $('#prGroups').innerHTML = AG.SERVICES.map((s, i) => {
    const a = ART[s.id] || { img: 'hero-3', alt: '', accent: s.tag + '.' };
    return `<section class="pch" id="grp-${s.id}" aria-labelledby="grpH-${s.id}">
      <div class="pch__in">
        <div class="pch__pic">
          <img src="assets/photo/${a.img}.jpg" alt="${esc(a.alt)}" loading="lazy">
          <span class="pch__num">0${i + 1} / 0${AG.SERVICES.length}</span>
          <h2 id="grpH-${s.id}">${esc(s.name)}<span class="serif">${esc(a.accent)}</span></h2>
          <p>${esc(s.blurb)}</p>
          <a class="gtag gtag--link" href="${s.slug}">About ${esc(s.short)} ${ARROW}</a>
        </div>
        <div class="pch__cards" data-svc="${s.id}" data-n="${s.packages.length + (s.id === 'detailing' ? 1 : 0)}"></div>
        ${s.packages.length > 1 ? `<div class="pch__dots" aria-hidden="true">${[...s.packages, ...(s.id === 'detailing' ? [0] : [])].map((_, k) => `<i class="${k ? '' : 'is-on'}"></i>`).join('')}</div>` : ''}
      </div>
    </section>`;
  }).join('');

  function card(p, s, k, rec) {
    const price = AG.priceOf(p, size), quote = p.quote || !price, isRec = rec === p.id;
    const fromP = AG.isFrom(p, size) && !quote;
    return `<article class="tc${isRec ? ' is-rec' : ''}" data-pkg="${p.id}">
      <div class="tc__top"><span class="tc__tier">Tier ${String(k + 1).padStart(2, '0')}</span>${isRec ? `<span class="tc__rec"><i></i>Recommended${p.recommended ? ' · ' + esc(sizeObj().label) : ''}</span>` : ''}</div>
      <h3 class="tc__name">${esc(short(p))}</h3>
      <div class="tc__price">${quote ? '<b class="is-q">Quoted after inspection</b>' : `${fromP ? '<small>From</small>' : ''}<b data-v="${price}">${AG.fmt(price)}</b>${varies(p) ? `<span>${esc(sizeObj().label)} price</span>` : ''}`}</div>
      <ul class="tc__list">${p.covers.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      <div class="tc__ft"><span class="tc__time">${CLOCK}${days(p.days)}</span><a class="btn btn--sm ${isRec || s.packages.length === 1 ? 'btn--primary' : ''}" href="reserve.html?service=${s.id}&pkg=${p.id}&size=${size}" data-cursor="BOOK" aria-label="Reserve ${esc(p.name)}">Reserve ${ARROW}</a></div>
    </article>`;
  }
  const FINISHES = `<div><div class="tc__fin" aria-label="Finishes available">
      <div class="fin3 fin3--gloss"><b>Gloss</b><span>Deep, wet shine</span></div>
      <div class="fin3 fin3--satin"><b>Satin</b><span>Soft sheen</span></div>
      <div class="fin3 fin3--matte"><b>Matte</b><span>Flat, no glare</span></div></div>
      <p class="tc__finnote mt-2">Swatches are illustrative. Your colour is chosen from physical samples in studio.</p></div>`;
  function extra(s) {
    if (s.id !== 'detailing') return '';
    return `<article class="tc tc--note"><div class="tc__top"><span class="tc__tier">How quoting works</span></div>
      <h3 class="tc__name">Seen first, then priced.</h3>
      <ol><li><span><b>Inspection</b>Your car under studio light, panel by panel.</span></li><li><span><b>Paint depth readings</b>So we know how much clear coat there is to work with.</span></li><li><span><b>Your quote</b>Only the stages your paint needs, confirmed before work starts.</span></li></ol>
      <div class="tc__ft"><span class="tc__time">${CLOCK}No obligation</span><button class="btn btn--sm" type="button" data-open-concierge="quote">Get a quote</button></div></article>`;
  }
  let first = true;
  function renderCards() {
    AG.SERVICES.forEach((s) => {
      const box = $(`.pch__cards[data-svc="${s.id}"]`); const rec = recOf(s);
      if (first) { box.innerHTML = s.packages.map((p, k) => card(p, s, k, rec)).join('') + extra(s);
        if (s.packages.length === 1) { const c = $('.tc', box); const main = document.createElement('div'); main.className = 'tc__main'; while (c.firstChild) main.appendChild(c.firstChild); c.appendChild(main); c.classList.add('tc--wide'); c.insertAdjacentHTML('beforeend', FINISHES); } box.setAttribute('data-stagger', ''); AGSVC.reveal(box.parentElement); return; }
      // update in place so prices can animate
      s.packages.forEach((p, k) => {
        const el = $(`.tc[data-pkg="${p.id}"]`, box); const fresh = document.createElement('div'); fresh.innerHTML = card(p, s, k, rec); const nu = fresh.firstElementChild;
        el.className = nu.className + (el.classList.contains('is-in') ? ' is-in' : '');
        $('.tc__top', el).innerHTML = $('.tc__top', nu).innerHTML;
        $('.tc__ft a', el).href = $('.tc__ft a', nu).href; $('.tc__ft a', el).className = $('.tc__ft a', nu).className;
        const b = $('.tc__price b[data-v]', el), nb = $('.tc__price b[data-v]', nu);
        if (b && nb) { const sp = $('.tc__price span', el), nsp = $('.tc__price span', nu); if (sp && nsp) sp.textContent = nsp.textContent; const sm = $('.tc__price small', el), nsm = $('.tc__price small', nu); if (!!sm !== !!nsm) $('.tc__price', el).innerHTML = $('.tc__price', nu).innerHTML; else countTo(b, +nb.dataset.v); }
      });
    });
    first = false;
  }
  // mobile card carousel dots
  $$('.pch__cards').forEach((box) => {
    const dots = $$('.pch__dots i', box.parentElement); if (!dots.length) return;
    box.addEventListener('scroll', () => { const cards = $$('.tc', box); const mid = box.scrollLeft + box.clientWidth / 2; let best = 0, bd = 1e9; cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } }); dots.forEach((d, i) => d.classList.toggle('is-on', i === best)); }, { passive: true });
  });

  /* ---------- compare tables ---------- */
  const T = (s) => `<span class="t">${esc(s)}</span>`;
  function tables() {
    const cer = AG.service('ceramic').packages, recC = recOf(AG.service('ceramic'));
    const cRows = [
      ['Decontamination', [T('Wash & decon'), T('Full'), T('Full'), T('Full')]],
      ['Paint correction', [T('Enhancement polish'), T('Two-stage'), T('Multi-stage'), T('Multi-stage')]],
      ['Ceramic on paint', [T('Single layer'), TICK, T('Layered'), T('Flagship layered')]],
      ['Wheel faces', [NO, TICK, NO, TICK]],
      ['Glass & trim', [NO, NO, TICK, TICK]],
      ['Interior', [NO, NO, NO, TICK]],
      ['Studio time', cer.map((p) => T(p.days + (p.days > 1 ? ' days' : ' day')))],
    ];
    $('#ctCeramic').innerHTML = `<h3>Ceramic coatings <span>${esc(sizeObj().label)}</span></h3>
      <table><caption class="sr-only">Ceramic coating tiers compared</caption><colgroup><col class="c-k">${cer.map(() => '<col>').join('')}</colgroup>
      <thead><tr><th scope="col"><span class="sr-only">Feature</span></th>${cer.map((p) => `<th scope="col" class="${p.id === recC ? 'is-rec' : ''}">${esc(short(p))}</th>`).join('')}</tr></thead>
      <tbody>${cRows.map(([k, v]) => `<tr><th scope="row">${k}</th>${v.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">Price</th>${cer.map((p) => `<td>${AG.priceOf(p, size) ? AG.fmt(AG.priceOf(p, size)) : 'Quote'}</td>`).join('')}</tr></tfoot></table>`;
    const ppf = AG.service('ppf').packages, recP = recOf(AG.service('ppf'));
    const pRows = [
      ['Front bumper', [TICK, TICK, TICK]],
      ['Bonnet', [T('Leading edge'), TICK, TICK]],
      ['Front wings', [NO, TICK, TICK]],
      ['Mirrors', [T('Caps'), TICK, TICK]],
      ['Headlights', [TICK, TICK, TICK]],
      ['Every other panel', [NO, NO, TICK]],
      ['Door cups & sills', [NO, NO, TICK]],
      ['Studio time', ppf.map((p) => T(p.days + (p.days > 1 ? ' days' : ' day')))],
    ];
    $('#ctPpf').innerHTML = `<h3>PPF coverage <span>${esc(sizeObj().label)}</span></h3>
      <table><caption class="sr-only">Paint protection film coverage compared</caption><colgroup><col class="c-k">${ppf.map(() => '<col>').join('')}</colgroup>
      <thead><tr><th scope="col"><span class="sr-only">Panel</span></th>${ppf.map((p) => `<th scope="col" class="${p.id === recP ? 'is-rec' : ''}">${esc(short(p).replace(' Application', ''))}</th>`).join('')}</tr></thead>
      <tbody>${pRows.map(([k, v]) => `<tr><th scope="row">${k}</th>${v.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">Price</th>${ppf.map((p) => `<td>${AG.isFrom(p, size) ? '<small class="muted" style="font-size:.6em">from </small>' : ''}${AG.fmt(AG.priceOf(p, size))}</td>`).join('')}</tr></tfoot></table>`;
  }
  $$('.cmpx__tabs button').forEach((b) => b.addEventListener('click', () => {
    $$('.cmpx__tabs button').forEach((x) => { const on = x === b; x.setAttribute('aria-pressed', on); x.setAttribute('aria-selected', on); });
    $$('[data-ct-panel]').forEach((p) => p.toggleAttribute('hidden-m', p.dataset.ctPanel !== b.dataset.ct));
  }));

  /* ---------- builder ---------- */
  const DUP = { 'aes-glass': 'add-glass', 'aes-smoked': 'add-smoked', 'aes-leather': 'add-leather', 'det-decon': 'add-decon', 'det-correction': 'add-correction' };
  let pkgId = AG.pkg(q.get('pkg')) ? q.get('pkg') : 'ppf-full-front';
  const svcOfPkg = (id) => (AG.allPackages().find((x) => x.id === id) || {}).service;
  let svcSel = svcOfPkg(pkgId);
  const chosen = new Set((q.get('addons') || '').split(',').filter((id) => AG.addon(id)));
  $('#bSvc').innerHTML = AG.SERVICES.map((s) => `<button type="button" class="chip" data-svc="${s.id}" aria-pressed="false">${esc(s.short)}</button>`).join('');
  $('#bAdd').innerHTML = AG.ADDONS.map((a) => `<button type="button" class="ach" data-add="${a.id}" aria-pressed="false">${esc(a.name)}<em>${a.quote ? 'Quote' : '+' + AG.fmt(a.price)}</em></button>`).join('');
  const g = $('#bGauge'); g.innerHTML = AGUI.gaugeSVG({ dots: false });

  function drawPkgs() {
    $$('#bSvc .chip').forEach((c) => c.setAttribute('aria-pressed', c.dataset.svc === svcSel));
    const s = AG.service(svcSel);
    $('#bPkg').innerHTML = s.packages.map((p) => { const v = AG.priceOf(p, size); return `<button type="button" class="bx__opt" data-pkg="${p.id}" aria-pressed="${p.id === pkgId}"><b>${esc(short(p))}</b><span>${p.quote || !v ? 'On quote' : (AG.isFrom(p, size) ? 'from ' : '') + AG.fmt(v)}</span></button>`; }).join('');
  }
  let lastTotal = 0;
  function build() {
    const p = AG.pkg(pkgId), sid = svcOfPkg(pkgId);
    const lines = []; let total = 0, fromF = false; const quoted = [];
    const base = AG.priceOf(p, size);
    if (p.quote || !base) quoted.push(p.name); else { total += base; if (AG.isFrom(p, size)) fromF = true; }
    lines.push([p.name + (varies(p) ? ` · ${sizeObj().label}` : ''), p.quote || !base ? 'Quote' : AG.fmt(base)]);
    $$('#bAdd .ach').forEach((b) => {
      const a = AG.addon(b.dataset.add);
      const off = (a.needs && a.needs !== sid) || DUP[p.id] === a.id;
      b.disabled = off; if (off) chosen.delete(a.id);
      b.title = off ? (a.needs ? 'Only available with paint protection film' : 'Already part of this package') : '';
      b.setAttribute('aria-pressed', chosen.has(a.id));
      if (chosen.has(a.id)) { if (a.quote) { quoted.push(a.name); lines.push([a.name, 'Quote']); } else { total += a.price; lines.push([a.name, '+' + AG.fmt(a.price)]); } }
    });
    lines.push(['Courtesy car', 'No deposit']);
    $('#bLines').innerHTML = lines.map(([k, v]) => `<div><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('');
    const tEl = $('#bTotal'), label = total && (fromF || quoted.length) ? 'From' : 'Total';
    if (total) { if (!lastTotal) { tEl.dataset.v = 0; tEl.textContent = AG.fmt(total); } countTo(tEl, total); } else { tEl.textContent = 'On quote'; tEl.dataset.v = 0; }
    $('#bBarT').textContent = total ? AG.fmt(total) : 'On quote'; $('#bBarK').textContent = label === 'From' ? 'Your build · from' : 'Your build';
    lastTotal = total;
    $('#bFrom').textContent = label;
    $('#bNote').textContent = quoted.length ? `Plus ${quoted.join(', ').toLowerCase()} — quoted after inspection.` : (fromF ? 'Final price confirmed after inspection.' : 'Package prices as published. Final price confirmed on booking.');
    const d = p.days + ([...chosen].includes('add-correction') && sid !== 'detailing' ? 1 : 0);
    $('#bDays').innerHTML = `About <b class="head">${d} day${d > 1 ? 's' : ''}</b> in studio · 1-year warranty`;
    AGUI.setGauge(g, Math.min(1, d / 5));
    const u = new URLSearchParams({ service: sid, pkg: p.id, size }); if (chosen.size) u.set('addons', [...chosen].join(','));
    $('#bGo').href = $('#bBarGo').href = 'reserve.html?' + u.toString();
  }
  $('#bSvc').addEventListener('click', (e) => { const c = e.target.closest('[data-svc]'); if (!c || c.dataset.svc === svcSel) return; svcSel = c.dataset.svc; const s = AG.service(svcSel); pkgId = recOf(s) || s.packages[0].id; drawPkgs(); build(); });
  $('#bPkg').addEventListener('click', (e) => { const b = e.target.closest('[data-pkg]'); if (!b) return; pkgId = b.dataset.pkg; drawPkgs(); build(); });
  $('#bAdd').addEventListener('click', (e) => { const b = e.target.closest('.ach'); if (!b || b.disabled) return; const id = b.dataset.add; chosen.has(id) ? chosen.delete(id) : chosen.add(id); build(); });

  /* mobile build bar: visible while the builder is on screen */
  const bar = $('#bBar');
  if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { bar.classList.toggle('is-on', en.isIntersecting); bar.setAttribute('aria-hidden', !en.isIntersecting); }, { threshold: .15 }).observe($('.bx__steps'));

  function setSize(s) {
    size = s;
    $$('#prSize button, #bSize button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.size === size));
    renderCards(); tables(); drawPkgs(); build();
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('#prSize [data-size], #bSize [data-size]'); if (b && b.dataset.size !== size) setSize(b.dataset.size); });
  setSize(size);

  /* ---------- sticky switch follows the header ---------- */
  const pz = $('#pz'), hdr = document.querySelector('.hdr');
  const syncPz = () => pz.classList.toggle('is-up', !!(hdr && hdr.classList.contains('is-hidden')));
  if (hdr) new MutationObserver(syncPz).observe(hdr, { attributes: true, attributeFilter: ['class'] });
  else document.addEventListener('ag:ready', () => { const h = document.querySelector('.hdr'); if (h) new MutationObserver(() => pz.classList.toggle('is-up', h.classList.contains('is-hidden'))).observe(h, { attributes: true, attributeFilter: ['class'] }); });

  /* ---------- jump links ---------- */
  document.addEventListener('click', (e) => { const a = e.target.closest('#prJump a, a[data-jump]'); if (!a) return; e.preventDefault(); const t = $(a.getAttribute('href')); if (t) AGSVC.scrollToEl(t, 0); });
  const links = $$('#prJump a');
  const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('is-in'); links.forEach((l) => l.classList.toggle('is-on', l.getAttribute('href') === '#' + x.target.id)); } }), { rootMargin: '-40% 0px -55% 0px' });
  $$('.pch, #compare, #builder').forEach((s) => io.observe(s));
  const io2 = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) x.target.classList.add('is-in'); }), { threshold: .2 });
  $$('.pch').forEach((s) => io2.observe(s));
  requestAnimationFrame(() => document.querySelector('.vh').classList.add('is-in'));

  /* ---------- pricing FAQ ---------- */
  const fullBody = AG.pkg('ppf-full-body');
  const FAQ = [
    { q: 'Why do some prices say "from"?', a: 'A "from" price is the published starting point. Larger vehicles or extra work found at inspection can move it, and we confirm the final figure with you before any work starts.' },
    { q: 'Why are detailing and paint correction quoted?', a: 'The work depends entirely on the condition of your paint. We take paint depth readings and inspect under studio light first, then quote the stages your car actually needs.' },
    { q: 'Does my vehicle size change the price?', a: `Only where a package says so. Full-body PPF, for example, is ${AG.fmt(AG.priceOf(fullBody, 'hatch'))} on a hatch or sedan and ${AG.fmt(AG.priceOf(fullBody, 'suv'))} on an SUV. Use the size switch and every card updates.` },
    { q: 'Is the warranty included?', a: 'Yes. Every service carries a 1-year warranty at no extra cost, and your certificate lives in My Garage with its expiry date.' },
    { q: 'Do I pay a deposit for the courtesy car?', a: 'No. Courtesy car hire is available while your vehicle is with us, with no deposit required. Add it when you reserve.' },
  ];
  $('#prFaq').innerHTML = `<div class="acc">${FAQ.map((f, i) => `<div class="acc__item${i === 0 ? ' is-open' : ''}"><button class="acc__q" type="button">${esc(f.q)}<i></i></button><div class="acc__a"><div><p>${esc(f.a)}</p></div></div></div>`).join('')}</div>`;
  if (matchMedia('(max-width: 900px)').matches) { const o = $('#prFaq .acc__item'); if (o) o.classList.remove('is-open'); }
  AGUI.accordions($('#prFaq'));

  /* ---------- JSON-LD ---------- */
  const add = (o) => { const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(o); document.head.appendChild(s); };
  add({ '@context': 'https://schema.org', '@type': 'OfferCatalog', name: 'Argentum Bespoke Motorworks — packages & pricing', itemListElement: AG.SERVICES.map((s) => ({ '@type': 'OfferCatalog', name: s.name, itemListElement: s.packages.filter((p) => AG.priceOf(p, 'hatch') > 0).map((p) => ({ '@type': 'Offer', name: p.name, priceCurrency: 'ZAR', price: AG.priceOf(p, 'hatch'), seller: { '@type': 'AutoRepair', name: AG.BIZ.name } })) })) });
  add({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
})();
