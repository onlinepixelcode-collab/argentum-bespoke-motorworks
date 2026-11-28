/* PPF page — coverage selector (Quarter / Full Front / Full Body) */
(function () {
  const { $, $$, RM } = window.AGUI;
  const S = AG.service('ppf');
  const COVER = {
    'ppf-quarter': ['bumper', 'bonnet-lead', 'mirror', 'hl'],
    'ppf-full-front': ['bumper', 'bonnet-lead', 'bonnet', 'wing', 'mirror', 'hl'],
    'ppf-full-body': ['bumper', 'bonnet-lead', 'bonnet', 'wing', 'mirror', 'hl', 'roof', 'boot', 'rbumper', 'door', 'quarter', 'tail'],
  };
  const SHORT = { 'ppf-quarter': ['Quarter', 'Quarter frontal'], 'ppf-full-front': ['Full front', 'Full frontal'], 'ppf-full-body': ['Full body', 'Every panel'] };
  const q = new URLSearchParams(location.search);
  let pkg = COVER[q.get('pkg')] ? q.get('pkg') : 'ppf-full-front';
  let size = AG.SIZES.some((s) => s.id === q.get('size')) ? q.get('size') : 'sedan';
  const tabs = $('#covTabs'), seg = $('#covSize');
  tabs.innerHTML = S.packages.map((p) => `<button type="button" class="cov__tab" data-pkg="${p.id}" aria-pressed="false"><small>${SHORT[p.id][1]}</small><b>${SHORT[p.id][0]}</b></button>`).join('');
  seg.innerHTML = AG.SIZES.map((s) => `<button type="button" data-size="${s.id}" aria-pressed="false" title="${s.hint}">${s.label}</button>`).join('');
  const panels = $$('#covPanels .pn[data-p]');

  function sweep() {
    const r = $('#covShineRect'); if (!r || RM || !window.gsap) return;
    gsap.fromTo(r, { attr: { x: -200 }, opacity: 1 }, { attr: { x: 700 }, duration: 1.1, ease: 'power2.inOut', onComplete: () => gsap.set(r, { opacity: 0 }) });
  }
  function render(animate) {
    const p = AG.pkg(pkg); const on = COVER[pkg];
    $$('.cov__tab', tabs).forEach((b) => b.setAttribute('aria-pressed', b.dataset.pkg === pkg));
    $$('button', seg).forEach((b) => b.setAttribute('aria-pressed', b.dataset.size === size));
    let count = 0;
    panels.forEach((el) => {
      const yes = on.includes(el.dataset.p);
      if (yes) count++;
      let d = 0; try { d = el.getBBox().x / 1400; } catch (e) {}
      el.style.transitionDelay = RM || !yes ? '0s' : d.toFixed(2) + 's';
      el.classList.toggle('is-on', yes);
      el.setAttribute('aria-label', el.dataset.name + (yes ? ' — covered' : ' — not covered'));
    });
    $('#covCount').textContent = count;
    const price = AG.priceOf(p, size);
    $('#covPrice').textContent = AG.fmt(price);
    $('#covFrom').textContent = AG.isFrom(p, size) ? 'From · final quote after inspection' : 'Fixed package price';
    const rec = p.recommended && p.recommended.includes(size);
    $('#covBadge').innerHTML = rec ? `<span class="badge">Recommended for ${AG.SIZES.find((s) => s.id === size).label.toLowerCase()}s</span>` : '';
    $('#covDays').innerHTML = `<b class="head">${p.days} day${p.days > 1 ? 's' : ''}</b> in studio · ${p.name}`;
    $('#covList').innerHTML = p.covers.map((c) => `<li>${c}</li>`).join('');
    $('#covReserve').href = `reserve.html?service=ppf&pkg=${pkg}&size=${size}`;
    if (animate) sweep();
  }
  tabs.addEventListener('click', (e) => { const b = e.target.closest('[data-pkg]'); if (b && b.dataset.pkg !== pkg) { pkg = b.dataset.pkg; render(true); } });
  seg.addEventListener('click', (e) => { const b = e.target.closest('[data-size]'); if (b && b.dataset.size !== size) { size = b.dataset.size; render(false); } });
  const hov = $('#covHover');
  panels.forEach((el) => {
    const show = () => { hov.textContent = el.dataset.name + (el.classList.contains('is-on') ? ' · covered' : ' · not in this package'); };
    el.addEventListener('mouseenter', show); el.addEventListener('focus', show);
    el.addEventListener('mouseleave', () => { hov.textContent = 'hover a panel'; });
  });
  render(false);
  const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { sweep(); io.disconnect(); } }, { threshold: .5 });
  io.observe($('.cov__plan'));
})();
