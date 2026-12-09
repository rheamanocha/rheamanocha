/* Portfolio renderer. All words live in /content; edit those, not this file.
   One page, routed by the URL hash: #home, #work, #lab, #about, #case-<slug>, #for-<lens>.
   A lens (see "lenses" in content/site.json) reorders projects and swaps the hero words. */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = s => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https?:[^)\s]+|[\w\-./?=#]+)\)/g, '<a href="$2">$1</a>');
const paras = s => String(s ?? '').split(/\n\s*\n/).filter(Boolean).map(p => `<p>${md(p)}</p>`).join('');
const getJSON = p => fetch(p, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); });
const csLink = slug => `#case-${encodeURIComponent(slug)}`;
const cache = new Map();
const study = slug => {
  if (!cache.has(slug)) cache.set(slug, getJSON(`content/case-studies/${slug}.json`).catch(() => null));
  return cache.get(slug);
};
let site, runId = 0, activeLens = null;
const app = () => $('#app');
const lensOf = () => (site.lenses || []).find(l => l.key === activeLens) || null;
const featuredList = () => lensOf()?.featured || site.featured || [];

function cover(cs, hero) {
  const c = cs.cover || {};
  const kind = c.kind || 'document';
  let inner;
  if (hero && c.hero) inner = `<img src="${esc(c.hero)}" alt="${esc(c.heroAlt || c.alt || cs.title)}">`;
  else if (c.image) inner = `<img src="${esc(c.image)}" alt="${esc(c.alt || cs.title)}">`;
  else if (kind === 'video') inner = `<div class="art art-video"><div class="win"><div class="tb"><i></i><i></i><i></i></div><div class="scr"><i class="l w60"></i><i class="l w80"></i><i class="l w40"></i><span class="rec">Recording 0:12</span></div></div></div>`;
  else if (kind === 'agent') inner = `<div class="art art-agent"><div class="step">Read the thread</div><div class="step">Draft the reply</div><div class="step run">Send for review</div></div>`;
  else if (kind === 'health') inner = `<div class="art art-health"><svg viewBox="0 0 300 160" role="img" aria-label="A care path with four stops"><path d="M20 120 C80 120 70 40 140 50 S220 130 280 40" fill="none" stroke="#0B1B3F" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/><circle cx="20" cy="120" r="12" fill="#FFD84D"/><circle cx="105" cy="68" r="12" fill="#2B50FF"/><circle cx="195" cy="104" r="12" fill="#0FB5A6"/><circle cx="280" cy="40" r="12" fill="#fff" stroke="#0B1B3F" stroke-width="3"/></svg></div>`;
  else inner = `<div class="art art-doc"><div class="pg"><i class="l w60"></i><i class="l"></i><div class="hl"><b>While you were away</b><i class="l w70"></i><i class="l w50"></i></div><i class="l w80"></i><i class="l w40"></i></div></div>`;
  return `<div class="cover k-${esc(kind)}">${inner}</div>`;
}

function renderHeader(route) {
  const L = site.links || {};
  const item = (t, h, cls = '', cur = false) => `<a class="${cls}" href="${h}"${cur ? ' aria-current="page"' : ''}>${t}</a>`;
  const home = activeLens ? `#for-${activeLens}` : '#home';
  $('#header').innerHTML = `<div class="wrap bar"><a class="brand" href="${home}">${esc(site.name)}</a>
    <button type="button" class="menu-btn" aria-expanded="false" aria-controls="menu" aria-label="Menu"><svg class="sq" viewBox="0 0 26 26" aria-hidden="true"><path d="M4 7q3-3 6 0t6 0t6 0"/><path d="M4 13q3-3 6 0t6 0t6 0"/><path d="M4 19q3-3 6 0t6 0t6 0"/></svg><svg class="x" viewBox="0 0 26 26" aria-hidden="true"><path d="M7 7l12 12M19 7L7 19"/></svg></button>
    <nav class="nav" id="menu" aria-label="Main">${item('Work', '#work')}${item('Lab', '#lab', 'hide-s')}${item('About', '#about', '', route === 'about')}
    ${L.linkedin ? `<a class="hide-s" href="${esc(L.linkedin)}" rel="noopener">LinkedIn</a>` : ''}
    ${L.resume ? `<a class="pill" href="${esc(L.resume)}">Resume</a>` : ''}</nav></div>`;
}

function renderFooter() {
  const L = site.links || {};
  $('#footer').innerHTML = `<div class="wrap"><h2>${esc(site.footer?.headline || 'Say hello.')}</h2>
    <div class="foot-links">
      ${L.email ? `<a class="btn btn-primary" href="mailto:${esc(L.email)}">Email me</a>` : ''}
      ${L.linkedin ? `<a class="btn ${L.email ? 'btn-ghost' : 'btn-primary'}" href="${esc(L.linkedin)}" rel="noopener">Connect on LinkedIn</a>` : ''}
      ${L.resume ? `<a class="btn btn-ghost" href="${esc(L.resume)}">Read my resume</a>` : ''}
    </div>
    ${L.email ? `<p class="fine">${esc(L.email)} <button type="button" class="copy" data-copy="${esc(L.email)}">Copy</button></p>` : ''}
    <p class="fine">${esc(site.footer?.note || '')}</p></div>`;
}

function heroDemo(prompts, my) {
  const input = $('#ask-text'), out = $('#ask-out'), rel = $('#ask-rel');
  if (!input || !prompts?.length) return;
  const show = p => {
    out.innerHTML = `<img src="${esc(p.image)}" alt="Illustration for ${esc(p.related)}" width="800" height="600">`;
    rel.innerHTML = p.slug ? `Related: <a href="${csLink(p.slug)}">${esc(p.related || 'Read the case study')}</a>.` : '';
    out.classList.add('in');
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { input.textContent = prompts[0].prompt; show(prompts[0]); return; }
  prompts.forEach(p => { new Image().src = p.image; });
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  (async () => {
    for (let i = 0; my === runId; i++) {
      const p = prompts[i % prompts.length];
      out.classList.remove('in'); input.textContent = ''; await sleep(450);
      for (const ch of p.prompt) { if (my !== runId) return; input.textContent += ch; await sleep(36); }
      await sleep(380); if (my !== runId) return; show(p); await sleep(3600);
    }
  })();
}

async function renderHome(my) {
  const lens = lensOf() || {};
  const h = site.hero || {}, L = site.links || {};
  const featured = featuredList();
  const allPillars = site.pillars || [];
  const pillars = [...new Set([...(lens.pillarOrder || []), ...allPillars.keys()])].map(i => allPillars[i]).filter(Boolean);
  const f0 = featured[0];
  const prompts = [...(h.prompts || [])].sort((a, b) => (b.slug === f0) - (a.slug === f0));
  const hero = `
  <section class="hero"><div class="wrap hero-grid">
    <div class="reveal-hero"><h1>${esc(lens.headline || h.headline).replace(/together/, '<span class="squig">together<svg viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 7q7.250-6 14.500 0t14.500 0t14.500 0t14.500 0t14.500 0t14.500 0t14.500 0t14.500 0"/></svg></span>')}</h1><p class="lede">${md(lens.intro || h.intro)}</p>
    </div>
    <div class="grid-bg"><div class="ask">
      <div class="ask-in"><span class="sp" aria-hidden="true"></span><span class="stack">${prompts.map(p => `<span class="ghost" aria-hidden="true">${esc(p.prompt)}<span class="caret"></span></span>`).join('')}<span><span id="ask-text"></span><span class="caret" aria-hidden="true"></span></span></span></div>
      <div class="ask-out" id="ask-out" aria-live="polite"></div></div>
      <p class="demo-note stack">${prompts.map(p => `<span class="ghost" aria-hidden="true">Related: <a>${esc(p.related || 'Read the case study')}</a>.</span>`).join('')}<span id="ask-rel"></span></p></div>
  </div></section>`;
  const sections = {
    work: `<section class="section" id="work"><div class="wrap">
      <div class="sec-head"><h2>${esc(site.work?.title || 'Selected work')}</h2>${(lens.workIntro || site.work?.intro) ? `<p>${esc(lens.workIntro || site.work?.intro)}</p>` : ''}</div>
      <div class="work-grid" id="work-grid"></div></div></section>`,
    strengths: `<section class="section wash" id="strengths"><div class="wrap">
      ${pillars.map(p => `<div class="pillar"><h3>${esc(p.title)}</h3>${paras(p.text)}</div>`).join('')}
      </div></section>`,
    lab: `<section class="section" id="lab"><div class="wrap">
      <div class="sec-head"><h2>${esc(site.lab?.title || 'Lab')}</h2><p>${esc(site.lab?.intro || '')}</p></div></div>
      <div class="car"><div class="car-track" tabindex="0" aria-label="Lab projects">${[0, 1, 2].map(copy => (site.lab?.items || []).map(i => {
        const tag = i.url ? 'a' : 'div';
        const clone = copy ? ' aria-hidden="true"' + (i.url ? ' tabindex="-1"' : '') : '';
        return `<${tag} class="car-tile" ${i.url ? `href="${esc(i.url)}" rel="noopener"${/^https?:/.test(i.url) ? ' target="_blank"' : ''}` : ''}${clone}><span class="car-img">${i.image ? `<img src="${esc(i.image)}" alt="${copy ? '' : 'Preview of ' + esc(i.title)}" loading="lazy">` : ''}</span><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></${tag}>`;
      }).join('')).join('')}</div>
      <div class="car-nav"><button type="button" data-car="-1" aria-label="Previous projects">&larr;</button><button type="button" data-car="1" aria-label="Next projects">&rarr;</button></div></div></section>`
  };
  const order = lens.sectionOrder || ['work', 'strengths', 'lab'];
  app().innerHTML = hero + order.map(k => sections[k] || '').join('');
  initCarousel();
  heroDemo(prompts, my);
  const studies = await Promise.all(featured.map(study));
  if (my !== runId) return;
  $('#work-grid').innerHTML = studies.filter(Boolean).map(cs => `
    <a class="tile" href="${csLink(cs.slug)}">${cover(cs)}
      <h3>${esc(cs.title)}</h3><p>${esc(cs.summary)}</p>
      <div class="tags">${(cs.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div></a>`).join('');
  drawArt();
}

// Home cards: illustrations sketch themselves in on hover/focus; on touch screens, once when scrolled into view.
function drawArt() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('#work-grid .tile').forEach(async tile => {
    const img = tile.querySelector('.cover img[src$=".svg"]');
    if (!img) return;
    const res = await fetch(img.getAttribute('src')).catch(() => null);
    if (!res || !res.ok) return;
    const svg = new DOMParser().parseFromString(await res.text(), 'image/svg+xml').documentElement;
    if (svg.nodeName !== 'svg') return;
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.setAttribute('class', 'draw-art');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', img.alt);
    img.replaceWith(svg);
    // skip the background rect and clip shapes
    const shapes = [...svg.querySelectorAll('rect,circle,path,ellipse')]
      .filter(e => !e.closest('clipPath') && (e.getAttribute('fill') || 'none') !== 'none').slice(1);
    const step = Math.min(18, 900 / shapes.length);
    let timer;
    const play = () => {
      if (timer) return;
      shapes.forEach((e, i) => {
        e.setAttribute('pathLength', 1);
        e.style.setProperty('--c', e.getAttribute('fill'));
        e.style.animationDelay = `${i * step}ms`;
        e.classList.add('draw');
      });
      timer = setTimeout(() => { shapes.forEach(e => e.classList.remove('draw')); timer = 0; }, 2100);
    };
    if (matchMedia('(hover: hover)').matches) {
      tile.addEventListener('pointerenter', play);
      tile.addEventListener('focus', play);
    } else {
      const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { play(); io.disconnect(); } }, { threshold: .6 });
      io.observe(tile);
    }
  });
}

function pubs(p) {
  if (!p || !(p.items || []).length) return '';
  const link = (title, url) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(title)}</a>` : esc(title);
  const items = p.items.map(x => `<li class="pub"><span class="pub-year">${esc(x.year)}</span><div><h3>${link(x.title, x.url)}</h3>
      <p class="pub-by">${esc(x.authors || '')}</p><p class="pub-venue">${esc(x.venue || '')}${x.kind ? ` <em>${esc(x.kind)}</em>` : ''}</p></div></li>`).join('');
  const th = p.thanks && (p.thanks.items || []).length ? `<p class="pub-thanks"><strong>${esc(p.thanks.label || 'Also acknowledged in')}:</strong> ${p.thanks.items.map(x => `${link(x.title, x.url)} (${esc(x.venue)}, ${esc(x.year)})`).join('; ')}</p>` : '';
  return `<section class="section wash"><div class="wrap"><div class="sec-head"><h2>${esc(p.title || 'Publications')}</h2></div>
    ${p.intro ? `<p class="pub-intro">${esc(p.intro)}</p>` : ''}<ul class="pubs">${items}</ul>${th}</div></section>`;
}

const STICKERS = {
  mountain: '<path d="M4 38 18 14l8 13 5-7 13 18Z"/><circle cx="37" cy="11" r="4"/>',
  plane: '<path d="M43 5 5 21l15 6 6 16Z"/><path d="M20 27 43 5"/>',
  shoe: '<path d="M5 33V17l9 4c2 5 7 6 11 4l8 8c8 1 11 3 11 7H8q-3 0-3-7Z"/><path d="m22 28 4-4m2 8 4-4"/>',
  book: '<path d="M24 12C18 7 10 8 5 10v29c5-2 13-3 19 2 6-5 14-4 19-2V10c-5-2-13-3-19 2Zm0 0v29"/>',
  party: '<path d="m6 43 10-27 17 17Z"/><path d="M27 15q0-8 8-9m-2 18q5-6 11-3M22 7v3m18 5h3m-3 20h3"/>',
  chart: '<path d="M6 6v36h37"/><path d="M13 34v-9m10 9V15m10 19V21"/>'
};
function stickers(list) {
  return `<ul class="stickers">${list.map(x => `<li><span class="sticker" aria-hidden="true"><svg viewBox="0 0 48 48">${STICKERS[x.icon] || ''}</svg></span><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></li>`).join('')}</ul>`;
}

function renderAbout() {
  const a = site.about || {};
  app().innerHTML = `
  <div class="wrap about-hero reveal-hero">
    <div><h1>${esc(a.headline)}</h1>${paras(a.intro)}</div>
    ${a.photo && a.photoBack ? `<button type="button" class="portrait flip" aria-pressed="false" aria-label="Flip the photo"><span class="flip-in"><img src="${esc(a.photo)}" alt="Portrait of ${esc(site.name)}"><img class="back-face" src="${esc(a.photoBack)}" alt="${esc(a.photoBackAlt || '')}"></span><span class="flip-hint" aria-hidden="true">&#8635; flip me</span></button>` : `<div class="portrait" role="img" aria-label="Portrait">${a.photo ? `<img src="${esc(a.photo)}" alt="Portrait of ${esc(site.name)}">` : esc((site.firstName || site.name || 'R')[0])}</div>`}
  </div>
  <section class="section"><div class="wrap"><div class="sec-head"><h2>How I work</h2></div>
    <div class="how">${(a.how || []).map(x => `<div><h3>${esc(x.title)}</h3><p>${md(x.text)}</p></div>`).join('')}</div></div></section>
  <section class="section wash"><div class="wrap"><div class="sec-head"><h2>Where I've worked</h2></div>
    <div class="xp">${(a.experience || []).map(x => `<details class="fold"><summary><span class="fold-t"><h3>${esc(x.org)}</h3><span>${esc(x.role)}</span></span><span class="plus" aria-hidden="true"></span></summary><p>${md(x.text)}</p></details>`).join('')}</div></div></section>
  ${pubs(a.publications)}
  <section class="section"><div class="wrap"><div class="sec-head"><h2>Outside the work</h2></div>
    ${(a.outsideCards || []).length ? stickers(a.outsideCards) : `<div style="max-width:680px">${paras(a.outside)}</div>`}</div></section>`;
}

const ROW_ICONS = {
  search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
  chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
  people: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c0-3.3 2.5-5.5 5.500-5.500s5.500 2.200 5.500 5.500"/><circle cx="17" cy="9.500" r="2.4"/><path d="M16.500 14c2.600 0 4.200 1.900 4.200 4.500"/>',
  survey: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM8.500 11h7M8.500 15h7"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5"/>'
};

const deck = (cards, label) => `<div class="deck" role="group" aria-roledescription="carousel" aria-label="${esc(label || 'Cards')}">
  <div class="deck-cards">${cards.map((c, i) => `<div class="deck-card" data-pos="${Math.min(i, 3)}"${i ? ' inert' : ''}>${c}</div>`).join('')}</div>
  <div class="deck-nav"><button type="button" data-d="-1" aria-label="Previous card">&larr;</button><span aria-live="polite">1 of ${cards.length}</span><button type="button" data-d="1" aria-label="Next card">&rarr;</button></div></div>`;

// desktop: prototypes and detailed screens break out wide, and the contents list steps aside
let wideWatch = null;
function sizeWide() {
  app().querySelectorAll('.vid, .proto, .embed:has(iframe[src*="figma"]), figure:has(img[src*="identity-"]), figure:has(img[src*="word-full"])').forEach(f => {
    f.classList.add('wide-out');
    f.style.width = f.style.marginLeft = '';
    const title = f.querySelector('img[src*="identity-crop"]') && f.closest('section').querySelector('h2, h3');
    if (title) title.style.marginLeft = '';
    if (window.innerWidth < 900) return;
    const vw = document.documentElement.clientWidth;
    const w = Math.max(f.offsetWidth, Math.min(vw - 64, 1360, (window.innerHeight - 210) * (f.querySelector('iframe[src*="catch-up"]') ? 1.5 : 1.75)));
    const left = f.getBoundingClientRect().left;
    f.style.width = `${w}px`;
    f.style.marginLeft = `${(vw - w) / 2 - left}px`;
    if (title) title.style.marginLeft = f.style.marginLeft;
  });
}
function initWide() {
  wideWatch?.disconnect();
  sizeWide();
  const toc = app().querySelector('.toc');
  if (!toc) return;
  const seen = new Set();
  wideWatch = new IntersectionObserver(es => {
    es.forEach(e => seen[e.isIntersecting ? 'add' : 'delete'](e.target));
    toc.classList.toggle('away', seen.size > 0);
  }, { rootMargin: '-80px 0px -25% 0px' });
  app().querySelectorAll('.wide-out').forEach(f => wideWatch.observe(f));
}
window.addEventListener('resize', () => sizeWide());

function initDecks() {
  app().querySelectorAll('.shots').forEach(d => {
    const figs = [...d.querySelectorAll('figure')], n = figs.length, box = d.querySelector('.shots-stage');
    let at = 0, x0 = null;
    const go = step => {
      at = (at + step + n) % n;
      figs.forEach((f, i) => f.classList.toggle('off', i !== at));
      d.querySelector('.deck-nav span').textContent = `${at + 1} of ${n}`;
    };
    d.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => go(+b.dataset.d)));
    box.addEventListener('pointerdown', e => { x0 = e.clientX; });
    box.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) go(e.clientX < x0 ? 1 : -1); x0 = null; });
  });
  app().querySelectorAll('.deck').forEach(d => {
    const cards = [...d.querySelectorAll('.deck-card')], n = cards.length;
    let at = 0, x0 = null, swiped = false;
    const go = step => {
      at = (at + step + n) % n;
      cards.forEach((c, i) => { const pos = (i - at + n) % n; c.dataset.pos = Math.min(pos, 3); c.inert = pos !== 0; });
      d.querySelector('.deck-nav span').textContent = `${at + 1} of ${n}`;
    };
    d.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => go(+b.dataset.d)));
    const box = d.querySelector('.deck-cards');
    box.addEventListener('pointerdown', e => { x0 = e.clientX; swiped = false; });
    box.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { swiped = true; go(dx < 0 ? 1 : -1); } });
    box.addEventListener('click', () => { if (!swiped) go(1); });
  });
}

async function renderCase(slug, my) {
  const missing = `<div class="wrap" style="padding:80px 28px"><h1>That project isn't here</h1><p><a href="#work">Back to my work</a></p></div>`;
  if (!/^[a-z0-9-]+$/.test(slug)) { app().innerHTML = missing; return; }
  const cs = await study(slug);
  if (my !== runId) return;
  if (!cs) { app().innerHTML = missing; return; }
  document.title = `${cs.title} | ${site.name}`;
  const meta = [['Company', cs.company], ['Role', cs.role], ['Audience', cs.audience], ['Timeline', cs.timeline], ['Team', cs.team]].filter(m => m[1]);
  const secs = cs.sections || [];
  const body = secs.map((s, i) => {
    const tag = s.level === 3 ? 'h3' : 'h2';
    const head = s.heading ? `<${tag}>${esc(s.heading)}</${tag}>` : '';
    let b;
    if (s.type === 'annotated') b = `${s.body ? paras(s.body) : ''}<div class="anno"><div class="anno-img"><img src="${esc(s.image)}" alt="${esc(s.alt)}" loading="lazy">${s.notes.map((n, k) => `<span class="pin" style="left:${+n.x}%;top:${+n.y}%" aria-hidden="true">${k + 1}</span>`).join('')}</div><ol>${s.notes.map(n => `<li class="${n.side === 'l' ? 'co-l' : 'co-r'}" style="--x:${+n.x};--y:${+n.y}%"><span>${md(n.text)}</span></li>`).join('')}</ol></div>`;
    else if (s.type === 'iconrow') b = `<ul class="iconrow">${s.items.map(x => `<li><span class="ir-i" aria-hidden="true"><svg viewBox="0 0 24 24">${ROW_ICONS[x.icon] || ''}</svg></span><b>${esc(x.title)}</b><span>${esc(x.text)}</span></li>`).join('')}</ul>`;
    else if (s.stack && (s.type === 'table' || s.type === 'bullets')) b = deck(s.type === 'table'
      ? s.rows.map(r => `<h4>${md(r[0])}</h4>${r.slice(1).map((x, k) => `<p><small>${esc(s.columns[k + 1])}</small>${md(x)}</p>`).join('')}`)
      : s.items.map(x => { const m = x.match(/^\*\*(.+?):?\*\*:?\s*(.*)$/); return m ? `<h4>${md(m[1])}</h4><p>${md(m[2].charAt(0).toUpperCase() + m[2].slice(1))}</p>` : `<p>${md(x)}</p>`; }), s.heading);
    else if (s.type === 'bullets') b = `<ul>${(s.items || []).map(x => `<li>${md(x)}</li>`).join('')}</ul>`;
    else if (s.type === 'metrics') b = `${s.body ? paras(s.body) : ''}<div class="metrics">${(s.metrics || []).map(m => `<div class="metric"><b>${esc(m.value)}</b><span>${esc(m.label)}</span></div>`).join('')}</div>`;
    else if (s.type === 'image') b = `<figure><div class="shot">${s.image ? `<img src="${esc(s.image)}" alt="${esc(s.caption || '')}">` : 'Add a screenshot or prototype here'}</div>${s.caption ? `<figcaption>${esc(s.caption)}</figcaption>` : ''}</figure>`;
    else if (s.type === 'compare') b = `${s.body ? paras(s.body) : ''}<figure class="cmp${(+s.start || 5) < 15 ? ' hl' : ''}" style="--p:${+s.start || 5}%"><div class="cmp-box"><img src="${esc(s.after)}" alt="${esc(s.afterAlt || 'After')}" loading="lazy"><span class="cmp-tag r">After</span><div class="cmp-b"><img src="${esc(s.before)}" alt="${esc(s.beforeAlt || 'Before')}" loading="lazy"><span class="cmp-tag l">Before</span></div><span class="cmp-bar" aria-hidden="true"></span><input type="range" min="0" max="100" value="${+s.start || 5}" aria-label="Drag to compare before and after" oninput="cmpUpd(this)"></div>${s.caption ? `<figcaption>${esc(s.caption)}</figcaption>` : ''}</figure>`;
    else if (s.type === 'gallery') b = `${s.body ? paras(s.body) : ''}<figure><div class="gallery${s.wide ? ' wide' : ''}">${(s.items || []).map(x => `<div class="g-item"><img src="${esc(x.image)}" alt="${esc(x.alt || x.caption || '')}" loading="lazy">${x.caption ? `<span>${esc(x.caption)}</span>` : ''}</div>`).join('')}</div>${s.caption ? `<figcaption>${esc(s.caption)}</figcaption>` : ''}</figure>`;
    else if (s.type === 'button') b = `${s.body ? paras(s.body) : ''}<p><a class="btn btn-primary" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label || 'Open')} <span aria-hidden="true">&#8599;</span></a></p>`;
    else if (s.type === 'linkedin') b = `<figure class="li-embed"><iframe src="${esc(s.src)}" title="${esc(s.title || 'LinkedIn post')}" loading="lazy" allowfullscreen></iframe></figure>`;
    else if (s.type === 'embed') b = `<figure class="embed"><iframe src="${esc(s.src)}" title="${esc(s.title || s.heading || 'Embedded document')}" loading="lazy" allow="fullscreen"></iframe>${s.caption ? `<figcaption>${esc(s.caption)}${s.link ? ` <a href="${esc(s.link)}" target="_blank" rel="noopener">Open the full PDF</a>` : ''}</figcaption>` : ''}</figure>`;
    else if (s.type === 'video') b = `<figure class="vid"><video src="${esc(s.src)}" poster="${esc(s.poster || '')}" controls muted playsinline preload="none" aria-label="${esc(s.title || 'Demo video')}"></video>${s.caption ? `<figcaption>${esc(s.caption)}</figcaption>` : ''}</figure>`;
    else if (s.type === 'prototype') b = `<figure class="proto"><iframe src="${esc(s.src)}" title="${esc(s.title)}" loading="lazy"></iframe>${s.caption ? `<figcaption>${esc(s.caption)}</figcaption>` : ''}</figure>`;
    else if (s.type === 'table') b = `<table class="cs-table"><thead><tr>${s.columns.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${s.rows.map(r => `<tr>${r.map((x, k) => `<td data-label="${esc(s.columns[k])}">${md(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    else if (s.type === 'studies') b = `<div class="studies">${s.items.map(x => `<div class="study"><div class="study-top"><b>${esc(x.value)}</b><span>${esc(x.study)}</span></div><div><h4>What I learned</h4><p>${md(x.learned)}</p></div><div class="study-impact"><h4>Impact</h4><p>${md(x.impact)}</p></div></div>`).join('')}</div>`;
    else if (s.type === 'timeline') b = `${s.body ? paras(s.body) : ''}<div class="swap tl"><div class="swap-tabs" style="--n:${s.stages.length}">${s.stages.map((x, k) => `<button type="button" aria-pressed="${!k}" data-swap="${k}">${esc(x.label)}</button>`).join('')}</div>${s.stages.map((x, k) => `<div class="swap-panel"${k ? ' hidden' : ''}><h4>${esc(x.title)}</h4><p>${md(x.text)}</p>${x.image ? `<img src="${esc(x.image)}" alt="${esc(x.alt || x.title)}">` : ''}</div>`).join('')}</div>`;
    else if (s.type === 'toggle') b = `${s.body ? paras(s.body) : ''}<div class="shots" role="group" aria-roledescription="carousel" aria-label="${esc(s.heading || 'Concepts')}"><div class="shots-stage">${s.views.map((x, k) => `<figure${k ? ' class="off"' : ''}><img src="${esc(x.image)}" alt="${esc(x.alt || x.label)}"><figcaption><b>${esc(x.label)}</b>${x.note ? md(x.note) : ''}</figcaption></figure>`).join('')}</div><div class="deck-nav"><button type="button" data-d="-1" aria-label="Previous">&larr;</button><span aria-live="polite">1 of ${s.views.length}</span><button type="button" data-d="1" aria-label="Next">&rarr;</button></div></div>`;
    else if (s.type === 'quote') b = `<blockquote>${esc(s.quote)}${s.attribution ? `<cite>${esc(s.attribution)}</cite>` : ''}</blockquote>`;
    else b = paras(s.body);
    return `<section class="cs-sec" id="s${i}">${head}${b}</section>`;
  }).join('');
  const toc = secs.map((s, i) => s.heading && s.level !== 3 ? `<button type="button" data-t="s${i}">${esc(s.heading)}</button>` : '').join('');
  const feat = featuredList();
  const nextSlug = feat[(feat.indexOf(cs.slug) + 1) % feat.length];
  const n = nextSlug && nextSlug !== cs.slug ? await study(nextSlug) : null;
  if (my !== runId) return;
  const bt = cs.cover?.bento;
  const metaList = `<dl class="meta">${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  const head = bt ? `<div class="cs-head reveal-hero"><a class="back" href="#work">Back to my work</a>
    <div class="bento${bt.shot ? '' : ' no-shot'}"><div class="bt bt-title"><h1>${esc(cs.title)}</h1><p>${esc(cs.summary)}</p></div>
    <div class="bt bt-wide"><img src="${esc(bt.wide)}" alt="${esc(bt.wideAlt)}"></div>
    ${bt.shot ? `<div class="bt bt-shot"><img src="${esc(bt.shot)}" alt="${esc(bt.shotAlt)}"></div>` : ''}
    <div class="bt bt-stat${bt.stat ? '' : ' bt-story'}"><small>${esc(bt.kicker)}</small>${bt.stat ? `<b>${esc(bt.stat)}</b>` : ''}<span>${esc(bt.label)}</span></div></div>
    ${metaList}</div>` : `<div class="cs-head reveal-hero"><a class="back" href="#work">Back to my work</a>
    <h1>${esc(cs.title)}</h1><p class="cs-sum">${esc(cs.summary)}</p>
    ${metaList}</div>
    <div class="cs-cover">${cover(cs, true)}</div>`;
  app().innerHTML = `<div class="wrap">${head}
    ${cs.draft ? `<div class="draft"><strong>Draft outline.</strong> Replace the bracketed prompts with your story, then set draft to false.</div>` : ''}
    ${cs.catchup ? `<div class="agent"><div class="agent-card" id="agent-card" role="dialog" aria-label="Case study summary" hidden><p class="agent-hi">Here’s the short version:</p><div class="agent-dots" aria-hidden="true"><i></i><i></i><i></i></div><ul aria-live="polite">${cs.catchup.map(x => `<li>${md(x)}</li>`).join('')}</ul></div><button type="button" class="agent-btn" aria-expanded="false" aria-controls="agent-card"><span aria-hidden="true">&#10022;</span> <b>Catch me up</b></button></div>` : ''}
    <div class="cs-body"><div>${body}
    ${n ? `<div class="next"><p>Next project</p><a href="${csLink(n.slug)}">${esc(n.title)}</a></div>` : ''}</div></div></div>`;
  initDecks();
  initWide();
  app().querySelectorAll('.toc button').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.t)?.scrollIntoView({ behavior: 'smooth' })));
}

async function route() {
  const my = ++runId;
  const hash = decodeURIComponent((location.hash || '').slice(1));
  const lensHash = hash.match(/^for-([a-z0-9-]+)$/);
  if (lensHash) activeLens = (site.lenses || []).some(l => l.key === lensHash[1]) ? lensHash[1] : null;
  else if (hash === '' || hash === 'home') activeLens = null;
  document.title = `${site.name} | Product designer for AI`;
  let name = 'home';
  if (hash === 'about') name = 'about';
  else if (hash.startsWith('case-')) name = 'case';
  renderHeader(name);
  if (name === 'about') { document.title = `About | ${site.name}`; renderAbout(); window.scrollTo(0, 0); }
  else if (name === 'case') { await renderCase(hash.slice(5), my); window.scrollTo(0, 0); }
  else {
    await renderHome(my);
    const target = ['work', 'strengths', 'lab'].includes(hash) ? document.getElementById(hash) : null;
    if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
  }
}

(async function init() {
  try {
    site = await getJSON('content/site.json');
    renderFooter();
    window.addEventListener('hashchange', route);
    await route();
  } catch (e) {
    console.error(e);
    app().innerHTML = `<div class="wrap" style="padding:80px 28px"><h1>Content didn't load</h1><p>Check that content/site.json exists and is valid JSON.</p></div>`;
  }
})();

document.addEventListener('click', e => {
  const b = e.target.closest('[data-car]'); if (!b) return;
  const t = document.querySelector('.car-track'); if (!t) return;
  t.scrollBy({ left: Number(b.dataset.car) * t.clientWidth * 0.8, behavior: 'smooth' });
});

function initCarousel() {
  const t = document.querySelector('.car-track');
  if (!t || t.children.length < 3) return;
  const n = t.children.length / 3;
  const span = () => t.children[n].offsetLeft - t.children[0].offsetLeft;
  const pad = () => parseFloat(getComputedStyle(t).paddingLeft) || 0;
  t.style.scrollBehavior = 'auto';
  t.scrollLeft = t.children[n].offsetLeft - pad();
  t.style.scrollBehavior = '';
  let timer;
  t.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const w = span(), mid = t.children[n].offsetLeft - pad();
      if (t.scrollLeft < mid - w * 0.5 || t.scrollLeft > mid + w * 0.5) {
        t.style.scrollBehavior = 'auto';
        t.scrollLeft += t.scrollLeft < mid ? w : -w;
        t.style.scrollBehavior = '';
      }
    }, 140);
  }, { passive: true });
}

// before/after toggles and staged timelines
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-swap]');
  if (!btn) return;
  const box = btn.closest('.swap');
  box.querySelectorAll('[data-swap]').forEach(x => x.setAttribute('aria-pressed', x === btn));
  box.querySelectorAll('.swap-panel').forEach((x, k) => { x.hidden = k !== +btn.dataset.swap; });
});

// phone menu
const setMenu = open => {
  const b = document.querySelector('.menu-btn');
  if (!b) return;
  b.setAttribute('aria-expanded', open);
  document.getElementById('menu').classList.toggle('open', open);
};
document.addEventListener('click', e => {
  const b = e.target.closest('.menu-btn');
  setMenu(b ? b.getAttribute('aria-expanded') !== 'true' : false);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// "Catch me up": a little corner agent that summarizes the case study
const setAgent = open => {
  const btn = document.querySelector('.agent-btn');
  if (!btn) return;
  btn.setAttribute('aria-expanded', open);
  btn.querySelector('b').textContent = open ? 'Close' : 'Catch me up';
  const card = document.getElementById('agent-card');
  card.hidden = !open;
};
document.addEventListener('click', e => {
  const btn = e.target.closest('.agent-btn');
  if (btn) setAgent(btn.getAttribute('aria-expanded') !== 'true');
  else if (!e.target.closest('.agent')) setAgent(false);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') setAgent(false); });

// photo flip
document.addEventListener('click', e => {
  const f = e.target.closest('.flip');
  if (f) f.setAttribute('aria-pressed', f.getAttribute('aria-pressed') !== 'true');
});

// copy email, with a little confetti
document.addEventListener('click', async e => {
  const btn = e.target.closest('[data-copy]');
  if (!btn) return;
  try { await navigator.clipboard.writeText(btn.dataset.copy); } catch { btn.textContent = 'Press and hold the email to copy'; return; }
  btn.textContent = 'Copied, talk soon!';
  setTimeout(() => { btn.textContent = 'Copy'; }, 2200);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = btn.getBoundingClientRect();
  const colors = ['#2B50FF', '#FFD84D', '#D8726F', '#E0E3F6'];
  for (let i = 0; i < 26; i++) {
    const bit = document.createElement('i');
    bit.className = 'confetti';
    bit.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top}px;background:${colors[i % 4]}`;
    document.body.append(bit);
    const x = (Math.random() - .5) * 220, up = 50 + Math.random() * 90;
    bit.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${x * .6}px,${-up}px) rotate(180deg)`, offset: .4 }, { transform: `translate(${x}px,70px) rotate(420deg)`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: 'ease-out' }).onfinish = () => bit.remove();
  }
});

// stats count up the first time they scroll into view
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    const el = en.target, full = el.textContent;
    const m = full.match(/^(\D*)(\d+(?:\.\d+)?)(\D*)$/);
    if (!m || +m[2] < 2) return;
    const dec = (m[2].split('.')[1] || '').length, t0 = performance.now();
    const tick = t => {
      const k = Math.min(1, (t - t0) / 1100);
      el.textContent = k < 1 ? m[1] + (+m[2] * (1 - (1 - k) ** 3)).toFixed(dec) + m[3] : full;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: .8 });
  const watch = () => document.querySelectorAll('.metric b:not([data-n]),.bt-stat b:not([data-n]),.study-top b:not([data-n])').forEach(el => { el.dataset.n = 1; io.observe(el); });
  new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
  watch();
})();

window.cmpUpd = i => { const f = i.closest('.cmp'), v = +i.value, w = f.querySelector('.cmp-box').offsetWidth || 1; f.style.setProperty('--p', v + '%'); f.classList.toggle('hl', v / 100 * w < 100); f.classList.toggle('hr', (1 - v / 100) * w < 100); };
