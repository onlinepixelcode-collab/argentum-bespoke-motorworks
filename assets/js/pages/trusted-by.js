(function () {
  const { $, I } = AGUI; const { esc } = AGP;
  const arrowUR = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>';
  const work = AG.BIZ.partners.map((partner) => AG.PROJECTS.find((p) => p.partner === partner)).filter(Boolean);

  $('#work').innerHTML = work.map((p, i) => {
    const ph = p.photos ? AGP.mood(p) : null;
    const top = ph
      ? `<a class="wcard__img" href="case-files.html#${p.id}" data-cursor="VIEW"><img src="${ph.src}" alt="${esc(ph.alt)}" loading="lazy"><span class="gtag gtag--illus">Illustrative photography</span></a>`
      : `<div class="wcard__text"><span class="big" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><p>${p.reel ? 'The job is on our Instagram reel.' : 'Project details below.'}</p></div>`;
    return `<article class="wcard" data-reveal>
      ${top}
      <div class="wcard__b">
        <span class="wcard__for">For ${esc(p.partner)}</span>
        <h3>${esc(p.car)}</h3>
        <p class="mb-0" style="font-size:15px">${esc(p.problem)}</p>
        <ol>${p.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        <div class="wcard__ft">
          <a class="btn btn--sm" href="case-files.html#${p.id}">Case file</a>
          ${p.reel ? `<a class="btn btn--sm btn--primary" href="${p.reel}" target="_blank" rel="noopener">Watch the reel ${arrowUR}</a>` : ''}
        </div>
      </div>
    </article>`;
  }).join('');

  const subject = 'Dealer & fleet account enquiry';
  $('#acctMail').href = `mailto:${AG.BIZ.email}?subject=${encodeURIComponent(subject)}`;
  $('#acctWa').href = AGStore.waLink('Hi Argentum, I would like to discuss a dealer / fleet account.');

  AGP.jsonld({ '@context': 'https://schema.org', ...AGP.business(), knowsAbout: ['Paint protection film', 'Ceramic coating', 'Paint correction'], description: 'Dealer partners: ' + AG.BIZ.partners.join(', ') });

  AGP.boot(() => AGP.reveal(document));
})();
