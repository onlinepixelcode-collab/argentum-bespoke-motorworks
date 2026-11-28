/* Cosmetic page — treatment index with cursor-following photo peek */
(function () {
  const { $, $$, RM } = window.AGUI;
  const esc = AGSVC.esc;
  const p = (id) => AG.pkg(id);
  const T = [
    { n: '01', name: 'Smoked lights', pkg: p('aes-smoked'), img: 'assets/photo/headlight-black.jpg', alt: 'Projector headlight on a glossy black car', text: 'Medium smoked film across the headlights and fogs — a darker, sharper face that stays roadworthy.' },
    { n: '02', name: 'Glass coating', pkg: p('aes-glass'), img: 'assets/photo/beading-black.jpg', alt: 'Water beading on dark grey paint beside a door handle', text: 'A hydrophobic layer on the windscreen and side glass. Rain beads up and blows off at speed.' },
    { n: '03', name: 'Leather & plastics', pkg: p('aes-leather'), img: 'assets/photo/leather.jpg', alt: 'Close-up of black leather seat bolsters and stitching', text: 'Deep interior clean, then a coating on leather, plastics and trim against spills, dye transfer and UV fade.' },
    { n: '04', name: 'Wheel coating', quote: true, img: 'assets/photo/brake-rs6.jpg', alt: 'Carbon-ceramic brake disc and calliper with the wheel removed', text: 'Faces and barrels coated so brake dust rinses off instead of baking on. Priced per set after we see the wheels.' },
  ];
  const ARROW = '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h16M14 6l6 6-6 6"/></svg>';
  $('#tx').innerHTML = T.map((t, i) => {
    const price = t.quote ? '<span class="price is-q">Quoted after inspection</span>' : `<span class="price"><small>From</small>${AG.fmt(AG.priceOf(t.pkg, 'hatch'))}</span>`;
    const cta = t.quote
      ? `<button class="btn btn--sm" data-open-concierge="quote">Get a quote</button>`
      : `<a class="btn btn--sm btn--primary" href="reserve.html?service=aesthetics&pkg=${t.pkg.id}" data-cursor="BOOK">Reserve ${ARROW}</a>`;
    return `<div class="tx__row" data-i="${i}" data-reveal>
      <span class="tx__n">${t.n}</span>
      <div><h3 class="tx__name">${esc(t.name)}</h3></div>
      <div class="tx__thumb"><img src="${t.img}" alt="${esc(t.alt)}" loading="lazy"></div>
      <p>${esc(t.text)}${t.pkg ? ` <span class="muted">· ${t.pkg.days} day</span>` : ''}</p>
      <div class="tx__end">${price}${cta}</div>
    </div>`;
  }).join('');
  AGSVC.reveal($('#tx'));

  const peek = $('#txPeek');
  peek.innerHTML = T.map((t) => `<img src="${t.img}" alt="">`).join('');
  const imgs = $$('img', peek);
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
  const loop = () => { cx += (tx - cx) * .16; cy += (ty - cy) * .16; peek.style.left = cx + 'px'; peek.style.top = cy + 'px'; raf = peek.classList.contains('is-on') ? requestAnimationFrame(loop) : null; };
  $$('.tx__row').forEach((row) => {
    row.addEventListener('mouseenter', (e) => { imgs.forEach((im, k) => im.classList.toggle('is-on', k === +row.dataset.i)); tx = cx = e.clientX + 230; ty = cy = e.clientY; peek.classList.add('is-on'); if (!raf) raf = requestAnimationFrame(loop); });
    row.addEventListener('mousemove', (e) => { tx = e.clientX + 230; ty = e.clientY; if (RM) { cx = tx; cy = ty; } });
    row.addEventListener('mouseleave', () => peek.classList.remove('is-on'));
  });
})();
