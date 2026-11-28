(function () {
  const { $, $$ } = AGUI; const { esc } = AGP;
  const TAGS = ['All', 'PPF', 'Ceramic', 'Wraps', 'Detailing', 'Interior', 'Studio'];
  // licensed mood photography (already interleaved by finish in kit.js); never linked to client cars
  const photos = AGP.PHOTOS.slice();
  let tag = 'All'; try { const h = decodeURIComponent(location.hash.slice(1)); if (TAGS.map((t) => t.toLowerCase()).includes(h.toLowerCase())) tag = TAGS.find((t) => t.toLowerCase() === h.toLowerCase()); } catch (e) {}
  const count = (t) => t === 'All' ? photos.length : photos.filter((p) => p.tags.includes(t)).length;

  $('#gN').textContent = String(photos.length).padStart(2, '0');
  $('#gTabs').innerHTML = TAGS.map((t) => `<button class="gtab" role="tab" aria-selected="${t === tag}" aria-controls="wall" data-t="${t}">${t}<sup>${String(count(t)).padStart(2, '0')}</sup></button>`).join('');
  $('#wall').innerHTML = photos.map((p, i) => {
    return `<button class="tile${i % 7 === 3 ? ' sq' : ''}" data-tags="${p.tags.join(' ')}" data-i="${i}" data-reveal data-cursor="VIEW" aria-label="View: ${esc(p.alt)}">
      <img src="${p.src}" alt="${esc(p.alt)}" loading="${i < 6 ? 'eager' : 'lazy'}" width="${p.land ? 1800 : 1350}" height="${p.land ? 1350 : 1800}">
      <span class="tile__no">${String(i + 1).padStart(2, '0')}</span>
      <span class="tile__cap"><span>${esc(p.alt)}</span><b>${p.tags[0]}</b></span>
    </button>`;
  }).join('');

  const visible = () => $$('.tile:not(.is-gone)');
  function apply(t, push) {
    tag = t;
    $$('.gtab').forEach((b) => b.setAttribute('aria-selected', b.dataset.t === t));
    $('#gTitle').textContent = t === 'All' ? 'All images' : `${t} images`;
    const tiles = $$('.tile');
    tiles.forEach((el) => el.classList.add('is-off'));
    setTimeout(() => {
      tiles.forEach((el) => { const ok = t === 'All' || el.dataset.tags.split(' ').includes(t); el.classList.toggle('is-gone', !ok); });
      requestAnimationFrame(() => visible().forEach((el, i) => setTimeout(() => { el.classList.remove('is-off'); el.classList.add('is-in'); }, AGUI.RM ? 0 : Math.min(i * 40, 500))));
      $('#gEmpty').classList.toggle('is-on', visible().length === 0);
      AGP.refresh(); if (window.__lenis && __lenis.resize) __lenis.resize();
    }, AGUI.RM ? 0 : 280);
    if (push) history.replaceState(null, '', t === 'All' ? location.pathname : '#' + t.toLowerCase());
  }
  $('#gTabs').addEventListener('click', (e) => { const b = e.target.closest('.gtab'); if (b && b.dataset.t !== tag) apply(b.dataset.t, true); });
  // arrow keys between tabs
  $('#gTabs').addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const tabs = $$('.gtab'); const i = tabs.indexOf(document.activeElement); if (i < 0) return;
    const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); n.click();
  });

  $('#wall').addEventListener('click', (e) => {
    const b = e.target.closest('.tile'); if (!b) return;
    const list = visible(); const items = list.map((el) => { const p = photos[+el.dataset.i]; return { src: p.src, alt: p.alt, cap: `<b>${esc(p.tags[0])}</b> · ${esc(p.alt)} · <span style="opacity:.7">Illustrative photography</span>` }; });
    AGP.lightbox(items, list.indexOf(b));
  });

  AGP.jsonld({ '@context': 'https://schema.org', '@type': 'ImageGallery', name: 'Argentum mood board — illustrative photography', image: photos.map((p) => ({ '@type': 'ImageObject', contentUrl: p.src, description: p.alt })) });

  const gt = $('#gtabs'); const hd = () => document.querySelector('.hdr'); const syncT = () => { const h = hd(); if (h && gt) gt.classList.toggle('is-up', h.classList.contains('is-hidden')); };
  addEventListener('scroll', syncT, { passive: true });
  AGP.boot(() => { const vh = $('.vh'); if (vh) vh.classList.add('is-in'); if (tag !== 'All') apply(tag, false); AGP.reveal($('#wall')); });
})();
