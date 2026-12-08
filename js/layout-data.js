/* ==========================================================================
   layout-data.js: /data, a BI-dashboard view of the Data profile.

   ▸ Every number on the KPI tiles, report cards and the two "real" charts
     comes from profiles.js (taken from the Data resume).
   ▸ The IPL explorer uses js/ipl-data.js, which is PLACEHOLDER data and is
     labelled "Sample data" everywhere it appears.
   ▸ Chart.js (pinned 4.4.1) loads only when the first chart is near the
     viewport, so it never competes with first paint.
   ========================================================================== */
import { initShared, esc, reduceMotion } from './main.js';
import { PROFILES, PROJECTS, EDUCATION, experienceFor, projectFor } from './profiles.js';
import { IPL } from './ipl-data.js';

const P = PROFILES.data;
const $ = (s, r = document) => r.querySelector(s);
const ext = '<span class="sr-only"> (opens in new tab)</span>';

/* Chart series colours: the theme's 3 accent hues, stepped for charts on the
   dark surface (validated: lightness band, CVD separation, contrast ≥ 3:1). */
const C = { teal: '#0d9488', amber: '#d97706', blue: '#3b82f6' };
const INK = { text: '#e5e9f0', muted: '#94a3b8', grid: 'rgba(255,255,255,.07)', surface: '#111a2e' };

/* ── Domains: what the filter pills slice by ── */
const DOMAINS = [
  { id: 'all', label: 'All' },
  { id: 'cv', label: 'Computer vision' },
  { id: 'analytics', label: 'Data analysis' },
  { id: 'sql', label: 'SQL & reporting' },
];
const PROJECT_DOMAIN = { frames: ['cv'], ipl: ['analytics'], k2: ['sql'], erpnext: ['sql'] };
const DOMAIN_LABEL = Object.fromEntries(DOMAINS.map(d => [d.id, d.label]));

/* KPI tiles: the profile's KPIs plus the two ERPNext results, each with its source. */
const SOURCE = { frames: 'FRAMES benchmark', ipl: 'IPL analysis', erpnext: 'ERPNext internship' };
const ORDER = { cv: 0, sql: 1, analytics: 2 }; // strongest numbers lead
const KPIS = [
  ...P.kpis,
  ...PROJECTS.erpnext.metrics.slice(0, 2).map(m => ({ ...m, source: 'erpnext' })),
].map(k => ({ ...k, domain: PROJECT_DOMAIN[k.source][0] }))
  .sort((a, b) => ORDER[a.domain] - ORDER[b.domain]);

const numHTML = m => m.text != null
  ? `<span class="txt">${esc(m.text)}</span>`
  : `<span class="vp">${esc(m.prefix || '')}<span data-count="${m.count}">${m.count}</span>${esc(m.suffix || '')}</span>`;

/* ── Render ── */
function render() {
  $('#summary').textContent = P.summary; // also in the HTML, so it paints before JS

  $('#sources').innerHTML = [
    ['FRAMES benchmark', 'evaluate.py'],
    ['pytest suites', 'K2 · FRAMES'],
    ['ERPNext internship', 'Classic Signages'],
    ['IPL analysis', 'GitHub repo'],
    ['ipl-data.js', 'sample', true],
  ].map(([k, v, sample]) => `<li${sample ? ' class="sample"' : ''}><i aria-hidden="true"></i><span>${esc(k)}</span><small>${esc(v)}</small></li>`).join('');

  $('#domainPills').innerHTML = DOMAINS.map(d =>
    `<button type="button" class="chip" data-domain="${d.id}" aria-pressed="${d.id === 'all'}">${esc(d.label)}</button>`).join('');

  $('#kpis').innerHTML = KPIS.map(k => `
    <li class="kpi" data-domain="${k.domain}">
      <p class="kpi-k mono"><i class="d-${k.domain}" aria-hidden="true"></i>${esc(DOMAIN_LABEL[k.domain])}</p>
      <p class="kpi-v num">${numHTML(k)}</p>
      <p class="kpi-l">${esc(k.label)}</p>
      <p class="kpi-s mono">src: ${esc(SOURCE[k.source])}</p>
    </li>`).join('');

  const ids = P.orderedProjectIds.filter(id => PROJECTS[id]);
  $('#reportList').innerHTML = ids.map(id => reportCard(projectFor('data', id), id === P.featuredProjectId)).join('');

  $('#expList').innerHTML = experienceFor('data').map(e => `
    <article class="panel job">
      <header class="job-head">
        <div><h3>${esc(e.role)}</h3><p class="muted">${esc(e.company)} · ${esc(e.city)}</p></div>
        <p class="mono job-date">${esc(e.dates)}</p>
      </header>
      <ul class="chips">${e.chips.map(c => `<li class="chip-static">${esc(c)}</li>`).join('')}</ul>
      <ul class="bullets">${e.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
    </article>`).join('');

  $('#edu').innerHTML = `
    <p class="kpi-k mono">Education</p>
    <h3>${esc(EDUCATION.degree)}</h3>
    <p class="muted">${esc(EDUCATION.school)}, ${esc(EDUCATION.city)} · <span class="num">${esc(EDUCATION.years)}</span> · CGPA <span class="num">${esc(EDUCATION.cgpa)}</span></p>`;

  $('#skillTable').innerHTML = `
    <table class="dtable">
      <caption class="sr-only">Skills by group; core skills are marked</caption>
      <thead><tr><th scope="col">group</th><th scope="col">skills</th><th scope="col" class="r">count</th></tr></thead>
      <tbody>${P.orderedSkillGroups.map(g => `
        <tr><th scope="row" class="mono">${esc(g.label)}</th>
          <td><ul class="chips">${g.items.map(s => P.highlightedSkills.includes(s)
            ? `<li class="chip-static hi"><span class="sr-only">core skill: </span>${esc(s)}</li>`
            : `<li class="chip-static">${esc(s)}</li>`).join('')}</ul></td>
          <td class="r mono num">${g.items.length}</td></tr>`).join('')}
      </tbody>
    </table>`;

  // Achievements / certifications render only when profiles.js has real items (TODO there)
  $('#extras').innerHTML = [['Achievements', P.achievements], ['Certifications', P.certifications]]
    .filter(([, l]) => l?.length)
    .map(([label, list]) => `
      <div class="panel extra"><p class="kpi-k mono">${label}</p>
        <ul class="bullets">${list.map(a => `<li><b>${esc(a.title)}</b> <span class="muted">${esc([a.issuer, a.year].filter(Boolean).join(' · '))}</span></li>`).join('')}</ul>
      </div>`).join('');
}

function reportCard(p, featured) {
  const domains = PROJECT_DOMAIN[p.id] || [];
  const links = [
    p.live && `<a class="btn btn-ghost btn-sm" href="${esc(p.live)}" target="_blank" rel="noopener">Live demo ↗${ext}</a>`,
    p.github && `<a class="btn btn-ghost btn-sm" href="${esc(p.github)}" target="_blank" rel="noopener">GitHub ↗${ext}</a>`,
  ].filter(Boolean).join('') || `<span class="muted small">${esc(p.privateNote || '')}</span>`;
  return `
    <article class="panel report${featured ? ' featured' : ''}" data-domain="${domains.join(' ')}" aria-labelledby="r-${p.id}">
      <header class="report-head">
        <p class="mono status s-${esc(p.statusKind)}"><i aria-hidden="true"></i>${esc(p.status)}</p>
        ${featured ? '<p class="mono tag-featured">Featured</p>' : ''}
        <p class="mono domain">${domains.map(d => esc(DOMAIN_LABEL[d])).join(' · ')}</p>
      </header>
      <h3 id="r-${p.id}">${esc(p.name)}</h3>
      <p class="report-line">${esc(p.problemLine)}</p>
      <ul class="metrics">${(p.metrics || []).map(m => `
        <li><span class="metric-v num">${numHTML(m)}</span><span class="metric-l">${esc(m.label)}</span></li>`).join('')}
      </ul>
      <dl class="par">
        <div><dt class="mono">Problem</dt><dd>${esc(p.problem)}</dd></div>
        <div><dt class="mono">Approach</dt><dd>${esc(p.approach)}</dd></div>
        <div><dt class="mono">Result</dt><dd>${esc(p.result)}</dd></div>
      </dl>
      ${p.bullets.length ? `<ul class="bullets">${p.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
      <footer class="report-foot">
        <ul class="chips">${p.stack.map(s => `<li class="chip-static${P.highlightedSkills.includes(s) ? ' hi' : ''}">${esc(s)}</li>`).join('')}</ul>
        <div class="links">${links}</div>
      </footer>
    </article>`;
}

/* ── Domain filter: hides reports outside the domain, dims KPI tiles ── */
function initFilter() {
  const pills = [...document.querySelectorAll('#domainPills .chip')];
  const status = $('#filterStatus');
  const total = document.querySelectorAll('.report').length;
  const apply = id => {
    pills.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.domain === id)));
    let shown = 0;
    document.querySelectorAll('.report').forEach(r => {
      const on = id === 'all' || r.dataset.domain.split(' ').includes(id);
      r.hidden = !on;
      if (on) shown++;
    });
    // an odd card left alone on the last row takes the full width
    const rest = [...document.querySelectorAll('.report:not(.featured)')].filter(r => !r.hidden);
    rest.forEach((r, i) => r.classList.toggle('wide', rest.length % 2 === 1 && i === rest.length - 1));
    document.querySelectorAll('.kpi').forEach(k => k.classList.toggle('dim', id !== 'all' && k.dataset.domain !== id));
    const msg = id === 'all' ? `${total} reports` : `${shown} of ${total} reports · ${DOMAIN_LABEL[id]}`;
    status.textContent = id === 'all' ? '' : msg;
    $('#reportsCount').textContent = msg;
  };
  pills.forEach(b => b.addEventListener('click', () => apply(b.dataset.domain)));
  apply('all');
}

/* ── Sidebar drawer (below 1024px) ── */
function initDrawer() {
  const btn = $('#navToggle'), side = $('#sidebar'), scrim = $('#scrim');
  const mq = matchMedia('(max-width: 1023px)');
  const set = open => {
    document.body.classList.toggle('nav-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    scrim.hidden = !open;
    if (open) setTimeout(() => side.querySelector('a')?.focus(), 60); // after the drawer becomes visible
  };
  btn.addEventListener('click', () => set(!document.body.classList.contains('nav-open')));
  scrim.addEventListener('click', () => set(false));
  side.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { if (mq.matches) set(false); }));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { set(false); btn.focus(); }
  });
  mq.addEventListener('change', () => set(false));
}

/* ── Tables: every chart has one ── */
const table = (cap, head, rows) => `
  <table class="dtable"><caption class="sr-only">${esc(cap)}</caption>
    <thead><tr>${head.map((h, i) => `<th scope="col"${i ? ' class="r"' : ''}>${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td class="r num">${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody>
  </table>`;

/* ── Chart data (real numbers, from profiles.js / the resume) ── */
const IMPACT = [
  { label: 'Face recognition accuracy', lines: ['Face recognition', 'accuracy'], value: 92, note: 'FRAMES' },
  { label: 'Fewer data-entry errors', lines: ['Fewer data-entry', 'errors'], value: 50, note: 'ERPNext' },
  { label: 'Faster query processing', lines: ['Faster query', 'processing'], value: 35, note: 'ERPNext' },
];
const TESTS = [
  { label: 'K2', value: 34 },
  { label: 'FRAMES', value: 28 },
];

/* ── IPL explorer state (sample data) ── */
const iplState = { team: IPL.teams[0], from: IPL.seasons[0], to: IPL.seasons.at(-1) };
function iplSlice() {
  const i0 = IPL.seasons.indexOf(iplState.from), i1 = IPL.seasons.indexOf(iplState.to);
  const seasons = IPL.seasons.slice(i0, i1 + 1);
  const team = IPL.avgScore[iplState.team].slice(i0, i1 + 1);
  const league = seasons.map((_, k) => {
    const vals = IPL.teams.map(t => IPL.avgScore[t][i0 + k]);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  });
  const wins = IPL.teams.map(t => ({ team: t, wins: IPL.wins[t].slice(i0, i1 + 1).reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.wins - a.wins);
  return { seasons, team, league, wins };
}

/* ── Chart.js: pinned, loaded on demand ── */
const CHART_SRC = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js';
const CHART_SRI = 'sha384-9nhczxUqK87bcKHh20fSQcTGD4qq5GhayNYSYWqwBkINBhOfQLg/P5HG5lF1urn4';
let chartLib;
function loadChartJs() {
  chartLib ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = CHART_SRC; s.integrity = CHART_SRI; s.crossOrigin = 'anonymous';
    s.onload = () => resolve(window.Chart);
    s.onerror = reject;
    document.head.appendChild(s);
  });
  return chartLib;
}

/* Value at the end of each bar: selective direct labels in text ink, not series colour */
const barLabels = {
  id: 'barLabels',
  afterDatasetsDraw(chart, _a, opts) {
    const { ctx } = chart;
    const horizontal = chart.options.indexAxis === 'y';
    ctx.save();
    ctx.font = '12px "JetBrains Mono", monospace';
    ctx.fillStyle = INK.text;
    chart.data.datasets.forEach((ds, di) => chart.getDatasetMeta(di).data.forEach((bar, i) => {
      const txt = opts.fmt ? opts.fmt(ds.data[i]) : String(ds.data[i]);
      if (horizontal) { ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, bar.x + 8, bar.y); }
      else { ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(txt, bar.x, bar.y - 6); }
    }));
    ctx.restore();
  },
};
/* Series name at the end of each line (direct labels; the legend stays too) */
const lineLabels = {
  id: 'lineLabels',
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    const pts = chart.data.datasets.map((ds, di) => {
      const last = chart.getDatasetMeta(di).data.at(-1);
      return last ? { x: last.x, y: last.y, label: ds.label } : null;
    }).filter(Boolean).sort((a, b) => a.y - b.y);
    for (let i = 1; i < pts.length; i++) if (pts[i].y - pts[i - 1].y < 14) pts[i].y = pts[i - 1].y + 14; // avoid collisions
    ctx.save();
    ctx.font = '12px "JetBrains Mono", monospace';
    ctx.fillStyle = INK.text; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    pts.forEach(p => ctx.fillText(p.label, p.x + 10, p.y));
    ctx.restore();
  },
};

function baseOptions(Chart) {
  Chart.defaults.font.family = '"JetBrains Mono", ui-monospace, monospace';
  Chart.defaults.font.size = 12;
  Chart.defaults.color = INK.muted;
  return {
    responsive: true,
    maintainAspectRatio: false,
    devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
    animation: reduceMotion ? false : { duration: 600 },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0b1220', borderColor: 'rgba(255,255,255,.15)', borderWidth: 1,
        titleColor: INK.text, bodyColor: INK.text, padding: 10, cornerRadius: 8, boxPadding: 4,
        titleFont: { family: 'Inter', weight: '700' },
      },
    },
  };
}
const axis = (extra = {}) => ({
  grid: { color: INK.grid, drawTicks: false }, border: { display: false },
  ...extra, ticks: { color: INK.muted, padding: 8, ...(extra.ticks || {}) },
});

const charts = {};
const small = () => matchMedia('(max-width: 767px)').matches;
async function initCharts() {
  let Chart;
  try { Chart = await loadChartJs(); } catch {
    // CDN blocked: the tables carry the same numbers
    document.querySelectorAll('.chart-box').forEach(b => b.classList.add('failed'));
    document.querySelectorAll('.table-view').forEach(d => { d.open = true; });
    return;
  }
  const base = baseOptions(Chart);
  const bar = { borderRadius: 4, borderSkipped: 'start', maxBarThickness: 28, categoryPercentage: .72, barPercentage: .9 };
  const tip = callbacks => ({ ...base.plugins.tooltip, callbacks });

  charts.impact = new Chart($('#impactChart'), {
    type: 'bar',
    data: { labels: IMPACT.map(d => d.lines), datasets: [{ label: 'Percent', data: IMPACT.map(d => d.value), backgroundColor: C.teal, ...bar }] },
    options: {
      ...base, indexAxis: 'y', layout: { padding: { right: 44 } },
      scales: { x: axis({ min: 0, max: 100, ticks: { stepSize: 25, maxRotation: 0, callback: v => v + '%' } }), y: axis({ grid: { display: false } }) },
      plugins: { ...base.plugins, barLabels: { fmt: v => v + '%' }, tooltip: tip({ title: i => IMPACT[i[0].dataIndex].label, label: c => ` ${c.raw}% · ${IMPACT[c.dataIndex].note}` }) },
    },
    plugins: [barLabels],
  });

  charts.tests = new Chart($('#testsChart'), {
    type: 'bar',
    data: { labels: TESTS.map(d => d.label), datasets: [{ label: 'pytest tests', data: TESTS.map(d => d.value), backgroundColor: C.blue, ...bar, maxBarThickness: 56 }] },
    options: {
      ...base, layout: { padding: { top: 20 } },
      scales: { y: axis({ beginAtZero: true, suggestedMax: 40, ticks: { stepSize: 10 } }), x: axis({ grid: { display: false } }) },
      plugins: { ...base.plugins, barLabels: {}, tooltip: tip({ label: c => ` ${c.raw} tests passing` }) },
    },
    plugins: [barLabels],
  });

  const s = iplSlice();
  const line = (color, dash) => ({ borderColor: color, backgroundColor: color, borderWidth: 2, borderDash: dash, pointRadius: 4, pointHoverRadius: 6, pointBorderColor: INK.surface, pointBorderWidth: 2, tension: .25 });
  charts.trend = new Chart($('#trendChart'), {
    type: 'line',
    data: {
      labels: s.seasons,
      datasets: [
        { label: iplState.team, data: s.team, ...line(C.teal, []) },
        { label: 'League avg', data: s.league, ...line(C.blue, [5, 4]) },
      ],
    },
    options: {
      ...base, layout: { padding: { right: 96 } },
      interaction: { mode: 'index', intersect: false },
      scales: { y: axis({ title: { display: true, text: 'runs', color: INK.muted } }), x: axis({ grid: { display: false }, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: small() ? 5 : 13 } }) },
      plugins: { ...base.plugins, tooltip: tip({ title: i => `Season ${i[0].label} · sample` }) },
    },
    plugins: [lineLabels],
  });

  charts.wins = new Chart($('#winsChart'), {
    type: 'bar',
    data: { labels: s.wins.map(w => w.team), datasets: [{ label: 'Matches won', data: s.wins.map(w => w.wins), backgroundColor: winColors(s), ...bar }] },
    options: {
      ...base, indexAxis: 'y', layout: { padding: { right: 36 } },
      scales: { x: axis({ beginAtZero: true }), y: axis({ grid: { display: false } }) },
      plugins: { ...base.plugins, barLabels: {}, tooltip: tip({ label: c => ` ${c.raw} wins · sample` }) },
    },
    plugins: [barLabels],
  });
}
const winColors = s => s.wins.map(w => (w.team === iplState.team ? C.amber : C.teal));

/* ── IPL explorer filters ── */
function renderIplTables() {
  const s = iplSlice();
  $('#trendTable').innerHTML = table(`Sample average first-innings score, ${iplState.team} vs league`, ['season', iplState.team, 'league avg'],
    s.seasons.map((y, i) => [y, s.team[i], s.league[i]]));
  $('#winsTable').innerHTML = table(`Sample matches won ${iplState.from}–${iplState.to}`, ['team', 'wins'], s.wins.map(w => [w.team, w.wins]));
  $('#trendLegend').innerHTML = `<span><i style="background:${C.teal}"></i>${esc(iplState.team)}</span><span><i class="dash" style="border-color:${C.blue}"></i>League avg</span>`;
}
function updateIpl() {
  renderIplTables();
  const s = iplSlice();
  if (charts.trend) {
    charts.trend.data.labels = s.seasons;
    charts.trend.data.datasets[0].label = iplState.team;
    charts.trend.data.datasets[0].data = s.team;
    charts.trend.data.datasets[1].data = s.league;
    charts.trend.update();
  }
  if (charts.wins) {
    charts.wins.data.labels = s.wins.map(w => w.team);
    charts.wins.data.datasets[0].data = s.wins.map(w => w.wins);
    charts.wins.data.datasets[0].backgroundColor = winColors(s);
    charts.wins.update();
  }
}
function initIpl() {
  const team = $('#iplTeam'), from = $('#iplFrom'), to = $('#iplTo');
  team.innerHTML = IPL.teams.map(t => `<option>${esc(t)}</option>`).join('');
  const years = IPL.seasons.map(y => `<option>${y}</option>`).join('');
  from.innerHTML = years; to.innerHTML = years;
  const sync = () => {
    team.value = iplState.team; from.value = iplState.from; to.value = iplState.to;
    // a range can't run backwards: disable the impossible years
    [...from.options].forEach(o => { o.disabled = +o.value > iplState.to; });
    [...to.options].forEach(o => { o.disabled = +o.value < iplState.from; });
  };
  team.addEventListener('change', () => { iplState.team = team.value; updateIpl(); });
  from.addEventListener('change', () => { iplState.from = +from.value; sync(); updateIpl(); });
  to.addEventListener('change', () => { iplState.to = +to.value; sync(); updateIpl(); });
  $('#iplReset').addEventListener('click', () => {
    Object.assign(iplState, { team: IPL.teams[0], from: IPL.seasons[0], to: IPL.seasons.at(-1) });
    sync(); updateIpl();
  });
  sync();
  renderIplTables();
}

function renderStaticTables() {
  $('#impactTable').innerHTML = table('Measured impact in percent', ['metric', 'percent'], IMPACT.map(d => [`${d.label} (${d.note})`, d.value + '%']));
  $('#testsTable').innerHTML = table('pytest tests per project', ['project', 'tests'], TESTS.map(d => [d.label, d.value]));
}

/* Load charts when the first chart comes near, or after load + idle, whichever is first */
function scheduleCharts() {
  let started = false;
  let io = null;
  const go = () => { if (started) return; started = true; io?.disconnect(); initCharts(); };
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) go(); }, { rootMargin: '200px' });
    io.observe($('#impactChart'));
  }
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1200));
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
}

render();
renderStaticTables();
initIpl();
initFilter();
initDrawer();
initShared('data');
document.documentElement.classList.add('ready'); // reveal everything at once: no layout shift
scheduleCharts();
