/* ==========================================================================
   main.js: behaviour shared by every profile page.
   Each page's layout-*.js imports what it needs and calls initShared().
   Everything is selector-driven, so a page that lacks an element simply skips it.
   ========================================================================== */

import { PROFILES, PROFILE_ORDER, asset, rootPath } from './profiles.js';

export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ── Template helpers ── */
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/**
 * A highlight value like [{count:92,suffix:'%',unit:' at'},{count:200,prefix:'<',unit:' ms'}]
 * → "92%<small> at</small> <200<small> ms</small>". Parts joined by " · " unless a unit already reads on.
 */
export function valueHTML(parts) {
  return parts.map((v, i) => {
    const num = v.text != null ? `<span class="txt">${esc(v.text)}</span>` : `<span data-count="${v.count}">${v.count}</span>`;
    // each number stays on one line with its unit ("11 releases", "<200 ms"); lines break only between parts
    const html = `<span class="vp">${esc(v.prefix || '')}${num}${esc(v.suffix || '')}${v.unit ? `<small>${esc(v.unit)}</small>` : ''}</span>`;
    const prev = parts[i - 1];
    return i === 0 ? html : (prev.unit && /at$/.test(prev.unit) ? ' ' : ' · ') + html;
  }).join('');
}

/* ── Toast ── */
let toastTimer;
export function toast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ── Live IST clock: any element with [data-ist-clock] ── */
export function initClock() {
  const els = $$('[data-ist-clock]');
  if (!els.length) return;
  const fmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
  const set = () => { const v = fmt.format(new Date()); els.forEach(e => { e.textContent = v; }); };
  set();
  // align to the next minute boundary, then tick every minute
  setTimeout(() => { set(); setInterval(set, 60000); }, 60000 - (Date.now() % 60000));
}

/* ── Copy-to-clipboard buttons: [data-copy="text"] ── */
export function initCopy() {
  $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    const text = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(text);
      const label = btn.textContent;
      btn.textContent = 'Copied ✓';
      btn.classList.add('done');
      toast('Email copied');
      setTimeout(() => { btn.textContent = label; btn.classList.remove('done'); }, 1800);
    } catch {
      toast(text); // clipboard blocked: at least show the address
    }
  }));
}

/* ── Contact form: validates, then opens the visitor's mail app pre-filled (no backend) ── */
export function initContactForm(form = document.getElementById('contactForm')) {
  if (!form) return;
  const err = form.querySelector('.form-error');
  const messages = {
    name: 'Please add your name.',
    email: 'Please enter a valid email address.',
    msg: 'Please write a short message.',
  };
  const check = field => {
    const ok = field.checkValidity();
    field.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  };
  $$('input, textarea', form).forEach(f => f.addEventListener('blur', () => { if (f.value) check(f); }));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const fields = $$('input, textarea', form);
    const bad = fields.filter(f => !check(f));
    if (bad.length) {
      if (err) { err.textContent = messages[bad[0].name] || 'Please complete the required fields.'; err.hidden = false; }
      bad[0].focus();
      return;
    }
    if (err) err.hidden = true;
    const d = new FormData(form);
    const subject = encodeURIComponent('Portfolio enquiry from ' + d.get('name'));
    const body = encodeURIComponent(d.get('msg') + '\n\n— ' + d.get('name') + ' (' + d.get('email') + ')');
    location.href = 'mailto:Aryajpr2004@gmail.com?subject=' + subject + '&body=' + body;
    toast('Opening your mail app…');
  });
}

/* ── Count-up for [data-count] numbers (runs once when visible) ── */
export function countUp(el, dur = 1200) {
  const end = +el.dataset.count;
  if (reduceMotion || !end) { el.textContent = end; return; }
  const t0 = performance.now();
  const step = t => {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ── Reveal-on-scroll (.reveal → .in) and count-ups ── */
export function initReveal() {
  const nums = $$('[data-count]');
  if (!('IntersectionObserver' in window)) {
    $$('.reveal').forEach(r => r.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const t = e.target;
    if (t.classList.contains('reveal')) t.classList.add('in');
    if (t.dataset.count !== undefined) countUp(t);
    io.unobserve(t);
  }), { threshold: 0.15, rootMargin: '0px 0px -32px 0px' });
  $$('.reveal').forEach(r => io.observe(r));
  nums.forEach(n => { if (!reduceMotion) n.textContent = '0'; io.observe(n); });
}

/* ── Mobile nav drawer: [data-nav-toggle] toggles .open on its header ── */
export function initNavToggle() {
  $$('[data-nav-toggle]').forEach(btn => {
    const host = btn.closest('header') || document.body;
    const set = open => {
      host.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    btn.addEventListener('click', () => set(!host.classList.contains('open')));
    host.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && host.classList.contains('open')) { set(false); btn.focus(); }
    });
  });
}

/* ── Highlight the nav link of the section in view ── */
export function initActiveNav(linkSelector = '.nav-links a[href^="#"]') {
  const links = $$(linkSelector).filter(a => !a.classList.contains('btn'));
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  if (!map.size) return;
  // watch every section, so links clear when a section without a nav link (hero, contact) is in view
  const sections = document.querySelectorAll('main section[id]');
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.removeAttribute('aria-current'));
    map.get(e.target.id)?.setAttribute('aria-current', 'true');
  }), { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(s => io.observe(s));
}

/* ── Resume links: every [data-resume-link] opens this profile's PDF ── */
export function initResumeLinks(profileId) {
  const p = PROFILES[profileId];
  if (!p) return;
  $$('[data-resume-link]').forEach(a => {
    a.href = asset(p.resumePdfPath);
    a.target = '_blank';
    a.rel = 'noopener';
  });
}

/* ── Profile switcher: renders into every [data-profile-switcher] ── */
const SWITCH_HINT = { default: 'All roles · 3D', swe: 'Software engineering', data: 'Data & computer vision', erp: 'ERPNext / Frappe' };
let switcherCount = 0;
export function initProfileSwitcher(currentId) {
  $$('[data-profile-switcher]').forEach(host => {
    const id = `switcher-${++switcherCount}`;
    const cur = PROFILES[currentId];
    host.innerHTML = `
      <div class="switcher">
        <button type="button" class="switcher-btn" aria-expanded="false" aria-controls="${id}">
          <span class="switcher-k">Profile</span> <b>${esc(cur.label)}</b>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        </button>
        <ul class="switcher-menu" id="${id}" hidden>
          ${PROFILE_ORDER.map(pid => {
            const p = PROFILES[pid];
            const href = rootPath() + (p.path || '') || './';
            return `<li><a href="${href}"${pid === currentId ? ' aria-current="page"' : ''}>
              <b>${esc(p.label)}</b><span>${esc(SWITCH_HINT[pid])}</span></a></li>`;
          }).join('')}
        </ul>
      </div>`;
    const btn = host.querySelector('.switcher-btn'), menu = host.querySelector('.switcher-menu');
    const links = [...menu.querySelectorAll('a')];
    const set = open => {
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      if (open) (menu.querySelector('[aria-current]') || links[0]).focus();
    };
    btn.addEventListener('click', () => set(menu.hidden));
    menu.addEventListener('keydown', e => {
      const i = links.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); links[(i + 1) % links.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); links[(i - 1 + links.length) % links.length].focus(); }
      if (e.key === 'Escape') { e.stopPropagation(); set(false); btn.focus(); }
    });
    document.addEventListener('click', e => { if (!host.contains(e.target)) set(false); });
    host.addEventListener('focusout', e => { if (!host.contains(e.relatedTarget) && e.relatedTarget) set(false); });
  });
}

export function initShared(profileId = document.documentElement.dataset.profile || 'default') {
  initResumeLinks(profileId);
  initProfileSwitcher(profileId);
  initClock();
  initCopy();
  initContactForm();
  initReveal();
  initNavToggle();
  initActiveNav();
}
