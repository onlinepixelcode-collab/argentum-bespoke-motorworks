(function () {
  const { $, $$ } = AGUI; const { esc } = AGP; const B = AG.BIZ;
  const LAT = -29.8098, LNG = 30.9900; // Intersite Avenue, Durban (approx.)
  const arrow = '<span class="go" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h16M14 6l6 6-6 6"/></svg></span>';
  const tel = (n) => 'tel:' + n.replace(/\s/g, '');

  $('#dirBtn').href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent('83 Intersite Avenue, Flamingo Business Park, Durban')}`;
  $('#ctRows').innerHTML = `
    <a href="tel:${B.phoneIntl}"><span class="k">Studio</span><span class="v">${B.phone}</span>${arrow}</a>
    <a href="${tel(B.bookings[0])}"><span class="k">Bookings</span><span class="v">${B.bookings[0]}</span>${arrow}</a>
    <a href="${tel(B.bookings[1])}"><span class="k">Bookings</span><span class="v">${B.bookings[1]}</span>${arrow}</a>
    <a href="mailto:${B.email}"><span class="k">Email</span><span class="v">${B.email}</span>${arrow}</a>
    <a href="${AGStore.waLink('Hi Argentum, I have a question about my vehicle.')}" target="_blank" rel="noopener"><span class="k">WhatsApp</span><span class="v">Chat with the studio</span>${arrow}</a>
    <a href="${B.maps}" target="_blank" rel="noopener" style="border-bottom:1px solid var(--line)"><span class="k">Google Maps</span><span class="v">Open in Maps</span>${arrow}</a>`;
  $('#waAlt').href = AGStore.waLink('Hi Argentum, I have a question about my vehicle.');

  /* ---------- hours + open-now ---------- */
  (function hours() {
    const h = AGStore.settings().hours || {};
    const keys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const now = new Date(); const today = keys[now.getDay()];
    const mins = (s) => { const [a, b] = s.split(':').map(Number); return a * 60 + b; };
    const cur = now.getHours() * 60 + now.getMinutes();
    let status = 'Closed now', open = false;
    const t = h[today];
    if (t && t !== 'closed') { const [o, c] = t.split('-'); if (cur >= mins(o) && cur < mins(c)) { open = true; status = `Open now · closes ${c}`; } else if (cur < mins(o)) status = `Closed · opens today at ${o}`; }
    if (!open && !/today/.test(status)) { for (let i = 1; i <= 7; i++) { const k = keys[(now.getDay() + i) % 7]; if (h[k] && h[k] !== 'closed') { status = `Closed · opens ${i === 1 ? 'tomorrow' : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][(now.getDay() + i) % 7]} at ${h[k].split('-')[0]}`; break; } } }
    const SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const fmtRange = (v) => (!v || v === 'closed') ? 'Closed' : v.split('-').join(' – ');
    const order = [1, 2, 3, 4, 5, 6, 0];
    const sub = status.replace(/^(Open now|Closed)( · )?/, ''); const subCap = sub ? sub.charAt(0).toUpperCase() + sub.slice(1) : '';
    const tiles = order.map((d) => { const v = h[keys[d]], off = !v || v === 'closed', td = d === now.getDay(); return `<li class="${td ? 'is-today' : ''}${off ? ' is-off' : ''}"><span class="hd">${SHORT[d]}${td ? '<span class="tag">Today</span>' : ''}</span><b class="ht">${fmtRange(v)}</b></li>`; }).join('');
    $('#hours').innerHTML = `<h2 class="sr-only" id="hoursH">Studio hours</h2>
      <div class="hours__status ${open ? 'is-open' : 'is-closed'}"><i></i><b>${open ? 'Open' : 'Closed'}</b><span>${subCap}</span></div>
      <ul class="hours__days">${tiles}</ul>
      <p>${B.hoursNote} · Closed on public holidays · Durban time</p>`;
  })();

  /* ---------- map ---------- */
  function map() {
    if (!window.L) { $('#map').innerHTML = `<div class="ct-noscript"><a class="btn" href="${B.maps}" target="_blank" rel="noopener">Open the map in Google Maps</a></div>`; return; }
    const desktop = innerWidth > 760;
    const m = L.map('map', { zoomControl: false, scrollWheelZoom: false, attributionControl: true }).setView([LAT, desktop ? LNG - 0.012 : LNG], 15);
    L.control.zoom({ position: 'bottomright' }).addTo(m);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m);
    const icon = L.divIcon({ className: '', html: '<div class="pin"><span class="pin__ring"></span><span class="pin__ring"></span><span class="pin__dot"></span><span class="pin__lab">Argentum · Unit 11</span></div>', iconSize: [0, 0] });
    L.marker([LAT, LNG], { icon, keyboard: true, title: B.name, alt: B.name }).addTo(m).on('click', () => window.open($('#dirBtn').href, '_blank', 'noopener'));
    m.on('click', () => m.scrollWheelZoom.enable());
    addEventListener('resize', () => m.invalidateSize());
  }

  /* ---------- form ---------- */
  const TOPICS = [['ppf', 'Paint protection film'], ['ceramic', 'Ceramic coating'], ['wrap', 'Vinyl wrap'], ['detailing', 'Detailing & correction'], ['fleet', 'Dealer / fleet'], ['other', 'Something else']];
  $('#topics').innerHTML = TOPICS.map(([v, l], i) => `<label><input type="radio" name="topic" value="${v}" ${i === 0 ? 'checked' : ''}><span>${l}</span></label>`).join('');
  const f = $('#ctForm');
  const val = (n) => (f.elements[n].value || '').trim();
  const bad = (n, on) => f.elements[n].closest('.field').classList.toggle('is-bad', on);
  f.addEventListener('input', (e) => { const fl = e.target.closest('.field'); if (fl) fl.classList.remove('is-bad'); });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = val('name'), mobile = val('mobile'), email = val('email'), vehicle = val('vehicle'), msg = val('msg');
    const errs = { name: name.length < 2, mobile: mobile.replace(/\D/g, '').length < 9, email: !!email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email), msg: msg.length < 3, popia: !f.elements.popia.checked };
    Object.entries(errs).forEach(([k, v]) => bad(k, v));
    const first = Object.keys(errs).find((k) => errs[k]);
    if (first) { f.elements[first].focus(); return; }
    const topic = TOPICS.find(([v]) => v === f.elements.topic.value) || TOPICS[5];
    const subject = `${topic[1]}${vehicle ? ' · ' + vehicle : ''}`;
    const user = AGStore.session();
    const now = Date.now();
    AGStore.log(`New contact message from ${name} (${topic[1]})`);
    AGStore.insert('threads', { user: user ? user.id : null, guest: user ? undefined : { name, mobile, email }, channel: 'Website', subject, unread: true, msgs: [{ from: 'client', at: now, text: msg }] }, { type: 'message' });
    AGStore.insert('leads', { name, mobile, email, interest: subject, source: 'Contact form', at: now, status: 'new', popia: now }, { type: 'leads' });
    const first2 = name.split(' ')[0];
    $('#doneText').textContent = `Thanks, ${first2}. Your message is with the studio team and we'll reply on ${mobile} during studio hours.`;
    $('#doneWa').href = AGStore.waLink(`Hi Argentum, it's ${name}. I just sent a message on your website about: ${subject}.`);
    f.classList.add('is-done');
    const g = $('#doneGauge'); g.innerHTML = AGUI.gaugeSVG({}); setTimeout(() => AGUI.setGauge(g, 1), 120);
    AGUI.toast('Message sent', 'The studio will reply during studio hours.');
    if (window.__lenis) __lenis.scrollTo(f, { offset: -120 });
  });
  $('#again').addEventListener('click', () => { f.reset(); f.classList.remove('is-done'); f.elements.name.focus(); });

  // opening hours left out of JSON-LD until the studio confirms them (AG.BIZ.hoursNote)
  AGP.jsonld({ '@context': 'https://schema.org', ...AGP.business(), hasMap: B.maps });

  AGP.boot(() => { map(); AGP.reveal(document); });
})();
