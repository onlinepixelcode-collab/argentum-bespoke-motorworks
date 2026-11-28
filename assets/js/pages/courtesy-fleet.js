(function () {
  const { $, $$, I } = AGUI; const { esc } = AGP;
  const F = AG.FLEET.slice().sort((a, b) => b.rate - a.rate);
  const nm = (c) => c.name.replace(/\s+(Automatic|Auto|Manual)$/i, '');

  $('#flGrid').innerHTML = F.map((c) => `<article class="fcar" data-t="${c.trans}" data-reveal>
      <div class="studio-card"><img src="${c.img}" alt="${esc(c.name)} courtesy car, side view" loading="lazy"></div>
      <div class="fcar__b">
        <h3>${esc(nm(c))}</h3>
        <div class="fcar__spec"><span>${c.trans}</span><span>${c.seats} seats</span></div>
        <div class="fcar__rate"><span class="price"><small>From</small>${AG.fmt(c.rate)}<span style="font-size:15px;color:var(--muted);font-weight:500">/day</span></span><span class="vat">excl. VAT</span></div>
      </div>
    </article>`).join('');

  $('#flSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#flSeg button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $$('.fcar').forEach((c) => c.classList.toggle('is-gone', b.dataset.t !== 'all' && c.dataset.t !== b.dataset.t));
    AGP.refresh();
  });

  /* hero carousel — one car at a time on the light studio card */
  const H = F.filter((c, k) => F.findIndex((x) => x.img === c.img) === k);
  const car = $('#flCar');
  car.innerHTML = H.map((c, i) => `<img src="${c.img}" alt="${i === 0 ? esc(c.name) : ''}" class="${i === 0 ? 'is-on' : ''}">`).join('');
  $('#flDots').innerHTML = H.map((_, i) => `<i class="${i === 0 ? 'is-on' : ''}"></i>`).join('');
  const imgs = $$('img', car), dots = $$('#flDots i');
  let i = 0;
  const meta = () => { const c = H[i]; $('#flName').textContent = nm(c); $('#flSpec').textContent = `${c.trans} · ${c.seats} seats`; $('#flRate').innerHTML = `<small>From / day excl. VAT</small>${AG.fmt(c.rate)}`; };
  meta();
  const next = () => {
    const prev = imgs[i]; prev.classList.remove('is-on'); prev.classList.add('is-out'); prev.alt = '';
    setTimeout(() => prev.classList.remove('is-out'), 1200);
    i = (i + 1) % H.length; imgs[i].classList.add('is-on'); imgs[i].alt = H[i].name;
    dots.forEach((d, k) => d.classList.toggle('is-on', k === i)); meta();
  };
  let timer = null;
  const start = () => { if (!AGUI.RM && !timer) timer = setInterval(next, 3200); };
  const stop = () => { clearInterval(timer); timer = null; };
  const show = $('.fl-show');
  show.addEventListener('mouseenter', stop); show.addEventListener('mouseleave', start);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());

  // how-it-works line
  const how = $('#how');
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { how.classList.add('is-in'); o.disconnect(); } }, { threshold: .4 }).observe(how);

  AGP.jsonld({ '@context': 'https://schema.org', '@type': 'Service', name: 'Courtesy car hire', serviceType: 'Courtesy car while your vehicle is in the studio', provider: AGP.business(), areaServed: 'Durban',
    offers: F.map((c) => ({ '@type': 'Offer', name: c.name, price: c.rate, priceCurrency: 'ZAR', priceSpecification: { '@type': 'UnitPriceSpecification', price: c.rate, priceCurrency: 'ZAR', unitText: 'DAY', valueAddedTaxIncluded: false } })) });

  AGP.boot(() => { AGP.reveal(document); start(); });
})();
