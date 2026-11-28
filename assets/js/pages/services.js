/* Services overview — index, cinematic split stories, comparison, bento */
(function () {
  const { $, $$, I, RM } = window.AGUI;
  const esc = AGSVC.esc;
  const ARROW = '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h16M14 6l6 6-6 6"/></svg>';
  const fromTxt = (s) => { const v = AG.minPrice(s); return v ? 'from ' + AG.fmt(v) : 'Quoted after inspection'; };
  const STORY = {
    ppf: { img: 'assets/photo/ppf-film.jpg', cap: 'Illustrative · film by hand', title: 'Invisible <span class="serif-o">armour.</span>', alt: 'Gloved hands smoothing protective film across a blue painted panel' },
    ceramic: { img: 'assets/photo/porsche-rain.jpg', cap: 'Illustrative · water beading', title: 'Liquid <span class="serif-o">glass.</span>', alt: 'Rain beading across the grey paintwork of a sports coupé' },
    detailing: { img: 'assets/photo/foam-x6.jpg', cap: 'Illustrative · snow foam', title: 'Mud to <span class="serif-o">mirror.</span>', alt: 'A grey SUV covered in thick snow foam during a pre-wash' },
    wrap: { img: 'assets/photo/matte-led.jpg', cap: 'Illustrative · matte finish', title: 'Change <span class="serif-o">everything.</span>', alt: 'Close-up of a matte grey bonnet and LED headlight' },
    aesthetics: { img: 'assets/photo/interior-tan.jpg', cap: 'Illustrative · leather interior', title: 'The finishing <span class="serif-o">touches.</span>', alt: 'Tan leather sports seats and dashboard of a performance car' },
  };
  const S = AG.SERVICES;

  /* index */
  $('#svIdx').innerHTML = S.map((s, i) => `<li><a href="#story-${s.id}" data-i="${i}"><span class="n">0${i + 1}</span><b>${esc(s.name)}</b><span class="p">${fromTxt(s)}</span>${I.arrowUR}</a></li>`).join('');

  /* split stories */
  const text = $('#splitText'), media = $('#splitMedia');
  const items = S.map((s, i) => {
    const st = STORY[s.id];
    return `<div class="split__item${i === 0 ? ' is-on' : ''}" data-i="${i}" id="story-${s.id}">
      <div class="m-img"><img src="${st.img}" alt="${esc(st.alt)}" loading="lazy"></div>
      <span class="label"><span class="n">0${i + 1}</span> / ${esc(s.tag)}</span>
      <h2>${st.title}</h2>
      <p>${esc(s.blurb)}</p>
      <p class="price"><small>${AG.minPrice(s) ? 'From' : 'Price'}</small>${AG.minPrice(s) ? AG.fmt(AG.minPrice(s)) : 'Quoted after inspection'}</p>
      <div class="row"><a class="btn btn--primary magnetic" href="reserve.html?service=${s.id}" data-cursor="BOOK">Book this service ${ARROW}</a><a class="link-u" href="${s.slug}">Explore ${esc(s.short)}</a></div>
    </div>`;
  }).join('');
  $('.split__count', text).insertAdjacentHTML('afterend', items);
  media.innerHTML = S.map((s, i) => `<div class="panel${i === 0 ? ' is-on' : ''}" data-i="${i}" data-cap="${esc(STORY[s.id].cap)}"><img src="${STORY[s.id].img}" alt="${esc(STORY[s.id].alt)}" loading="${i ? 'lazy' : 'eager'}"></div>`).join('');
  const its = $$('.split__item', text), panels = $$('.panel', media), nEl = $('#splitN'), prog = $('.split__progress', text);
  let cur = 0;
  const setOn = (i) => {
    if (i === cur) return; cur = i;
    its.forEach((el, k) => { el.classList.toggle('is-on', k === i); el.setAttribute('aria-hidden', k !== i && matchMedia('(min-width: 901px)').matches ? 'true' : 'false'); });
    panels.forEach((el, k) => el.classList.toggle('is-on', k === i));
    nEl.textContent = String(i + 1).padStart(2, '0');
  };
  its.forEach((el, k) => el.setAttribute('aria-hidden', k !== 0 && matchMedia('(min-width: 901px)').matches ? 'true' : 'false'));
  if (AGSVC.hasGsap()) {
    panels.forEach((p, i) => {
      ScrollTrigger.create({ trigger: p, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => s.isActive && setOn(i) });
      gsap.fromTo(p.querySelector('img'), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    ScrollTrigger.create({ trigger: media, start: 'top top', end: 'bottom bottom', onUpdate: (s) => prog.style.setProperty('--sp', s.progress.toFixed(4)) });
  } else {
    const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) setOn(+e.target.dataset.i); }), { rootMargin: '-50% 0px -50% 0px' });
    panels.forEach((p) => io.observe(p));
    addEventListener('scroll', () => { const r = media.getBoundingClientRect(); const span = media.offsetHeight - innerHeight; prog.style.setProperty('--sp', Math.max(0, Math.min(1, -r.top / span))); }, { passive: true });
  }
  // keyboard users tabbing into a hidden item jump to its panel
  its.forEach((el, i) => el.addEventListener('focusin', () => { if (matchMedia('(min-width: 901px)').matches && cur !== i) AGSVC.scrollToEl(panels[i]); }));
  // index links: scroll to the panel (desktop) or the item (mobile)
  $('#svIdx').addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a) return; e.preventDefault(); e.stopPropagation();
    const i = +a.dataset.i; AGSVC.scrollToEl(matchMedia('(min-width: 901px)').matches ? panels[i] : its[i], -80);
  }, true);

  /* comparison */
  const range = (s) => {
    const vals = []; let from = false;
    s.packages.forEach((p) => AG.SIZES.forEach((z) => { const v = AG.priceOf(p, z.id); if (v > 0) vals.push(v); if (AG.isFrom(p, z.id)) from = true; }));
    if (!vals.length) return 'Quoted after inspection';
    const lo = Math.min(...vals), hi = Math.max(...vals);
    return lo === hi ? `From ${AG.fmt(lo)}` : `${AG.fmt(lo)} – ${AG.fmt(hi)}${from ? '<br><span class="tiny muted">Large SUV full body is a from price</span>' : ''}`;
  };
  const days = (s) => { const d = s.packages.map((p) => p.days); const lo = Math.min(...d), hi = Math.max(...d); return lo === hi ? `About ${lo} day${lo > 1 ? 's' : ''}` : `${lo}–${hi} days`; };
  const m = (n) => `<div class="meter" aria-label="${n} out of 5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</div>`;
  const ppf = AG.service('ppf'), cer = AG.service('ceramic'), wr = AG.service('wrap');
  const ROWS = [
    ['Stone-chip protection', [m(5) + 'Physical urethane barrier — the only true chip stopper', m(1) + 'Adds hardness, but won\'t stop a stone', m(3) + 'Film layer shields against light chips and scuffs']],
    ['Look', ['Invisible — keeps the factory colour and gloss', 'Deeper gloss and a glassy, slick finish', 'A whole new colour in gloss, satin or matte']],
    ['Water & dirt', [m(3) + 'Good; best with film ceramic coating on top', m(5) + 'Excellent beading and easy washing', m(3) + 'Good with the right care products']],
    ['Self-healing', ['Yes — light swirls heal with warmth', 'No', 'No']],
    ['Lifespan', ['Long-term — many years with proper care', 'Years — longer with higher package levels', 'Several years with care; fully removable']],
    ['Time in studio', [days(ppf), days(cer), days(wr)]],
  ];
  $('#cmp').innerHTML = `<caption class="sr-only">Paint protection film, ceramic coating and vinyl wrap compared</caption>
    <thead><tr><th scope="col"><span class="sr-only">Feature</span></th>${[ppf, cer, wr].map((s) => `<th scope="col">${esc(s.short === 'Wraps' ? 'Vinyl wrap' : s.short === 'Ceramic' ? 'Ceramic' : 'PPF')}<small>${esc(s.tag)}</small></th>`).join('')}</tr></thead>
    <tbody>${ROWS.map(([k, v]) => `<tr><th scope="row">${k}</th>${v.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}
      <tr><th scope="row">Price range</th>${[ppf, cer, wr].map((s) => `<td><b class="head">${range(s)}</b></td>`).join('')}</tr></tbody>
    <tfoot><tr><th scope="row"></th>${[ppf, cer, wr].map((s) => `<td><a class="link-u" href="${s.slug}">Explore ${esc(s.short)}</a></td>`).join('')}</tr></tfoot>`;

  /* bento */
  const cls = ['b-a', 'b-b', 'b-c', 'b-g', 'b-h'];
  $('#svBento').innerHTML = S.map((s, i) => `<a class="bento__item ${cls[i]} gloss" href="${s.slug}" data-cursor="VIEW">
    <img src="${s.img}" alt="" loading="lazy"><span class="bento__n">0${i + 1}</span><span class="go">${I.arrowUR}</span>
    <h3>${esc(s.name)}</h3><span class="price"><small>${AG.minPrice(s) ? 'From' : ''}</small>${AG.minPrice(s) ? AG.fmt(AG.minPrice(s)) : 'Quoted after inspection'}</span></a>`).join('');
  AGSVC.reveal($('#svBento'));

  /* ask gauge */
  const g = $('#askGauge'); g.innerHTML = AGUI.gaugeSVG();
  new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { AGUI.setGauge(g, .82); o.disconnect(); } }, { threshold: .5 }).observe(g);
})();
