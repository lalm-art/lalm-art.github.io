// Reusable 1/2/3-level archive renderer matching LALM's editorial UI.
const orgArchive = (() => {
  function render(entry, archive, sectionId, {html, tx, local, crumb, orgUrl, extLink}) {
    const root = orgUrl(entry);
    const orgName = local(entry.name);
    const sections = archive.sections || [];
    const topSections = sections.filter(s => !s.parent);
    const active = sections.find(s => s.id === sectionId) || topSections[0] || sections[0];
    const isIntro = active.id === topSections[0].id;
    const parentSection = active.parent ? sections.find(s => s.id === active.parent) : null;
    const siblings = parentSection ? sections.filter(s => s.parent === parentSection.id) : [];
    const link = id => id === topSections[0].id ? root : `${root}/${id}`;
    const text = val => html(local(val));

    const nav = () => topSections.length > 1
      ? `<nav class="ta-section-nav" aria-label="${html(tx('nav'))}">${topSections.map(s => {
          const isCurrent = s.id === active.id || (parentSection && s.id === parentSection.id);
          return `<a href="${link(s.id)}"${isCurrent ? ' aria-current="page"' : ''}>${text(s.label)}</a>`;
        }).join('')}</nav>`
      : '';

    const subNav = () => siblings.length > 1
      ? `<nav class="ta-section-nav org-sub-nav" aria-label="${html(tx('nav'))}">${siblings.map(s =>
          `<a href="${link(s.id)}"${s.id === active.id ? ' aria-current="page"' : ''}>${text(s.label)}</a>`).join('')}</nav>`
      : '';

    const picture = (img, eager = false) => {
      const cap = img.caption ? text(img.caption) : '';
      return `<figure class="ta-photo"><a href="${html(img.src)}" target="_blank" rel="noopener"><img src="${html(img.src)}" width="${Number(img.width) || 1200}" height="${Number(img.height) || 800}" alt="${cap || html(orgName)}"${eager ? '' : ' loading="lazy"'} decoding="async"></a>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
    };

    let body = '';
    if (isIntro) {
      const metaHtml = (active.meta || []).length
        ? `<dl class="gravity-people org-meta">${active.meta.map(m => `<div><dt>${text(m.label)}</dt><dd>${text(m.value)}</dd></div>`).join('')}</dl>`
        : '';
      const linksHtml = (active.links || []).length
        ? `<div class="org-links">${active.links.map(l => extLink(l.url, local(l.label))).join('')}</div>`
        : '';
      const parasHtml = (active.paragraphs || []).map(p => `<p class="body-copy">${text(p)}</p>`).join('');
      body += `<section class="profile-head"><div><p class="context">${html(tx('profile'))}${local(entry.location) ? ' · ' + html(local(entry.location)) : ''}</p>${active.lead ? `<p class="lead">${text(active.lead)}</p>` : ''}${parasHtml}${linksHtml}</div><figure class="profile-logo"><img src="assets/${html(entry.thumb)}" alt="${html(orgName)}" width="640" height="420"></figure></section>`;
      if (metaHtml) body += `<section class="records">${metaHtml}</section>`;
    } else {
      if (active.lead) body += `<p class="lead ta-intro">${text(active.lead)}</p>`;
      if ((active.paragraphs || []).length) {
        body += `<div class="org-notes">${active.paragraphs.map(p => `<p class="body-copy">${text(p)}</p>`).join('')}</div>`;
      }
    }

    if (active.video && active.video.src) {
      body += `<figure class="archive-video"><video controls preload="metadata" playsinline src="${html(active.video.src)}"></video>${active.video.caption ? `<figcaption>${text(active.video.caption)}</figcaption>` : ''}</figure>`;
    }

    if ((active.cards || []).length) {
      body += `<div class="org-card-grid">${active.cards.map(c => {
        const target = sections.find(s => s.id === c.section);
        if (!target || !c.cover) return '';
        return `<a class="ta-card" href="${link(target.id)}"><div class="ta-card-image"><img src="${html(c.cover.src)}" width="${Number(c.cover.width) || 1200}" height="${Number(c.cover.height) || 800}" alt="" loading="lazy" decoding="async"></div><h3>${text(target.label)}</h3></a>`;
      }).join('')}</div>`;
    }

    if (!isIntro && (active.groups || []).length) {
      body += `<div class="ta-series">${active.groups.map(g =>
        `<section class="ta-entry"><h2>${text(g.title)}</h2>${g.note ? `<p class="body-copy">${text(g.note)}</p>` : ''}<div class="ta-gallery">${(g.photos || []).map(p => picture(p)).join('')}</div></section>`
      ).join('')}</div>`;
    }

    if (!isIntro && (active.gallery || []).length) {
      body += `<section class="records"><div class="ta-gallery">${active.gallery.map((p, i) => picture(p, i < 2)).join('')}</div></section>`;
    }

    if ((active.listItems || []).length) {
      body += `<section class="records">${active.listTitle ? `<h2 class="subhead">${text(active.listTitle)}</h2>` : ''}<ol class="ta-shows">${active.listItems.map(item =>
        `<li><span class="ta-date">${html(item.date || '')}</span><h3>${text(item.title)}</h3><span>${item.credit ? text(item.credit) : ''}</span></li>`
      ).join('')}</ol></section>`;
    }

    const pageTitle = isIntro ? orgName : local(active.label);
    const trail = [[tx('index'), '#/participants']];
    if (!isIntro) trail.push([orgName, root]);
    if (parentSection) trail.push([local(parentSection.label), link(parentSection.id)]);
    trail.push([pageTitle]);

    return {
      title: pageTitle,
      markup: `<article class="subpage frame ta-chapter${isIntro ? ' ta-profile' : ''}">${crumb(trail)}<h1 class="page-title">${html(pageTitle)}</h1>${nav()}${subNav()}${body}${nav()}</article>`
    };
  }
  return {render};
})();
