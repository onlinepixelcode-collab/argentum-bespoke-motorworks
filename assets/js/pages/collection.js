(function () {
  const { $, $$, I } = AGUI; const { esc, svcName } = AGP;
  const builds = AG.PROJECTS.filter((p) => p.photos && p.cover);
  const state = { brand: 'all', svc: 'all' };
  const ORDER = ['ppf', 'ceramic', 'detailing', 'wrap', 'aesthetics'];
  const brands = ['all', ...Array.from(new Set(builds.map((p) => p.brand)))];
  const svcs = ['all', ...Array.from(new Set(builds.flatMap((p) => p.services))).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))];
  const chip = (grp, v, l) => `<button class="chip" type="button" data-grp="${grp}" data-v="${esc(v)}" aria-pressed="${state[grp] === v}">${esc(l)}</button>`;
  $('#fBrand').innerHTML = brands.map((b) => chip('brand', b, b === 'all' ? 'All' : b)).join('');
  $('#fSvc').innerHTML = svcs.map((s) => chip('svc', s, s === 'all' ? 'All' : svcName(s))).join('');

  // ledger (facts from the data, nothing invented)
  const totalDays = builds.reduce((a, p) => a + p.days, 0);
  $('#ledger').innerHTML = `
    <div data-reveal><b>${builds.length}</b><span>Finished builds in the collection</span></div>
    <div data-reveal><b>${new Set(builds.map((p) => p.brand)).size}</b><span>Marques in the collection</span></div>
    <div data-reveal><b>${totalDays}</b><span>Studio days of work shown here</span></div>
    <div data-reveal><b>${builds.filter((p) => p.services.includes('ppf')).length}</b><span>Wrapped in paint protection film</span></div>`;

  let st = null, tween = null;
  function render() {
    const list = builds.filter((p) => (state.brand === 'all' || p.brand === state.brand) && (state.svc === 'all' || p.services.includes(state.svc)));
    $$('#colFilters .chip').forEach((c) => c.setAttribute('aria-pressed', state[c.dataset.grp] === c.dataset.v));
    $('#colCount').innerHTML = `<b>${list.length}</b> of ${builds.length} builds`;
    $('#hudT').textContent = String(list.length).padStart(2, '0');
    const track = $('#showTrack');
    if (!list.length) {
      track.innerHTML = `<div class="show__empty"><p class="h3 head mb-2">No finished builds match yet.</p><p class="mb-3">Some projects only have reels so far. See them in the case files.</p><a class="btn btn--sm" href="case-files.html#reels">Case files</a></div>`;
    } else {
      track.innerHTML = `<div class="show__intro"><div class="label mb-3"><span class="n">${String(list.length).padStart(2, '0')}</span> / On the floor</div><p class="big">The <span class="serif-o">lineup.</span></p><p class="mt-3 mb-0">${state.brand === 'all' ? 'Every marque' : esc(state.brand)} · ${state.svc === 'all' ? 'every service' : AGP.svcFull(state.svc)}</p></div>` +
        list.map((p, i) => {
          const ph = AGP.mood(p);
          return `<a class="car ${ph.land ? 'car--land' : ''}" href="case-files.html#${p.id}" data-cursor="VIEW" aria-label="${esc(p.car)}: ${p.services.map(AGP.svcFull).join(', ')}. Open case file">
            <div class="car__stage">
              ${p.partner ? `<span class="badge car__badge">${esc(p.partner)}</span>` : ''}
              <img src="${ph.src}" alt="${esc(ph.alt)}" loading="${i < 3 ? 'eager' : 'lazy'}"><span class="gtag gtag--illus">Illustrative photography</span>
              <div class="car__svc" aria-hidden="true"><ol>${p.steps.slice(0, 5).map((s) => `<li>${esc(s)}</li>`).join('')}</ol><span class="go">Case file ${I.arrow}</span></div>
            </div>
            <div class="car__plate"><span class="no">${String(i + 1).padStart(2, '0')}</span><h2>${esc(p.car)}</h2><small>${p.services.map(svcName).join(' · ')} · ${p.days}d</small></div>
          </a>`;
        }).join('') +
        `<div class="show__end"><p class="h3 mb-3">Your car, <span class="serif-o">next in line.</span></p><a class="btn btn--primary magnetic" href="reserve.html">Reserve your slot ${I.arrow}</a></div>`;
    }
    setupScroll();
  }

  function hud(p) {
    const cars = $$('#showTrack .car'); const n = cars.length; if (!n) return;
    $('#hudBar').style.width = (p * 100) + '%';
    $('#hudN').textContent = String(Math.min(n, Math.max(1, Math.round(p * (n - 1)) + 1))).padStart(2, '0');
  }

  const mm = window.matchMedia('(min-width: 761px)');
  function setupScroll() {
    if (st) { st.kill(); st = null; } if (tween) { tween.kill(); tween = null; }
    const track = $('#showTrack'); gsap && gsap.set && gsap.set(track, { x: 0 });
    if (AGP.gsapOK() && mm.matches) {
      gsap.registerPlugin(ScrollTrigger);
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      tween = gsap.to(track, { x: () => -dist(), ease: 'none' });
      st = ScrollTrigger.create({ trigger: '#show', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, animation: tween, invalidateOnRefresh: true, anticipatePin: 1, onUpdate: (s) => hud(s.progress) });
      if (window.__lenis && __lenis.resize) __lenis.resize();
      ScrollTrigger.refresh();
    } else {
      const sc = $('#showScroll');
      sc.onscroll = () => { const max = sc.scrollWidth - sc.clientWidth; hud(max > 0 ? sc.scrollLeft / max : 0); };
      if (!mm.matches) sc.scrollLeft = 0; else { // reduced motion on desktop: allow native horizontal scroll
        sc.style.overflowX = 'auto'; sc.style.scrollSnapType = 'x proximity';
      }
      hud(0);
    }
    AGP.reveal(track);
  }

  $('#colFilters').addEventListener('click', (e) => {
    const c = e.target.closest('.chip[data-grp]'); if (!c) return;
    state[c.dataset.grp] = c.dataset.v;
    const top = $('#show').getBoundingClientRect().top + scrollY;
    if (scrollY > top && window.__lenis) __lenis.scrollTo(top - 160, { immediate: true });
    render();
  });
  mm.addEventListener && mm.addEventListener('change', setupScroll);

  AGP.jsonld({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'The Collection — Previous Builds', about: builds.map((p) => ({ '@type': 'CreativeWork', name: p.car, description: p.problem })) });

  AGP.boot(() => { render(); AGP.reveal(document); addEventListener('load', () => AGP.refresh()); });
})();
