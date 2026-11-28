(function () {
  const { $, $$ } = AGUI;
  const G = [
    { id: 'ppf', tab: 'PPF', k: 'Paint protection film', img: 'assets/photo/matte-headlight.jpg', alt: 'Thin lines of light tracing the bonnet and headlight of a dark sports car',
      week: [['48 h', 'Keep it dry. Film adhesive is still settling.'], ['7 days', 'No washing. Tiny haze or moisture spots clear as the film cures.'], ['30 days', 'Avoid pressure washing near film edges.']],
      dos: ['Hand wash with a pH-neutral shampoo and a soft mitt', 'Remove bird droppings, sap and insects promptly', 'Let sun or warm water heal light swirls in the top coat', 'Keep a pressure washer at least 30 cm from edges'],
      donts: ['Automatic brush car washes', 'Abrasive polishes or cutting compounds on the film', 'Picking at or lifting an edge — call us instead', 'Solvent-based tar removers straight on the film'] },
    { id: 'ceramic', tab: 'Ceramic', k: 'Ceramic coatings', img: 'assets/photo/beading-black.jpg', alt: 'Water beading on dark grey paint beside a door handle',
      week: [['24 h', 'Keep the car dry and out of rain if you can.'], ['7 days', 'No soaps or chemicals while the coating hardens.'], ['2 weeks', 'Full hardness. Normal washing from here.']],
      dos: ['Two-bucket hand wash with a pH-neutral shampoo', 'Rinse first to lift grit before the mitt touches paint', 'Dry with a clean, plush microfibre towel', 'Book a maintenance wash every three months'],
      donts: ['Automatic brush washes', 'Waxes or sealants over the coating', 'Washing in direct midday sun', 'Leaving water spots to dry on the paint'] },
    { id: 'wrap', tab: 'Wraps', k: 'Vinyl wraps', img: 'assets/photo/m4-matte.jpg', alt: 'Matte black performance coupé parked in front of a workshop',
      week: [['48 h', 'Let the vinyl settle. Avoid long drives on dirt roads.'], ['7 days', 'No washing while the adhesive reaches full bond.'], ['30 days', 'Keep pressure washers well away from seams and edges.']],
      dos: ['Hand wash with a wrap-safe, pH-neutral shampoo', 'Clean fuel spills off the vinyl straight away', 'Park in shade or under cover where possible', 'Use matte-specific products on matte and satin films'],
      donts: ['Polish or wax on matte or satin finishes', 'Pressure washing directly at edges or seams', 'Scrapers or ice scrapers on the film', 'Automatic brush washes'] },
    { id: 'interior', tab: 'Interior & glass', k: 'Glass, lights & interior', img: 'assets/photo/interior-tan.jpg', alt: 'Tan leather sports seats and dashboard of a performance car',
      week: [['24 h', 'Glass coating: keep glass dry and avoid the wipers.'], ['48 h', 'Leather coating: avoid spills and wet clothing on seats.'], ['7 days', 'Smoked light film: no pressure washing near the lights.']],
      dos: ['Wipe leather with a damp microfibre and a pH-neutral interior cleaner', 'Let rain bead off coated glass at speed', 'Replace worn wiper blades to protect the coating', 'Clean light film with shampoo and a soft cloth only'],
      donts: ['Harsh solvents, silicone dressings or magic erasers on leather', 'Running wipers on dry, dusty glass', 'Ammonia glass cleaners on tinted or coated glass', 'Abrasive pads on smoked light film'] },
  ];
  $('#gTabs').innerHTML = G.map((g, i) => `<button role="tab" id="t-${g.id}" aria-controls="p-${g.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><small>${String(i + 1).padStart(2, '0')}</small><b>${g.tab}</b></button>`).join('');
  $('#gPanels').innerHTML = G.map((g, i) => `<div class="gpanel" role="tabpanel" id="p-${g.id}" aria-labelledby="t-${g.id}" ${i ? 'hidden' : ''} tabindex="0">
      <div class="gpanel__img"><img src="${g.img}" alt="${g.alt}" loading="lazy"></div>
      <div class="gpanel__body">
        <h3 class="h2">${g.k}</h3>
        <div class="first-week">${g.week.map(([t, d]) => `<div><b>${t}</b><span>${d}</span></div>`).join('')}</div>
        <div class="dodont"><div class="do"><h4 class="head">Do</h4><ul>${g.dos.map((x) => `<li>${x}</li>`).join('')}</ul></div><div class="dont"><h4 class="muted">Avoid</h4><ul>${g.donts.map((x) => `<li>${x}</li>`).join('')}</ul></div></div>
        <div class="row mt-4"><a class="btn btn--primary btn--sm" href="reserve.html?service=detailing&amp;pkg=det-decon">Book a maintenance wash</a><button class="btn btn--sm" data-open-concierge>Ask about ${g.tab.toLowerCase()}</button></div>
      </div>
    </div>`).join('');

  const tabs = $$('#gTabs [role=tab]');
  const select = (t, focus) => {
    tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); p.hidden = !on; if (on && !AGUI.RM) { p.classList.remove('is-anim'); void p.offsetWidth; p.classList.add('is-anim'); } });
    if (focus) t.focus(); AGP.refresh();
  };
  tabs.forEach((t) => t.addEventListener('click', () => select(t)));
  $('#gTabs').addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement); if (i < 0) return;
    const m = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (e.key === 'Home') select(tabs[0], true); else if (e.key === 'End') select(tabs[tabs.length - 1], true); else if (m) { e.preventDefault(); select(tabs[(i + m + tabs.length) % tabs.length], true); }
  });
  // deep link: warranty-aftercare.html#ppf etc.
  const h = location.hash.slice(1); const pre = tabs.find((t) => t.id === 't-' + h); if (pre) select(pre);

  // certificate seal + cert tilt
  const seal = $('#certSeal'); seal.innerHTML = AGUI.gaugeSVG({});
  setTimeout(() => AGUI.setGauge(seal, 1), 900);
  if (AGUI.FINE && !AGUI.RM) {
    const c = $('#cert');
    c.parentElement.addEventListener('mousemove', (e) => { const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(900px) rotate(2.5deg) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
    c.parentElement.addEventListener('mouseleave', () => { c.style.transform = ''; });
    c.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)';
  }

  // schedule rail: drawn on scroll
  function rail() {
    const stops = $$('.stop'); const fill = $('#railFill');
    if (!AGP.gsapOK()) { fill.style.transform = 'none'; stops.forEach((s) => s.classList.add('is-on')); return; }
    gsap.registerPlugin(ScrollTrigger);
    const vertical = () => innerWidth <= 900;
    ScrollTrigger.create({ trigger: '#rail', start: 'top 75%', end: 'bottom 55%', scrub: .5,
      onUpdate: (s) => { fill.style.transform = vertical() ? `scaleY(${s.progress})` : `scaleX(${s.progress})`; stops.forEach((st, i) => st.classList.toggle('is-on', s.progress >= i / (stops.length - 1) - .02)); } });
  }

  AGP.jsonld({ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Warranty & Aftercare', about: AGP.business(), mainEntity: { '@type': 'WarrantyPromise', durationOfWarranty: { '@type': 'QuantitativeValue', value: 1, unitCode: 'ANN' }, warrantyScope: 'Workmanship and materials on all Argentum services' } });

  AGP.boot(() => { AGP.reveal(document); rail(); });
})();
