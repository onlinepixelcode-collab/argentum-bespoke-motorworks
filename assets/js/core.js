/* ==========================================================================
   ARGENTUM — shell + interactions shared by every page
   ========================================================================== */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const page = document.body.dataset.page || '';
  const portal = document.body.hasAttribute('data-portal');
  const B = AG.BIZ;

  /* ---------- icons ---------- */
  const I = {
    arrow: '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h16M14 6l6 6-6 6"/></svg>',
    arrowUR: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 17L17 7M8 7h9v9"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4.9 2.9.8 3.4.7.5-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.2-.4-4.5-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    tt: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.8 5.8 0 1 0 5 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6z"/></svg>',
    fb: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8z"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    cal: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    garage: '<svg class="ico-garage" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 10.25 12 4l9.5 6.25"/><path d="M4.75 9v11.25h14.5V9"/><path d="M7.25 20.25v-8h9.5v8"/><g class="g-door"><path d="M7.25 14.75h9.5M7.25 17.25h9.5"/></g></svg>',
    car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 17h14M3 13l2-5a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 5v4a1 1 0 0 1-1 1h-1M4 18H3v-5"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    up: '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  };

  /* ---------- gauge motif (from the logo) ---------- */
  function gaugeSVG(o = {}) {
    const { needle = true, dots = true, ticks = true, id = '' } = o;
    const R = 34, C = 2 * Math.PI * R, arc = C * 0.75;
    let t = '';
    if (ticks) for (let i = 0; i <= 10; i++) { const a = (-225 + i * 27) * Math.PI / 180; const r1 = 40, r2 = i % 5 === 0 ? 45 : 43; t += `<line class="tick" x1="${50 + r1 * Math.cos(a)}" y1="${50 + r1 * Math.sin(a)}" x2="${50 + r2 * Math.cos(a)}" y2="${50 + r2 * Math.sin(a)}"/>`; }
    const dotPos = [[-225, 7], [-171, 5], [-117, 6], [-63, 5], [-9, 7]];
    const d = dots ? dotPos.map(([deg, r], i) => { const a = deg * Math.PI / 180; return `<circle class="gdot" data-i="${i}" cx="${50 + 52 * Math.cos(a)}" cy="${50 + 52 * Math.sin(a)}" r="${r * .7}"/>`; }).join('') : '';
    return `<svg viewBox="0 0 100 100" ${id ? `id="${id}"` : ''} aria-hidden="true">${t}
      <circle class="track" cx="50" cy="50" r="${R}" stroke-dasharray="${arc} ${C}" transform="rotate(135 50 50)"/>
      <circle class="fill" cx="50" cy="50" r="${R}" stroke-dasharray="${arc} ${C}" stroke-dashoffset="${arc}" transform="rotate(135 50 50)" data-arc="${arc}"/>
      ${d}
      ${needle ? `<g class="needle-g" style="transform:rotate(-135deg)"><line x1="50" y1="50" x2="50" y2="22" stroke="var(--orange)" stroke-width="2.4" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="var(--orange)"/></g>` : ''}
    </svg>`;
  }
  function setGauge(el, p) {
    p = Math.max(0, Math.min(1, p));
    const f = el.querySelector('.fill'); if (f) f.style.strokeDashoffset = (+f.dataset.arc) * (1 - p);
    const n = el.querySelector('.needle-g'); if (n) n.style.transform = `rotate(${-135 + 270 * p}deg)`;
    el.querySelectorAll('.gdot').forEach((d, i) => d.classList.toggle('is-on', p >= (i + 1) / 5 - 0.001));
  }

  /* ---------- theme ---------- */
  function currentTheme() { return document.documentElement.dataset.theme || 'dark'; }
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('ag.theme.v2', t); } catch (e) {}
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t === 'light' ? '#FFFFFF' : '#0A0A0A';
    document.dispatchEvent(new CustomEvent('ag:theme', { detail: t }));
  }
  function toggleTheme(e) {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    const btn = e && e.currentTarget;
    if (btn && document.startViewTransition && !RM) {
      const r = btn.getBoundingClientRect();
      document.documentElement.style.setProperty('--vt-x', r.left + r.width / 2 + 'px');
      document.documentElement.style.setProperty('--vt-y', r.top + r.height / 2 + 'px');
      document.startViewTransition(() => applyTheme(next));
    } else applyTheme(next);
  }
  const toggleSVG = '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5 22a12 12 0 1 1 22 0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="5.5" cy="25" r="1.6" fill="var(--orange)"/><circle cx="26.5" cy="25" r="1.6" fill="var(--orange)"/><g class="needle"><line x1="16" y1="16" x2="16" y2="7" stroke="var(--orange)" stroke-width="2" stroke-linecap="round"/></g><circle cx="16" cy="16" r="2.4" fill="var(--orange)"/></svg>';

  /* ---------- nav model ---------- */
  const NAV = [
    ['index.html', 'Home', 'supercar-white', 'Start here'],
    ['studio.html', 'About Argentum', 'fin-orange-side', 'Who we are'],
    ['services.html', 'Protection & Services', 'ppf-film', 'PPF, ceramic, wraps'],
    ['pricing.html', 'Packages & Pricing', 'leather', 'Published prices'],
    ['configurator.html', 'Studio', 'fin-964-paint', 'Build your finish in 3D'],
    ['case-files.html', 'Portfolio', 'm4-matte', 'Recent builds'],
    ['collection.html', 'The Collection', 'hero-1', 'Marques we protect'],
    ['gallery.html', 'Studio Gallery', 'porsche-tail', 'The mood board'],
    ['contact.html', 'Visit the Studio', 'garage-porsche', 'Flamingo Business Park'],
  ];
  const SUB = [
    ['paint-protection-film.html', 'Paint Protection Film'], ['ceramic-coatings.html', 'Ceramic Coatings'], ['detailing-paint-correction.html', 'Detailing & Correction'],
    ['vinyl-wraps.html', 'Vinyl Wraps'], ['cosmetic-aesthetics.html', 'Glass, Lights & Interior'], ['courtesy-fleet.html', 'Courtesy Fleet'],
    ['warranty-aftercare.html', 'Warranty & Aftercare'], ['reviews.html', 'Client Reviews'], ['trusted-by.html', 'Trusted By'], ['knowledge-base.html', 'Knowledge Base'],
  ];
  const here = location.pathname.split('/').pop() || 'index.html';

  /* ---------- shell markup ---------- */
  function accountLink() {
    const u = window.AGStore && AGStore.session();
    if (!u) return { href: 'login.html', label: 'Login' };
    if (u.role === 'client') return { href: 'my-garage.html', label: 'My Garage' };
    return { href: 'command-centre.html', label: 'My Garage' };
  }
  function shell() {
    const acc = accountLink();
    const ann = ''; // the sliding announcement bar was removed at the client's request
    const hdr = `
    <header class="hdr" id="hdr">
      <div class="wrap hdr__in">
        <a class="logo" href="index.html" aria-label="${B.name} — home">
          <img class="logo--d" src="assets/brand/logo-on-dark.png" alt="${B.name}" width="700" height="250">
          <img class="logo--l" src="assets/brand/logo-on-light.png" alt="${B.name}" width="700" height="250">
        </a>
        <nav class="hdr__nav" aria-label="Primary">
          ${[['services.html', 'Services'], ['configurator.html', 'Studio'], ['case-files.html', 'Portfolio'], ['studio.html', 'About'], ['pricing.html', 'Pricing'], ['contact.html', 'Contact']].map(([h, l]) => `<a href="${h}" class="${h === here ? 'is-current' : ''}">${l}</a>`).join('')}
          <button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="menu"><span class="menu-btn__lines"></span><span class="t">Menu</span></button>
        </nav>
        <div class="hdr__right">
          <button class="gauge-toggle" id="themeBtn" aria-label="Switch light or dark theme" data-cursor-hover>${toggleSVG}</button>
          <a class="hdr__login" href="${acc.href}" id="accLink">${I.garage}<span>${acc.label}</span></a>
          <a class="btn btn--primary magnetic" href="reserve.html">Reserve</a>
        </div>
      </div>
    </header>`;
    const SVC = SUB.slice(0, 5), OWN = SUB.slice(5);
    const menu = `
    <div class="menu" id="menu" aria-hidden="true">
      <div class="menu__in mm">
        <nav class="mm__main" aria-label="Main">
          <span class="label label--plain">Navigate</span>
          <ul class="menu__links">${NAV.map(([h, l, img, d]) => `<li><a href="${h}" data-img="${img}" data-cap="${d}" class="${h === here ? 'is-current' : ''}"><span class="t">${l}</span><small>${d}</small></a></li>`).join('')}</ul>
        </nav>
        <div class="mm__cols">
          <div class="mm__col"><span class="label label--plain">Services</span>${SVC.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</div>
          <div class="mm__col"><span class="label label--plain">Ownership</span>${OWN.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</div>
          <a class="mm__cta" href="configurator.html"><span class="label label--plain">New</span><b>Configure your finish <em>in 3D.</em></b><span class="mm__go">Open configurator <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>
        </div>
        <div class="menu__media mm__media">${NAV.map(([h, l, img], i) => `<img src="assets/photo/${img}.jpg" alt="" loading="lazy" class="${i === 0 ? 'is-on' : ''}" data-for="${img}">`).join('')}<span class="cap" id="menuCap">Start here</span>
          <a class="mm__book" href="reserve.html"><span><b>Reserve a slot</b><small>Live availability · courtesy car</small></span><i><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></a>
        </div>
        <div class="mm__bar">
          <span>${B.addressShort}</span>
          <a href="tel:${B.bookings[0].replace(/\s/g, '')}">${B.bookings[0]}</a>
          <div class="socials"><a class="icon-btn" href="${B.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${I.ig}</a><a class="icon-btn" href="${B.tiktok}" target="_blank" rel="noopener" aria-label="TikTok">${I.tt}</a></div>
        </div>
      </div>
    </div>`;
    const footer = `
    <footer class="ftr" role="contentinfo">
      <div class="ftr__frame">
        <div class="ftr__glow" aria-hidden="true"></div>
        <div class="ftr__top">
          <div>
            <span class="label"><span class="n">—</span> Reserve your slot</span>
            <h2 class="ftr__h">Ready to give your vehicle <span class="serif-o">some love?</span></h2>
          </div>
          <div class="ftr__book">
            <span class="ftr__live"><i></i>Next available drop-off</span>
            <b class="ftr__next" id="ftrNext">—</b>
            <div class="row"><a class="btn btn--primary" href="reserve.html">Reserve your slot</a><a class="btn" href="tel:${B.bookings[0].replace(/\s/g, "")}">Call ${B.bookings[0]}</a></div>
          </div>
        </div>
        <div class="ftr__cols">
          <div class="ftr__contact">
            <a class="ftr__logo" href="index.html" aria-label="${B.name} — home"><img src="assets/brand/logo-on-dark.png" class="logo--d" alt="${B.name}" style="display:var(--logo-dark)"><img src="assets/brand/logo-on-light.png" class="logo--l" alt="" style="display:var(--logo-light)"></a>
            <address>${B.address}</address>
            <p><a href="tel:${B.phoneIntl}">${B.phone}</a> · <a href="mailto:${B.email}">${B.email}</a></p>
          </div>
          <div><h4>Services</h4><ul>${SUB.slice(0, 5).map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}<li><a href="pricing.html">Packages &amp; Pricing</a></li><li><a href="configurator.html">The Studio (3D)</a></li></ul></div>
          <div><h4>Argentum</h4><ul><li><a href="studio.html">About Argentum</a></li><li><a href="case-files.html">Portfolio</a></li><li><a href="collection.html">The Collection</a></li><li><a href="gallery.html">Gallery</a></li><li><a href="reviews.html">Reviews</a></li><li><a href="trusted-by.html">Trusted By</a></li></ul></div>
          <div><h4>Support</h4><ul><li><a href="knowledge-base.html">Knowledge Base</a></li><li><a href="warranty-aftercare.html">Warranty &amp; Aftercare</a></li><li><a href="courtesy-fleet.html">Courtesy Fleet</a></li><li><a href="contact.html">Visit the Studio</a></li></ul></div>
          <div><h4>Account</h4><ul><li><a href="login.html">Login</a></li><li><a href="my-garage.html">My Garage</a></li><li><a href="reserve.html">Reserve</a></li></ul></div>
        </div>
        <a class="ftr__word" href="index.html" aria-label="Argentum — home">
          <svg viewBox="0 0 1400 230" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="ftrGrad" x1="0" x2="1"><stop offset="0" stop-color="#FF4E00"/><stop offset=".5" stop-color="#FFB38A"/><stop offset="1" stop-color="#FF4E00"/></linearGradient></defs><text x="700" y="205" text-anchor="middle" font-size="230" textLength="1380" lengthAdjust="spacingAndGlyphs">ARGENTUM</text></svg>
        </a>
        <div class="ftr__bottom">
          <span>© ${new Date().getFullYear()} ${B.name}. All rights reserved.</span>
          <span class="ftr__links"><a href="terms.html">Terms</a><a href="privacy.html">Privacy</a><a href="#" id="cookiePrefs">Cookies</a></span>
          <span class="socials"><a class="icon-btn" href="${B.instagram}" target="_blank" rel="noopener" aria-label="Instagram @argentum_za">${I.ig}</a><a class="icon-btn" href="${B.tiktok}" target="_blank" rel="noopener" aria-label="TikTok @argentum_za">${I.tt}</a><a class="icon-btn" href="${B.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${I.fb}</a></span>
        </div>
      </div>
      <div class="ftr__made"><a class="made" href="https://pixelcode.co.za" target="_blank" rel="noopener"><span class="made__t">Made with</span><span class="made__heart" role="img" aria-label="love"><svg viewBox="0 0 24 24" width="18" height="18"><defs><linearGradient id="mhG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF6A1F"/><stop offset="1" stop-color="#E64600"/></linearGradient></defs><path fill="#FF4E00" d="M12 20.6c-.3 0-.6-.1-.8-.3C7.6 17.4 2.5 13.4 2.5 8.9 2.5 6 4.7 3.8 7.5 3.8c1.8 0 3.4.9 4.5 2.3 1.1-1.4 2.7-2.3 4.5-2.3 2.8 0 5 2.2 5 5.1 0 4.5-5.1 8.5-8.7 11.4-.2.2-.5.3-.8.3z"/></svg></span><span class="made__t">by</span><b>Pixel Code</b><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 17L17 7M8 7h9v9"/></svg></a></div>
    </footer>`;
    const mnav = `
    <nav class="mnav" aria-label="Quick">
      <a href="index.html" class="${here === 'index.html' ? 'is-current' : ''}">${I.home}<span>Home</span></a>
      <a href="services.html" class="${here === 'services.html' ? 'is-current' : ''}">${I.grid}<span>Services</span></a>
      <button type="button" class="mnav__ai mnav__center" data-open-concierge aria-label="Open Argentum Concierge"><span class="mini-orb"><span class="ai-orb__ring"></span><span class="ai-orb__core"><svg viewBox="0 0 40 40" aria-hidden="true"><path class="ai-orb__arc" d="M8.5 28a14 14 0 1 1 23 0" fill="none" stroke-width="3" stroke-linecap="round"/><g class="ai-orb__needle"><line x1="20" y1="20" x2="20" y2="9.5" stroke-width="3" stroke-linecap="round"/></g><circle cx="20" cy="20" r="3.4" class="ai-orb__hub"/></svg></span></span><span>Concierge</span></button>
      <a href="reserve.html" class="${here === 'reserve.html' ? 'is-current' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.75" y="5.25" width="16.5" height="15" rx="2.5"/><path d="M3.75 10h16.5M8.25 3.5v3.5M15.75 3.5v3.5"/><path d="m9.5 15 1.8 1.8 3.6-3.6"/></svg><span>Reserve</span></a>
      <a href="${acc.href === 'login.html' ? 'my-garage.html' : acc.href}" class="${here === 'my-garage.html' ? 'is-current' : ''}">${I.garage}<span>My Garage</span></a>
    </nav>`;
    const fab = `
    <div class="fab-stack">
      <button class="ai-orb" data-open-concierge aria-label="Open Argentum Concierge — AI booking assistant" data-cursor-hover>
        <span class="ai-orb__label"><i class="ai-orb__live"></i>Ask Argentum</span>
        <span class="ai-orb__btn">
          <span class="ai-orb__ring"></span>
          <span class="ai-orb__core">
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <path class="ai-orb__arc" d="M8.5 28a14 14 0 1 1 23 0" fill="none" stroke-width="2.2" stroke-linecap="round"/>
              <g class="ai-orb__dots"><circle cx="8.5" cy="28" r="1.6"/><circle cx="20" cy="6" r="1.6"/><circle cx="31.5" cy="28" r="1.6"/></g>
              <g class="ai-orb__needle"><line x1="20" y1="20" x2="20" y2="9.5" stroke-width="2.4" stroke-linecap="round"/></g>
              <circle cx="20" cy="20" r="3" class="ai-orb__hub"/>
            </svg>
          </span>
          <span class="ai-orb__spark"></span>
        </span>
      </button>
    </div>
    `;

    const top = document.createElement('div'); top.id = 'top';
    document.body.prepend(top);
    if (!portal) {
      top.insertAdjacentHTML('afterend', `<a class="skip" href="#main">Skip to content</a>${ann}${hdr}${menu}`);
      const main = $('#main'); if (main) main.insertAdjacentHTML('afterend', footer + mnav + fab);
    }
    document.body.insertAdjacentHTML('beforeend', `<div class="cursor" id="cursor"><div class="cursor__dot"><span></span></div></div><div class="wipe" id="wipe"><div class="wipe__panel"></div><div class="wipe__strip"></div></div><div class="toasts" id="toasts" aria-live="polite"></div>`);
    $$('.fab-gauge').forEach((g) => { g.querySelectorAll('.track').forEach((t) => t.style.stroke = 'rgba(255,255,255,.35)'); g.querySelectorAll('.fill,.needle-g line').forEach((t) => t.style.stroke = '#fff'); g.querySelectorAll('.needle-g circle,.gdot').forEach((t) => t.style.fill = '#fff'); setGauge(g, .62); });
  }

  /* ---------- header + menu behaviour ---------- */
  function headerBehaviour() {
    const hdr = $('#hdr'); if (!hdr) return;
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      hdr.classList.toggle('is-scrolled', y > 40);
      hdr.classList.toggle('is-hidden', y > 400 && y > last && !document.documentElement.classList.contains('is-menu'));
      last = y;
      const sp = $('#sprog'); if (sp) { const max = document.documentElement.scrollHeight - innerHeight; const p = max > 0 ? y / max : 0; sp.classList.toggle('is-on', y > 600); sp.querySelector('.f').style.strokeDashoffset = 132 * (1 - p); }
      const sc = $('.sticky-cta'); if (sc) sc.classList.toggle('is-on', y > innerHeight * .9 && y < document.documentElement.scrollHeight - innerHeight * 1.6);
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const mb = $('#menuBtn'), menu = $('#menu');
    const setMenu = (open) => {
      document.documentElement.classList.toggle('is-menu', open);
      mb.setAttribute('aria-expanded', open); menu.setAttribute('aria-hidden', !open);
      if (window.__lenis) open ? __lenis.stop() : __lenis.start();
      if (open) setTimeout(() => { const f = menu.querySelector('a'); f && f.focus({ preventScroll: true }); }, 500);
    };
    mb.addEventListener('click', () => setMenu(!document.documentElement.classList.contains('is-menu')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.documentElement.classList.contains('is-menu')) { setMenu(false); mb.focus(); } });
    $$('.menu__links a').forEach((a) => a.addEventListener('mouseenter', () => {
      $$('.menu__media img').forEach((im) => im.classList.toggle('is-on', im.dataset.for === a.dataset.img));
      const cap = $('#menuCap'); if (cap) cap.textContent = a.dataset.cap || '';
    }));
    $('#themeBtn').addEventListener('click', toggleTheme);
  }

  /* ---------- ambient sound (off by default, WebAudio, no files) ---------- */
  let actx, again;
  function ambient(e) {
    const btn = e.currentTarget; const on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', on); btn.setAttribute('aria-label', `Ambient studio sound (${on ? 'on' : 'off'})`); btn.querySelector('.w').setAttribute('opacity', on ? '1' : '.3');
    if (on) {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      again = actx.createGain(); again.gain.value = 0; again.connect(actx.destination);
      const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; lp.connect(again);
      [42, 63, 84.5].forEach((f, i) => { const o = actx.createOscillator(); o.type = i ? 'sine' : 'sawtooth'; o.frequency.value = f; const g = actx.createGain(); g.gain.value = i ? .25 : .12; o.connect(g); g.connect(lp); o.start(); });
      again.gain.linearRampToValueAtTime(.08, actx.currentTime + 1.5);
    } else if (again) { again.gain.linearRampToValueAtTime(0, actx.currentTime + .6); setTimeout(() => actx && actx.suspend && actx.close(), 700); actx = null; }
  }

  /* ---------- preloader ---------- */
  function preloader(done) {
    let seen = false; try { seen = sessionStorage.getItem('ag.pre'); } catch (e) {}
    if (seen || portal || RM) { done(); return; }
    try { sessionStorage.setItem('ag.pre', '1'); } catch (e) {}
    document.documentElement.classList.add('is-loading');
    const el = document.createElement('div'); el.className = 'pre'; el.setAttribute('role', 'status');
    el.innerHTML = `<div class="pre__in"><div class="gauge" style="--size:168px">${gaugeSVG()}</div><img src="assets/brand/logo-on-dark.png" alt="${B.name}" style="height:52px;width:auto;opacity:.95"><div class="pre__count"><b id="preN">000</b> / 100</div></div><div class="pre__bar"></div>`;
    document.body.appendChild(el);
    const g = el.querySelector('.gauge'); const n = el.querySelector('#preN'); const bar = el.querySelector('.pre__bar');
    let p = 0; const start = performance.now(); const dur = 1900;
    let loaded = document.readyState === 'complete'; addEventListener('load', () => loaded = true);
    (function tick(t) {
      const k = Math.min(1, (t - start) / dur); const target = loaded ? k : Math.min(k, .86);
      p += (target - p) * .12; setGauge(g, p); n.textContent = String(Math.round(p * 100)).padStart(3, '0'); bar.style.width = p * 100 + '%';
      if (p > .995 && loaded) {
        setGauge(g, 1); n.textContent = '100';
        setTimeout(() => {
          el.style.transition = 'clip-path 1s cubic-bezier(.76,0,.24,1)'; el.style.clipPath = 'inset(0 0 100% 0)';
          document.documentElement.classList.remove('is-loading'); done();
          setTimeout(() => el.remove(), 1100);
        }, 260);
        return;
      }
      requestAnimationFrame(tick);
    })(start);
  }

  /* ---------- page transitions ---------- */
  function transitions() {
    const w = $('#wipe'); if (!w || RM) return;
    const panel = w.querySelector('.wipe__panel'), strip = w.querySelector('.wipe__strip');
    if (sessionStorage.getItem('ag.wipe')) {
      sessionStorage.removeItem('ag.wipe');
      w.style.visibility = 'visible'; panel.style.transform = 'translateX(0)';
      requestAnimationFrame(() => {
        panel.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], { duration: 800, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' });
        strip.animate([{ left: '-120px' }, { left: '100%' }], { duration: 800, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' }).onfinish = () => { w.style.visibility = 'hidden'; };
      });
    }
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
      const href = a.getAttribute('href'); if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('data:') || /^https?:/.test(href) || href.startsWith('javascript')) return;
      if (href.split('#')[0] === here && href.includes('#')) return;
      e.preventDefault(); sessionStorage.setItem('ag.wipe', '1');
      w.style.visibility = 'visible';
      panel.animate([{ transform: 'translateX(-100%)' }, { transform: 'translateX(0)' }], { duration: 650, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' });
      strip.animate([{ left: '-120px' }, { left: '100%' }], { duration: 650, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' });
      setTimeout(() => { location.href = href; }, 620);
    });
    addEventListener('pageshow', (e) => { if (e.persisted) { w.style.visibility = 'hidden'; } });
  }

  /* ---------- smooth scroll ---------- */
  function smooth() {
    if (RM || !window.Lenis || document.body.hasAttribute('data-no-lenis')) return;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    window.__lenis = lenis;
    if (window.gsap && window.ScrollTrigger) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const id = a.getAttribute('href'); if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo($(id), { offset: -90 }); } else if (id === '#top') { e.preventDefault(); lenis.scrollTo(0); } }));
  }

  /* ---------- cursor ---------- */
  function cursor() {
    if (!FINE || RM) return;
    const c = $('#cursor'); const dot = c.firstElementChild; const lab = dot.firstElementChild;
    document.documentElement.classList.add('has-cursor');
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
    (function loop() { cx += (x - cx) * .22; cy += (y - cy) * .22; c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
    document.addEventListener('mouseover', (e) => {
      const t = e.target.closest('[data-cursor],a,button,input[type=range],.ba,label,select');
      c.classList.remove('is-label', 'is-hover');
      if (!t) return;
      const l = t.closest('[data-cursor]');
      if (l) { lab.textContent = l.dataset.cursor; c.classList.add('is-label'); }
      else if (t.matches('.ba,.ba *')) { lab.textContent = 'DRAG'; c.classList.add('is-label'); }
      else c.classList.add('is-hover');
    });
    document.addEventListener('mouseleave', () => c.classList.add('is-hidden'));
    document.addEventListener('mouseenter', () => c.classList.remove('is-hidden'));
  }

  /* ---------- magnetic ---------- */
  function magnetic() {
    if (!FINE || RM) return;
    // every button / pill follows the cursor while hovered, then springs back
    const SEL = '.magnetic, .btn, .chip, .icon-btn, .gauge-toggle, .ai-orb, .hdr__nav a, .hdr__nav button, .ap2__ch';
    let cur = null;
    const reset = (m) => { m.style.transform = ''; const k = m.querySelector(':scope > .mag-in'); if (k) k.style.transform = ''; };
    document.addEventListener('mousemove', (e) => {
      const m = e.target.closest && e.target.closest(SEL);
      if (cur && cur !== m) { reset(cur); cur = null; }
      if (!m || m.disabled) return;
      cur = m;
      const r = m.getBoundingClientRect(); const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      // subtle pull: small strength, hard cap of 4px so buttons only nudge
      const s = m.classList.contains('ap2__ch') ? 0.04 : 0.1, cap = 4;
      const clamp = (v) => Math.max(-cap, Math.min(cap, v));
      m.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1), color .35s, background-color .35s, border-color .35s, box-shadow .35s';
      m.style.transform = `translate(${clamp(dx * s)}px,${clamp(dy * s)}px)`;
    }, { passive: true });
    document.addEventListener('mouseleave', () => { if (cur) { reset(cur); cur = null; } });
  }

  /* ---------- reveals ---------- */
  function splitWords(el) {
    if (el.dataset.splitDone) return; el.dataset.splitDone = 1;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
            const m = document.createElement('span'); m.className = 'line-mask'; m.style.display = 'inline-block';
            const s = document.createElement('span'); s.textContent = w; m.appendChild(s); frag.appendChild(m);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          if (n.classList.contains('line-mask')) return;
          if (n.children.length === 0 && !/\s/.test(n.textContent.trim())) { const m = document.createElement('span'); m.className = 'line-mask'; m.style.display = 'inline-block'; n.replaceWith(m); const s = document.createElement('span'); s.appendChild(n); m.appendChild(s); }
          else walk(n);
        }
      });
    };
    walk(el);
  }
  function reveals() {
    $$('[data-split]').forEach((el) => {
      splitWords(el);
      const words = $$('.line-mask > span', el);
      words.forEach((w, i) => { w.style.transform = RM ? 'none' : 'translateY(110%)'; w.style.transition = `transform 1.1s cubic-bezier(.22,1,.36,1) ${Math.min(i * 0.045, .9) + (+el.dataset.delay || 0)}s`; });
    });
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target; el.classList.add('is-in');
      if (el.hasAttribute('data-split')) $$('.line-mask > span', el).forEach((w) => w.style.transform = 'none');
      if (el.hasAttribute('data-count')) count(el);
      io.unobserve(el);
    }), { rootMargin: '0px 0px -8% 0px', threshold: .12 });
    $$('[data-reveal],[data-split],.gloss,[data-count]').forEach((el) => io.observe(el));
    // .img-reveal starts clipped to zero area, so watch its parent instead
    const io2 = new IntersectionObserver((ents) => ents.forEach((en) => { if (!en.isIntersecting) return; $$(':scope > .img-reveal', en.target).forEach((c) => c.classList.add('is-in')); io2.unobserve(en.target); }), { threshold: 0, rootMargin: '0px 0px -6% 0px' });
    [...new Set($$('.img-reveal').map((el) => el.parentElement))].forEach((p) => io2.observe(p));
    $$('[data-stagger]').forEach((g) => $$(':scope > *', g).forEach((c, i) => { c.setAttribute('data-reveal', ''); c.style.transitionDelay = i * 0.08 + 's'; io.observe(c); }));
  }
  function count(el) {
    const to = parseFloat(el.dataset.count); const dec = (el.dataset.count.split('.')[1] || '').length; const dur = 1800; const s = performance.now();
    const suf = el.dataset.suffix || ''; const pre = el.dataset.prefix || '';
    if (RM) { el.innerHTML = pre + to.toFixed(dec) + suf; return; }
    (function f(t) { const k = Math.min(1, (t - s) / dur); const e = 1 - Math.pow(1 - k, 4); el.innerHTML = pre + (to * e).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + suf; if (k < 1) requestAnimationFrame(f); })(s);
  }

  /* ---------- GSAP-driven: parallax, horizontal scroll ---------- */
  function gsapBits() {
    if (!window.gsap || !window.ScrollTrigger || RM) return;
    gsap.registerPlugin(ScrollTrigger);
    $$('[data-parallax]').forEach((el) => {
      const amt = parseFloat(el.dataset.parallax) || 12;
      gsap.fromTo(el, { yPercent: -amt / 2 }, { yPercent: amt / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    const mm = gsap.matchMedia();
    mm.add('(min-width: 761px)', () => {
      $$('[data-hscroll]').forEach((sec) => {
        const track = sec.querySelector('.hs__track'); if (!track) return;
        const dist = () => Math.max(0, track.scrollWidth - innerWidth);
        gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
      });
    });
    // triggers are created by several modules; order them by page position so pin spacing is computed correctly
    const resort = () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); window.__lenis && __lenis.resize && __lenis.resize(); };
    ScrollTrigger.addEventListener('refresh', () => window.__lenis && __lenis.resize && __lenis.resize());
    resort();
    if (document.readyState !== 'complete') addEventListener('load', resort);
    document.fonts && document.fonts.ready.then(resort);
    window.AGUI && (AGUI.refreshScroll = resort);
  }

  /* ---------- components ---------- */
  function baSliders(root = document) {
    $$('.ba', root).forEach((ba) => {
      if (ba.dataset.ready) return; ba.dataset.ready = 1;
      const r = ba.querySelector('input[type=range]') || (() => { const i = document.createElement('input'); i.type = 'range'; i.min = 0; i.max = 100; i.value = 50; i.setAttribute('aria-label', 'Drag to compare'); ba.appendChild(i); return i; })();
      if (!ba.querySelector('.ba__handle')) ba.insertAdjacentHTML('beforeend', '<div class="ba__handle"></div>');
      const set = () => ba.style.setProperty('--pos', r.value + '%');
      r.addEventListener('input', set); set();
    });
  }
  function accordions(root = document) {
    $$('.acc__q', root).forEach((q) => {
      if (q.dataset.ready) return; q.dataset.ready = 1;
      q.setAttribute('aria-expanded', q.closest('.acc__item').classList.contains('is-open'));
      q.addEventListener('click', () => { const it = q.closest('.acc__item'); it.classList.toggle('is-open'); q.setAttribute('aria-expanded', it.classList.contains('is-open')); setTimeout(() => window.ScrollTrigger && ScrollTrigger.refresh(), 520); });
    });
  }
  function toast(title, text, ms = 4200) {
    const box = $('#toasts'); if (!box) return;
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `<i></i><div><b>${title}</b>${text ? `<span>${text}</span>` : ''}</div>`;
    box.appendChild(t); setTimeout(() => { t.style.transition = 'opacity .4s, transform .4s'; t.style.opacity = 0; t.style.transform = 'translateY(-8px)'; setTimeout(() => t.remove(), 400); }, ms);
  }

  /* ---------- POPIA cookie banner ---------- */
  function cookies() {
    let c = null; try { c = localStorage.getItem('ag.cookies'); } catch (e) {}
    const show = () => {
      if ($('.cookie')) return;
      const el = document.createElement('div'); el.className = 'cookie'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Cookie preferences');
      el.innerHTML = `<b>Your privacy, protected.</b>We use essential cookies to run bookings and your account. With your consent we also use analytics to improve the site. POPIA-compliant — see our <a class="link-u" href="privacy.html">Privacy Policy</a>.<div class="row mt-2"><button class="btn btn--sm btn--primary" data-c="all">Accept all</button><button class="btn btn--sm" data-c="essential">Essential only</button></div>`;
      document.body.appendChild(el);
      el.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; try { localStorage.setItem('ag.cookies', b.dataset.c); } catch (er) {} el.remove(); });
    };
    if (!c && !portal) setTimeout(show, 2600);
    const fn = $('#ftrNext'); if (fn && window.AGStore) { const k = AGStore.nextAvailable(1); fn.textContent = k ? AGStore.fmtDate(k, { weekday: 'long', day: 'numeric', month: 'long' }) : 'Call to book'; }
    const p = $('#cookiePrefs'); p && p.addEventListener('click', (e) => { e.preventDefault(); show(); });
  }

  /* ---------- live account label ---------- */
  function liveAccount() {
    if (!window.AGStore) return;
    AGStore.on('auth', () => { const a = accountLink(); const el = $('#accLink'); if (el) { el.href = a.href; el.querySelector('span').textContent = a.label; } });
  }

  /* ---------- boot ---------- */
  const savedTheme = (() => { try { return localStorage.getItem('ag.theme.v2'); } catch (e) { return null; } })();
  if (!document.documentElement.dataset.theme) applyTheme(savedTheme || 'light');
  shell();
  if (!portal) headerBehaviour();
  smooth(); transitions(); cursor(); magnetic(); baSliders(); accordions(); cookies(); liveAccount();
  document.addEventListener('click', (e) => { if (e.target.closest('[data-open-concierge]')) { e.preventDefault(); window.AGConcierge && AGConcierge.open(e.target.closest('[data-open-concierge]').dataset.openConcierge); } });

  window.AGUI = { $, $$, I, gaugeSVG, setGauge, toast, baSliders, accordions, reveals, RM, FINE, applyTheme, currentTheme };
  // wait until every page script has rendered its markup, then animate
  const boot = () => preloader(() => { reveals(); gsapBits(); window.__agReady = true; document.dispatchEvent(new Event('ag:ready')); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
})();
