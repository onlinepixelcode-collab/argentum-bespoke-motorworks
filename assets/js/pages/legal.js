/* Legal pages: table of contents from sections, scroll spy, reading progress. */
(function () {
  const { $, $$ } = AGUI;
  const secs = $$('.legal__body section[id]');
  $('#toc').innerHTML = secs.map((s) => `<li><a href="#${s.id}" data-id="${s.id}">${s.querySelector('h2').dataset.short || s.querySelector('h2 .t').textContent}</a></li>`).join('');
  secs.forEach((s, i) => { const n = s.querySelector('h2 .n'); if (n) n.textContent = String(i + 1).padStart(2, '0'); });
  $('#toc').addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a) return; e.preventDefault();
    const el = document.getElementById(a.dataset.id); history.replaceState(null, '', '#' + a.dataset.id);
    if (window.__lenis) __lenis.scrollTo(el, { offset: -100 }); else el.scrollIntoView({ behavior: AGUI.RM ? 'auto' : 'smooth' });
    el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true });
  });
  const links = $$('#toc a');
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) links.forEach((a) => a.classList.toggle('is-on', a.dataset.id === en.target.id)); }), { rootMargin: '-25% 0px -65% 0px' });
  secs.forEach((s) => io.observe(s));
  const bar = $('#lprog');
  const onS = () => { const b = $('.legal__body'); const r = b.getBoundingClientRect(); const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); bar.style.width = p * 100 + '%'; };
  addEventListener('scroll', onS, { passive: true }); onS();
  AGP.boot(() => {
    const id = location.hash.slice(1); const el = id && document.getElementById(id);
    if (el) setTimeout(() => { if (window.__lenis) { __lenis.resize && __lenis.resize(); __lenis.scrollTo(el, { offset: -100, immediate: true }); } else el.scrollIntoView(); }, 150);
  });
})();
