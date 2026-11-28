/* ==========================================================================
   THE FILM DROP — signature PPF sequence (homepage + PPF page)
   Usage: <section class="filmdrop" data-filmdrop data-headline="Invisible armour."></section>
   Per panel: an orange laser traces the exact outline → a glossy sheet of film
   settles onto the panel → a squeegee light sweep. Scrubbed by GSAP ScrollTrigger.
   ========================================================================== */
(function () {
  const css = `
  .filmdrop { position: relative; padding: 12px; }
  .fd__pin { position: relative; height: calc(100svh - 24px); min-height: 560px; }
  .fd__frame { position: absolute; inset: 0; border-radius: 34px; overflow: hidden; isolation: isolate; color: #0A0A0A;
    background: radial-gradient(80% 70% at 50% 58%, #ffffff 0%, #f4f4f2 55%, #e6e6e2 100%); border: 1px solid rgba(10,10,10,.06); }
  .fd__frame::before { content: ''; position: absolute; left: 12%; right: 12%; top: 0; height: 2px; background: linear-gradient(90deg, transparent, rgba(255,78,0,.55), transparent); z-index: 1; }
  .fd__frame::after { content: ''; position: absolute; left: 8%; right: 8%; bottom: 14%; height: 22%; z-index: 0; background: radial-gradient(50% 50% at 50% 50%, rgba(10,10,10,.10), transparent 70%); pointer-events: none; }
  .fd__floor { position: absolute; left: 0; right: 0; bottom: 0; height: 38%; z-index: 0; background: linear-gradient(180deg, transparent, rgba(10,10,10,.035)); }
  .fd__word { position: absolute; left: 50%; top: 30%; transform: translateX(-50%); z-index: 0; font-family: var(--font-display); font-stretch: 125%; font-weight: 100; font-size: 19vw; line-height: 1; letter-spacing: -.05em; color: transparent; -webkit-text-stroke: 1px rgba(10,10,10,.06); white-space: nowrap; pointer-events: none; }
  .fd__stage { position: absolute; left: 50%; top: 58%; transform: translate(-50%, -50%); width: min(86%, calc((100svh - 300px) * 3)); aspect-ratio: 1320 / 440; z-index: 2; }
  .fd__stage > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
  .fd__sheet { position: absolute; inset: 0; z-index: 3; pointer-events: none; will-change: transform, opacity;
    background: linear-gradient(115deg, rgba(255,255,255,.05) 0%, rgba(255,255,255,.42) 34%, rgba(255,255,255,.06) 52%, rgba(255,255,255,.30) 100%);
    -webkit-backdrop-filter: saturate(1.25) contrast(1.08) brightness(1.06); backdrop-filter: saturate(1.25) contrast(1.08) brightness(1.06); }
  .fd__sheet::after { content: ''; position: absolute; inset: 0; mix-blend-mode: screen;
    background: linear-gradient(100deg, transparent 0 calc(var(--sh, -30) * 1%), rgba(255,255,255,.95) calc((var(--sh, -30) + 4) * 1%), rgba(255,220,200,.4) calc((var(--sh, -30) + 8) * 1%), transparent calc((var(--sh, -30) + 14) * 1%)); }
  .fd__svg { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 4; pointer-events: none; overflow: visible; }
  .fd__cut { fill: none; stroke: #fff; stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; filter: drop-shadow(0 0 2px rgba(0,0,0,.55)) drop-shadow(0 0 7px rgba(255,78,0,.9)); }
  .fd__spark { fill: none; stroke: #fff; stroke-width: 5; vector-effect: non-scaling-stroke; stroke-linecap: round; stroke-dasharray: .012 .988; stroke-dashoffset: 1; opacity: 0; filter: drop-shadow(0 0 4px #fff) drop-shadow(0 0 10px #FF4E00); }
  .fd__ui { position: absolute; inset: 0; z-index: 6; pointer-events: none; padding: calc(var(--header-h) + 18px) clamp(22px, 3.4vw, 48px) clamp(22px, 3.4vw, 40px); display: grid; grid-template-rows: auto 1fr auto; }
  .fd__top { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; }
  .fd__title .label { color: rgba(10,10,10,.6); }
  .fd__title h2 { color: #0A0A0A; margin-top: 14px; font-size: clamp(32px, 4.2vw, 70px); font-weight: 200; line-height: .95; max-width: 11ch; }
  .fd__count { text-align: right; font-family: var(--font-display); font-stretch: 125%; font-weight: 100; line-height: .85; letter-spacing: -.05em; font-size: clamp(56px, 7.5vw, 130px); color: #0A0A0A; font-variant-numeric: tabular-nums; }
  .fd__count small { display: block; margin-top: 10px; font-family: var(--font-body); font-weight: 600; font-size: 11px; letter-spacing: .26em; text-transform: uppercase; color: rgba(10,10,10,.55); }
  .fd__count i { font-style: normal; color: rgba(10,10,10,.25); font-size: .38em; letter-spacing: 0; }
  .fd__bottom { display: grid; grid-template-columns: minmax(0, 360px) 1fr; gap: 28px; align-items: end; }
  .fd__card { position: relative; padding: 20px 22px; border-radius: 22px; overflow: hidden; min-height: 132px;
    background: linear-gradient(135deg, rgba(255,255,255,.92), rgba(255,255,255,.6)); border: 1px solid #fff;
    -webkit-backdrop-filter: blur(20px) saturate(160%); backdrop-filter: blur(20px) saturate(160%); box-shadow: inset 0 1px 0 #fff, 0 26px 50px -28px rgba(0,0,0,.3); }
  .fd__card > div { position: absolute; inset: 20px 22px; opacity: 0; transform: translateY(10px); transition: opacity .45s var(--ease), transform .6s var(--ease); }
  .fd__card > div.is-on { opacity: 1; transform: none; }
  .fd__card small { font-size: 11px; font-weight: 600; letter-spacing: .24em; text-transform: uppercase; color: #E04500; }
  .fd__card b { display: block; margin: 6px 0 6px; font-family: var(--font-display); font-stretch: 125%; font-weight: 300; font-size: 26px; letter-spacing: -.02em; color: #0A0A0A; }
  .fd__card span { display: block; font-size: 14px; color: rgba(10,10,10,.65); line-height: 1.4; }
  .fd__card span em { font-style: normal; color: #0A0A0A; }
  .fd__seg { display: grid; grid-template-columns: repeat(var(--n), 1fr); gap: 8px; }
  .fd__seg li { list-style: none; font-size: 11px; letter-spacing: .14em; text-transform: uppercase; color: rgba(10,10,10,.4); transition: color .4s; }
  .fd__seg li i { display: block; height: 3px; border-radius: 3px; margin-bottom: 10px; background: rgba(10,10,10,.1); overflow: hidden; position: relative; }
  .fd__seg li i::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #FF4E00, #FF9A62); transform: scaleX(var(--f, 0)); transform-origin: left; }
  .fd__seg li.is-done { color: #0A0A0A; }
  .fd__final { position: absolute; inset: 0; z-index: 5; pointer-events: none; background: linear-gradient(100deg, transparent 0%, rgba(255,255,255,0) 34%, rgba(255,255,255,.75) 49%, rgba(255,255,255,.9) 50%, rgba(255,255,255,0) 64%, transparent 100%); mix-blend-mode: screen; transform: translateX(-110%); }
  .fd__end { position: absolute; inset: 0; z-index: 7; display: grid; place-items: center; text-align: center; pointer-events: none; padding-bottom: 30svh; }
  .fd__end .display { color: #0A0A0A; font-size: clamp(54px, 9vw, 160px); }
  .fd__end .line-mask > span { transform: translateY(110%); }
  .fd--static .fd__end .line-mask > span { transform: none; }
  .fd__tags { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; margin-top: 18px; opacity: 0; }
  .fd__tags span { padding: 8px 14px; border-radius: 999px; font-size: 12px; letter-spacing: .06em; color: #0A0A0A; background: rgba(255,255,255,.8); border: 1px solid #fff; box-shadow: 0 10px 24px -16px rgba(0,0,0,.3); }
  @media (max-width: 900px) {
    .fd__stage { width: 96%; top: 50%; }
    .fd__word { top: 36%; font-size: 26vw; }
    .fd__bottom { grid-template-columns: 1fr; gap: 14px; }
    .fd__seg li { font-size: 0; } .fd__seg li i { margin-bottom: 0; }
    .fd__title h2 { font-size: 32px; max-width: 9ch; }
    .fd__card { min-height: 118px; } .fd__card b { font-size: 21px; }
    .fd__end { padding-bottom: 20svh; }
  }`;

  // Panel outlines traced from the photo (percent of image) so each sheet is cut to size.
  const PANELS = [
    { id: 'bumper', name: 'Front bumper', spec: 'Stone-chip defence', sub: 'Takes the N2 so the paint never does', poly: '3,62 6,57.5 10,54 14.5,52 16,54 15.6,60 15,68 15.4,77 13,82 6,83 3.4,79 3,70' },
    { id: 'bonnet', name: 'Bonnet', spec: 'Self-healing film', sub: 'Light swirls heal with warmth', poly: '8,55.5 11,50.5 16,46.5 21,43.5 26,40.5 28.5,39 29,41.5 27,44 23,46.5 18,49.5 14,52 10,54.5' },
    { id: 'lights', name: 'Headlights', spec: 'Optically clear', sub: 'Guards lenses from pitting and haze', poly: '5,58 8.5,55 12.5,52.5 13.2,54 12,57 8.5,59.5 6,60.5' },
    { id: 'wings', name: 'Front wings', spec: 'Wrapped edges', sub: 'Film tucked behind every edge', poly: '16,53 18,48.5 23,46 28,45 31,44.5 33,47 34,55 34.5,65 34,74 32,74 31.5,62 30,54 27,49 23.9,47 20,48 17.5,51 16.5,56' },
    { id: 'mirrors', name: 'Mirror caps', spec: 'High-impact zones', sub: 'The first thing a stone finds', poly: '35.6,34 37.5,30.8 39.5,30.5 39.8,34.5 38,37.5 36.5,40.5 35,41.5 34.5,39 36,37' },
    { id: 'doors', name: 'Doors & sills', spec: 'Full-body coverage', sub: 'Every painted panel, sealed', poly: '30,41 36,39.5 45,38 52,37.5 58.7,35.5 58.5,45 57,57 55.5,68 53.5,80 40,80 35,79 34.5,66 34,55 32.5,47' },
    { id: 'quarter', name: 'Rear quarters', spec: 'Side-intake armour', sub: 'Shields the haunches from road spray', poly: '58.7,35.5 65,34.5 72,35 78,37 84,40 88,44 90,48 88,52 86,48 83,46 80.7,45 77,46 73.5,50 71.5,58 70.5,70 70,79 53.5,80 55.5,68 57,57 58.5,45' },
  ];
  const pts = (s) => s.split(' ').map((p) => p.split(',').map((n) => n + '%').join(' ')).join(', ');
  const polys = (p) => [p.poly, p.poly2].filter(Boolean);

  function build(sec) {
    const headline = sec.dataset.headline || 'Invisible armour.';
    sec.innerHTML = `
      <div class="fd__pin"><div class="fd__frame"><div class="fd__floor"></div><div class="fd__word" aria-hidden="true">ARGENTUM</div>
        <div class="fd__stage">
          <img src="assets/photo/filmdrop-car.png" alt="Orange McLaren supercar in side profile — paint protection film laid panel by panel" width="1320" height="440">
          ${PANELS.map((p) => polys(p).map((pl) => `<div class="fd__sheet" data-p="${p.id}" style="clip-path:polygon(${pts(pl)})"></div>`).join('')).join('')}
          <svg class="fd__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            ${PANELS.map((p) => polys(p).map((pl) => `<polygon class="fd__cut" data-p="${p.id}" points="${pl}" pathLength="1"/><polygon class="fd__spark" data-p="${p.id}" points="${pl}" pathLength="1"/>`).join('')).join('')}
          </svg>
          <div class="fd__final"></div>
        </div>
        <div class="fd__ui">
          <div class="fd__top">
            <div class="fd__title"><span class="label"><span class="n">PPF</span> / The Film Drop</span><h2>Every panel, <span class="serif-o">cut to size.</span></h2></div>
            <div class="fd__count" aria-live="polite"><span class="fd__n">00</span><i>/0${PANELS.length}</i><small>Panels sealed</small></div>
          </div>
          <div></div>
          <div class="fd__bottom">
            <div class="fd__card">${PANELS.map((p, i) => `<div data-p="${p.id}" class="${i ? '' : 'is-on'}"><small>Panel 0${i + 1} · ${p.spec}</small><b>${p.name}</b><span>${p.sub}. <em>Laser-cut to the panel.</em></span></div>`).join('')}</div>
            <ol class="fd__seg" style="--n:${PANELS.length}">${PANELS.map((p) => `<li data-p="${p.id}"><i></i>${p.name}</li>`).join('')}</ol>
          </div>
        </div>
        <div class="fd__end"><div><p class="display" data-fdhead>${headline}</p><div class="fd__tags"><span>Self-healing</span><span>Optically clear</span><span>Stone-chip defence</span><span>1-year warranty</span></div></div></div>
      </div></div>`;
  }

  function animate(sec) {
    const { RM } = window.AGUI; const $$ = (s) => Array.from(sec.querySelectorAll(s)); const $ = (s) => sec.querySelector(s);
    const head = $('[data-fdhead]');
    head.innerHTML = head.textContent.split(' ').map((w) => `<span class="line-mask" style="display:inline-block"><span>${w}</span></span>`).join(' ');
    const words = $$('[data-fdhead] .line-mask > span');
    let shown = -1;
    const setPanel = (k) => {
      $('.fd__n').textContent = String(Math.min(k, PANELS.length)).padStart(2, '0');
      const cur = Math.min(Math.max(k, 0), PANELS.length - 1);
      if (cur !== shown) { shown = cur; $$('.fd__card > div').forEach((d, i) => d.classList.toggle('is-on', i === cur)); }
      $$('.fd__seg li').forEach((li, i) => li.classList.toggle('is-done', i < k));
    };

    if (!window.gsap || !window.ScrollTrigger || RM) {
      sec.classList.add('fd--static');
      $$('.fd__sheet').forEach((s) => { s.style.opacity = 1; });
      $$('.fd__cut').forEach((c) => { c.style.strokeDashoffset = 0; c.style.stroke = 'rgba(255,255,255,.6)'; c.style.filter = 'none'; });
      $$('.fd__seg li i').forEach((i) => i.style.setProperty('--f', 1));
      $('.fd__tags').style.opacity = 1; setPanel(PANELS.length); return;
    }
    gsap.registerPlugin(ScrollTrigger);
    gsap.set($$('.fd__sheet'), { opacity: 0, yPercent: -14, scale: 1.04, transformOrigin: '50% 0%' });
    gsap.set(words, { yPercent: 110 });
    const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + innerHeight * 5, pin: sec.querySelector('.fd__pin'), scrub: 0.9, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: (st) => { const p = st.progress * (PANELS.length + 1.6); setPanel(Math.min(PANELS.length, Math.floor(p + 0.05))); } } });

    PANELS.forEach((p, i) => {
      const at = i;
      const cut = $$(`.fd__cut[data-p="${p.id}"]`), spark = $$(`.fd__spark[data-p="${p.id}"]`), sheets = $$(`.fd__sheet[data-p="${p.id}"]`);
      const bar = sec.querySelector(`.fd__seg li[data-p="${p.id}"] i`);
      tl.to(cut, { strokeDashoffset: 0, duration: 0.38, ease: 'none' }, at)
        .to(spark, { opacity: 1, duration: 0.02 }, at)
        .fromTo(spark, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.38, ease: 'none' }, at)
        .to(spark, { opacity: 0, duration: 0.06 }, at + 0.38)
        .to(bar, { '--f': 1, duration: 1, ease: 'none' }, at)
        .to(sheets, { opacity: 1, yPercent: 0, scale: 1, duration: 0.34, ease: 'power3.out' }, at + 0.34)
        .fromTo(sheets, { '--sh': -30 }, { '--sh': 120, duration: 0.3, ease: 'none' }, at + 0.66)
        .to(cut, { stroke: 'rgba(255,255,255,.32)', strokeWidth: 1, filter: 'drop-shadow(0 0 0 rgba(0,0,0,0))', duration: 0.25 }, at + 0.72);
    });
    const end = PANELS.length + 0.1;
    tl.to('.fd__ui', { opacity: 0.0, duration: 0.3 }, end)
      .to(sec.querySelector('.fd__final'), { xPercent: 220, duration: 0.9, ease: 'power2.inOut' }, end)
      .to(sec.querySelector('.fd__stage'), { yPercent: 18, scale: 0.92, duration: 0.6, ease: 'power2.inOut' }, end + 0.2)
      .to(words, { yPercent: 0, duration: 0.7, stagger: 0.08, ease: 'power4.out' }, end + 0.45)
      .to(sec.querySelector('.fd__tags'), { opacity: 1, y: 0, duration: 0.4 }, end + 0.9)
      .to({}, { duration: 0.4 });
    // the ui fades back if the user scrolls up
    tl.eventCallback('onUpdate', null);
    addEventListener('load', () => ScrollTrigger.refresh());
  }

  function init() {
    if (!document.getElementById('fd-css')) { const s = document.createElement('style'); s.id = 'fd-css'; s.textContent = css; document.head.appendChild(s); }
    document.querySelectorAll('[data-filmdrop]').forEach((sec) => { if (sec.dataset.fdReady) return; sec.dataset.fdReady = 1; build(sec); animate(sec); });
  }
  if (window.AGUI) init(); else document.addEventListener('DOMContentLoaded', init);
})();
