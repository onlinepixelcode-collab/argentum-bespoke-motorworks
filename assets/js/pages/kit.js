/* ==========================================================================
   Shared helpers for the editorial/support pages (studio, case files,
   collection, gallery, fleet, warranty, reviews, trusted-by, knowledge base,
   contact, legal, 404). Loaded after core.js.
   ========================================================================== */
(function () {
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SVC = { ppf: 'PPF', ceramic: 'Ceramic', detailing: 'Detailing', wrap: 'Wraps', aesthetics: 'Glass & Interior' };
  const svcName = (id) => SVC[id] || id;
  const svcFull = (id) => (window.AG && AG.service(id) ? AG.service(id).name : svcName(id));

  /* core.js fires ag:ready once (after the preloader). Page scripts load after
     core.js, so the event may already have fired. Run either way. */
  function boot(fn) {
    const go = () => { try { fn(); } catch (e) { console.error(e); } };
    if (document.documentElement.classList.contains('is-loading')) document.addEventListener('ag:ready', go, { once: true });
    else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go, { once: true });
    else go();
  }

  /* reveal for markup rendered after core's reveal pass */
  let io;
  function reveal(root = document) {
    const els = [];
    root.querySelectorAll('[data-stagger]').forEach((g) => Array.from(g.children).forEach((c, i) => { if (!c.hasAttribute('data-reveal')) { c.setAttribute('data-reveal', ''); c.style.transitionDelay = Math.min(i * 0.07, .6) + 's'; } }));
    root.querySelectorAll('[data-reveal]:not(.is-in),.img-reveal:not(.is-in),.gloss:not(.is-in)').forEach((el) => els.push(el));
    if (RM || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
    io = io || new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .08 });
    els.forEach((el) => io.observe(el));
  }

  function jsonld(obj) {
    const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(obj); document.head.appendChild(s);
  }
  const refresh = () => { if (window.ScrollTrigger) ScrollTrigger.refresh(); };
  const gsapOK = () => !!(window.gsap && window.ScrollTrigger && !RM);
  const business = () => {
    const B = AG.BIZ;
    return { '@type': 'AutoRepair', '@id': 'https://argentumbespoke.co.za/#studio', name: B.name, telephone: B.phoneIntl, email: B.email, image: 'assets/photo/tunnel.jpg',
      address: { '@type': 'PostalAddress', streetAddress: '83 Intersite Avenue, Unit 11, Flamingo Business Park', addressLocality: 'Durban', postalCode: '4001', addressRegion: 'KwaZulu-Natal', addressCountry: 'ZA' },
      geo: { '@type': 'GeoCoordinates', latitude: -29.8098, longitude: 30.9900 }, url: 'https://argentumbespoke.co.za/', sameAs: [B.instagram, B.tiktok] };
  };

  /* ---------- accessible lightbox: arrows, swipe, Esc, counter, focus trap ---------- */
  let lb, lbItems = [], lbI = 0, lbReturn = null;
  function lbBuild() {
    if (lb) return lb;
    const st = document.createElement('style');
    st.textContent = `.lbx{position:fixed;inset:0;z-index:9500;background:rgba(5,5,5,.94);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:grid;grid-template-rows:auto 1fr auto;opacity:0;visibility:hidden;transition:opacity .4s,visibility 0s .4s;color:#fff}
    .lbx.is-open{opacity:1;visibility:visible;transition:opacity .4s}
    .lbx__top{display:flex;justify-content:space-between;align-items:center;padding:18px var(--gutter);font-size:12px;font-weight:600;letter-spacing:.2em;text-transform:uppercase}
    .lbx__count{font-variant-numeric:tabular-nums;color:rgba(255,255,255,.7)}.lbx__count b{color:#fff}
    .lbx__x,.lbx__nav{width:52px;height:52px;border-radius:50%;border:1px solid rgba(255,255,255,.3);display:grid;place-items:center;color:#fff;background:rgba(0,0,0,.3);transition:border-color .3s,background .3s}
    .lbx__x:hover,.lbx__nav:hover{border-color:var(--orange);background:var(--orange)}
    .lbx__stage{position:relative;display:grid;place-items:center;overflow:hidden;touch-action:pan-y;padding:0 var(--gutter)}
    .lbx__stage img{max-width:100%;max-height:calc(100svh - 170px);width:auto;height:auto;border-radius:10px;object-fit:contain;transition:opacity .35s,transform .5s cubic-bezier(.22,1,.36,1);user-select:none;-webkit-user-drag:none}
    .lbx__stage img.is-out{opacity:0;transform:scale(.97)}
    .lbx__nav{position:absolute;top:50%;transform:translateY(-50%);z-index:2}.lbx__prev{left:var(--gutter)}.lbx__next{right:var(--gutter)}
    .lbx__cap{padding:16px var(--gutter) calc(20px + env(safe-area-inset-bottom));text-align:center;font-size:14px;color:rgba(255,255,255,.8);min-height:56px}
    .lbx__cap b{color:#fff;font-weight:600}
    @media (max-width:760px){.lbx__nav{top:auto;bottom:-6px;transform:none;width:46px;height:46px}.lbx__stage{padding-bottom:56px}}
    :root[data-theme="light"] .lbx{background:rgba(243,243,241,.96);color:#0A0A0A}
    :root[data-theme="light"] .lbx__count{color:rgba(10,10,10,.6)} :root[data-theme="light"] .lbx__count b, :root[data-theme="light"] .lbx__cap b{color:#0A0A0A}
    :root[data-theme="light"] .lbx__x, :root[data-theme="light"] .lbx__nav{color:#0A0A0A;border-color:rgba(255,255,255,.95);background:linear-gradient(135deg,rgba(255,255,255,.95),rgba(255,255,255,.65));box-shadow:0 10px 26px -14px rgba(20,20,20,.4)}
    :root[data-theme="light"] .lbx__x:hover, :root[data-theme="light"] .lbx__nav:hover{color:#fff;border-color:var(--orange);background:var(--orange)}
    :root[data-theme="light"] .lbx__stage img{box-shadow:0 30px 70px -35px rgba(20,20,20,.45)}
    :root[data-theme="light"] .lbx__cap{color:rgba(10,10,10,.72)}`;
    document.head.appendChild(st);
    lb = document.createElement('div'); lb.className = 'lbx'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Image viewer'); lb.hidden = true;
    lb.innerHTML = `<div class="lbx__top"><span class="lbx__count" aria-live="polite"></span><button class="lbx__x" aria-label="Close viewer"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="lbx__stage"><button class="lbx__nav lbx__prev" aria-label="Previous image"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 12H4M10 6l-6 6 6 6"/></svg></button><img alt=""><button class="lbx__nav lbx__next" aria-label="Next image"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h16M14 6l6 6-6 6"/></svg></button></div>
      <div class="lbx__cap"></div>`;
    document.body.appendChild(lb);
    lb.querySelector('.lbx__x').addEventListener('click', lbClose);
    lb.querySelector('.lbx__prev').addEventListener('click', () => lbGo(-1));
    lb.querySelector('.lbx__next').addEventListener('click', () => lbGo(1));
    lb.querySelector('.lbx__stage').addEventListener('click', (e) => { if (e.target.classList.contains('lbx__stage')) lbClose(); });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') { e.preventDefault(); lbClose(); }
      else if (e.key === 'ArrowRight') lbGo(1);
      else if (e.key === 'ArrowLeft') lbGo(-1);
      else if (e.key === 'Tab') { const f = Array.from(lb.querySelectorAll('button')).filter((b) => b.offsetParent); const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
    let sx = null, sy = 0;
    const stg = lb.querySelector('.lbx__stage');
    stg.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    stg.addEventListener('touchend', (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) lbGo(dx < 0 ? 1 : -1); sx = null; });
    return lb;
  }
  function lbShow() {
    const it = lbItems[lbI]; const img = lb.querySelector('img');
    img.classList.add('is-out');
    setTimeout(() => { img.src = it.src; img.alt = it.alt || ''; img.onload = () => img.classList.remove('is-out'); if (img.complete) img.classList.remove('is-out'); }, RM ? 0 : 160);
    lb.querySelector('.lbx__count').innerHTML = `<b>${String(lbI + 1).padStart(2, '0')}</b> / ${String(lbItems.length).padStart(2, '0')}`;
    lb.querySelector('.lbx__cap').innerHTML = it.cap || '';
    const multi = lbItems.length > 1; lb.querySelectorAll('.lbx__nav').forEach((b) => { b.style.display = multi ? '' : 'none'; });
    // preload neighbours
    [1, -1].forEach((d) => { const n = lbItems[(lbI + d + lbItems.length) % lbItems.length]; if (n) { const p = new Image(); p.src = n.src; } });
  }
  function lbGo(d) { lbI = (lbI + d + lbItems.length) % lbItems.length; lbShow(); }
  function lightbox(items, i = 0) {
    lbBuild(); lbItems = items; lbI = i; lbReturn = document.activeElement;
    lb.hidden = false; requestAnimationFrame(() => lb.classList.add('is-open'));
    if (window.__lenis) __lenis.stop(); document.documentElement.style.overflow = 'hidden';
    lbShow(); setTimeout(() => lb.querySelector('.lbx__x').focus(), 50);
  }
  function lbClose() {
    lb.classList.remove('is-open'); setTimeout(() => { lb.hidden = true; }, 400);
    if (window.__lenis) __lenis.start(); document.documentElement.style.overflow = '';
    if (lbReturn && lbReturn.focus) lbReturn.focus({ preventScroll: true });
  }

  /* ---------- licensed mood photography (assets/photo, Unsplash licence), tagged by finish ----------
     These are NOT photographs of Argentum jobs: alt text describes what each photo shows,
     and nothing links a photo to a client car or case file. */
  const P = (n, alt, tags, project, land) => ({ n, src: `assets/photo/${n}.jpg`, alt, tags, project, land: !!land });
  const PHOTOS = [
    P('ppf-film', 'Gloved hands smoothing protective film across a blue painted panel', ['PPF'], null, true),
    P('matte-headlight', 'Thin lines of light tracing the bonnet and headlight of a dark sports car', ['PPF'], null, true),
    P('beading-black', 'Water beading on dark grey paint beside a door handle', ['Ceramic'], null, true),
    P('matte-led', 'Close-up of a matte grey bonnet and LED headlight', ['Wraps'], null),
    P('foam-x6', 'A grey SUV covered in thick snow foam during a pre-wash', ['Detailing'], null),
    P('interior-tan', 'Tan leather sports seats and dashboard of a performance car', ['Interior'], null, true),
    P('headlight-black', 'Projector headlight on a glossy black car', ['PPF'], null, true),
    P('porsche-rain', 'Rain beading across the grey paintwork of a sports coupé', ['Ceramic'], null, true),
    P('m4-matte', 'Matte black performance coupé parked in front of a workshop', ['Wraps'], null, true),
    P('wash-gtr', 'A black sports car being pressure-washed', ['Detailing'], null, true),
    P('interior-s63', 'Quilted black leather seats and centre console', ['Interior'], null),
    P('tunnel', 'Headlights glowing at the end of a dark, strip-lit underground tunnel', ['Studio'], null, true),
    P('headlight-close', 'Projector headlight on dark grey paint under hard light', ['PPF'], null, true),
    P('beading-red', 'Water droplets beaded across glossy red bodywork', ['Ceramic'], null, true),
    P('matte-mirror', 'Wing mirror and door of a matte grey car in a workshop', ['Wraps'], null, true),
    P('wash-red', 'A red sports car being rinsed with a pressure washer', ['Detailing'], null, true),
    P('leather', 'Close-up of black leather seat bolsters and stitching', ['Interior'], null, true),
    P('garage-porsche', 'A sports car parked alone in a dim underground garage', ['Studio'], null, true),
    P('headlight-halo', 'Halo daytime running lights glowing on a dark car', ['PPF'], null),
    P('supercar-white', 'A white supercar photographed against a black background', ['Ceramic'], null, true),
    P('matte-side', 'A low supercar in near darkness, picked out by a strip of LED light', ['Wraps'], null, true),
    P('brake-rs6', 'Carbon-ceramic brake disc and calliper with the wheel removed', ['Detailing'], null, true),
    P('door-handle', 'Black quilted leather sports seats in a dark cabin', ['Interior'], null, true),
    P('hero-1', 'A dark supercar with orange brake callipers in drifting smoke', ['Studio'], null, true),
    P('drl-yellow', 'Yellow daytime running lights on a dark car at night', ['PPF'], null),
    P('porsche-tail', 'Full-width tail-light bar on a grey sports car', ['Ceramic'], null, true),
    P('coupe-street', 'Matte grey performance coupé parked on a city street', ['Wraps'], null, true),
    P('brake-system', 'Drilled brake disc and calliper on a car with its wheel off', ['Detailing'], null, true),
    P('hero-2', 'A red sports car lit by a single red light panel in a black studio', ['Studio'], null, true),
    P('hero-3', 'The outline of a sports car emerging from deep blue darkness', ['Studio'], null, true),
    P('silhouette', 'A low sports car in silhouette against a black backdrop', ['Studio'], null, true),
    P('night-motion', 'A sports car in motion at night against blurred city lights', ['Studio'], null, true),
  ];

  /* abstract mood image for a real project (no identifiable make/model, so a photo can never pass for the client car) */
  const MOODS = { ppf: ['ppf-film', 'matte-headlight', 'silhouette', 'headlight-close'], ceramic: ['beading-black', 'beading-red', 'hero-3', 'tunnel'], detailing: ['brake-system', 'leather', 'brake-rs6', 'matte-mirror'], wrap: ['matte-led', 'matte-side', 'matte-mirror'], aesthetics: ['interior-s63', 'leather', 'headlight-halo'] };
  const moodCount = {};
  function mood(p) {
    const k = (p.services && p.services[0]) || 'ppf'; const list = MOODS[k] || MOODS.ppf;
    const n = list[(moodCount[k] = (moodCount[k] || 0) + 1) % list.length];
    return PHOTOS.find((x) => x.n === n) || PHOTOS[0];
  }
  window.AGP = { RM, esc, svcName, svcFull, boot, reveal, jsonld, refresh, gsapOK, business, lightbox, PHOTOS, photo: (n) => PHOTOS.find((p) => p.n === n || p.src === n), mood };
})();
