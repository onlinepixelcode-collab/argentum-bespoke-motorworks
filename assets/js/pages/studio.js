/* The Studio — V2: light-sweep hero, scroll-lit manifesto, founder card,
   values with hover reveal, inside-the-studio gallery, horizontal milestones. */
(function () {
  const { $, $$ } = AGUI;
  const cc = $('#caseCount'); if (cc) cc.dataset.count = AG.PROJECTS.length;
  const fg = $('#founderGauge'); if (fg) fg.innerHTML = AGUI.gaugeSVG({ ticks: true });

  AGP.jsonld({ '@context': 'https://schema.org', '@type': 'AboutPage', name: 'The Studio — Argentum Bespoke Motorworks', about: { ...AGP.business(), founder: { '@type': 'Person', name: AG.BIZ.founder, jobTitle: 'Founder & Managing Director' } } });

  /* manifesto: wrap words so they can light up */
  const mf = $('.mf__big');
  if (mf) {
    const wrapWords = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => { if (!t) return; if (/^\s+$/.test(t)) frag.appendChild(document.createTextNode(t)); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.appendChild(s); } });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) wrapWords(n);
    });
    wrapWords(mf);
  }

  function hero() {
    const sx = $('#sx'); if (!sx) return;
    requestAnimationFrame(() => { sx.classList.add('is-in'); setTimeout(() => sx.classList.add('is-lit'), 250); });
    if (AGP.gsapOK()) gsap.to('#sx .vh__img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '#sx', start: 'top top', end: 'bottom top', scrub: true } });
  }

  function manifesto() {
    const ws = $$('.mf__big .w'); if (!ws.length) return;
    if (!AGP.gsapOK()) { ws.forEach((w) => w.classList.add('is-on')); return; }
    ScrollTrigger.create({ trigger: '#mf', start: 'top 70%', end: 'bottom 60%', scrub: true,
      onUpdate: (st) => { const n = Math.round(st.progress * ws.length * 1.15); ws.forEach((w, i) => w.classList.toggle('is-on', i < n)); } });
  }

  function founder() { if (!fg) return; const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { AGUI.setGauge(fg, 1); io.disconnect(); } }, { threshold: .4 }); io.observe(fg); }

  /* values: tap toggles on touch screens, Enter/Space on keyboard */
  $$('.vl__p').forEach((p) => {
    p.addEventListener('click', () => { const on = !p.classList.contains('is-open'); $$('.vl__p').forEach((x) => x.classList.remove('is-open')); p.classList.toggle('is-open', on); });
    p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.click(); } });
  });

  /* inside the studio: arrow buttons + mouse drag to scroll */
  function inside() {
    const tr = $('#inTrack'); if (!tr) return;
    $$('[data-in]').forEach((b) => b.addEventListener('click', () => { const c = tr.querySelector('.in__card'); tr.scrollBy({ left: (+b.dataset.in) * ((c ? c.offsetWidth : 300) + 12), behavior: AGUI.RM ? 'auto' : 'smooth' }); }));
    let down = false, x0 = 0, sl = 0, moved = false;
    tr.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; sl = tr.scrollLeft; tr.style.scrollSnapType = 'none'; });
    addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) moved = true; tr.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; tr.style.scrollSnapType = ''; });
    tr.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  }

  /* milestones: pinned horizontal scrub on desktop, native swipe on touch */
  function milestones() {
    const sec = $('#milestones'), vp = $('#msVp'), track = $('#msTrack'); if (!track) return;
    const items = $$('.ms__it', track), line = $('.ms__line', track);
    const mark = (p) => {
      line.style.setProperty('--p', p.toFixed(3));
      const lw = line.offsetWidth || 1;
      items.forEach((it) => it.classList.toggle('is-on', (it.offsetLeft + 28 - line.offsetLeft) / lw <= p + .001));
    };
    const desktop = matchMedia('(min-width: 901px)').matches;
    if (desktop && AGP.gsapOK()) {
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + Math.max(1, dist()), pin: true, scrub: .6, invalidateOnRefresh: true, onUpdate: (st) => mark(.08 + st.progress * .92) } });
      mark(.08);
    } else if (desktop) {
      vp.style.overflowX = 'auto'; mark(1);
    } else {
      const upd = () => { const max = vp.scrollWidth - vp.clientWidth; mark(max > 0 ? Math.min(1, (vp.scrollLeft + vp.clientWidth * .3) / (max + vp.clientWidth * .3)) : 1); };
      vp.addEventListener('scroll', upd, { passive: true }); upd();
    }
  }

  /* client words: slide the side cards in once */
  function reviews() {
    const side = $('#rvxSide'); if (!side) return;
    if (AGUI.RM || !('IntersectionObserver' in window)) { side.classList.add('is-in'); return; }
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { side.classList.add('is-in'); io.disconnect(); } }, { threshold: .25 });
    io.observe(side);
  }

  AGP.boot(() => { reviews(); hero(); manifesto(); founder(); inside(); milestones(); AGP.refresh(); });
})();
