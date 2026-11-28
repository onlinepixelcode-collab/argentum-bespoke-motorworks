(function () {
  const { $, $$ } = AGUI; const { esc } = AGP;
  const g = $('#nfGauge'); g.insertAdjacentHTML('afterbegin', AGUI.gaugeSVG({}));
  const kmh = $('#nfKmh');

  /* needle: cruising, then drops to zero with a little bounce */
  function drop() {
    if (AGUI.RM || !window.gsap) { AGUI.setGauge(g, 0); kmh.textContent = '000'; return; }
    const st = { p: 0 };
    const set = () => { AGUI.setGauge(g, st.p); kmh.textContent = String(Math.round(st.p * 240)).padStart(3, '0'); };
    g.querySelector('.fill').style.transition = 'none';
    gsap.timeline({ delay: .3 })
      .to(st, { p: .78, duration: 1.1, ease: 'power3.out', onUpdate: set })
      .to(st, { p: .72, duration: .25, ease: 'sine.inOut', yoyo: true, repeat: 3, onUpdate: set })
      .to(st, { p: 0, duration: 1.6, ease: 'bounce.out', onUpdate: set });
  }

  /* search: page names + knowledge base answers */
  const PAGES = [
    ['index.html', 'Home'], ['studio.html', 'The Studio'], ['services.html', 'Protection & Services'], ['pricing.html', 'Packages & Pricing'],
    ['paint-protection-film.html', 'Paint Protection Film (PPF)'], ['ceramic-coatings.html', 'Ceramic Coatings'], ['detailing-paint-correction.html', 'Detailing & Paint Correction'],
    ['vinyl-wraps.html', 'Vinyl Wraps'], ['wrap-studio.html', 'Wrap Studio'], ['cosmetic-aesthetics.html', 'Glass, Lights & Interior'], ['case-files.html', 'Case Files'],
    ['collection.html', 'The Collection'], ['gallery.html', 'Studio Gallery'], ['courtesy-fleet.html', 'Courtesy Fleet'], ['warranty-aftercare.html', 'Warranty & Aftercare'],
    ['reviews.html', 'Client Reviews'], ['trusted-by.html', 'Trusted By'], ['knowledge-base.html', 'Knowledge Base'], ['contact.html', 'Visit the Studio · Contact'],
    ['reserve.html', 'Reserve your slot · Book'], ['login.html', 'Login'], ['my-garage.html', 'My Garage · Track my car'], ['terms.html', 'Terms of Service'], ['privacy.html', 'Privacy Policy'],
  ].map(([h, t]) => ({ h, t, k: 'Page' }));
  const FAQ = (window.AGKB ? AGKB.ITEMS : AG.FAQS).map((f) => ({ h: 'knowledge-base.html?q=' + encodeURIComponent(f.q.split(' ').slice(0, 4).join(' ')), t: f.q, k: 'Answer', body: f.a }));
  const ALL = PAGES.concat(FAQ);
  const input = $('#nfQ'), res = $('#nfRes'); let act = -1;
  const hl = (s, terms) => { let o = esc(s); terms.forEach((t) => { o = o.replace(new RegExp('(' + esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark class="hl">$1</mark>'); }); return o; };
  function run() {
    const q = input.value.trim().toLowerCase(); act = -1;
    if (!q) { res.classList.remove('is-on'); input.setAttribute('aria-expanded', 'false'); return; }
    const terms = q.split(/\s+/).filter(Boolean);
    const hits = ALL.map((x) => { const hay = (x.t + ' ' + (x.body || '')).toLowerCase(); const ok = terms.every((t) => hay.includes(t)); const score = (x.k === 'Page' ? 2 : 0) + terms.filter((t) => x.t.toLowerCase().includes(t)).length * 3; return ok ? { ...x, score } : null; }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 8);
    res.innerHTML = hits.length ? hits.map((x, i) => `<a role="option" id="nfo-${i}" href="${x.h}">${hl(x.t, terms)}<small>${x.k}</small></a>`).join('') : `<p>Nothing found. Try “ceramic”, “warranty” or <a class="link-u" href="knowledge-base.html">browse the knowledge base</a>.</p>`;
    res.classList.add('is-on'); input.setAttribute('aria-expanded', 'true');
  }
  input.addEventListener('input', run);
  input.addEventListener('keydown', (e) => {
    const opts = $$('a', res);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!opts.length) return; act = (act + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length; opts.forEach((o, i) => o.classList.toggle('is-act', i === act)); input.setAttribute('aria-activedescendant', opts[act].id); }
    else if (e.key === 'Enter') { const o = opts[act >= 0 ? act : 0]; if (o) location.href = o.getAttribute('href'); }
    else if (e.key === 'Escape') { res.classList.remove('is-on'); input.setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.nf__search')) res.classList.remove('is-on'); });

  AGP.boot(() => { drop(); AGP.reveal(document); });
})();
