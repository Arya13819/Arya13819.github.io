/* ==========================================================================
   profiles.js: the single source of truth for all site content.

   ▸ PERSON / EDUCATION / EXPERIENCE / PROJECTS hold the facts (shared).
   ▸ PROFILES picks emphasis, order and wording for each page:
       default → /          (resume.pdf)
       swe     → /swe/      (resume-swe.pdf)
       data    → /data/     (resume-data_analyst.pdf)
       erp     → /erp/      (resume-erp.pdf)
   Wording for swe / data / erp is taken from the matching resume PDF.
   Never add a number or claim here that is not in a resume.

   Paths are relative to the site root; pages prefix them with their own
   root (see rootPath() below), so everything works from sub-folders.
   ========================================================================== */

export const PERSON = {
  name: 'Arya Gupta',
  location: 'Jaipur, India',
  email: 'Aryajpr2004@gmail.com',
  phone: '+91 93526 72795',
  phoneHref: 'tel:+919352672795',
  linkedin: 'https://linkedin.com/in/arya-gupta-067979256',
  linkedinLabel: 'linkedin.com/in/arya-gupta-067979256',
  github: 'https://github.com/Arya13819',
  githubLabel: 'github.com/Arya13819',
  site: 'https://arya13819.github.io/',
};

export const EDUCATION = {
  degree: 'B.Tech, Computer Science & Engineering',
  school: 'Medicaps University',
  city: 'Indore',
  years: '2022 – 2026',
  start: 2022,
  end: 2026,
  cgpa: '7.64',
};

/* Newest first. `bullets` is keyed by profile; `default` is the fallback. */
export const EXPERIENCE = [
  {
    id: 'classic',
    role: 'ERP Developer Intern',
    company: 'Classic Signages Pvt. Ltd.',
    city: 'Jaipur',
    dates: 'Jan 2026 – Present',
    start: '2026-01', end: null, year: 2026,
    chips: ['↑ 35% query speed', '↓ 50% data-entry errors', 'Team of 10'],
    bullets: {
      default: [
        'Built and maintained custom ERPNext modules across Stock, Buying, Assets, Inventory, Sales and HR, with a team of 10, used daily across departments',
        'Automated purchase, store and stock processes with approval workflows; set up asset tracking and maintenance',
        'Built dashboards and reports for store, purchase, production and attendance',
        'Managed roles, permissions and server-side validations; set up Ubuntu + MariaDB and migrated legacy data',
        'Wrote user documentation and release notes',
      ],
      swe: [
        'Designed and deployed custom ERPNext modules (Inventory, Sales, HR) with a team of 10, running in production across multiple departments.',
        'Optimized SQL queries and automated reporting pipelines, achieving 35% faster query processing and 50% fewer data-entry errors.',
        'Implemented ETL-based legacy data migration, role-based access control and manufacturing workflow integration on Ubuntu + MariaDB.',
        'Wrote custom DocTypes, client/server scripts and custom reports in Python and JavaScript.',
        'Enforced business rules with server-side validation instead of relying only on client-side checks.',
        'Debugged production issues in client scripts and app integrations on live ERPNext instances.',
      ],
      data: [
        'Optimized SQL queries and automated reporting pipelines across the ERP stack, achieving 35% faster query processing.',
        'Built custom reports and an operations dashboard with number cards and filters.',
        'Ran ETL-based migration of legacy data, reducing data-entry errors by 50%; integrated manufacturing workflows for real-time production tracking.',
        'Built attendance reports for HR.',
      ],
      erp: [
        'Built and maintained custom ERPNext modules across Stock, Buying, Assets, Inventory, Sales and HR for a manufacturing company, working in a team of 10.',
        'Automated purchase, store and stock processes with approval workflows, and set up asset tracking and maintenance.',
        'Built dashboards and reports for store, purchase, production and attendance.',
        'Managed roles, permissions and server-side validations; set up Ubuntu + MariaDB and migrated legacy data: 35% faster query processing, 50% fewer data-entry errors.',
        'Wrote user documentation and release notes.',
      ],
    },
  },
  {
    id: 'cyber',
    role: 'AI / ML Intern',
    company: 'Cyber Instant Pvt. Ltd.',
    city: 'Indore',
    dates: 'Jul – Aug 2025',
    start: '2025-07', end: '2025-08', year: 2025,
    chips: ['92% accuracy', '<200 ms latency'],
    bullets: {
      default: [
        'Built a real-time Face Recognition Attendance System using OpenCV and Dlib, fully automating employee check-in',
        'Optimized facial embedding algorithms to hit 92% accuracy at under 200 ms',
        'Integrated the engine with SQL databases for automated attendance logging and live reporting',
      ],
      swe: [
        'Built a real-time face recognition attendance system using OpenCV and Dlib, fully automating employee check-in.',
        'Optimized facial embedding pipeline to 92% accuracy at under 200 ms per recognition.',
        'Integrated the engine with SQL databases for automated attendance logging and live reporting.',
      ],
      data: [
        'Built a real-time face recognition attendance system with OpenCV and Dlib, fully automating employee check-in.',
        'Optimized facial embedding algorithms to reach 92% accuracy at under 200 ms, production-ready.',
        'Integrated the engine with SQL databases for automated attendance logging and live reporting.',
      ],
      erp: [
        'Built a real-time face recognition attendance system (OpenCV, Dlib) at 92% accuracy under 200 ms, integrated with SQL for automated attendance logging and live reporting.',
      ],
    },
  },
];

/* Project facts. `bullets` per profile come from that profile's resume. */
export const PROJECTS = {
  erpnext: {
    id: 'erpnext',
    name: 'ERPNext Custom Modules',
    status: 'In Production', statusKind: 'production',
    org: 'Classic Signages',
    privateNote: 'Private, company system',
    type: 'erp',
    modules: ['Stock', 'Buying', 'Assets', 'Inventory', 'Sales', 'HR'],
    stack: ['ERPNext', 'Frappe', 'Python', 'MariaDB', 'SQL'],
    tags: ['ERPNext', 'Frappe', 'Python', 'SQL', 'MariaDB', 'Ubuntu', 'RBAC', 'ETL'],
    metrics: [
      { count: 35, suffix: '%', label: 'faster query processing' },
      { count: 50, suffix: '%', label: 'fewer data-entry errors' },
      { count: 6, label: 'modules, team of 10' },
    ],
    problemLine: 'Stock, Buying, Assets, Inventory, Sales and HR work was spread across departments, with slow reports and frequent data-entry errors.',
    problem: 'Stock, Buying, Assets, Inventory, Sales and HR work spread across departments, with slow reports and frequent data-entry errors.',
    approach: 'Custom doctypes and workflows in Frappe, ETL migration of legacy data, role-based access, tuned SQL reports.',
    result: '35% faster query processing, 50% fewer data-entry errors, real-time production tracking.',
    bullets: {
      erp: [
        'Custom modules, workflows and reports across Stock, Buying, Assets, Inventory, Sales and HR; role-based permissions.',
        'ETL migration of legacy data, manufacturing workflow integration and real-time production tracking. Result: 35% faster query processing and 50% fewer data-entry errors.',
      ],
      swe: [
        'Designed and deployed custom ERPNext modules (Inventory, Sales, HR) with a team of 10, running in production across multiple departments.',
        'Wrote custom DocTypes, client/server scripts and custom reports in Python and JavaScript.',
        'Enforced business rules with server-side validation.',
      ],
      data: [
        'Optimized SQL queries and automated reporting pipelines across the ERP stack, achieving 35% faster query processing.',
        'Ran ETL-based migration of legacy data, reducing data-entry errors by 50%.',
        'Built custom reports and a production/operations dashboard (number cards, filters).',
      ],
    },
  },
  opsdash: {
    id: 'opsdash',
    name: 'Operations Dashboard',
    status: 'In Production', statusKind: 'production',
    org: 'Classic Signages',
    privateNote: 'Private, company system',
    type: 'erp',
    modules: ['Buying', 'Stock', 'Manufacturing', 'Quality'],
    stack: ['ERPNext', 'Frappe', 'Python', 'JavaScript'],
    tags: ['ERPNext', 'Frappe', 'Dashboards', 'Custom reports'],
    metrics: [
      { text: 'One view', label: 'for daily operations' },
    ],
    problemLine: 'Operations needed one place to see purchase, store, maintenance, production and quality.',
    problem: 'Operations needed one place to see purchase, store, maintenance, production and quality.',
    approach: 'A centralized ERPNext dashboard with filters and number cards, plus attendance reports.',
    result: 'One centralized operations dashboard, in production at Classic Signages.',
    bullets: {
      erp: [
        'Built an operations dashboard with number cards and filters.',
        'Built attendance reports for HR.',
      ],
    },
  },
  /* ── ERP records added Dec 2026 from Arya's own description of the Classic Signages work.
        Only /erp lists them. They carry scope + what was built (no problem/result invented). ── */
  mrflow: {
    id: 'mrflow',
    name: 'Material Request Workflow',
    status: 'Delivered', statusKind: 'delivered',
    org: 'Classic Signages',
    privateNote: 'Private, company system',
    type: 'erp',
    modules: ['Stock'],
    stack: ['ERPNext', 'Frappe', 'Python', 'JavaScript'],
    tags: ['ERPNext', 'Frappe', 'Workflows', 'Stock Entry'],
    metrics: [],
    problemLine: 'Material requests with approvals and automatic stock movements.',
    scope: 'Material requests for the different ways goods move in and out of the store.',
    built: 'Approval workflows on the requests, with automatic stock entries once approved.',
    stages: [
      ['Material Request', 'A request is raised.'],
      ['Approval', 'Approval workflows on each request.'],
      ['Stock Entry', 'Stock moves automatically once approved.'],
    ],
    bullets: {
      erp: ['Designed a material request workflow with approvals and automatic stock movements.'],
    },
  },
  assets: {
    id: 'assets',
    name: 'Asset Management',
    status: 'Delivered', statusKind: 'delivered',
    org: 'Classic Signages',
    privateNote: 'Private, company system',
    type: 'erp',
    modules: ['Assets'],
    stack: ['ERPNext', 'Frappe', 'Python', 'MariaDB'],
    tags: ['ERPNext', 'Assets', 'Custom reports'],
    metrics: [],
    problemLine: 'Asset tracking, movement, repairs and maintenance reports.',
    scope: 'The Assets side of the ERP: where each asset is, how it moves and when it is down for repair.',
    built: 'Asset tracking and movement, repair and downtime tracking, and maintenance reports.',
    stages: [
      ['Register', 'Assets recorded.'],
      ['Movement', 'Moves tracked.'],
      ['Repair', 'Repairs and downtime tracked.'],
      ['Maintenance', 'Maintenance reports.'],
    ],
    bullets: {
      erp: ['Set up asset tracking, repairs and maintenance reports.'],
    },
  },
  dashboards: {
    id: 'dashboards',
    name: 'Store & Purchase Dashboards',
    status: 'Delivered', statusKind: 'delivered',
    org: 'Classic Signages',
    privateNote: 'Private, company system',
    type: 'erp',
    modules: ['Stock', 'Buying'],
    stack: ['ERPNext', 'Frappe', 'JavaScript', 'Python'],
    tags: ['ERPNext', 'Dashboards', 'Number cards'],
    metrics: [{ count: 2, label: 'dashboards' }],
    problemLine: 'Store and purchase dashboards with live counts and filters.',
    scope: 'Day-to-day views for the Store and Purchase teams.',
    built: 'Live counts and filters, with links to the records behind each count.',
    stages: [
      ['Live counts', 'Live counts on the dashboard.'],
      ['Filters', 'Filters on the counts.'],
      ['Click-through', 'Click-through to the underlying lists.'],
    ],
    bullets: {
      erp: ['Built store and purchase dashboards with live counts and filters.'],
    },
  },
  roles: {
    id: 'roles',
    name: 'Roles & Permissions',
    status: 'Delivered', statusKind: 'delivered',
    org: 'Classic Signages',
    privateNote: 'Private, company system',
    type: 'erp',
    modules: ['Buying', 'Stock'],
    stack: ['ERPNext', 'Frappe', 'Python', 'JavaScript'],
    tags: ['RBAC', 'Role permissions', 'Server-side validation'],
    metrics: [{ count: 3, label: 'role tiers' }],
    problemLine: 'Purchase and store permissions rebuilt into clear role tiers.',
    scope: 'Role permissions for the purchase and store teams.',
    built: 'Tiered roles, with reports and code moved to the new roles, and key business rules enforced server-side.',
    stages: [
      ['Basic', 'Day-to-day access.'],
      ['Senior', 'More rights.'],
      ['Manager', 'Full control.'],
    ],
    stagesLabel: 'Role tiers',
    bullets: {
      erp: [
        'Restructured purchase and store permissions into clear role tiers and moved reports and code to the new roles.',
        'Enforced key business rules server-side so they cannot be bypassed from the screen.',
      ],
    },
  },
  docs: {
    id: 'docs',
    name: 'ERPNext Documentation',
    status: 'Delivered', statusKind: 'delivered',
    org: 'Classic Signages',
    privateNote: 'Private, company system',
    type: 'docs',
    modules: ['Platform'],
    stack: ['ERPNext', 'Docs', 'PDF'],
    tags: ['Documentation', 'Release notes', 'Access control'],
    metrics: [],
    problemLine: 'User guides and release notes for the people using the ERP.',
    scope: 'Documentation for the people using the ERP.',
    built: 'User guides, release notes and access-control documentation.',
    stages: [
      ['Guides', 'User guides.'],
      ['Access control', 'Access-control documentation.'],
      ['Release notes', 'Release notes for end users.'],
    ],
    bullets: {
      erp: ['Wrote user documentation and release notes.'],
    },
  },
  k2: {
    id: 'k2',
    name: 'K2 · Kharcha Khabar',
    status: 'Live', statusKind: 'live',
    type: 'web',
    live: 'https://kharcha-khabhar-k2.onrender.com',
    github: 'https://github.com/Arya13819/Kharcha-Khabhar-K2',
    stack: ['Python', 'Flask', 'PostgreSQL', 'pytest'],
    tags: ['Python', 'Flask', 'PostgreSQL', 'pytest', 'Render', 'GitHub'],
    metrics: [
      { count: 34, label: 'pytest tests' },
      { count: 11, label: 'versioned releases' },
      { text: 'Auto', label: 'deploy: GitHub → Render' },
    ],
    problemLine: 'A full-stack expense tracker that has to stay correct across releases: auth, recurring transactions, budgets and reports.',
    problem: 'Track expenses, recurring transactions and monthly budgets in one secure web app, and keep it reliable release after release.',
    approach: 'Flask + PostgreSQL in production (MySQL locally). bcrypt-hashed auth, environment-based secrets, parameterized queries against SQL injection, month-end-safe recurring date logic, server-side search/filter/pagination, CSV/PDF reports, dark mode.',
    result: 'Live on Render with automated GitHub deployments, a 34-test pytest suite and 11 versioned releases with tagged changelogs.',
    bullets: {
      swe: [
        'Full-stack app live in production with bcrypt authentication, recurring transactions, monthly budget alerts, searchable history, CSV/PDF reports and dark mode.',
        'Wrote a 34-test pytest suite; shipped 11 versioned releases auto-deployed via GitHub to Render.',
        'Stores transactions, recurring entries and budgets in PostgreSQL, with reports exportable as CSV and PDF.',
      ],
      data: [
        'Live expense tracker with monthly budget alerts, searchable history and CSV/PDF reports; 34-test pytest suite, auto-deployed via GitHub to Render.',
        'Stores transactions, recurring entries and budgets in PostgreSQL.',
      ],
      erp: [
        'Live full-stack app with bcrypt auth, recurring transactions, budget alerts and CSV/PDF reports; 34-test pytest suite and 11 releases auto-deployed via GitHub to Render.',
      ],
    },
  },
  frames: {
    id: 'frames',
    name: 'FRAMES · Face Recognition Attendance',
    status: 'Live', statusKind: 'live',
    type: 'cv',
    live: 'https://face-recognition-system-0z08.onrender.com/demo',
    github: 'https://github.com/Arya13819/face-recognition-system',
    stack: ['OpenCV', 'Dlib', 'Python', 'SQL', 'pytest'],
    tags: ['Python', 'OpenCV', 'Dlib', 'SQL', 'pytest', 'Render'],
    metrics: [
      { count: 92, suffix: '%', label: 'recognition accuracy' },
      { count: 200, prefix: '<', suffix: ' ms', label: 'latency per match' },
      { count: 28, label: 'pytest tests' },
    ],
    problemLine: 'Employee check-in was manual; it needed to be automatic, fast and logged.',
    problem: 'Manual employee check-in: automate it in real time, with every attendance logged and reportable.',
    approach: 'OpenCV + Dlib (face_recognition) embedding pipeline, SQL logging with timestamps, session auth with hashed passwords, a 28-test pytest suite and a benchmark script (benchmark/evaluate.py).',
    result: '92% accuracy at under 200 ms, backed by the benchmark. Deployed on Render after pinning Python 3.12.7 and using a prebuilt dlib-bin wheel via a custom build.sh.',
    notes: 'Render deployment fix: pinned Python 3.12.7 and installed a prebuilt dlib-bin wheel through a custom build.sh.',
    bullets: {
      swe: [
        'Real-time attendance pipeline with session-based auth and hashed passwords, backed by a 28-test pytest suite.',
        'Added a benchmark script to measure the 92% accuracy and sub-200 ms latency; deployed on Render.',
        'Fixed the Render deployment by pinning Python 3.12.7 and installing a prebuilt dlib-bin wheel through a custom build.sh.',
      ],
      data: [
        'Rebuilt the system on a real face_recognition/Dlib + OpenCV pipeline with SQL-backed logging.',
        'Wrote a benchmark script (evaluate.py) to measure 92% accuracy and sub-200 ms latency; added a 28-test pytest suite; deployed on Render.',
      ],
      erp: [
        'Real-time attendance system with session auth and SQL-backed logging; 92% accuracy at under 200 ms, 28-test pytest suite.',
      ],
    },
  },
  ipl: {
    id: 'ipl',
    name: 'IPL Cricket Data Analysis',
    status: 'Analysis', statusKind: 'analysis',
    type: 'data',
    github: 'https://github.com/Arya13819/ipl-data-analysis',
    stack: ['Pandas', 'NumPy', 'Matplotlib'],
    tags: ['Python', 'Pandas', 'NumPy', 'Matplotlib'],
    metrics: [
      { count: 12, label: 'years of IPL data' },
      { count: 500, suffix: '+', label: 'players analysed' },
      { count: 15, suffix: '+', label: 'visualizations' },
    ],
    problemLine: 'What separates top performers, venues and team strategies across a decade of IPL?',
    problem: 'Find the patterns behind top performers, venue advantages and team strategies in IPL data.',
    approach: 'Exploratory data analysis and statistical modelling with Pandas and NumPy over 12 years of IPL data (2008–2020): 500+ players, 8 teams, 60+ venues.',
    result: '15+ visualizations in Matplotlib with insights on top performers, venue advantages and team strategies.',
    bullets: {
      swe: [
        'Exploratory analysis of 12 years of IPL data (500+ players, 8 teams, 60+ venues) with 15+ visualizations.',
        'Used Pandas and NumPy for cleaning and aggregation, and Matplotlib for performance-trend charts.',
      ],
      data: [
        'EDA on 12 years of IPL data covering 500+ players, 8 teams and 60+ venues.',
        'Produced 15+ interactive visualizations on performance trends.',
        'Cleaned and aggregated the data with Pandas and NumPy; charted trends with Matplotlib.',
      ],
    },
  },
};

/* What the 3D monitor (default) prints. Real numbers only. */
export const DESK_SCREEN = {
  file: 'validate_hooks.py',
  code: [
    '# server-side validate hook',
    'import frappe',
    'from frappe import _',
    '',
    'def validate(doc, method=None):',
    '    """Block rate edits without permission."""',
    '    if can_edit_rates(frappe.session.user):',
    '        return',
    '    for row in doc.items:',
    '        if row.has_value_changed(',
    '                "rate"):',
    '            frappe.throw(_("Rate is locked"))',
  ],
  debug: [
    ['$ ./debug_run.sh', 'p'],
    ['', ''],
    ['✓ k2 .......... 34 tests passed', 'ok'],
    ['✓ frames ...... 28 tests passed', 'ok'],
    ['✓ face-rec: 92% accuracy, <200 ms', 'ok'],
    ['✓ erpnext: query time -35%', 'ok'],
    ['✓ erpnext: data-entry errors -50%', 'ok'],
    ['✓ k2: 11 versioned releases', 'ok'],
    ['', ''],
    ['DEBUG RUN complete · 0 failures', 'acc'],
  ],
};

/* ERPNext modules Arya worked on (shown as the /erp module map). Every line is a fact
   from the ERP resume or Arya's own module list; `records` link to PROJECTS ids. */
export const ERP_MODULES = [
  { id: 'buying', name: 'Buying', flow: 1, records: ['dashboards', 'roles'],
    work: ['Purchase dashboard and reports', 'Purchase roles and permissions', 'Server-side checks on purchase orders'] },
  { id: 'stock', name: 'Stock', flow: 2, records: ['mrflow', 'dashboards', 'erpnext'],
    work: ['Material request and approval workflows', 'Automated stock movements', 'Store dashboard and roles'] },
  { id: 'manufacturing', name: 'Manufacturing', flow: 3, records: ['opsdash'],
    work: ['Production tracking workflows', 'Production and maintenance on the operations dashboard'] },
  { id: 'quality', name: 'Quality', flow: 4, records: ['opsdash'],
    work: ['Quality on the centralized operations dashboard'] },
  { id: 'sales', name: 'Sales', flow: 5, records: ['erpnext'],
    work: ['Custom Sales module, used daily'] },
  { id: 'assets', name: 'Assets', records: ['assets'],
    work: ['Asset tracking and movement', 'Repairs and maintenance reports'] },
  { id: 'hr', name: 'HR', records: ['erpnext'],
    work: ['Custom HR module', 'Attendance reports'] },
  { id: 'platform', name: 'Platform', records: ['erpnext', 'roles', 'docs'],
    work: ['Ubuntu + MariaDB setup and access control', 'Legacy data migration: 35% faster queries, 50% fewer data-entry errors', 'User documentation and release notes'] },
];

export const PROFILES = {
  default: {
    id: 'default',
    label: 'Default',
    path: '',                       // folder relative to the site root
    themeName: 'default',
    resumePdfPath: 'resume.pdf',
    pageTitle: 'Arya Gupta — Python & ERP Developer | Portfolio',
    metaDescription: 'Arya Gupta — Python Developer, ERP Engineer & Data Analyst. I build automation systems, ERPNext modules, and data pipelines. Open to SWE, Data & ERP roles.',
    ogTitle: 'Arya Gupta — Python & ERP Developer',
    ogDescription: 'ERPNext modules in production, 92%-accuracy face recognition system, data pipelines. Open to full-time roles.',
    roleLine: 'Python Developer · ERP Engineer · Data Analyst',
    heroHeadline: "Hi, I'm Arya.",
    heroSubline: 'I build automation systems, data pipelines and ERP solutions that ship and scale.',
    statusPill: 'Open to work · Jaipur, India',
    summary: 'Computer Science graduate (B.Tech, 2026) with hands-on production experience in ERP development and applied machine learning. Deployed custom ERPNext modules used daily across departments at a live company, built a real-time face recognition system achieving 92% accuracy at <200ms latency, and shipped a live, test-covered full-stack finance web app. Strong in Python, SQL optimization, and turning manual business workflows into automated systems.',
    now: 'Building ERPNext modules at Classic Signages · Open to SWE / Data / ERP roles',
    highlights: [
      { value: [{ count: 2 }], title: 'internships shipping production code', sub: 'ERP at Classic Signages · AI/ML at Cyber Instant' },
      { value: [{ count: 34, unit: ' tests' }, { count: 11, unit: ' releases' }], title: 'K2 ships with a tested, versioned pipeline', sub: 'pytest suite, tagged GitHub changelogs' },
      { value: [{ count: 35, suffix: '%' }, { count: 50, suffix: '%' }], title: 'faster ERPNext queries, fewer data-entry errors', sub: 'SQL optimization and automated reporting' },
      { value: [{ count: 92, suffix: '%', unit: ' at' }, { count: 200, prefix: '<', unit: ' ms' }], title: 'real-time face recognition accuracy', sub: 'OpenCV + Dlib, backed by a benchmark script' },
    ],
    orderedProjectIds: ['erpnext', 'k2', 'frames', 'ipl'],
    featuredProjectId: 'erpnext',
    // the default page shows the ERPNext modules and the dashboard as one story
    projectOverrides: {
      erpnext: {
        name: 'ERPNext Custom Modules + Operations Dashboard',
        approach: 'Custom modules and approval workflows in Frappe, legacy data migration, role-based access and tuned SQL reports, plus dashboards for store, purchase and production.',
        result: '35% faster query processing, 50% fewer data-entry errors, real-time production tracking, and user documentation.',
      },
    },
    orderedSkillGroups: [
      { label: 'Languages', items: ['Python', 'SQL', 'JavaScript', 'Shell Scripting', 'HTML/CSS'] },
      { label: 'Data & ML', items: ['Pandas', 'NumPy', 'Matplotlib', 'OpenCV', 'Dlib'] },
      { label: 'ERP & Backend', items: ['ERPNext', 'Frappe', 'Flask', 'MariaDB', 'MySQL', 'PostgreSQL'] },
      { label: 'Tools', items: ['Git / GitHub', 'Linux', 'VS Code', 'DBeaver', 'Postman', 'pytest', 'Render'] },
    ],
    highlightedSkills: ['Python', 'Flask', 'ERPNext', 'SQL', 'OpenCV'],
    terminalOrMonitorContent: DESK_SCREEN,
    kpis: [],
    // TODO(Arya): add real items, e.g. { title, issuer, year, url }. Section renders only when non-empty.
    achievements: [],
    certifications: [],
  },

  swe: {
    id: 'swe',
    label: 'SWE',
    path: 'swe/',
    themeName: 'swe',
    resumePdfPath: 'resume-swe.pdf',
    pageTitle: 'Arya Gupta — Python Developer, Backend & Software Engineering',
    metaDescription: 'Python developer who builds and ships tested, deployed applications: K2 on Flask/PostgreSQL with a 34-test pytest suite and 11 releases, plus ERPNext modules in production. Open to SWE roles.',
    ogTitle: 'Arya Gupta — Python Developer who ships tested, deployed apps',
    ogDescription: '34-test pytest suite and 11 releases on K2, ERPNext modules in production, 92% face recognition at under 200 ms. Open to SWE roles.',
    roleLine: 'Python Developer | Backend & Software Engineering',
    heroHeadline: 'Python Developer who ships tested, deployed apps.',
    heroSubline: 'Final-year B.Tech CSE student and Python developer who builds and ships tested, deployed applications.',
    statusPill: 'Open to SWE roles · Jaipur, India',
    summary: 'Final-year B.Tech CSE student and Python developer who builds and ships tested, deployed applications. Built K2, a Flask/PostgreSQL app with a 34-test pytest suite and automated deployment across 11 releases, and delivered custom ERPNext modules used daily in production during an internship. Open to SWE roles and relocation.',
    highlights: [
      { value: [{ count: 2 }], title: 'internships with production code shipped', sub: 'ERPNext modules at a live signage company and a face recognition system at an AI company' },
      { value: [{ count: 34, unit: ' tests' }, { count: 11, unit: ' releases' }], title: '34-test pytest suite and 11 versioned releases on K2', sub: 'auto-deployed through a GitHub to Render pipeline' },
      { value: [{ count: 35, suffix: '%' }, { count: 50, suffix: '%' }], title: 'faster queries, fewer data-entry errors in ERPNext', sub: 'after SQL optimization and ETL migration' },
      { value: [{ count: 92, suffix: '%', unit: ' at' }, { count: 200, prefix: '<', unit: ' ms' }], title: 'real-time face recognition, validated with a benchmark script', sub: 'OpenCV + Dlib' },
    ],
    orderedProjectIds: ['k2', 'frames', 'erpnext', 'ipl'],
    featuredProjectId: 'k2',
    projectOverrides: {},
    orderedSkillGroups: [
      { label: 'Languages', items: ['Python', 'SQL', 'JavaScript', 'Shell Scripting', 'HTML/CSS'] },
      { label: 'Backend & Databases', items: ['Flask', 'ERPNext/Frappe', 'PostgreSQL', 'MariaDB', 'MySQL'] },
      { label: 'Testing & DevOps', items: ['pytest', 'GitHub', 'Render (auto-deploy)', 'Linux (Ubuntu)'] },
      { label: 'Tools', items: ['VS Code', 'DBeaver', 'Postman', 'OpenCV', 'Dlib', 'Pandas', 'NumPy'] },
    ],
    highlightedSkills: ['Python', 'Flask', 'SQL', 'PostgreSQL', 'pytest', 'GitHub', 'Linux (Ubuntu)'],
    terminalOrMonitorContent: {
      // typed in the /swe terminal panel (Phase 3)
      pytest: [
        '$ pytest k2/',
        '34 passed',
        '$ pytest frames/',
        '28 passed',
      ],
    },
    kpis: [],
    // TODO(Arya): add real items. Section renders only when non-empty.
    achievements: [],
    certifications: [],
  },

  data: {
    id: 'data',
    label: 'Data',
    path: 'data/',
    themeName: 'data',
    resumePdfPath: 'resume-data_analyst.pdf',
    pageTitle: 'Arya Gupta — Python Developer, Data Analysis & Computer Vision',
    metaDescription: 'Python developer for data and computer vision: face recognition at 92% accuracy under 200 ms, 12 years of IPL data with 15+ visualizations, and automated SQL reporting in production. Open to Data / ML roles.',
    ogTitle: 'Arya Gupta — Python Developer for data & computer vision',
    ogDescription: '92% face recognition accuracy at under 200 ms, 12 years of IPL data analysed, 35% faster SQL queries in production. Open to Data / ML roles.',
    roleLine: 'Python Developer | Data Analysis & Computer Vision',
    heroHeadline: 'Python Developer for data & computer vision.',
    heroSubline: 'Final-year B.Tech CSE student with hands-on experience in computer vision, SQL and exploratory data analysis.',
    statusPill: 'Open to Data / ML roles · Jaipur, India',
    summary: 'Final-year B.Tech CSE student with hands-on experience in computer vision, SQL and exploratory data analysis. Built a face recognition system reaching 92% accuracy at under 200 ms, analysed 12 years of IPL data with 15+ visualizations, and automated SQL reporting pipelines in production during an ERP internship. Open to Data / ML roles and relocation.',
    highlights: [
      { value: [{ count: 92, suffix: '%', unit: ' at' }, { count: 200, prefix: '<', unit: ' ms' }], title: 'face recognition accuracy (OpenCV + Dlib)', sub: 'validated with a benchmark script' },
      { value: [{ count: 12, unit: ' years' }], title: 'of IPL data analysed', sub: '500+ players, 8 teams, 60+ venues, 15+ visualizations' },
      { value: [{ count: 35, suffix: '%' }, { count: 50, suffix: '%' }], title: 'faster queries, fewer data-entry errors', sub: 'through SQL optimization and ETL migration' },
      { value: [{ text: 'Auto' }], title: 'reporting: attendance reports, ERP reports, operations dashboard', sub: 'SQL-backed, with filters and number cards' },
    ],
    orderedProjectIds: ['frames', 'ipl', 'k2', 'erpnext'],
    featuredProjectId: 'frames',
    projectOverrides: {
      k2: { problemLine: 'Expense data needs to be searchable and exportable: budgets, recurring entries and CSV/PDF reports on PostgreSQL.' },
      erpnext: {
        name: 'ERPNext SQL Optimization & Reporting',
        problemLine: 'Slow queries and manual reporting across the ERP stack.',
        result: '35% faster query processing; data-entry errors reduced by 50% after ETL migration; custom reports and an operations dashboard.',
      },
    },
    orderedSkillGroups: [
      { label: 'Data & ML', items: ['Pandas', 'NumPy', 'Matplotlib', 'OpenCV', 'Dlib', 'exploratory data analysis', 'data visualization'] },
      { label: 'Languages', items: ['Python', 'SQL', 'JavaScript', 'Shell Scripting'] },
      { label: 'Databases', items: ['PostgreSQL', 'MariaDB', 'MySQL', 'DBeaver'] },
      { label: 'Tools', items: ['Flask', 'pytest', 'GitHub', 'Linux', 'Postman', 'ERPNext/Frappe (custom reports)'] },
    ],
    highlightedSkills: ['Pandas', 'NumPy', 'Matplotlib', 'OpenCV', 'Dlib', 'SQL'],
    terminalOrMonitorContent: null,
    kpis: [
      { count: 92, suffix: '%', label: 'face recognition accuracy', source: 'frames' },
      { count: 200, prefix: '<', suffix: ' ms', label: 'recognition latency', source: 'frames' },
      { count: 500, suffix: '+', label: 'IPL players analysed', source: 'ipl' },
      { count: 15, suffix: '+', label: 'visualizations', source: 'ipl' },
    ],
    // TODO(Arya): add real items. Section renders only when non-empty.
    achievements: [],
    certifications: [],
  },

  erp: {
    id: 'erp',
    label: 'ERP',
    path: 'erp/',
    themeName: 'erp',
    resumePdfPath: 'resume-erp.pdf',
    pageTitle: 'Arya Gupta — ERPNext / Frappe Developer',
    metaDescription: 'ERPNext / Frappe developer with production experience at a live manufacturing company: custom modules across Stock, Buying, Assets, Inventory, Sales and HR, 35% faster queries, 50% fewer data-entry errors. Open to ERP roles.',
    ogTitle: 'Arya Gupta — ERPNext / Frappe Developer',
    ogDescription: 'Live production ERPNext modules, 35% faster query processing, 50% fewer data-entry errors, RBAC, ETL migration and an operations dashboard. Open to ERP roles.',
    roleLine: 'ERPNext / Frappe Developer',
    heroHeadline: 'ERPNext / Frappe Developer.',
    heroSubline: 'ERP developer and final-year B.Tech CSE student with production experience customizing ERPNext/Frappe at a live manufacturing company.',
    statusPill: 'Open to ERP roles · Jaipur, India',
    summary: 'ERP developer and final-year B.Tech CSE student with production experience customizing ERPNext/Frappe at a live manufacturing company, building and maintaining custom modules across Stock, Buying, Assets, Inventory, Sales and HR with a team of 10. Comfortable with workflows, scripting, dashboards, reports, permissions and data migration. Open to ERP roles and relocation.',
    highlights: [
      { value: [{ text: 'Live' }], title: 'production ERPNext modules (Stock, Buying, Assets, Inventory, Sales, HR)', sub: 'used daily across multiple departments, built with a team of 10' },
      { value: [{ text: 'Stock · Buying · Assets' }], title: 'custom modules built and maintained', sub: 'Material Request workflow, asset tracking, Store and Purchase dashboards' },
      { value: [{ count: 35, suffix: '%' }, { count: 50, suffix: '%' }], title: 'faster queries, fewer data-entry errors', sub: 'after SQL tuning and ETL migration' },
      { value: [{ text: 'End-to-end' }], title: 'deployment: Ubuntu + MariaDB, RBAC, migration', sub: 'and manufacturing workflow integration' },
      { value: [{ text: 'Docs' }], title: 'user documentation and an operations dashboard', sub: 'centralized dashboard with filters and number cards' },
    ],
    orderedProjectIds: ['erpnext', 'mrflow', 'assets', 'dashboards', 'roles', 'opsdash', 'docs', 'k2', 'frames'],
    featuredProjectId: 'erpnext',
    projectOverrides: {
      erpnext: { name: 'ERPNext Custom Modules (Production)' },
    },
    orderedSkillGroups: [
      { label: 'ERP & Frappe', items: ['ERPNext', 'Frappe Framework', 'custom DocTypes', 'client/server scripts', 'custom reports', 'workflows', 'dashboards', 'RBAC', 'ETL migration', 'documentation'] },
      { label: 'Languages', items: ['Python', 'SQL', 'JavaScript', 'HTML/CSS', 'Shell Scripting'] },
      { label: 'Databases & OS', items: ['MariaDB', 'MySQL', 'PostgreSQL', 'Linux (Ubuntu)'] },
      { label: 'Tools', items: ['Flask', 'GitHub', 'DBeaver', 'Postman', 'pytest', 'OpenCV', 'Pandas'] },
    ],
    highlightedSkills: ['ERPNext', 'Frappe Framework', 'MariaDB', 'SQL', 'RBAC', 'ETL migration', 'custom reports', 'client/server scripts'],
    terminalOrMonitorContent: null,
    kpis: [
      { count: 35, suffix: '%', label: 'faster query processing' },
      { count: 50, suffix: '%', label: 'fewer data-entry errors' },
      { count: 6, label: 'modules: Stock, Buying, Assets, Inventory, Sales, HR' },
      { count: 10, label: 'team size' },
    ],
    // TODO(Arya): add real items. Section renders only when non-empty.
    achievements: [],
    certifications: [],
  },
};

export const PROFILE_ORDER = ['default', 'swe', 'data', 'erp'];

/* ── Helpers ── */

/** Relative path from the current page to the site root ('' at root, '../' in a sub-folder). */
export function rootPath() {
  return document.documentElement.dataset.root || '';
}

/** Resolve a root-relative asset path for the current page. */
export function asset(path) {
  return rootPath() + path;
}

/** A project merged with the profile's overrides and bullets. */
export function projectFor(profileId, id) {
  const base = PROJECTS[id];
  const p = PROFILES[profileId];
  return { ...base, ...(p.projectOverrides?.[id] || {}), bullets: base.bullets?.[profileId] || [] };
}

/** Experience entries with the profile's bullets. */
export function experienceFor(profileId) {
  return EXPERIENCE.map(e => ({ ...e, bullets: e.bullets[profileId] || e.bullets.default }));
}
