/* ==========================================================================
   layout-swe.js: the /swe page, an IDE-style portfolio.
   Everything is rendered from profiles.js (profile "swe"), so the wording
   matches resume-swe.pdf. Files:
     about.md · experience.log · projects/<id>/README.md · skills.json · contact.sh · resume.pdf
   Hash routes: #about, #experience, #projects/k2, #skills, #contact
   ========================================================================== */
import { initShared, esc, valueHTML, reduceMotion } from './main.js';
import { PROFILES, PROJECTS, PERSON, EDUCATION, experienceFor, projectFor, asset } from './profiles.js';

const ID = 'swe';
const P = PROFILES[ID];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const small = () => matchMedia('(max-width: 767px)').matches;
const EXT = '<span class="sr-only"> (opens in new tab)</span>';

/* Short, stable "commit hash" for a log entry: FNV-1a of its text.
   It is a content hash for display only, not a real git commit id. */
function fnv(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}
const plainValue = parts => parts.map(v => `${v.prefix || ''}${v.text ?? v.count}${v.suffix || ''}${v.unit || ''}`).join(' · ');
const pyTests = p => p.metrics?.find(m => /pytest/.test(m.label))?.count;
const headline = () => esc(P.heroHeadline).replace('tested, deployed', '<em>tested, deployed</em>');

/* ── File registry ── */
const projIds = P.orderedProjectIds.filter(id => PROJECTS[id]);
const FILES = [
  { key: 'about', name: 'about.md', ico: 'md', icoTxt: 'M↓', desc: 'Who I am and the proof, in one screen' },
  { key: 'experience', name: 'experience.log', ico: 'log', icoTxt: '≡', desc: 'Work experience as a git log' },
  ...projIds.map(id => ({
    key: `projects/${id}`, name: 'README.md', dir: id, ico: 'md', icoTxt: 'M↓', project: id,
    desc: projectFor(ID, id).problemLine,
  })),
  { key: 'skills', name: 'skills.json', ico: 'json', icoTxt: '{}', desc: 'Languages, backend, testing & DevOps' },
  ...(P.achievements?.length ? [{ key: 'achievements', name: 'achievements.md', ico: 'md', icoTxt: 'M↓', desc: 'Achievements' }] : []),
  { key: 'contact', name: 'contact.sh', ico: 'sh', icoTxt: '$_', desc: 'Email, phone, links and a message form' },
];
const fileByKey = k => FILES.find(f => f.key === k);
const label = f => f.dir ? `${f.dir}/${f.name}` : f.name;
const icon = f => `<span class="ico i-${f.ico}" aria-hidden="true">${f.icoTxt}</span>`;
const viewId = k => 'view-' + k.replace(/\W/g, '-');

/* ── Views ── */
function viewAbout() {
  const feat = projectFor(ID, P.featuredProjectId);
  return `
  <div class="md">
    <div class="md-me">
      <img src="../img/arya-720.webp" srcset="../img/arya-480.webp 480w, ../img/arya-720.webp 720w" sizes="112px" alt="Portrait of Arya Gupta" width="112" height="112" decoding="async"/>
      <div><p class="md-me-name">Arya Gupta</p><p class="md-me-handle">@Arya13819 · Jaipur, India</p>
      <p class="md-kicker"><i aria-hidden="true"></i>${esc(P.statusPill)}</p></div>
    </div>
    <h1>${headline()}</h1>
    <ul class="stats" aria-label="Key highlights">${P.highlights.map(h => `
      <li class="stat"><p class="v num">${valueHTML(h.value)}</p><p class="t">${esc(h.title)}</p><p class="s">${esc(h.sub)}</p></li>`).join('')}
    </ul>
    <p class="lede">${esc(P.summary)}</p>
    <div class="btns">
      <button type="button" class="btn-p" data-open="projects/${P.featuredProjectId}">Open ${esc(feat.name.split(' ·')[0])} README →</button>
      <a class="btn-g" href="${asset(P.resumePdfPath)}" data-resume-link>resume.pdf ↗${EXT}</a>
      <button type="button" class="btn-g" data-open="contact">./contact.sh</button>
    </div>
    <h2>Open a file</h2>
    <div class="files">${FILES.filter(f => f.key !== 'about').map(f => `
      <button type="button" class="file-card" data-open="${f.key}"><span class="fn">${icon(f)}${esc(label(f))}</span><span class="fd">${esc(f.desc)}</span></button>`).join('')}
    </div>
    <h2>Education</h2>
    <p>${esc(EDUCATION.degree)}, ${esc(EDUCATION.school)}, ${esc(EDUCATION.city)} · <span class="num">${esc(EDUCATION.years)}</span> · CGPA <span class="num">${esc(EDUCATION.cgpa)}</span></p>
  </div>`;
}

function viewExperience() {
  const commits = experienceFor(ID).map((e, i) => ({
    hash: fnv(e.id + e.role + e.company + e.dates),
    refs: i === 0 ? ['<span class="ref head">HEAD → main</span>'] : [],
    date: e.dates, msg: `${e.role} @ ${e.company}`, who: e.city, bullets: e.bullets, chips: e.chips,
  }));
  commits.push({
    hash: fnv(EDUCATION.degree + EDUCATION.school + EDUCATION.years),
    refs: ['<span class="ref tag">tag: b.tech</span>'],
    date: EDUCATION.years, msg: `Initial commit: ${EDUCATION.degree}`, who: `${EDUCATION.school}, ${EDUCATION.city}`,
    bullets: [`CGPA ${EDUCATION.cgpa}`], chips: [],
  });
  return `
  <div class="gitlog">
    <p class="cmd">$ <span>git log --graph --decorate</span></p>
    <ol>${commits.map((c, i) => `
      <li class="commit${i === 0 ? ' head' : ''}">
        <span class="node" aria-hidden="true"></span>
        <div>
          <p class="meta"><span class="hash" title="Display hash of this entry's text, not a real commit">${c.hash}</span>${c.refs.join('')}<time class="date">${esc(c.date)}</time></p>
          <h3 class="msg">${esc(c.msg)}</h3>
          <p class="who">${esc(c.who)}</p>
          <ul class="body">${c.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
          ${c.chips.length ? `<p class="stat-line">${c.chips.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</p>` : ''}
        </div>
      </li>`).join('')}
    </ol>
  </div>`;
}

function badgesFor(p) {
  const b = [];
  if (p.stack.includes('Python') || p.tags?.includes('Python')) b.push(['lang', 'Python', '']);
  if (p.stack.includes('Flask')) b.push(['framework', 'Flask', '']);
  if (p.stack.includes('ERPNext')) b.push(['framework', 'Frappe / ERPNext', '']);
  const t = pyTests(p);
  if (t) b.push(['pytest', `${t} passed`, 'ok']);
  if (p.live?.includes('onrender.com')) b.push(['deploy', 'Render', 'ok']);
  b.push(['status', p.status.toLowerCase(), p.statusKind === 'analysis' ? 'warn' : 'ok']);
  return `<p class="badges">${b.map(([k, v, c]) => `<span class="badge ${c}"><b>${esc(k)}</b><span>${esc(v)}</span></span>`).join('')}</p>`;
}

function viewProject(id, i) {
  const p = projectFor(ID, id);
  const prev = projIds[i - 1], next = projIds[i + 1];
  const metric = m => `${esc(m.prefix || '')}${m.text != null ? esc(m.text) : `<span data-count="${m.count}">${m.count}</span>`}${esc(m.suffix || '')}`;
  return `
  <div class="md readme">
    <div>
      <h1>${esc(p.name)}</h1>
      ${badgesFor(p)}
      <p class="lede">${esc(p.problemLine)}</p>
      ${p.metrics?.length ? `<ul class="metrics">${p.metrics.map(m => `<li class="metric"><b>${metric(m)}</b><span>${esc(m.label)}</span></li>`).join('')}</ul>` : ''}
      <h2>Overview</h2>
      <dl class="par">
        <div><dt>Problem</dt><dd>${esc(p.problem)}</dd></div>
        <div><dt>Approach</dt><dd>${esc(p.approach)}</dd></div>
        <div><dt>Result</dt><dd>${esc(p.result)}</dd></div>
      </dl>
      ${p.bullets.length ? `<h2>What I built</h2><ul class="bul">${p.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
      ${p.notes ? `<h2>Notes</h2><div class="callout"><b>Deployment fix</b>${esc(p.notes)}</div>` : ''}
      <nav class="pager" aria-label="More projects">
        ${prev ? `<button type="button" class="btn-g" data-open="projects/${prev}">← ${esc(prev)}/README.md</button>` : '<span></span>'}
        ${next ? `<button type="button" class="btn-g" data-open="projects/${next}">${esc(next)}/README.md →</button>` : ''}
      </nav>
    </div>
    <aside class="repo-card" aria-label="${esc(p.name)}: stack and links">
      <div><h3>Stack</h3><p class="chips">${p.stack.map(s => `<span class="chip${P.highlightedSkills.includes(s) ? ' hi' : ''}">${esc(s)}</span>`).join('')}</p></div>
      <div><h3>Links</h3><p class="links">
        ${p.live ? `<a href="${esc(p.live)}" target="_blank" rel="noopener">Live demo ↗${EXT}</a>` : ''}
        ${p.github ? `<a href="${esc(p.github)}" target="_blank" rel="noopener">Source on GitHub ↗${EXT}</a>` : ''}
        ${!p.live && !p.github ? `<span class="priv">${esc(p.privateNote || '')}</span>` : ''}
      </p></div>
      ${p.org ? `<div><h3>Where</h3><p class="priv">${esc(p.org)}</p></div>` : ''}
    </aside>
  </div>`;
}

const S = v => `<span class="s">"${esc(v)}"</span>`;
function viewSkills() {
  const lines = ['<span class="p">{</span>'];
  lines.push(`  <span class="k">"role"</span><span class="p">:</span> ${S(P.roleLine)}<span class="p">,</span>`);
  P.orderedSkillGroups.forEach((g, gi) => {
    lines.push(`  <span class="k">"${esc(g.label)}"</span><span class="p">: [</span>`);
    g.items.forEach((it, i) => {
      const hi = P.highlightedSkills.includes(it);
      lines.push(`    <span class="s${hi ? ' hi' : ''}">"${esc(it)}"</span>${i < g.items.length - 1 ? '<span class="p">,</span>' : ''}${hi ? '  <span class="c">// core</span>' : ''}`);
    });
    lines.push(`  <span class="p">]${gi < P.orderedSkillGroups.length - 1 ? ',' : ''}</span>`);
  });
  lines.push('<span class="p">}</span>');
  return `<ol class="code" aria-label="skills.json">${lines.map(l => `<li><span class="lc">${l}</span></li>`).join('')}</ol>`;
}

function viewContact() {
  const lines = [
    '<span class="c">#!/usr/bin/env bash</span>',
    '<span class="c"># Reach me. Email is fastest.</span>',
    '',
    `<span class="k">EMAIL</span>=${S(PERSON.email)}<button type="button" class="inline-btn" data-copy="${esc(PERSON.email)}">Copy</button>`,
    `<span class="k">PHONE</span>=<a href="${esc(PERSON.phoneHref)}">"${esc(PERSON.phone)}"</a>`,
    `<span class="k">LINKEDIN</span>=<a href="${esc(PERSON.linkedin)}" target="_blank" rel="noopener">"${esc(PERSON.linkedinLabel)}"${EXT}</a>`,
    `<span class="k">GITHUB</span>=<a href="${esc(PERSON.github)}" target="_blank" rel="noopener">"${esc(PERSON.githubLabel)}"${EXT}</a>`,
    `<span class="k">LOCATION</span>=${S(PERSON.location)}`,
    `<span class="k">STATUS</span>=${S(P.statusPill.split(' ·')[0])}`,
    '',
    `<span class="k">mail</span> -s <span class="s">"Hello"</span> <span class="n">$EMAIL</span>  <span class="c"># or use the form</span>`,
  ];
  return `
  <div class="split">
    <ol class="code" aria-label="contact.sh">${lines.map(l => `<li><span class="lc">${l}</span></li>`).join('')}</ol>
    <form id="contactForm" class="run-form" novalidate>
      <h3>./send_message.sh</h3>
      <p class="note">Opens your mail app with the message filled in.</p>
      <label for="cfName">--name <span aria-hidden="true">*</span></label>
      <input id="cfName" name="name" required autocomplete="name" placeholder="Jane from Acme"/>
      <label for="cfEmail">--email <span aria-hidden="true">*</span></label>
      <input id="cfEmail" name="email" type="email" required autocomplete="email" placeholder="jane@company.com"/>
      <label for="cfMsg">--message <span aria-hidden="true">*</span></label>
      <textarea id="cfMsg" name="msg" required placeholder="Hi Arya, we have a Python / backend role…"></textarea>
      <p class="form-error" role="alert" hidden></p>
      <button class="btn" type="submit">Run ▸ Send message</button>
    </form>
  </div>`;
}

function viewAchievements() {
  return `<div class="md"><h1>Achievements</h1><ul class="bul">${P.achievements.map(a => `<li>${esc(a.title)}${a.issuer ? ` · ${esc(a.issuer)}` : ''}${a.year ? ` · ${esc(a.year)}` : ''}</li>`).join('')}</ul></div>`;
}

function renderFor(f) {
  if (f.project) return viewProject(f.project, projIds.indexOf(f.project));
  return { about: viewAbout, experience: viewExperience, skills: viewSkills, contact: viewContact, achievements: viewAchievements }[f.key]();
}

/* ── Explorer + all views (hidden), rendered once so shared behaviour binds ── */
function renderShell() {
  const item = (f, indent = 24) => `<li><button type="button" data-open="${f.key}" style="--indent:${indent}px">${icon(f)}${esc(f.dir || f.name)}${f.project === P.featuredProjectId ? '<span class="tag" aria-label="featured">★</span>' : ''}</button></li>`;
  $('#exTree').innerHTML = [
    ...FILES.filter(f => ['about', 'experience'].includes(f.key)).map(f => item(f)),
    `<li><p class="folder" style="padding-left:24px;line-height:28px">▾ projects/</p><ul>${FILES.filter(f => f.project).map(f => item(f, 40)).join('')}</ul></li>`,
    ...FILES.filter(f => !f.project && !['about', 'experience'].includes(f.key)).map(f => item(f)),
    `<li><a href="${asset(P.resumePdfPath)}" data-resume-link style="--indent:24px"><span class="ico i-pdf" aria-hidden="true">PDF</span>resume.pdf<span class="ext" aria-hidden="true">↗</span>${EXT}</a></li>`,
  ].join('');

  // proof outline under the tree (numbers from the resume)
  const k2 = PROJECTS.k2, fr = PROJECTS.frames;
  const outline = document.createElement('div');
  outline.className = 'ex-outline';
  outline.innerHTML = `<p>Outline · proof</p><ul>
    <li>k2 tests <b>${pyTests(k2)} passed</b></li>
    <li>k2 releases <b>${k2.metrics.find(m => /release/.test(m.label)).count}</b></li>
    <li>frames tests <b>${pyTests(fr)} passed</b></li>
    <li>face-rec acc. <b>92%</b></li>
    <li>erpnext queries <b>−35%</b></li></ul>`;
  $('#explorer').append(outline);

  $('#views').insertAdjacentHTML('beforeend', FILES.map(f => `
    <section class="view" id="${viewId(f.key)}" data-key="${f.key}" tabindex="-1" aria-label="${esc(label(f))}" hidden>
      <p class="crumbs"><span>portfolio › ${esc(label(f).split('/').join(' › '))}</span><span class="mode">${{ md: 'Preview', json: 'JSON', sh: 'Shell Script', log: 'Log' }[f.ico]}</span></p>
      ${renderFor(f)}
    </section>`).join(''));
}

/* ── Tabs + routing ── */
let open = ['about'];
let active = null;

function renderTabs() {
  $('#tabs').innerHTML = open.map(k => {
    const f = fileByKey(k);
    return `<div class="tab${k === active ? ' on' : ''}" data-key="${k}">
      <button type="button" class="tab-open" data-open="${k}"${k === active ? ' aria-current="page"' : ''}>${icon(f)}${esc(label(f))}</button>
      <button type="button" class="x" data-close="${k}" aria-label="Close ${esc(label(f))}">×</button>
    </div>`;
  }).join('');
  $('.tab.on', $('#tabs'))?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function openFile(key, { push = true, focus = false } = {}) {
  if (!fileByKey(key)) key = 'about';
  if (!open.includes(key)) open.push(key);
  active = key;
  $$('.view').forEach(v => { v.hidden = v.dataset.key !== key; });
  $$('#exTree [data-open]').forEach(b => {
    if (b.dataset.open === key) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  });
  renderTabs();
  const f = fileByKey(key);
  $('#tbFile').textContent = label(f);
  document.title = key === 'about' ? P.pageTitle : `${label(f)} · ${P.pageTitle}`;
  $('#sbPos').textContent = 'Ln 1, Col 1';
  $('#views').scrollTop = 0;
  if (push && location.hash !== '#' + key) history.pushState(null, '', '#' + key);
  if (focus) $('#' + viewId(key)).focus({ preventScroll: true });
  setDrawer(false);
}

function closeFile(key) {
  const i = open.indexOf(key);
  if (i < 0) return;
  open.splice(i, 1);
  if (active === key) openFile(open[Math.max(0, i - 1)] || 'about');
  else renderTabs();
}

/* ── Explorer drawer (phones) ── */
function setDrawer(on) {
  const ex = $('#explorer'), btn = $('#explorerToggle'), scrim = $('#scrim');
  if (!small()) on = false;
  const was = ex.classList.contains('open');
  ex.classList.toggle('open', on);
  scrim.hidden = !on;
  btn.setAttribute('aria-expanded', String(on));
  btn.setAttribute('aria-label', on ? 'Hide explorer' : 'Show explorer');
  if (on && !was) setTimeout(() => $('#exTree button')?.focus(), 60); // after visibility flips
}

/* ── Terminal ── */
const out = () => $('#termOut');
function print(html, cls = '') {
  const p = document.createElement('p');
  if (cls) p.className = cls;
  p.innerHTML = html;
  out().append(p);
  $('#termBody').scrollTop = $('#termBody').scrollHeight;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function typeLine(text) {
  const p = document.createElement('p');
  p.innerHTML = '<span class="pr">arya@portfolio:~$</span> <span class="t"></span>';
  out().append(p);
  const t = $('.t', p);
  if (reduceMotion || small()) { t.textContent = text; return; }
  for (const ch of text) { t.textContent += ch; await sleep(32); }
}

let pytestBusy = false;
async function runPytest() {
  if (pytestBusy) return;
  pytestBusy = true;
  for (const l of P.terminalOrMonitorContent?.pytest || []) {
    if (l.startsWith('$ ')) { await typeLine(l.slice(2)); await sleep(reduceMotion ? 0 : 280); }
    else print(`<span class="okbar">PASSED</span> <span class="ok">${esc(l)}</span>`);
  }
  pytestBusy = false;
}

const HELP = [
  ['help', 'list commands'], ['whoami', 'who is Arya'], ['ls', 'list files'], ['open <file>', 'open a file, e.g. open k2'],
  ['projects', 'list projects'], ['skills', 'core skills'], ['pytest', 're-run the test summary'],
  ['resume', 'open resume.pdf'], ['contact', 'email, phone, links'], ['clear', 'clear the terminal'],
];
const COMMANDS = {
  help: () => HELP.forEach(([c, d]) => print(`<span class="hd">${esc(c.padEnd(13))}</span><span class="dim">${esc(d)}</span>`)),
  whoami: () => { print(`<span class="hd">${esc(PERSON.name)}</span> · ${esc(P.roleLine)}`); print(esc(P.heroSubline), 'dim'); },
  ls: () => print(FILES.map(f => esc(label(f))).concat('resume.pdf').join('   ')),
  projects: () => projIds.forEach(id => {
    const p = projectFor(ID, id);
    print(`<button type="button" data-open="projects/${id}">${esc(id)}</button>  <span class="dim">${esc(p.name)} · ${esc(p.status)}</span>`);
  }),
  skills: () => print(P.highlightedSkills.map(esc).join(' · '), 'ok'),
  pytest: () => runPytest(),
  resume: () => { window.open(asset(P.resumePdfPath), '_blank', 'noopener'); print('opening resume.pdf ↗', 'dim'); },
  contact: () => {
    print(`email     <a href="mailto:${esc(PERSON.email)}">${esc(PERSON.email)}</a>`);
    print(`phone     <a href="${esc(PERSON.phoneHref)}">${esc(PERSON.phone)}</a>`);
    print(`linkedin  <a href="${esc(PERSON.linkedin)}" target="_blank" rel="noopener">${esc(PERSON.linkedinLabel)}</a>`);
    print(`github    <a href="${esc(PERSON.github)}" target="_blank" rel="noopener">${esc(PERSON.githubLabel)}</a>`);
  },
  clear: () => { out().innerHTML = ''; },
};
function resolveFile(arg) {
  const a = arg.toLowerCase().replace(/^\.\//, '').replace(/^projects\//, '').replace(/\/(readme\.md)?$/, '');
  return FILES.find(f => f.key === a || f.name === a || f.dir === a || label(f).toLowerCase() === a);
}

function initTerminal() {
  const term = $('#terminal'), toggle = $('#termToggle'), form = $('#termForm'), input = $('#termInput');
  const setOpen = on => {
    term.classList.toggle('closed', !on);
    term.classList.toggle('open', on);
    toggle.setAttribute('aria-expanded', String(on));
    toggle.setAttribute('aria-label', on ? 'Hide terminal' : 'Show terminal');
  };
  setOpen(!small());
  toggle.addEventListener('click', () => setOpen(term.classList.contains('closed')));

  const hist = []; let hi = 0;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const raw = input.value.trim();
    input.value = '';
    if (!raw) return;
    hist.push(raw); hi = hist.length;
    print(`<span class="pr">arya@portfolio:~$</span> ${esc(raw)}`);
    const [cmd, ...rest] = raw.split(/\s+/);
    const arg = rest.join(' ');
    if (['open', 'cat', 'code', 'cd'].includes(cmd)) {
      if (/^resume(\.pdf)?$/i.test(arg)) return COMMANDS.resume();
      const f = arg && resolveFile(arg);
      if (f) { openFile(f.key); print(`opened ${esc(label(f))}`, 'dim'); }
      else print(`no such file: ${esc(arg || '(none)')}. Try ls`, 'err');
      return;
    }
    const fn = COMMANDS[cmd.toLowerCase()];
    if (fn) fn(); else print(`command not found: ${esc(cmd)}. Try <span class="hd">help</span>`, 'err');
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && hist.length) { e.preventDefault(); hi = Math.max(0, hi - 1); input.value = hist[hi]; }
    if (e.key === 'ArrowDown' && hist.length) { e.preventDefault(); hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ''; }
  });
  $('#termBody').addEventListener('click', e => {
    if (!e.target.closest('a, button') && !getSelection().toString()) input.focus({ preventScroll: true });
  });
  // Ctrl+` toggles the terminal, like most editors
  addEventListener('keydown', e => {
    if (e.ctrlKey && e.key === '`') {
      e.preventDefault();
      setOpen(term.classList.contains('closed'));
      if (!term.classList.contains('closed')) input.focus();
    }
  });
}

async function bootTerminal() {
  print('Python 3.12 · type <span class="hd">help</span> for commands', 'dim');
  await runPytest();
}

/* ── Global wiring ── */
function initEvents() {
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-close]');
    if (c) { closeFile(c.dataset.close); return; }
    const o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); openFile(o.dataset.open, { focus: !o.closest('#exTree, #tabs') }); }
  });
  $('#tabs').addEventListener('auxclick', e => { const t = e.target.closest('.tab'); if (e.button === 1 && t) closeFile(t.dataset.key); });
  addEventListener('popstate', () => openFile(location.hash.slice(1) || 'about', { push: false }));
  $('#explorerToggle').addEventListener('click', () => setDrawer(!$('#explorer').classList.contains('open')));
  $('#scrim').addEventListener('click', () => setDrawer(false));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#explorer').classList.contains('open')) { setDrawer(false); $('#explorerToggle').focus(); }
  });
  matchMedia('(max-width: 767px)').addEventListener('change', () => setDrawer(false));
  // status bar line number follows the pointer over code lines
  $('#views').addEventListener('pointerover', e => {
    const li = e.target.closest('.code > li');
    if (li) $('#sbPos').textContent = `Ln ${[...li.parentNode.children].indexOf(li) + 1}, Col 1`;
  });
}

/* ── 3D intro: desktop + real GPU + no reduced motion, once per session ── */
function hasGPU() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(name);
  } catch { return false; }
}

function initIntro() {
  const q = new URLSearchParams(location.search);
  const forced = q.has('intro') || q.has('force3d'); // testing aid
  let seen = false;
  try { seen = sessionStorage.getItem('swe-intro') === '1'; } catch {}
  if (!forced && (seen || reduceMotion || small() || location.hash.length > 1 || !hasGPU())) return Promise.resolve();
  try { sessionStorage.setItem('swe-intro', '1'); } catch {}

  const intro = $('#intro'), ide = $('#ide');
  $('#introTitle').innerHTML = headline();
  $('#introProof').innerHTML = P.highlights.map((h, i) => `<li style="--i:${i}"><b>${esc(plainValue(h.value))}</b> ${esc(h.title)}</li>`).join('');
  intro.hidden = false;
  document.body.classList.add('has-intro');
  ide.inert = true;

  return new Promise(resolve => {
    let api = null, done = false, raf = 0;
    const evs = ['keydown', 'wheel', 'touchstart'];
    const onKey = e => { if (e.type !== 'keydown' || ['Enter', 'Escape', ' '].includes(e.key)) finish(); };
    function finish() {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      evs.forEach(ev => removeEventListener(ev, onKey));
      intro.classList.add('leaving');
      document.body.classList.remove('has-intro');
      ide.inert = false;
      $('#editor').focus({ preventScroll: true });
      setTimeout(() => { intro.hidden = true; api?.dispose(); resolve(); }, 900);
    }
    $('#introSkip').addEventListener('click', finish);
    evs.forEach(ev => addEventListener(ev, onKey, { passive: true }));
    $('#introSkip').focus({ preventScroll: true });

    import('./scene.js').then(({ createDeskScene }) => {
      if (done) return;
      const lite = (navigator.hardwareConcurrency || 4) <= 4 || matchMedia('(max-width: 1023px)').matches;
      api = createDeskScene($('#deskScene'), { lite, reduceMotion, observe: intro });
      intro.classList.add('ready');
      // hold on the desk, then dolly into the monitor and hand over to the IDE
      const HOLD = 2800, DOLLY = 1800, t0 = performance.now(), copy = $('.intro-copy');
      const step = t => {
        const p = Math.min(1, Math.max(0, (t - t0 - HOLD) / DOLLY));
        api.setProgress(p * p * (3 - 2 * p));
        copy.style.opacity = String(Math.max(0, 1 - p * 1.6));
        if (p >= 1) return finish();
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }).catch(err => { console.warn('3D intro unavailable.', err); finish(); });
  });
}

/* ── Boot ── */
renderShell();
initShared(ID);
initEvents();
initTerminal();
openFile(location.hash.slice(1) || 'about', { push: false });
initIntro().then(bootTerminal);
