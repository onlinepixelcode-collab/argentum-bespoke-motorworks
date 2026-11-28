(function () {
  const { $, $$, I } = AGUI; const { esc, svcName } = AGP;
  const all = AG.PROJECTS.slice();
  const withPhotos = all.filter((p) => p.photos).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  const pending = all.filter((p) => !p.photos);
  const ordered = withPhotos.concat(pending);
  const no = (p) => String(ordered.indexOf(p) + 1).padStart(2, '0');
  const state = { svc: 'all', brand: 'all' };
  const arrowUR = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>';
  const titleHTML = (car) => { const parts = car.split(' '); const last = parts.pop(); return `${esc(parts.join(' '))} <span class="serif">${esc(last)}</span>`; };

  /* ---------- filters ---------- */
  const svcs = ['all', ...Array.from(new Set(all.flatMap((p) => p.services))).sort((a, b) => ['ppf', 'ceramic', 'detailing', 'wrap', 'aesthetics'].indexOf(a) - ['ppf', 'ceramic', 'detailing', 'wrap', 'aesthetics'].indexOf(b))];
  const brands = ['all', ...Array.from(new Set(all.map((p) => p.brand)))];
  const chip = (grp, v, label) => `<button class="chip" type="button" data-grp="${grp}" data-v="${esc(v)}" aria-pressed="${state[grp] === v}">${esc(label)}</button>`;
  $('#fSvc').innerHTML = svcs.map((s) => chip('svc', s, s === 'all' ? 'All' : svcName(s))).join('');
  $('#fBrand').innerHTML = brands.map((b) => chip('brand', b, b === 'all' ? 'All' : b)).join('');

  /* ---------- index ---------- */
  $('#cfIndex').innerHTML = ordered.map((p) => `<a href="#${p.id}" data-id="${p.id}" data-cover="">
      <span class="no">${no(p)}</span>
      <span class="car">${esc(p.car)}${p.pending ? '<span class="tag">Reel</span>' : ''}${p.partner ? `<span class="tag">${esc(p.partner)}</span>` : ''}</span>
      <span class="sv">${p.services.map(svcName).join(' · ')}</span>
      <span class="dy">${p.days} ${p.days === 1 ? 'day' : 'days'}</span>
      <span class="ar">${arrowUR}</span></a>`).join('');

  /* ---------- stories (projects with photographs) ---------- */
  $('#cfStories').innerHTML = withPhotos.map((p) => {
    const gal = (p.gallery || [p.cover]);
    const cover = AGP.mood(p);
    // licensed mood photography only: one framed image, clearly tagged, never captioned as this car
    const media = `<figure class="frame cf-hero ${cover.land ? 'land' : ''} img-reveal" style="margin:0;position:relative"><img src="${cover.src}" alt="${esc(cover.alt || '')}" loading="lazy"><span class="gtag gtag--illus">Illustrative photography</span></figure>`;
    const thumbs = '';
    return `<article class="cf-story" id="${p.id}" data-svc="${p.services.join(' ')}" data-brand="${esc(p.brand)}" aria-labelledby="t-${p.id}">
      <div class="wrap">
        <div class="cf-head">
          <div class="cf-head__l"><div class="cf-no" data-reveal>Case file ${no(p)}${p.partner ? ` · For ${esc(p.partner)}` : ''}</div><h2 class="cf-title" id="t-${p.id}" data-reveal>${titleHTML(p.car)}</h2></div>
          <dl class="cf-head__r cf-facts" data-reveal>
            <div><dt>Time taken</dt><dd class="big">${p.days}<span> ${p.days === 1 ? 'day' : 'days'}</span></dd></div>
            <div><dt>Marque</dt><dd>${esc(p.brand)}</dd></div>
            <div style="grid-column:1/-1"><dt>Services</dt><dd style="font-size:17px">${p.services.map(AGP.svcFull).join(' · ')}</dd></div>
          </dl>
        </div>
        <div class="cf-body">
          <div class="cf-media">${media}${thumbs}</div>
          <div class="cf-text" data-reveal>
            <div class="label mb-3"><span class="n">—</span> The brief</div>
            <p class="cf-problem">${esc(p.problem)}</p>
            <div class="label mb-2"><span class="n">${String(p.steps.length).padStart(2, '0')}</span> steps</div>
            <ol class="cf-steps">${p.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
            <div class="row">
              <a class="btn btn--primary btn--sm magnetic" href="reserve.html?service=${p.services[0]}">Book this treatment ${I.arrow}</a>
              ${p.reel ? `<a class="btn btn--sm" href="${p.reel}" target="_blank" rel="noopener">Watch the reel ${arrowUR}</a>` : ''}
            </div>
          </div>
        </div>
      </div>
    </article>`;
  }).join('');

  /* ---------- pending (no stills yet) ---------- */
  $('#cfPending').innerHTML = pending.map((p) => `<article class="pcard" id="${p.id}" data-svc="${p.services.join(' ')}" data-brand="${esc(p.brand)}" data-reveal>
      <span class="pcard__bg" aria-hidden="true">${no(p)}</span>
      <span class="pcard__no">Case file ${no(p)}</span>
      <h3>${esc(p.car)}</h3>
      ${p.partner ? `<span class="partner-l">For ${esc(p.partner)}</span>` : ''}
      <p class="mt-2">${esc(p.problem)}</p>
      <ol>${p.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
      <div class="pcard__ft">
        ${p.reel ? `<a class="btn btn--sm btn--primary" href="${p.reel}" target="_blank" rel="noopener">Watch the reel ${arrowUR}</a>` : `<span class="note">Stills and reel coming soon</span>`}
        <span class="note">${p.days} ${p.days === 1 ? 'day' : 'days'} · ${p.services.map(svcName).join(' · ')}</span>
      </div>
    </article>`).join('');


  /* ---------- lightbox ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lb]'); if (!b) return;
    const p = all.find((x) => x.id === b.dataset.lb); if (!p) return;
    const gal = p.gallery || [p.cover];
    AGP.lightbox(gal.map((g) => { const ph = AGP.photo(g) || {}; return { src: g, alt: ph.alt || p.car, cap: `<b>${esc(p.car)}</b> · ${esc(ph.alt || '')}` }; }), +b.dataset.i || 0);
  });

  /* ---------- filtering ---------- */
  const match = (el) => (state.svc === 'all' || el.dataset.svc.split(' ').includes(state.svc)) && (state.brand === 'all' || el.dataset.brand === state.brand);
  function apply() {
    $$('.chip[data-grp]').forEach((c) => c.setAttribute('aria-pressed', state[c.dataset.grp] === c.dataset.v));
    let n = 0;
    $$('.cf-story, .pcard').forEach((el) => { const ok = match(el); el.classList.toggle('is-hidden', !ok); if (ok) n++; });
    $$('#cfIndex a').forEach((a) => { const el = document.getElementById(a.dataset.id); a.classList.toggle('is-hidden', el.classList.contains('is-hidden')); });
    $('#cfCount').innerHTML = `<b>${n}</b> of ${all.length} case files`;
    $('#cfEmpty').classList.toggle('is-on', n === 0);
    $('#reels').style.display = $$('.pcard:not(.is-hidden)').length ? '' : 'none';
    AGP.refresh();
  }
  $('#cfFilters').addEventListener('click', (e) => { const c = e.target.closest('.chip[data-grp]'); if (!c) return; state[c.dataset.grp] = c.dataset.v; apply(); });
  $('#cfReset').addEventListener('click', () => { state.svc = 'all'; state.brand = 'all'; apply(); });
  apply();

  /* ---------- deep links #id ---------- */
  function openHash(smooth) {
    const id = decodeURIComponent(location.hash.slice(1)); if (!id) return;
    const el = document.getElementById(id); if (!el || !(el.classList.contains('cf-story') || el.classList.contains('pcard'))) return;
    if (el.classList.contains('is-hidden')) { state.svc = 'all'; state.brand = 'all'; apply(); }
    $$('.is-target').forEach((x) => x.classList.remove('is-target'));
    el.classList.add('is-target'); el.querySelectorAll('[data-reveal]').forEach((r) => r.classList.add('is-in')); el.classList.add('is-in');
    const go = () => { if (window.__lenis) { __lenis.resize && __lenis.resize(); AGP.refresh(); } if (window.__lenis) __lenis.scrollTo(el, { offset: -70, immediate: !smooth }); else el.scrollIntoView({ behavior: smooth && !AGUI.RM ? 'smooth' : 'auto' }); };
    setTimeout(go, smooth ? 0 : 120);
  }
  $('#cfIndex').addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); history.replaceState(null, '', '#' + a.dataset.id); openHash(true); });
  addEventListener('hashchange', () => openHash(true));

  /* ---------- cursor-follow preview on the index ---------- */
  if (AGUI.FINE && !AGUI.RM) {
    const th = $('#cfThumb'), im = th.querySelector('img'); let x = 0, y = 0, cx = 0, cy = 0, raf;
    const loop = () => { cx += (x - cx) * .18; cy += (y - cy) * .18; th.style.transform = `translate(${cx + 28}px,${cy - 140}px) scale(${th.classList.contains('is-on') ? 1 : .85})`; raf = requestAnimationFrame(loop); };
    $('#cfIndex').addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; });
    $('#cfIndex').addEventListener('mouseover', (e) => { const a = e.target.closest('a'); if (a && a.dataset.cover) { im.src = a.dataset.cover; th.classList.add('is-on'); if (!raf) loop(); } else th.classList.remove('is-on'); });
    $('#cfIndex').addEventListener('mouseleave', () => { th.classList.remove('is-on'); cancelAnimationFrame(raf); raf = null; });
  }

  AGP.jsonld({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Case Files — Argentum Bespoke Motorworks', hasPart: withPhotos.map((p) => ({ '@type': 'CreativeWork', name: p.car, description: p.problem, url: `case-files.html#${p.id}` })) });

  AGP.boot(() => { AGP.reveal(document); openHash(false); });
})();
