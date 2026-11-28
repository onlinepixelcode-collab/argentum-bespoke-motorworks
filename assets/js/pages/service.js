/* ==========================================================================
   ARGENTUM — shared behaviour for the service pages, Services overview & Pricing
   Contracts (all optional, per page):
     body[data-service]          service id from AG.SERVICES
     [data-from]                 "from R…" for the service (data-from="num" → number only)
     .proc                       process: .proc__bar > .steps-nav + [data-gauge], .step#step-N
     [data-ba]                   project facts module (text-led, from AG.PROJECTS)
     [data-cases]                related Case Files
     [data-faq]                  FAQ accordion + FAQPage JSON-LD (data-faq="ppf,general")
   ========================================================================== */
window.AGSVC = (function () {
  const { $, $$, I, RM } = window.AGUI;
  const svcId = document.body.dataset.service;
  const svc = svcId ? AG.service(svcId) : null;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DESKTOP = () => window.matchMedia('(min-width: 901px)').matches;
  const hasGsap = () => !!(window.gsap && window.ScrollTrigger) && !RM;
  if (hasGsap()) gsap.registerPlugin(ScrollTrigger);

  /* reveal for content rendered after core.js ran its own observer */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .1 }) : null;
  function reveal(root) {
    $$('[data-reveal],.img-reveal,.gloss', root).forEach((el) => { if (el.classList.contains('is-in')) return; io ? io.observe(el) : el.classList.add('is-in'); });
    $$('[data-stagger]', root).forEach((g) => $$(':scope > *', g).forEach((c, i) => { if (c.classList.contains('is-in')) return; c.setAttribute('data-reveal', ''); c.style.transitionDelay = i * 0.07 + 's'; io ? io.observe(c) : c.classList.add('is-in'); }));
  }
  const refresh = () => { if (window.ScrollTrigger) ScrollTrigger.refresh(); };
  const scrollToEl = (el, off = 0) => { if (window.__lenis) window.__lenis.scrollTo(el, { offset: off }); else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + off, behavior: RM ? 'auto' : 'smooth' }); };

  /* ---------- prices ---------- */
  function prices() {
    $$('[data-from]').forEach((el) => {
      const s = AG.service(el.dataset.svc || svcId); if (!s) return;
      const v = AG.minPrice(s);
      if (!v) { el.textContent = el.dataset.from === 'num' ? 'On inspection' : 'Quoted after inspection'; return; }
      el.textContent = el.dataset.from === 'num' ? AG.fmt(v) : 'from ' + AG.fmt(v);
    });
  }

  /* ---------- process steps ---------- */
  function process() {
    $$('.proc').forEach((proc) => {
      const bar = $('.proc__bar', proc); const steps = $$('.step', proc); const links = $$('.steps-nav a', proc);
      if (!steps.length) return;
      const n = steps.length;
      const gWrap = $('[data-gauge]', proc);
      let g = null, label = null;
      if (gWrap) {
        gWrap.innerHTML = `<div class="gauge" aria-hidden="true">${AGUI.gaugeSVG({ dots: false, ticks: true })}</div><b><span>01</span> / ${String(n).padStart(2, '0')}</b>`;
        g = $('.gauge', gWrap); label = $('b span', gWrap);
      }
      const setBarOff = () => proc.style.setProperty('--bar-off', (bar ? bar.offsetHeight : 0) + 'px');
      setBarOff(); addEventListener('resize', setBarOff);
      let active = -1;
      const setActive = (i) => {
        if (i === active) return; active = i;
        links.forEach((a, k) => { a.classList.toggle('is-on', k === i); a.setAttribute('aria-current', k === i ? 'step' : 'false'); });
        if (label) label.textContent = String(i + 1).padStart(2, '0');
        if (!hasGsap() && g) AGUI.setGauge(g, (i + 1) / n);
        const nav = $('.steps-nav', proc); const a = links[i];
        if (nav && a && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - 20, behavior: RM ? 'auto' : 'smooth' });
      };
      links.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); scrollToEl(steps[i], -(bar ? bar.offsetHeight : 0) + 2); }));
      const sio = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) e.target.classList.add('is-in'); }), { threshold: .25 });
      steps.forEach((s) => sio.observe(s));
      if (hasGsap()) {
        steps.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 55%', end: 'bottom 55%', onToggle: (st) => st.isActive && setActive(i) }));
        const wrap = steps[0].parentElement;
        ScrollTrigger.create({ trigger: wrap, start: 'top 60%', end: 'bottom bottom', onUpdate: (st) => g && AGUI.setGauge(g, st.progress) });
        const mm = gsap.matchMedia();
        mm.add('(min-width: 901px)', () => {
          steps.forEach((s, i) => {
            const next = steps[i + 1]; if (!next) return;
            const st = { trigger: next, start: 'top bottom', end: () => 'top ' + (bar ? bar.offsetHeight : 0), scrub: true };
            gsap.fromTo(s, { scale: 1 }, { scale: .94, ease: 'none', scrollTrigger: st });
            gsap.fromTo(s.children, { opacity: 1 }, { opacity: .2, ease: 'none', scrollTrigger: { ...st } });
          });
        });
      } else {
        const aio = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) setActive(steps.indexOf(e.target)); }), { rootMargin: '-45% 0px -45% 0px' });
        steps.forEach((s) => aio.observe(s));
      }
      setActive(0);
    });
  }

  /* ---------- project facts (replaces the old before/after slider) ----------
     The site's photography is licensed mood imagery, not Argentum's own jobs,
     so this module is text-led: real project facts from AG.PROJECTS beside one
     framed, clearly-labelled illustrative photo. Keeps the [data-ba] contract. */
  const MOOD = { ppf: ['ppf-film', 'Gloved hands smoothing clear film across a blue panel'], ceramic: ['beading-black', 'Water beading on dark grey paint'], detailing: ['foam-x6', 'An SUV covered in snow foam during a pre-wash'], wrap: ['matte-mirror', 'Wing mirror of a matte grey car'], aesthetics: ['interior-tan', 'Tan leather sports seats and dashboard'] };
  function beforeAfter() {
    $$('[data-ba]').forEach((box) => {
      const want = (box.dataset.ba || svcId || '').split(',').filter(Boolean);
      let list = AG.PROJECTS.filter((p) => p.services.some((s) => want.includes(s)));
      const fallback = !list.length;
      if (fallback) list = AG.PROJECTS.filter((p) => p.featured);
      if (!list.length) { box.hidden = true; return; }
      list = list.slice(0, 5);
      const svcName = (id) => (AG.service(id) || {}).short || id;
      const mood = MOOD[want[0]] || MOOD.ppf;
      const title = /bay/i.test(box.dataset.title || '') ? '' : (box.dataset.title || '');
      box.innerHTML = `
        <div class="pjx">
          <div class="pjx__txt">
            <span class="label"><span class="n">${esc(box.dataset.n || '04')}</span> / Project facts</span>
            <h2 class="h2 mt-3">${title || 'Recent <span class="serif-o">projects.</span>'}</h2>
            <p class="mt-3">${fallback ? 'Recent work from neighbouring services.' : 'Recent work from the studio, told in facts: the car, the steps and the time it spent with us.'}</p>
            <div class="pjx__tabs" role="tablist" aria-label="Choose a project">${list.map((p, i) => `<button class="chip" type="button" role="tab" aria-selected="${i === 0}" aria-pressed="${i === 0}" data-i="${i}">${esc(p.car.replace(/^(BMW|Volkswagen|Mercedes-Benz|Toyota|Land Rover) /, '').replace(/ — .*$/, ''))}</button>`).join('')}</div>
            <div class="pjx__card glass" aria-live="polite"></div>
            <a class="link-u mt-3" style="display:inline-flex;min-height:44px;align-items:center" href="case-files.html">See every Case File</a>
          </div>
          <figure class="pjx__pic"><img src="assets/photo/${mood[0]}.jpg" alt="${esc(mood[1])}" loading="lazy"><span class="gtag gtag--illus">Illustrative photography</span></figure>
        </div>`;
      const show = (i) => {
        const p = list[i];
        $('.pjx__card', box).innerHTML = `<div class="pjx__hd"><b>${esc(p.car)}</b><span>${p.services.map(svcName).join(' · ')}${p.partner ? ' · ' + esc(p.partner) : ''}</span></div>
          <p>${esc(p.problem)}</p>
          <ol class="pjx__steps">${(p.steps || []).slice(0, 6).map((st) => `<li>${esc(st)}</li>`).join('')}</ol>
          <div class="pjx__ft"><span>${p.days} day${p.days > 1 ? 's' : ''} in studio</span>${p.reel ? `<a href="${p.reel}" target="_blank" rel="noopener">Watch the reel ${I.arrowUR || ''}</a>` : ''}</div>`;
        $$('.pjx__tabs .chip', box).forEach((c, k) => { c.setAttribute('aria-pressed', k === i); c.setAttribute('aria-selected', k === i); });
      };
      box.addEventListener('click', (e) => { const c = e.target.closest('.pjx__tabs .chip'); if (c) show(+c.dataset.i); });
      show(0);
    });
  }

  /* abstract mood image per project: never an identifiable make/model, so it cannot pass for the client car */
  const MOODS = { ppf: ['ppf-film', 'matte-headlight', 'silhouette', 'headlight-close'], ceramic: ['beading-black', 'beading-red', 'hero-3', 'tunnel'], detailing: ['brake-system', 'leather', 'brake-rs6', 'matte-mirror'], wrap: ['matte-led', 'matte-side', 'matte-mirror'], aesthetics: ['interior-s63', 'leather', 'headlight-halo'] };
  const moodN = {};
  const moodFor = (p) => { const k = (p.services && p.services[0]) || 'ppf'; const l = MOODS[k] || MOODS.ppf; moodN[k] = (moodN[k] || 0) + 1; return l[moodN[k] % l.length]; };

  /* ---------- related case files ---------- */
  function caseCard(p) {
    const tags = p.services.map((s) => (AG.service(s) || {}).short || s).join(' · ');
    if (p.pending || !p.cover) {
      return `<article class="case case--text">
        <div class="case__img"><span>${esc(p.car)}</span></div>
        <div class="case__body"><span class="tiny">${esc(tags)}${p.partner ? ' · ' + esc(p.partner) : ''}</span><h3>${esc(p.car)}</h3><p>${esc(p.problem)}</p>
        ${p.reel ? `<a class="case__go" href="${p.reel}" target="_blank" rel="noopener">Watch the reel ${I.arrowUR}</a>` : `<span class="case__go muted">Stills coming soon</span>`}</div></article>`;
    }
    return `<a class="case" href="case-files.html#${p.id}" data-cursor="VIEW">
      <div class="case__img"><img src="assets/photo/${moodFor(p)}.jpg" alt="" loading="lazy"><span class="gtag gtag--illus">Illustrative photography</span></div>
      <div class="case__body"><span class="tiny">${esc(tags)} · ${p.days} day${p.days > 1 ? 's' : ''}</span><h3>${esc(p.car)}</h3><p>${esc(p.problem)}</p><span class="case__go">Open the Case File ${I.arrow}</span></div></a>`;
  }
  function cases() {
    $$('[data-cases]').forEach((box) => {
      const want = (box.dataset.cases || svcId || '').split(',');
      const max = +box.dataset.max || 3;
      let list = AG.PROJECTS.filter((p) => p.services.some((s) => want.includes(s)));
      list.sort((a, b) => (a.pending ? 1 : 0) - (b.pending ? 1 : 0) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
      list = list.slice(0, max);
      if (!list.length) {
        box.innerHTML = `<div class="empty"><p class="h4 head">${esc(box.dataset.empty || 'New projects for this service are on their way.')}</p><p class="mt-2">Follow the latest builds as they happen.</p><div class="row mt-3" style="justify-content:center"><a class="btn btn--sm" href="${AG.BIZ.instagram}" target="_blank" rel="noopener">@argentum_za on Instagram</a><a class="btn btn--sm" href="case-files.html">All Case Files</a></div></div>`;
        return;
      }
      box.innerHTML = `<div class="cases" data-stagger>${list.map(caseCard).join('')}</div>`;
      reveal(box);
    });
  }

  /* ---------- FAQs + JSON-LD ---------- */
  function faqs() {
    $$('[data-faq]').forEach((box) => {
      const groups = (box.dataset.faq || svcId + ',general').split(',');
      const list = AG.FAQS.filter((f) => groups.includes(f.g));
      const gMax = +box.dataset.general || 3; let gc = 0;
      const items = list.filter((f) => f.g !== 'general' || gc++ < gMax);
      box.innerHTML = `<div class="acc">${items.map((f, i) => `<div class="acc__item${i === 0 ? ' is-open' : ''}"><button class="acc__q" type="button">${esc(f.q)}<i></i></button><div class="acc__a"><div><p>${esc(f.a)}</p></div></div></div>`).join('')}</div>`;
      AGUI.accordions(box);
      const ld = document.createElement('script'); ld.type = 'application/ld+json';
      ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
      document.head.appendChild(ld);
    });
  }

  /* ---------- Service JSON-LD ---------- */
  function serviceLD() {
    if (!svc) return;
    const B = AG.BIZ;
    const offers = svc.packages.filter((p) => AG.priceOf(p, 'hatch') > 0).map((p) => ({ '@type': 'Offer', name: p.name, priceCurrency: 'ZAR', price: AG.priceOf(p, 'hatch') }));
    const ld = { '@context': 'https://schema.org', '@type': 'Service', name: svc.name, serviceType: svc.name, description: svc.blurb, areaServed: ['Durban', 'Umhlanga', 'Ballito', 'KwaZulu-Natal'],
      provider: { '@type': 'AutoRepair', name: B.name, telephone: B.phoneIntl, email: B.email, address: { '@type': 'PostalAddress', streetAddress: '83 Intersite Avenue, Unit 11, Flamingo Business Park', addressLocality: 'Durban', postalCode: '4001', addressCountry: 'ZA' } } };
    if (offers.length) ld.offers = offers;
    const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); document.head.appendChild(s);
  }

  /* ---------- hero parallax (subtle) ---------- */
  function hero() {
    const vh = $('.vh'); if (vh) requestAnimationFrame(() => vh.classList.add('is-in'));
    const img = $('.shero__bg img, .vh__img'); if (!img || !hasGsap()) return;
    gsap.fromTo(img, { yPercent: 0 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: img.closest('.shero, .vh'), start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* .img-reveal is clipped to zero height, so an observer on the element itself never
     crosses its threshold when it starts below the fold — watch its parent instead */
  function imgReveals() {
    const pio = new IntersectionObserver((ents) => ents.forEach((e) => { if (!e.isIntersecting) return; $$(':scope > .img-reveal', e.target).forEach((c) => c.classList.add('is-in')); pio.unobserve(e.target); }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    $$('.img-reveal:not(.is-in)').forEach((el) => pio.observe(el.parentElement));
  }

  prices(); process(); beforeAfter(); cases(); faqs(); serviceLD(); hero(); imgReveals();
  addEventListener('load', refresh);
  return { reveal, esc, refresh, scrollToEl, hasGsap, DESKTOP, caseCard };
})();
