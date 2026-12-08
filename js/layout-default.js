/* ==========================================================================
   layout-default.js: behaviour for the default cinematic page (index.html).
   ========================================================================== */
import { initShared, reduceMotion, esc, valueHTML } from './main.js';
import { PROFILES, EDUCATION, experienceFor, projectFor } from './profiles.js';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const PROFILE = PROFILES.default;

// Content first (from profiles.js), then behaviour that binds to it.
renderHighlights();
renderStory();
renderProjects();
renderSkills();
renderEducation();
renderExtras();
initShared('default');
initTypedRole();
initStory();
initProjects();
initBooklet();
initHeroScene();
initPhoneExtras();

/* ── Eyebrow cycles through the roles from the resume headline ── */
function initTypedRole() {
  const el = $('#typedRole');
  if (!el || reduceMotion) return;
  const roles = ['Python Developer', 'ERP Engineer', 'Data Analyst', 'Automation Builder'];
  if (matchMedia('(max-width: 767px)').matches) {
    let n = 0;
    setInterval(() => {
      el.classList.add('swap');
      setTimeout(() => { n = (n + 1) % roles.length; el.textContent = roles[n]; el.classList.remove('swap'); }, 300);
    }, 2600);
    return;
  }
  let r = 0, i = roles[0].length, del = true;
  const tick = () => {
    const word = roles[r];
    i += del ? -1 : 1;
    el.textContent = word.slice(0, i);
    let wait = del ? 40 : 80;
    if (!del && i === word.length) { del = true; wait = 2000; }
    else if (del && i === 0) { del = false; r = (r + 1) % roles.length; wait = 300; }
    setTimeout(tick, wait);
  };
  setTimeout(tick, 2400);
}

/* ── "From college to code": sticky year + glowing curve driven by scroll ── */
function initStory() {
  const section = $('#experience');
  const path = $('#storyPath');
  const yearEl = $('#storyYear');
  const items = $$('.milestone');
  const list = $('.milestones');
  if (!section || !path || !items.length) return;

  // Place one dot per milestone along the curve (start, ~60%, end)
  const len = path.getTotalLength();
  const stops = [0, 0.6, 1];
  const ns = 'http://www.w3.org/2000/svg';
  const dots = items.map((m, i) => {
    const p = path.getPointAtLength(len * stops[i]);
    const c = document.createElementNS(ns, 'circle');
    c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 7);
    const t = document.createElementNS(ns, 'text');
    t.setAttribute('x', p.x); t.setAttribute('y', p.y + (i === 0 ? 28 : -18));
    t.setAttribute('text-anchor', i === 0 ? 'start' : i === items.length - 1 ? 'end' : 'middle');
    t.textContent = m.dataset.year;
    $('#storyDots').append(c, t);
    return c;
  });
  path.style.strokeDasharray = len;
  path.style.strokeDashoffset = reduceMotion ? 0 : len;

  let shownYear = +items[0].dataset.year;
  let active = -1;
  const setActive = i => {
    if (i === active) return;
    active = i;
    items.forEach((m, j) => { m.classList.toggle('on', j === i); m.classList.toggle('past', j < i); });
    dots.forEach((d, j) => d.classList.toggle('on', j <= i));
    const target = +items[i].dataset.year;
    animateYear(shownYear, target);
    shownYear = target;
  };
  const animateYear = (from, to) => {
    if (reduceMotion || from === to) { yearEl.textContent = to; return; }
    const t0 = performance.now(), dur = 600;
    const step = t => {
      const p = Math.min((t - t0) / dur, 1);
      yearEl.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = innerHeight;
    // Milestone whose top has crossed 55% of the viewport is the current one
    let idx = 0;
    items.forEach((m, i) => { if (m.getBoundingClientRect().top < vh * 0.55) idx = i; });
    setActive(idx);
    // phone timeline: fill the vertical line down to the reading point
    const lr = list.getBoundingClientRect();
    list.style.setProperty('--fill', reduceMotion ? 1 : clamp((vh * 0.55 - lr.top) / lr.height).toFixed(3));
    if (!reduceMotion) {
      const r = section.getBoundingClientRect();
      const p = clamp((vh * 0.6 - r.top) / (r.height - vh * 0.4));
      path.style.strokeDashoffset = len * (1 - p);
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

/* ── Project cards: details toggle + subtle mouse tilt ── */
function initProjects() {
  $$('[data-details]').forEach(btn => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    // collapsed content must not be reachable by keyboard / screen readers
    panel.inert = true;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Hide the details' : 'Show the details';
      panel.classList.toggle('open', open);
      panel.inert = !open;
    });
  });

  if (reduceMotion || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  $$('.proj').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');
      const rx = (y / r.height - 0.5) * -3, ry = (x / r.width - 0.5) * 3;
      card.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

/* ── Resume booklet: opens on click / Enter only (hover made it flicker as the book slid away from the pointer) ── */
function initBooklet() {
  const book = $('#booklet'), cover = $('#bookletCover');
  if (!book || !cover) return;
  const link = book.querySelector('.page a');
  const set = open => {
    book.classList.toggle('open', open);
    cover.setAttribute('aria-expanded', String(open));
    // keep the link out of tab order while hidden under the cover
    link.tabIndex = open ? 0 : -1;
  };
  set(false);
  cover.addEventListener('click', () => {
    const open = !book.classList.contains('open');
    set(open);
    if (open) link.focus({ preventScroll: true });
  });
}

/* ── Hero: lazy-load the Three.js scene on capable screens; static terminal otherwise ── */
function initHeroScene() {
  const hero = $('.hero'), stage = $('#heroStage'), canvas = $('#deskScene'), copy = $('#heroCopy');
  if (!hero || !canvas) return;

  // Software WebGL (SwiftShader / llvmpipe, i.e. no GPU) would make every frame a long task: use the static hero.
  const hasGPUWebGL = (() => {
    try {
      const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
      if (!gl) return false;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return !/swiftshader|llvmpipe|software|basic render/i.test(name);
    } catch { return false; }
  })();
  const small = matchMedia('(max-width: 767px)').matches;
  const force = new URLSearchParams(location.search).has('force3d'); // testing aid: ?force3d
  if (!force && (!hasGPUWebGL || small)) { hero.classList.add('no3d'); return; }

  // Fade the hero copy as the user scrolls past (cheap, no library needed)
  let api = null;
  const ctrls = $('#sceneCtrls');
  const onScroll = () => {
    const p = clamp(scrollY / (hero.offsetHeight * 0.85));
    if (!reduceMotion) {
      copy.style.opacity = String(1 - p * 1.1);
      copy.style.transform = `translateY(${-p * 48}px)`;
      ctrls.style.opacity = String(1 - p * 2);
    }
    api?.setProgress(reduceMotion ? 0 : p);
  };
  addEventListener('scroll', onScroll, { passive: true });

  const start = async () => {
    try {
      const { createDeskScene } = await import('./scene.js');
      const lite = (navigator.hardwareConcurrency || 4) <= 4 || matchMedia('(max-width: 1023px)').matches;
      api = createDeskScene(canvas, { lite, reduceMotion, observe: hero, content: PROFILE.terminalOrMonitorContent });
      stage.classList.add('ready');
      onScroll();
      wireControls(api, stage);
    } catch (err) {
      console.warn('3D scene unavailable, using static hero.', err);
      hero.classList.add('no3d');
    }
  };
  // Start after load, on the first interaction or after a short idle, whichever comes first,
  // so the 3D never competes with first paint.
  let started = false;
  const go = () => { if (started) return; started = true; start(); };
  const kick = () => {
    ['pointermove', 'scroll', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, go, { once: true, passive: true }));
    setTimeout(() => (window.requestIdleCallback || setTimeout)(go, { timeout: 1500 }), 1200);
  };
  if (document.readyState === 'complete') kick(); else addEventListener('load', kick, { once: true });
}

function wireControls(api, stage) {
  const ctrls = $('#sceneCtrls');
  ctrls.hidden = false;
  const lampBtn = ctrls.querySelector('[data-scene="lamp"]');
  const screenBtn = ctrls.querySelector('[data-scene="screen"]');
  lampBtn.addEventListener('click', () => api.toggleLamp());
  screenBtn.addEventListener('click', () => api.toggleScreen());
  api.onChange(state => {
    lampBtn.setAttribute('aria-pressed', String(state.lampOn));
    screenBtn.setAttribute('aria-pressed', String(state.mode === 'debug'));
  });
  api.onHover(h => stage.classList.toggle('hover', h));
}

/* ── Phone-only extras: swipe-strip dots + sticky Resume / Hire me bar ── */
function initPhoneExtras() {
  const track = $('.hl-track'), dots = $$('.hl-dots span');
  if (track && dots.length) {
    let raf = 0;
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const cards = [...track.children];
        const step = cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : 1;
        const max = track.scrollWidth - track.clientWidth;
        const i = track.scrollLeft >= max - 4 ? cards.length - 1 : Math.round(track.scrollLeft / step);
        dots.forEach((d, j) => d.classList.toggle('on', j === i));
      });
    }, { passive: true });
  }

  const bar = $('#mbar'), hero = $('.hero'), contact = $('#contact');
  if (!bar || !hero || !contact) return;
  let pastHero = false, atContact = false;
  const sync = () => {
    const show = pastHero && !atContact;
    bar.classList.toggle('show', show);
    bar.querySelectorAll('a').forEach(a => { a.tabIndex = show ? 0 : -1; });
    bar.setAttribute('aria-hidden', String(!show));
  };
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; sync(); }).observe(hero);
  new IntersectionObserver(([e]) => { atContact = e.isIntersecting; sync(); }, { rootMargin: '0px 0px -30% 0px' }).observe(contact);
}

/* ==========================================================================
   Rendering from profiles.js (default profile)
   ========================================================================== */
function renderHighlights() {
  const host = $('#hlBody');
  if (!host) return;
  const cards = PROFILE.highlights.map((h, i) => `
    <article class="hl card reveal${i ? ' d' + i : ''}">
      <p class="hl-num num">${valueHTML(h.value)}</p>
      <h2 class="hl-title">${esc(h.title)}</h2>
      <p class="hl-sub">${esc(h.sub)}</p>
    </article>`).join('');
  host.innerHTML = `
    <div class="hl-track" tabindex="0" aria-label="Key highlights, swipe for more">${cards}</div>
    <div class="hl-dots" aria-hidden="true">${PROFILE.highlights.map((_, i) => `<span${i ? '' : ' class="on"'}></span>`).join('')}</div>
    ${PROFILE.now ? `<p class="now mono reveal"><b>NOW</b> ${esc(PROFILE.now)}</p>` : ''}`;
}

function renderStory() {
  const host = $('#milestones');
  if (!host) return;
  const chips = list => `<div class="chips">${list.map(c => `<span class="chip">${esc(c)}</span>`).join('')}</div>`;
  const edu = `
    <li class="milestone" data-year="${EDUCATION.start}">
      <article class="card">
        <p class="when mono">${esc(EDUCATION.years)} · ${esc(EDUCATION.city)}</p>
        <h3>${esc(EDUCATION.degree)}</h3>
        <p class="co">${esc(EDUCATION.school)}</p>
        <ul><li>Started the B.Tech CSE programme at ${esc(EDUCATION.school)}, ${esc(EDUCATION.city)} (${esc(EDUCATION.years)})</li></ul>
        ${chips([`CGPA ${EDUCATION.cgpa}`, `Class of '${String(EDUCATION.end).slice(2)}`])}
      </article>
    </li>`;
  // chronological: education, then oldest job → newest
  const jobs = experienceFor('default').slice().reverse().map(e => `
    <li class="milestone" data-year="${e.year}">
      <article class="card">
        <p class="when mono">${esc(e.dates)} · ${esc(e.city)}</p>
        <h3>${esc(e.role)}</h3>
        <p class="co">${esc(e.company)}</p>
        <ul>${e.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
        ${chips(e.chips)}
      </article>
    </li>`).join('');
  host.innerHTML = edu + jobs;
}

function renderProjects() {
  const host = $('#projList');
  if (!host) return;
  const ext = ' <span class="sr-only">(opens in new tab)</span>';
  host.innerHTML = PROFILE.orderedProjectIds.map(id => {
    const p = projectFor('default', id);
    const live = p.statusKind === 'live' || p.statusKind === 'production';
    const metric = m => `<div><dt>${esc(m.label)}</dt><dd class="num">${
      m.text ? esc(m.text) : `${esc(m.prefix || '')}<span data-count="${m.count}">${m.count}</span>${esc(m.suffix || '')}`}</dd></div>`;
    return `
    <article class="proj card reveal" id="proj-${p.id}">
      <div class="proj-head">
        <p class="status-tag mono${live ? ' live' : ''}">${esc(p.status)}</p>
        <h3>${esc(p.name)}</h3>
        <p class="proj-problem">${esc(p.problemLine)}</p>
      </div>
      <dl class="proj-metrics">${p.metrics.map(metric).join('')}</dl>
      <ul class="chips" aria-label="Tech">${p.stack.map(t => `<li class="chip">${esc(t)}</li>`).join('')}</ul>
      <div class="proj-actions">
        <button class="btn btn-ghost btn-sm" type="button" data-details aria-expanded="false" aria-controls="det-${p.id}">Show the details</button>
        ${p.live ? `<a class="link" href="${esc(p.live)}" target="_blank" rel="noopener">Live Demo ↗${ext}</a>` : ''}
        ${p.github ? `<a class="link" href="${esc(p.github)}" target="_blank" rel="noopener">GitHub ↗${ext}</a>` : ''}
        ${!p.live && !p.github && p.privateNote ? `<span class="muted mono">${esc(p.privateNote)}</span>` : ''}
      </div>
      <div class="details" id="det-${p.id}"><div class="details-inner">
        <div><b class="mono">PROBLEM</b><p>${esc(p.problem)}</p></div>
        <div><b class="mono">APPROACH</b><p>${esc(p.approach)}</p></div>
        <div><b class="mono">RESULT</b><p>${esc(p.result)}</p></div>
      </div></div>
    </article>`;
  }).join('');
}

function renderSkills() {
  const host = $('#skillGrid');
  if (!host) return;
  host.innerHTML = PROFILE.orderedSkillGroups.map((g, i) => `
    <div class="card reveal${i ? ' d' + Math.min(i, 3) : ''}">
      <h3 class="mono">${esc(g.label)}</h3>
      <ul class="chips">${g.items.map(t => `<li class="chip">${esc(t)}</li>`).join('')}</ul>
    </div>`).join('');
}

function renderEducation() {
  const host = $('#eduCard');
  if (!host) return;
  host.outerHTML = `
  <article class="card edu reveal">
    <div>
      <h3>${esc(EDUCATION.degree)}</h3>
      <p class="muted">${esc(EDUCATION.school)}, ${esc(EDUCATION.city)}</p>
    </div>
    <dl class="edu-facts">
      <div><dt class="mono">CGPA</dt><dd class="num">${esc(EDUCATION.cgpa)}</dd></div>
      <div><dt class="mono">Years</dt><dd class="num">${esc(EDUCATION.years)}</dd></div>
    </dl>
  </article>`;
}

/* Achievements / certifications: rendered only when the arrays are non-empty */
function renderExtras() {
  const host = $('#extras');
  if (!host) return;
  const groups = [['Achievements', PROFILE.achievements], ['Certifications', PROFILE.certifications]].filter(([, l]) => l?.length);
  if (!groups.length) return;
  host.hidden = false;
  host.innerHTML = groups.map(([label, list]) => `
    <p class="eyebrow mono">${label}</p>
    <ul class="extras-list">${list.map(a => `<li class="card reveal">
      <b>${a.url ? `<a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.title)}</a>` : esc(a.title)}</b>
      <span class="muted">${esc([a.issuer, a.year].filter(Boolean).join(' · '))}</span></li>`).join('')}</ul>`).join('');
}
