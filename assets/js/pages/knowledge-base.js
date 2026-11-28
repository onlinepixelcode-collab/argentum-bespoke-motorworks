(function () {
  const { $, $$ } = AGUI; const { esc } = AGP;
  const { GROUPS, ITEMS } = AGKB;
  const LINKS = { ppf: ['paint-protection-film.html', 'Paint protection film'], ceramic: ['ceramic-coatings.html', 'Ceramic coatings'], detailing: ['detailing-paint-correction.html', 'Detailing & correction'], wrap: ['wrap-studio.html', 'Wrap Studio'], booking: ['reserve.html', 'Reserve your slot'], general: ['warranty-aftercare.html', 'Warranty & aftercare'] };
  const groups = GROUPS.map((g) => ({ ...g, items: ITEMS.filter((x) => x.g === g.id) })).filter((g) => g.items.length);

  $('#kbGroups').innerHTML = groups.map((g, gi) => `<section class="kb-grp" id="g-${g.id}" aria-labelledby="gh-${g.id}">
      <div class="kb-grp__h"><span class="n">${String(gi + 1).padStart(2, '0')}</span><h2 id="gh-${g.id}">${esc(g.name)}</h2></div>
      <div class="acc">${g.items.map((it, i) => `<div class="acc__item" data-q="${esc((it.q + ' ' + it.a).toLowerCase())}">
          <button class="acc__q" id="q-${g.id}-${i}" aria-controls="a-${g.id}-${i}"><span class="qt">${esc(it.q)}</span><i aria-hidden="true"></i></button>
          <div class="acc__a" id="a-${g.id}-${i}" role="region" aria-labelledby="q-${g.id}-${i}"><div><p class="at">${esc(it.a)}</p>${i === g.items.length - 1 ? `<a class="more link-u" href="${LINKS[g.id][0]}">${LINKS[g.id][1]} →</a>` : ''}</div></div>
        </div>`).join('')}</div>
    </section>`).join('');
  AGUI.accordions($('#kbGroups'));

  $('#kbNav').innerHTML = groups.map((g) => `<li><a href="#g-${g.id}" data-g="${g.id}">${esc(g.name)}<span>${g.items.length}</span></a></li>`).join('');
  $('#kbSugg').innerHTML = ['Self-healing', 'Warranty', 'Courtesy car', 'Deposit', 'Wash', 'How long'].map((s) => `<button class="chip" type="button" data-s="${s}">${s}</button>`).join('');
  $('#kbWa').href = AGStore.waLink('Hi Argentum, I have a question:');
  const gEl = $('#kbGauge'); if (gEl) { gEl.innerHTML = AGUI.gaugeSVG({ ticks: false }); setTimeout(() => AGUI.setGauge(gEl, .62), 600); }

  /* ---------- live search with highlight ---------- */
  const items = $$('#kbGroups .acc__item');
  items.forEach((it) => { it._q = it.querySelector('.qt').textContent; it._a = it.querySelector('.at').textContent; });
  const hl = (text, terms) => {
    let out = esc(text);
    if (!terms.length) return out;
    const re = new RegExp('(' + terms.map((t) => esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    return out.replace(re, '<mark class="hl">$1</mark>');
  };
  function search(raw) {
    const q = raw.trim().toLowerCase();
    const terms = q.split(/\s+/).filter((t) => t.length > 1 || /\d/.test(t));
    $('#kbForm').classList.toggle('has-q', !!q);
    let n = 0;
    items.forEach((it) => {
      const ok = !terms.length || terms.every((t) => it.dataset.q.includes(t));
      it.hidden = !ok; if (ok) n++;
      it.querySelector('.qt').innerHTML = hl(it._q, terms);
      it.querySelector('.at').innerHTML = hl(it._a, terms);
      const open = ok && terms.length > 0 && n <= 3;
      if (terms.length) { it.classList.toggle('is-open', open); it.querySelector('.acc__q').setAttribute('aria-expanded', open); }
    });
    $$('.kb-grp').forEach((g) => { const c = g.querySelectorAll('.acc__item:not([hidden])').length; g.hidden = c === 0; const a = $(`#kbNav a[data-g="${g.id.slice(2)}"]`); if (a) { a.classList.toggle('is-empty', c === 0); a.querySelector('span').textContent = c; } });
    $('#kbStatus').innerHTML = q ? (n ? `<b>${n}</b> answer${n === 1 ? '' : 's'} for “${esc(raw.trim())}”` : '') : `${items.length} answers across ${groups.length} topics`;
    $('#kbEq').textContent = raw.trim(); $('#kbEmpty').classList.toggle('is-on', !!q && n === 0);
    AGP.refresh(); if (window.__lenis && __lenis.resize) __lenis.resize();
  }
  let t; const input = $('#kbQ');
  input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => search(input.value), 90); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape') { input.value = ''; search(''); } });
  $('#kbClear').addEventListener('click', () => { input.value = ''; search(''); input.focus(); });
  $('#kbSugg').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (!b) return; input.value = b.dataset.s; search(input.value); });
  const pre = new URLSearchParams(location.search).get('q'); if (pre) input.value = pre;
  search(input.value);

  /* ---------- topic nav: scroll + active state ---------- */
  $('#kbNav').addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); const el = document.getElementById('g-' + a.dataset.g); if (!el || el.hidden) return; if (window.__lenis) __lenis.scrollTo(el, { offset: -100 }); else el.scrollIntoView({ behavior: 'smooth' }); });
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) $$('#kbNav a').forEach((a) => a.classList.toggle('is-on', 'g-' + a.dataset.g === en.target.id)); }), { rootMargin: '-30% 0px -60% 0px' });
  $$('.kb-grp').forEach((g) => io.observe(g));

  AGP.jsonld({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: ITEMS.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) });

  AGP.boot(() => AGP.reveal(document));
})();
