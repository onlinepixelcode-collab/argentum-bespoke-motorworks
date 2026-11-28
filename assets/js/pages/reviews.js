(function () {
  const { $, $$ } = AGUI; const { esc } = AGP;
  const r = AG.REVIEWS[0];
  const B = AG.BIZ;
  const gSearch = 'https://www.google.com/search?q=' + encodeURIComponent(B.name + ' Durban reviews');
  ['#gRead'].forEach((s) => { $(s).href = gSearch; });
  ['#gWrite', '#gWrite2'].forEach((s) => { $(s).href = 'https://www.google.com/search?q=' + encodeURIComponent(B.name + ' Durban'); });

  // stars
  const star = '<path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z"/>';
  $('#rvStars').innerHTML = Array.from({ length: 5 }, (_, i) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="bg" d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z"/><g class="fg" style="transition-delay:${0.3 + i * 0.12}s">${star}</g></svg>`).join('');

  // quote: first sentence bright, rest quieter; word-by-word reveal
  const [first, ...rest] = r.text.split(/(?<=\.)\s+/);
  const words = (s, cls) => s.split(/\s+/).map((w) => `<span class="line-mask" style="display:inline-block"><span class="${cls || ''}">${esc(w)}</span></span>`).join(' ');
  const fw = first.split(' ');
  $('#rvQuote').innerHTML = `<p style="margin:0"><span class="o">${words('“' + fw.slice(0, 2).join(' '))}</span> ${words(fw.slice(2).join(' '))} ${words(rest.join(' ') + '”', 'rest')}</p>`;
  $('#rvName').textContent = r.name;
  $('#rvAv').textContent = r.name.split(' ').map((x) => x[0]).join('');

  function play() {
    const ws = $$('#rvQuote .line-mask > span');
    if (AGUI.RM) { $('#rvStars').classList.add('is-on'); return; }
    ws.forEach((w, i) => { w.style.transform = 'translateY(110%)'; w.style.transition = `transform 1.1s cubic-bezier(.22,1,.36,1) ${0.5 + i * 0.05}s`; });
    requestAnimationFrame(() => requestAnimationFrame(() => { ws.forEach((w) => { w.style.transform = 'none'; }); $('#rvStars').classList.add('is-on'); }));
    if (AGP.gsapOK()) { gsap.registerPlugin(ScrollTrigger); gsap.to('.rv-hero__big7', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.rv-hero', start: 'top top', end: 'bottom top', scrub: true } }); }
  }

  // Review JSON-LD for the one real review only (no aggregate rating from a single review)
  AGP.jsonld({ '@context': 'https://schema.org', ...AGP.business(),
    review: [{ '@type': 'Review', author: { '@type': 'Person', name: r.name }, reviewRating: { '@type': 'Rating', ratingValue: r.stars, bestRating: 5 }, reviewBody: r.text, publisher: { '@type': 'Organization', name: 'Google' } }] });

  AGP.boot(() => { play(); AGP.reveal(document); });
})();
