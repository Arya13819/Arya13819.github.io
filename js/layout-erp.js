/* ==========================================================================
   layout-erp.js: /erp, an ERP desk in an "ERP control room" style.

   Views (hash routes, so every record has a link and Back works):
     #home                hero, number cards, operations map, records, server script, timeline
     #modules[/<id>]      home, scrolled to the operations map with that module selected
     #projects            records: list or tiles, sortable, filters
     #projects/<id>       form view: workflow bar, tabs, side panel
     #experience          Gantt timeline + sortable list + education
     #experience/<id>     form view for a job
     #skills              skill tree with find / core filter
     #contact             "New Message" form (behaviour from main.js)
   "/" (or Ctrl+K) opens search; the moon/sun button picks light, dark or automatic.

   All content comes from profiles.js. Workflow steps and activity entries
   restate facts from the ERP resume; none of them carries a made-up date.
   ========================================================================== */
import { initShared, esc, toast, reduceMotion } from './main.js';
import { PROFILES, PROJECTS, EDUCATION, PERSON, ERP_MODULES, DESK_SCREEN, EXPERIENCE, experienceFor, projectFor, asset } from './profiles.js';

const P = PROFILES.erp;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ext = '<span class="sr-only"> (opens in new tab)</span>';
const view = name => $(`.view[data-view="${name}"]`);

/* ── Data ── */
const PROJECT_IDS = P.orderedProjectIds.filter(id => PROJECTS[id]);
const projects = PROJECT_IDS.map(id => projectFor('erp', id));
const byId = Object.fromEntries(projects.map(p => [p.id, p]));
const jobs = experienceFor('erp');
const skills = P.orderedSkillGroups.flatMap(g => g.items.map(s => ({ name: s, group: g.label, core: P.highlightedSkills.includes(s) })));

const TYPE = { erp: 'ERP', web: 'Web app', cv: 'Computer vision', data: 'Data analysis', docs: 'Documentation' };
const STATUS_CLASS = { live: 'st-live', production: 'st-live', delivered: 'st-info', analysis: 'st-warn' };
const statusCls = p => STATUS_CLASS[p.statusKind] || 'st-draft';
const moduleOf = name => ERP_MODULES.find(m => m.name === name || (name === 'Inventory' && m.id === 'stock'));

/* Lifecycle for the original four records (the new ERP records carry their own `stages`). */
const WORKFLOW = {
  erpnext: [
    ['Designed', 'Custom modules and workflows, built with a team of 10.'],
    ['Deployed', 'Stack set up on Ubuntu + MariaDB with role-based access control and ETL migration of legacy data.'],
    ['In Production', 'Used daily across multiple departments: 35% faster query processing, 50% fewer data-entry errors.'],
  ],
  opsdash: [
    ['Built', 'One operations dashboard with number cards and filters.'],
    ['In Production', 'Running at Classic Signages, alongside custom attendance reports.'],
  ],
  k2: [
    ['Built', 'Flask + PostgreSQL app with bcrypt auth, recurring transactions, budget alerts and CSV/PDF reports.'],
    ['Tested', '34-test pytest suite.'],
    ['Deployed', 'Auto-deployed from GitHub to Render across 11 versioned releases.'],
    ['Live', 'Running on Render.'],
  ],
  frames: [
    ['Built', 'Real-time attendance pipeline on OpenCV + Dlib with SQL-backed logging and session auth.'],
    ['Tested', '28-test pytest suite and a benchmark script: 92% accuracy at under 200 ms.'],
    ['Deployed', 'On Render, after pinning Python 3.12.7 and installing a prebuilt dlib-bin wheel through a custom build.sh.'],
    ['Live', 'Demo running on Render.'],
  ],
};
const stagesOf = p => p.stages || WORKFLOW[p.id] || [];

/* ── Icons (24px stroke, currentColor) ── */
const ICON = {
  buying: '<path d="M3 4h2l2.2 10.5h10.6L20 8H6.3"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  stock: '<path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="m4 7 8 4 8-4M12 11v10"/>',
  manufacturing: '<path d="M3 20V9l5 3V9l5 3V5h3l1 7h4v8z"/><path d="M7 16h2m3 0h2m3 0h2"/>',
  quality: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
  sales: '<path d="M4 17 9 12l3 3 8-8"/><path d="M15 7h5v5"/>',
  assets: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  hr: '<circle cx="9" cy="8" r="3"/><path d="M3 20c.8-3.5 3.2-5 6-5s5.2 1.5 6 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.5c2.4 0 4.3 1.3 5 4"/>',
  platform: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  speed: '<path d="M4 15a8 8 0 1 1 16 0"/><path d="m12 15 4-5"/><circle cx="12" cy="15" r="1.3"/>',
  check: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  cube: '<path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="m4 7 8 4 8-4M12 11v10"/>',
  team: '<circle cx="9" cy="8" r="3"/><path d="M3 20c.8-3.5 3.2-5 6-5s5.2 1.5 6 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.5c2.4 0 4.3 1.3 5 4"/>',
  doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  web: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',
  cv: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="11" r="3"/><path d="M7.5 18c.8-2 2.4-3 4.5-3s3.7 1 4.5 3"/>',
  erp: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
};
const icon = (k, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON[k] || ICON.erp}</svg>`;
const recordIcon = p => icon(p.type === 'erp' ? (moduleOf(p.modules?.[0])?.id || 'erp') : p.type === 'docs' ? 'doc' : p.type);

const numHTML = m => m.text != null
  ? `<span class="txt">${esc(m.text)}</span>`
  : `<span class="vp">${esc(m.prefix || '')}<span data-count="${m.count}">${m.count}</span>${esc(m.suffix || '')}</span>`;
const indicator = (label, cls) => `<p class="indicator ${cls}"><i aria-hidden="true"></i>${esc(label)}</p>`;
const crumbs = (...parts) => `<p class="crumbs">${parts.map(([label, href]) => href
  ? `<a href="${href}">${esc(label)}</a>` : `<span>${esc(label)}</span>`).join('<span aria-hidden="true">/</span>')}</p>`;
const linkBtns = p => [
  p.live && `<a class="btn btn-default btn-sm" href="${esc(p.live)}" target="_blank" rel="noopener">Live ↗${ext}</a>`,
  p.github && `<a class="btn btn-default btn-sm" href="${esc(p.github)}" target="_blank" rel="noopener">GitHub ↗${ext}</a>`,
].filter(Boolean).join('');
const ring = pct => `<svg class="ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.5" class="ring-bg"/><circle cx="18" cy="18" r="15.5" class="ring-fg" pathLength="100" stroke-dasharray="${pct} 100"/></svg>`;

/* ── Sortable table ── */
function listTable(id, caption, cols, rows, initial) {
  const state = { key: initial?.key || cols[0].key, dir: initial?.dir || 1, rows };
  const head = () => cols.map(c => {
    const sorted = state.key === c.key;
    return `<th scope="col" class="${c.cls || ''}" aria-sort="${sorted ? (state.dir > 0 ? 'ascending' : 'descending') : 'none'}">
      <button type="button" class="sort" data-key="${c.key}">${esc(c.label)}<span class="sort-ico" aria-hidden="true">${sorted ? (state.dir > 0 ? '↑' : '↓') : '↕'}</span></button></th>`;
  }).join('');
  const body = () => {
    const col = cols.find(c => c.key === state.key);
    const sorted = [...state.rows].sort((a, b) => {
      const x = col.value(a), y = col.value(b);
      return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * state.dir;
    });
    if (!sorted.length) return `<tr><td colspan="${cols.length}" class="empty">No records match these filters.</td></tr>`;
    return sorted.map(r => `<tr>${cols.map((c, i) => i === 0
      ? `<th scope="row" class="${c.cls || ''}">${c.cell(r)}</th>`
      : `<td class="${c.cls || ''}" data-label="${esc(c.label)}">${c.cell(r)}</td>`).join('')}</tr>`).join('');
  };
  const html = `
    <div class="list-wrap"><table class="list" id="${id}">
      <caption class="sr-only">${esc(caption)}. Column headers sort the list.</caption>
      <thead><tr>${head()}</tr></thead><tbody>${body()}</tbody>
    </table></div>`;
  const bind = () => {
    const t = document.getElementById(id);
    t.querySelector('thead').addEventListener('click', e => {
      const b = e.target.closest('.sort');
      if (!b) return;
      state.dir = state.key === b.dataset.key ? -state.dir : 1;
      state.key = b.dataset.key;
      t.querySelector('thead tr').innerHTML = head();
      t.querySelector('tbody').innerHTML = body();
      t.querySelector(`.sort[data-key="${state.key}"]`).focus();
    });
  };
  const setRows = r => { state.rows = r; document.querySelector(`#${id} tbody`).innerHTML = body(); };
  return { html, bind, setRows };
}

/* ── Python highlighter for the Server Script card (tiny, enough for this snippet) ── */
const PY_KW = /\b(import|from|def|if|return|for|in|not|and|or|None|True|False|method)\b/g;
function highlight(line) {
  const ci = line.indexOf('#');
  const code = ci >= 0 ? line.slice(0, ci) : line;
  const comment = ci >= 0 ? line.slice(ci) : '';
  const parts = code.split(/("[^"]*"|'[^']*'|"""[^"]*""")/);
  const out = parts.map((seg, i) => {
    if (i % 2) return `<span class="t-str">${esc(seg)}</span>`;
    return esc(seg)
      .replace(PY_KW, '<span class="t-kw">$1</span>')
      .replace(/\b(validate|can_edit_rates|has_value_changed|throw)\b/g, '<span class="t-fn">$1</span>')
      .replace(/\b(frappe|doc|row)\b/g, '<span class="t-var">$1</span>');
  }).join('');
  return out + (comment ? `<span class="t-com">${esc(comment)}</span>` : '');
}

/* ── Home ── */
const KPI_ICON = ['speed', 'check', 'cube', 'team'];
function renderHome() {
  const records = projects.filter(p => p.org === 'Classic Signages');
  $('#homeBody').innerHTML = `
    <ul class="numcards">${P.kpis.map((k, i) => `
      <li class="numcard">
        <span class="nc-ico">${icon(KPI_ICON[i] || 'erp')}</span>
        <div><p class="nc-l">${esc(k.label)}</p><p class="nc-v num">${numHTML(k)}</p></div>
        ${k.suffix === '%' ? ring(k.count) : ''}
      </li>`).join('')}
    </ul>

    <section class="opsmap" id="modules" aria-labelledby="mapH">
      <header class="opsmap-head">
        <div><p class="eyebrow"><span class="live-dot" aria-hidden="true"></span>ERP control room</p><h2 id="mapH">Modules I handle</h2></div>
        <p class="opsmap-hint">Select a module to see the work</p>
      </header>
      <div class="opsmap-body">
        <div class="flow" role="group" aria-label="Modules">
          ${ERP_MODULES.map(m => `
            <button type="button" class="node n-${m.id}${m.flow ? ' in-flow' : ''}" data-mod="${m.id}" aria-pressed="false" style="${m.flow ? `--i:${m.flow}` : ''}">
              <span class="node-ico">${icon(m.id)}</span>
              <span class="node-name">${esc(m.name)}</span>
              <span class="node-meta">${m.work.length} item${m.work.length > 1 ? 's' : ''}</span>
            </button>`).join('')}
          <span class="wire w-main" aria-hidden="true"></span>
          <span class="wire w-assets" aria-hidden="true"></span>
          <span class="wire w-hr" aria-hidden="true"></span>
        </div>
        <div class="mod-detail" id="modDetail" aria-live="polite"></div>
      </div>
    </section>

    <section class="card" aria-labelledby="recH">
        <div class="card-head"><h2 class="sec-h" id="recH">ERP records</h2><a class="more" href="#projects">All ${projects.length} records →</a></div>
        <ul class="tiles">${records.map(p => tileHTML(p)).join('')}</ul>
      </section>

    <div class="home-grid">
      <section class="card script" aria-labelledby="scriptH">
        <div class="card-head">
          <h2 class="sec-h" id="scriptH">Server Script</h2>
          <span class="badge-soft">representative snippet</span>
        </div>
        <p class="script-meta"><span class="mono">${esc(DESK_SCREEN.file)}</span> · validate</p>
        <pre class="code" tabindex="0" aria-label="Python: server-side validate hook that blocks rate edits without permission"><code>${DESK_SCREEN.code.map(l => `<span class="ln">${highlight(l) || ' '}</span>`).join('\n')}</code></pre>
        <p class="script-note">Why server-side: a rule checked only on screen can be bypassed. Checking it on the server closes that gap.</p>
      </section>
      <div class="stack">
      <section class="card" aria-labelledby="tlH">
      <div class="card-head"><h2 class="sec-h" id="tlH">Timeline</h2><a class="more" href="#experience">Experience →</a></div>
      ${ganttHTML()}
    </section>
      <section class="card edu-card" aria-labelledby="eduH">
      <h2 class="sec-h" id="eduH">Education</h2>
      <p class="edu-t">${esc(EDUCATION.degree)}</p>
      <p class="muted">${esc(EDUCATION.school)}, ${esc(EDUCATION.city)} · <span class="num">${esc(EDUCATION.years)}</span> · CGPA <span class="num">${esc(EDUCATION.cgpa)}</span></p>
    </section>
      </div>
    </div>
    ${extrasHTML()}`;

  // Operations map: select a module
  const detail = $('#modDetail');
  const select = (id, focus = false) => {
    const m = ERP_MODULES.find(x => x.id === id) || ERP_MODULES[1];
    $$('.node').forEach(n => n.setAttribute('aria-pressed', String(n.dataset.mod === m.id)));
    detail.innerHTML = `
      <p class="eyebrow">${icon(m.id, 'ico-sm')} Module</p>
      <h3>${esc(m.name)}</h3>
      <ul class="mod-work">${m.work.map(w => `<li>${esc(w)}</li>`).join('')}</ul>
      ${m.records.length ? `<p class="mod-rec-h">Records</p><ul class="mod-rec">${m.records.filter(r => byId[r]).map(r =>
        `<li><a href="#projects/${r}">${esc(byId[r].name)} →</a></li>`).join('')}</ul>` : ''}`;
    if (focus) $(`.node[data-mod="${m.id}"]`).focus();
  };
  $('.flow').addEventListener('click', e => { const b = e.target.closest('.node'); if (b) select(b.dataset.mod); });
  select('stock');
  renderHome.select = select;
}

function tileHTML(p) {
  return `
    <li><a class="tile" href="#projects/${p.id}">
      <span class="tile-ico">${recordIcon(p)}</span>
      <span class="tile-name">${esc(p.name)}</span>
      <span class="tile-line">${esc(p.problemLine)}</span>
      <span class="tile-foot">${indicator(p.status, statusCls(p))}${(p.modules || []).slice(0, 2).map(m => `<span class="chip-mod">${esc(m)}</span>`).join('')}</span>
    </a></li>`;
}

function extrasHTML() {
  // Achievements / certifications render only when profiles.js has real items (TODO there)
  return [['Achievements', P.achievements], ['Certifications', P.certifications]].filter(([, l]) => l?.length).map(([label, list]) => `
    <div class="card"><h2 class="sec-h">${label}</h2>
      <ul class="bullets">${list.map(a => `<li><b>${esc(a.title)}</b> <span class="muted">${esc([a.issuer, a.year].filter(Boolean).join(' · '))}</span></li>`).join('')}</ul>
    </div>`).join('');
}

/* Gantt from the real experience dates (start/end in profiles.js); "now" for the current role */
function ganttHTML() {
  const ym = s => { const [y, m] = s.split('-').map(Number); return y * 12 + (m - 1); };
  const now = new Date();
  const nowM = now.getFullYear() * 12 + now.getMonth();
  const starts = EXPERIENCE.map(e => ym(e.start));
  const from = Math.min(...starts), to = Math.max(nowM, ...EXPERIENCE.map(e => (e.end ? ym(e.end) : nowM))) + 1;
  const span = to - from;
  const pct = m => ((m - from) / span) * 100;
  const months = Array.from({ length: span }, (_, i) => from + i);
  const label = m => new Date(Math.floor(m / 12), m % 12, 1).toLocaleString('en-IN', { month: 'short' });
  const rows = jobs.map(j => {
    const e = EXPERIENCE.find(x => x.id === j.id);
    const s = ym(e.start), f = (e.end ? ym(e.end) : nowM) + 1;
    return `
      <li class="g-row">
        <a class="g-label" href="#experience/${j.id}"><b>${esc(j.role)}</b><span>${esc(j.company)} · ${esc(j.dates)}</span></a>
        <div class="g-track"><span class="g-bar${e.end ? '' : ' ongoing'}" style="left:${pct(s)}%;width:${pct(f) - pct(s)}%"></span></div>
      </li>`;
  }).join('');
  return `
    <div class="gantt">
      <div class="g-axis" aria-hidden="true"><span></span><div class="g-months">${months.map(m => `<span class="${m % 12 === 0 ? 'yr' : m % 3 === 0 ? 'q' : ''}" style="left:${pct(m)}%">${m % 12 === 0 ? Math.floor(m / 12) : label(m)}</span>`).join('')}
        <i class="g-now" style="left:${pct(nowM + .5)}%"><b>now</b></i></div></div>
      <ul class="g-rows">${rows}</ul>
    </div>`;
}

/* ── Records (list / tiles) ── */
let projectList;
function renderProjects() {
  projectList = listTable('projTable', 'Records', [
    { key: 'name', label: 'Name', value: p => p.name, cell: p => `<a class="rec-link" href="#projects/${p.id}">${recordIcon(p)}<span>${esc(p.name)}</span></a>` },
    { key: 'status', label: 'Status', value: p => p.status, cell: p => indicator(p.status, statusCls(p)) },
    { key: 'module', label: 'Module', value: p => (p.modules || ['—']).join(', '), cell: p => (p.modules || []).map(m => `<span class="chip-mod">${esc(m)}</span>`).join(' ') || '<span class="muted">—</span>' },
    { key: 'type', label: 'Type', value: p => TYPE[p.type] || p.type, cell: p => esc(TYPE[p.type] || p.type) },
    { key: 'org', label: 'Organisation', value: p => p.org || 'Personal', cell: p => esc(p.org || 'Personal') },
  ], projects, { key: 'name', dir: 1 });
  const statuses = [...new Set(projects.map(p => p.status))];
  const mods = [...new Set(projects.flatMap(p => p.modules || []))];
  view('projects').innerHTML = `
    <header class="page-head">
      <div>${crumbs(['Home', '#home'], ['Records'])}<h1 id="projectsH" tabindex="-1">Records</h1></div>
      <div class="head-actions">
        <p class="muted small" id="projCount"></p>
        <div class="seg" role="group" aria-label="View as">
          <button type="button" class="seg-btn" data-mode="list" aria-pressed="true">List</button>
          <button type="button" class="seg-btn" data-mode="tiles" aria-pressed="false">Tiles</button>
        </div>
      </div>
    </header>
    <div class="card list-card">
      <div class="list-filters" role="group" aria-label="Filter records">
        <label class="field"><span>Status</span>
          <select id="projStatus"><option value="">All</option>${statuses.map(s => `<option>${esc(s)}</option>`).join('')}</select></label>
        <label class="field"><span>Module</span>
          <select id="projModule"><option value="">All</option>${mods.map(m => `<option>${esc(m)}</option>`).join('')}</select></label>
        <label class="field"><span>Type</span>
          <select id="projType"><option value="">All</option>${[...new Set(projects.map(p => p.type))].map(t => `<option value="${t}">${esc(TYPE[t] || t)}</option>`).join('')}</select></label>
      </div>
      <div id="projListMode">${projectList.html}</div>
      <ul class="tiles tiles-page" id="projTiles" hidden></ul>
    </div>`;
  projectList.bind();
  let rows = projects;
  const apply = () => {
    const s = $('#projStatus').value, m = $('#projModule').value, t = $('#projType').value;
    rows = projects.filter(p => (!s || p.status === s) && (!m || (p.modules || []).includes(m)) && (!t || p.type === t));
    projectList.setRows(rows);
    $('#projTiles').innerHTML = rows.length ? rows.map(tileHTML).join('') : '<li class="empty">No records match these filters.</li>';
    $('#projCount').textContent = `${rows.length} of ${projects.length}`;
  };
  ['#projStatus', '#projModule', '#projType'].forEach(sel => $(sel).addEventListener('change', apply));
  $$('.seg-btn', view('projects')).forEach(b => b.addEventListener('click', () => {
    const tiles = b.dataset.mode === 'tiles';
    $$('.seg-btn', view('projects')).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $('#projTiles').hidden = !tiles;
    $('#projListMode').hidden = tiles;
  }));
  apply();
}

/* ── Form view (records and jobs share it) ── */
function tabsHTML(id, tabs) {
  return `
    <div class="tabs" role="tablist" aria-label="Sections">${tabs.map((t, i) => `
      <button type="button" role="tab" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(t.label)}</button>`).join('')}
    </div>
    ${tabs.map((t, i) => `<div class="tab-panel" role="tabpanel" id="${id}-p${i}" aria-labelledby="${id}-t${i}" tabindex="0"${i ? ' hidden' : ''}>${t.html}</div>`).join('')}`;
}
function bindTabs(root) {
  const tabs = $$('[role="tab"]', root);
  const show = t => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); const n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); show(n); }
      if (e.key === 'Home') { e.preventDefault(); tabs[0].focus(); show(tabs[0]); }
      if (e.key === 'End') { e.preventDefault(); tabs.at(-1).focus(); show(tabs.at(-1)); }
    });
  });
}

function workflowHTML(steps, label) {
  if (!steps.length) return '';
  return `
    <div class="wf-wrap"><p class="wf-label">${esc(label)}</p>
    <ol class="workflow" aria-label="${esc(label)}">${steps.map(([s], k) => {
      const last = k === steps.length - 1;
      return `<li class="${last ? 'current' : 'done'}"${last ? ' aria-current="step"' : ''}><span class="wf-dot" aria-hidden="true">${last ? '' : '✓'}</span>${esc(s)}</li>`;
    }).join('')}</ol></div>`;
}

function renderProject(id) {
  const p = byId[id];
  const i = projects.indexOf(p);
  const prev = projects[i - 1], next = projects[i + 1];
  const steps = stagesOf(p);
  const featured = id === P.featuredProjectId;
  const par = p.problem
    ? [['Problem', p.problem], ['Approach', p.approach], ['Result', p.result]]
    : [['Scope', p.scope], ['What was built', p.built]];
  const overview = `
    ${p.metrics?.length ? `<ul class="numcards compact">${p.metrics.map(m => `
      <li class="numcard"><div><p class="nc-l">${esc(m.label)}</p><p class="nc-v num">${numHTML(m)}</p></div>${m.suffix === '%' ? ring(m.count) : ''}</li>`).join('')}</ul>` : ''}
    <dl class="fields par">${par.filter(([, v]) => v).map(([k, v]) => `<div class="wide"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    ${p.notes ? `<div class="note"><p class="eyebrow">Notes</p><p>${esc(p.notes)}</p></div>` : ''}`;
  const details = p.bullets.length ? `
    <div class="list-wrap"><table class="list child">
      <caption class="sr-only">Highlights for ${esc(p.name)}</caption>
      <thead><tr><th scope="col" class="no">No.</th><th scope="col">Highlight</th></tr></thead>
      <tbody>${p.bullets.map((b, k) => `<tr><td class="no num">${k + 1}</td><td>${esc(b)}</td></tr>`).join('')}</tbody>
    </table></div>` : '<p class="muted">No highlights yet.</p>';
  const activity = `
    <ol class="timeline">${steps.map(([s, why]) => `
      <li><img class="tl-av" src="../img/arya-face-96.webp" srcset="../img/arya-face-96.webp 1x, ../img/arya-face-192.webp 2x" alt="" width="32" height="32" decoding="async" loading="lazy"/><div><p><b>Arya Gupta</b> <span class="muted">moved this to</span> <b>${esc(s)}</b></p><p class="tl-why">${esc(why)}</p></div></li>`).join('')}
    </ol>`;
  const tabs = [{ label: 'Overview', html: overview }, { label: `Highlights (${p.bullets.length})`, html: details }];
  if (steps.length) tabs.push({ label: 'Activity', html: activity });

  view('project').innerHTML = `
    <header class="page-head">
      <div class="ph-title">
        <span class="ph-ico">${recordIcon(p)}</span>
        <div>${crumbs(['Home', '#home'], ['Records', '#projects'], [p.name])}
          <h1 tabindex="-1">${esc(p.name)}${featured ? ' <span class="tag-feat">Featured</span>' : ''}</h1></div>
      </div>
      <div class="head-actions">${indicator(p.status, statusCls(p))}${linkBtns(p)}</div>
    </header>
    ${workflowHTML(steps, p.stagesLabel || 'Workflow')}
    <div class="form-layout">
      <div class="card form-main">${tabsHTML('pt', tabs)}</div>
      <aside class="card form-side" aria-label="Record details">
        <dl class="side-fields">
          <div><dt>Assigned to</dt><dd><img class="av" src="../img/arya-face-96.webp" srcset="../img/arya-face-96.webp 1x, ../img/arya-face-192.webp 2x" alt="" width="28" height="28" decoding="async"/>Arya Gupta</dd></div>
          <div><dt>Organisation</dt><dd>${esc(p.org || 'Personal project')}</dd></div>
          <div><dt>Type</dt><dd>${esc(TYPE[p.type] || p.type)}</dd></div>
          ${p.modules ? `<div><dt>Modules</dt><dd class="wrap">${p.modules.map(m => {
            const mod = moduleOf(m);
            return mod ? `<a class="chip-mod" href="#modules/${mod.id}">${esc(m)}</a>` : `<span class="chip-mod">${esc(m)}</span>`;
          }).join(' ')}</dd></div>` : ''}
          <div><dt>Stack</dt><dd class="wrap"><ul class="tags">${p.tags.map(t => `<li class="${P.highlightedSkills.includes(t) ? 'hi' : ''}">${esc(t)}</li>`).join('')}</ul></dd></div>
          ${!p.live && !p.github ? `<div><dt>Access</dt><dd>${esc(p.privateNote || 'Private')}</dd></div>` : ''}
        </dl>
        <nav class="side-pager" aria-label="Other records">
          ${prev ? `<a href="#projects/${prev.id}"><span>Previous</span>${esc(prev.name)}</a>` : ''}
          ${next ? `<a href="#projects/${next.id}"><span>Next</span>${esc(next.name)}</a>` : ''}
        </nav>
      </aside>
    </div>`;
  bindTabs(view('project'));
  return p.name;
}

function renderExperience() {
  const list = listTable('jobTable', 'Experience', [
    { key: 'role', label: 'Role', value: j => j.role, cell: j => `<a href="#experience/${j.id}">${esc(j.role)}</a>` },
    { key: 'company', label: 'Company', value: j => j.company, cell: j => esc(j.company) },
    { key: 'city', label: 'City', value: j => j.city, cell: j => esc(j.city) },
    { key: 'start', label: 'Dates', value: j => j.start, cell: j => `<span class="num">${esc(j.dates)}</span>` },
    { key: 'status', label: 'Status', value: j => (j.end ? 'Completed' : 'Current'), cell: j => indicator(j.end ? 'Completed' : 'Current', j.end ? 'st-draft' : 'st-live') },
  ], jobs, { key: 'start', dir: -1 });
  view('experience').innerHTML = `
    <header class="page-head">
      <div>${crumbs(['Home', '#home'], ['Experience'])}<h1 id="experienceH" tabindex="-1">Experience</h1></div>
      <p class="muted small">${jobs.length} records · newest first</p>
    </header>
    <section class="card" aria-label="Timeline">${ganttHTML()}</section>
    <div class="card list-card">${list.html}</div>
    <div class="card edu-card">
      <h2 class="sec-h">Education</h2>
      <p class="edu-t">${esc(EDUCATION.degree)}</p>
      <p class="muted">${esc(EDUCATION.school)}, ${esc(EDUCATION.city)} · <span class="num">${esc(EDUCATION.years)}</span> · CGPA <span class="num">${esc(EDUCATION.cgpa)}</span></p>
    </div>`;
  list.bind();
}

function renderJob(id) {
  const j = jobs.find(x => x.id === id);
  const responsibilities = `
    <div class="list-wrap"><table class="list child">
      <caption class="sr-only">Responsibilities as ${esc(j.role)}</caption>
      <thead><tr><th scope="col" class="no">No.</th><th scope="col">Responsibility</th></tr></thead>
      <tbody>${j.bullets.map((b, k) => `<tr><td class="no num">${k + 1}</td><td>${esc(b)}</td></tr>`).join('')}</tbody>
    </table></div>`;
  view('job').innerHTML = `
    <header class="page-head">
      <div class="ph-title"><span class="ph-ico">${icon('team')}</span>
        <div>${crumbs(['Home', '#home'], ['Experience', '#experience'], [j.role])}<h1 tabindex="-1">${esc(j.role)}</h1></div></div>
      <div class="head-actions">${indicator(j.end ? 'Completed' : 'Current', j.end ? 'st-draft' : 'st-live')}</div>
    </header>
    <div class="form-layout">
      <div class="card form-main">
        <h2 class="sec-h">Responsibilities <span class="muted small">(${j.bullets.length})</span></h2>
        ${responsibilities}
      </div>
      <aside class="card form-side" aria-label="Job details">
        <dl class="side-fields">
          <div><dt>Company</dt><dd>${esc(j.company)}</dd></div>
          <div><dt>City</dt><dd>${esc(j.city)}</dd></div>
          <div><dt>Dates</dt><dd class="num">${esc(j.dates)}</dd></div>
          <div><dt>Results</dt><dd class="wrap"><ul class="tags">${j.chips.map(c => `<li class="hi">${esc(c)}</li>`).join('')}</ul></dd></div>
        </dl>
        <nav class="side-pager" aria-label="Back"><a href="#experience"><span>Back</span>All experience</a></nav>
      </aside>
    </div>`;
  return j.role;
}

/* ── Skills: tree ── */
function renderSkills() {
  view('skills').innerHTML = `
    <header class="page-head">
      <div>${crumbs(['Home', '#home'], ['Skills'])}<h1 id="skillsH" tabindex="-1">Skills</h1></div>
      <p class="muted small" id="skillCount"></p>
    </header>
    <div class="card list-card">
      <div class="list-filters" role="group" aria-label="Filter skills">
        <label class="field grow"><span>Find</span><input type="search" id="skillFind" placeholder="e.g. SQL"/></label>
        <label class="check-field"><input type="checkbox" id="skillCore"/><span>Core skills only</span></label>
      </div>
      <ul class="tree" id="skillTree">${P.orderedSkillGroups.map((g, gi) => `
        <li class="tree-group"><details open>
          <summary><span class="tree-caret" aria-hidden="true"></span>${icon(['erp', 'web', 'platform', 'cube'][gi] || 'erp', 'ico-sm')}<b>${esc(g.label)}</b><span class="tree-n" data-n></span></summary>
          <ul>${g.items.map(s => `<li class="tree-leaf${P.highlightedSkills.includes(s) ? ' core' : ''}" data-skill="${esc(s.toLowerCase())}">${esc(s)}${P.highlightedSkills.includes(s) ? '<span class="core-tag">core</span>' : ''}</li>`).join('')}</ul>
        </details></li>`).join('')}
      </ul>
    </div>`;
  const apply = () => {
    const q = $('#skillFind').value.trim().toLowerCase(), core = $('#skillCore').checked;
    let shown = 0;
    $$('.tree-group').forEach(g => {
      let n = 0;
      $$('.tree-leaf', g).forEach(l => {
        const on = (!q || l.dataset.skill.includes(q)) && (!core || l.classList.contains('core'));
        l.hidden = !on; l.classList.toggle('match', !!q && on); if (on) n++;
      });
      g.hidden = !n; $('[data-n]', g).textContent = n; shown += n;
      if (q && n) $('details', g).open = true;
    });
    $('#skillCount').textContent = `${shown} of ${skills.length}`;
  };
  $('#skillFind').addEventListener('input', apply);
  $('#skillCore').addEventListener('change', apply);
  apply();
}

/* ── Router ── */
const BASE_TITLE = document.title;
let firstRoute = true;
function route() {
  const [name = 'home', id] = location.hash.slice(1).split('/');
  if (name === 'main') return; // the skip link, not a route
  let v = ['home', 'projects', 'experience', 'skills', 'contact'].includes(name) ? name : 'home';
  let title = '';
  if (name === 'projects' && id && byId[id]) { v = 'project'; title = renderProject(id); }
  else if (name === 'experience' && id && jobs.some(j => j.id === id)) { v = 'job'; title = renderJob(id); }
  else if (name === 'projects') title = 'Records';
  else if (v !== 'home') title = v[0].toUpperCase() + v.slice(1);

  $$('.view').forEach(s => s.classList.toggle('on', s.dataset.view === v));
  const nav = name === 'modules' ? 'modules' : ({ project: 'projects', job: 'experience' }[v] || v);
  $$('.side-links a').forEach(a => (a.dataset.route === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  document.title = title ? `${title} · ${BASE_TITLE}` : name === 'modules' ? `Modules · ${BASE_TITLE}` : BASE_TITLE;
  setDrawer(false);

  if (name === 'modules') {
    if (id) renderHome.select(id);
    const map = $('#modules');
    map.scrollIntoView({ behavior: reduceMotion || firstRoute ? 'auto' : 'smooth', block: 'start' });
    if (!firstRoute) $(`.node[aria-pressed="true"]`)?.focus({ preventScroll: true });
  } else if (!firstRoute) {
    window.scrollTo(0, 0);
    view(v).querySelector('h1')?.focus({ preventScroll: true });
  }
  firstRoute = false;
}

/* ── Drawer (below 1024px) ── */
function setDrawer(open) {
  document.body.classList.toggle('nav-open', open);
  const btn = $('#navToggle');
  btn.setAttribute('aria-expanded', String(open));
  btn.setAttribute('aria-label', open ? 'Close workspace menu' : 'Open workspace menu');
  $('#scrim').hidden = !open;
  if (open) setTimeout(() => $('#sidebar a')?.focus(), 60); // after the drawer becomes visible
}
function initDrawer() {
  $('#navToggle').addEventListener('click', () => setDrawer(!document.body.classList.contains('nav-open')));
  $('#scrim').addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { setDrawer(false); $('#navToggle').focus(); }
  });
}

/* ── Theme: light / dark / automatic, saved in this browser ── */
const THEME_KEY = 'erp-theme';
const darkMQ = matchMedia('(prefers-color-scheme: dark)');
let themeChoice = 'light';
try { themeChoice = localStorage.getItem(THEME_KEY) || 'light'; } catch { /* storage blocked: light */ }
function applyTheme(choice, fade = false) {
  const dark = choice === 'dark' || (choice === 'auto' && darkMQ.matches);
  const root = document.documentElement;
  if (fade && !reduceMotion) { root.classList.add('theme-fading'); setTimeout(() => root.classList.remove('theme-fading'), 300); }
  root.dataset.theme = dark ? 'dark' : 'light';
  $('meta[name="theme-color"]').content = dark ? '#161d25' : '#ffffff';
  $('#themeBtn').setAttribute('aria-label', `Switch theme (now ${choice === 'auto' ? 'automatic' : choice})`);
}
function setTheme(choice) {
  themeChoice = choice;
  try { localStorage.setItem(THEME_KEY, choice); } catch { /* not saved, still applied */ }
  applyTheme(choice, true);
  const r = $(`#themeDlg input[value="${choice}"]`);
  if (r) r.checked = true;
  toast(choice === 'auto' ? 'Theme follows your system' : `${choice[0].toUpperCase() + choice.slice(1)} theme on`);
}
function initTheme() {
  const dlg = $('#themeDlg');
  applyTheme(themeChoice);
  $(`#themeDlg input[value="${themeChoice}"]`).checked = true;
  $('#themeBtn').addEventListener('click', () => { dlg.showModal(); dlg.querySelector('input:checked')?.focus(); });
  dlg.addEventListener('change', e => { if (e.target.name === 'theme') setTheme(e.target.value); });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); // backdrop click
  dlg.addEventListener('close', () => $('#themeBtn').focus());
  darkMQ.addEventListener('change', () => { if (themeChoice === 'auto') applyTheme('auto', true); });
}

/* Greeting by the time in Jaipur (IST) */
function greet() {
  const h = +new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', hourCycle: 'h23' }).format(new Date());
  $('#greet').textContent = h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

/* ── "/" search (combobox) ── */
function searchIndex() {
  return [
    { label: 'Home', sub: 'Workspace', type: 'Page', href: '#home' },
    { label: 'Modules', sub: 'ERP control room', type: 'Page', href: '#modules' },
    { label: 'Records', sub: `${projects.length} records`, type: 'List', href: '#projects' },
    { label: 'Experience', sub: `${jobs.length} records`, type: 'List', href: '#experience' },
    { label: 'Skills', sub: `${skills.length} skills`, type: 'Tree', href: '#skills' },
    { label: 'Contact', sub: 'New Message', type: 'Form', href: '#contact' },
    { label: 'Print resume', sub: 'resume-erp.pdf', type: 'Action', run: () => window.open(asset(P.resumePdfPath), '_blank', 'noopener') },
    { label: 'Switch theme', sub: 'Light, dark or automatic', type: 'Action', run: () => $('#themeBtn').click() },
    { label: 'Toggle dark mode', sub: 'Dark ↔ light', type: 'Action', run: () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark') },
    { label: 'Copy email', sub: PERSON.email, type: 'Action', run: async () => { try { await navigator.clipboard.writeText(PERSON.email); toast('Email copied'); } catch { toast(PERSON.email); } } },
    ...ERP_MODULES.map(m => ({ label: m.name, sub: m.work[0], type: 'Module', href: `#modules/${m.id}` })),
    ...projects.map(p => ({ label: p.name, sub: `${p.status} · ${(p.modules || []).join(' ')} ${p.tags.join(' ')}`, type: 'Record', href: `#projects/${p.id}` })),
    ...jobs.map(j => ({ label: j.role, sub: `${j.company} · ${j.dates}`, type: 'Experience', href: `#experience/${j.id}` })),
    ...skills.map(s => ({ label: s.name, sub: s.group, type: 'Skill', skill: s.name })),
  ];
}
function initSearch() {
  const input = $('#q'), list = $('#qList');
  const index = searchIndex();
  let items = [], active = -1;
  const open = on => { list.hidden = !on; input.setAttribute('aria-expanded', String(on)); if (!on) { active = -1; input.removeAttribute('aria-activedescendant'); } };
  const paint = () => {
    list.innerHTML = items.length ? items.map((it, i) => `
      <li id="q-opt-${i}" role="option" aria-selected="${i === active}" data-i="${i}">
        <span class="q-l">${esc(it.label)}</span><span class="q-s">${esc(it.sub)}</span><span class="q-t">${esc(it.type)}</span>
      </li>`).join('') : '<li class="q-none" role="presentation">No results</li>';
    if (active >= 0) { input.setAttribute('aria-activedescendant', `q-opt-${active}`); $(`#q-opt-${active}`)?.scrollIntoView({ block: 'nearest' }); }
    else input.removeAttribute('aria-activedescendant');
  };
  const update = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    items = !words.length ? index.slice(0, 8)
      : index.filter(it => { const hay = `${it.label} ${it.sub} ${it.type}`.toLowerCase(); return words.every(w => hay.includes(w)); })
        .map((it, i) => {
          // rank: exact name, name starts with the query, name contains it, then matches in details only
          const l = it.label.toLowerCase(), q = words.join(' ');
          return { it, i, rank: l === q ? 0 : l.startsWith(q) ? 1 : l.includes(q) ? 2 : 3 };
        })
        .sort((a, b) => a.rank - b.rank || a.i - b.i).map(x => x.it).slice(0, 8);
    active = items.length ? 0 : -1;
    paint(); open(true);
  };
  const choose = it => {
    if (!it) return;
    open(false); input.value = ''; input.blur();
    if (it.run) return it.run();
    if (it.skill) {
      location.hash = '#skills';
      requestAnimationFrame(() => { const f = $('#skillFind'); f.value = it.skill; f.dispatchEvent(new Event('input')); });
      return;
    }
    if (location.hash === it.href) route(); else location.hash = it.href;
  };
  input.addEventListener('focus', update);
  input.addEventListener('input', update);
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) update(); active = (active + 1) % Math.max(items.length, 1); paint(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + items.length) % Math.max(items.length, 1); paint(); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(items[active]); }
    else if (e.key === 'Escape') { e.stopPropagation(); if (!list.hidden) open(false); else input.blur(); }
  });
  input.addEventListener('blur', () => setTimeout(() => open(false), 120));
  list.addEventListener('mousedown', e => e.preventDefault()); // keep focus in the input
  list.addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) choose(items[+li.dataset.i]); });

  document.addEventListener('keydown', e => {
    const typing = e.target.closest('input, textarea, select, [contenteditable]');
    if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); input.focus(); }
    // Ctrl+S on the contact form sends it, like saving a document
    if (e.key.toLowerCase() === 's' && (e.ctrlKey || e.metaKey) && view('contact').classList.contains('on')) {
      e.preventDefault(); $('#contactForm').requestSubmit();
    }
  });
}

/* ── Boot ── */
renderHome();
renderProjects();
renderExperience();
renderSkills();
$('#cntProjects').textContent = projects.length;
$('#cntJobs').textContent = jobs.length;
$('#cntSkills').textContent = skills.length;
$('#cntModules').textContent = ERP_MODULES.length;
initDrawer();
initTheme();
greet();
initSearch();
initShared('erp');
addEventListener('hashchange', route);
route();
document.documentElement.classList.add('ready');
