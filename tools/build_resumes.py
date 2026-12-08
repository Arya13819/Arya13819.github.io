"""
build_resumes.py: builds the four one-page A4 resumes with ReportLab.

    python3 -m pip install reportlab==4.2.5
    python3 tools/build_resumes.py            # all four
    python3 tools/build_resumes.py erp swe    # only these

Content rule (same as the site): only facts Arya has stated, and nothing that
exposes a company's internal setup (report names, field names, role names).
The site (js/profiles.js) shows the same wording; change both together.
"""
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import (Flowable, KeepTogether, ListFlowable, ListItem,
                                Paragraph, SimpleDocTemplate, Spacer, Table,
                                TableStyle)

ROOT = Path(__file__).resolve().parent.parent
BLUE = HexColor("#1F4E79")
LINK = HexColor("#1F5FA8")
GREY = HexColor("#444444")
FONT, BOLD, ITAL = "Helvetica", "Helvetica-Bold", "Helvetica-Oblique"
SIZE, LEAD = 8.9, 11.2

name = ParagraphStyle("name", fontName=BOLD, fontSize=19, leading=22, textColor=BLUE, alignment=TA_CENTER)
title = ParagraphStyle("title", fontName=BOLD, fontSize=10, leading=13, alignment=TA_CENTER)
contact = ParagraphStyle("contact", fontName=FONT, fontSize=8.4, leading=11, textColor=GREY, alignment=TA_CENTER)
section = ParagraphStyle("section", fontName=BOLD, fontSize=10.2, leading=12, textColor=BLUE, spaceBefore=6)
body = ParagraphStyle("body", fontName=FONT, fontSize=SIZE, leading=LEAD)
bullet = ParagraphStyle("bullet", parent=body)
role = ParagraphStyle("role", fontName=BOLD, fontSize=9.4, leading=11.6)
right = ParagraphStyle("right", parent=body, alignment=2)
sub = ParagraphStyle("sub", fontName=ITAL, fontSize=8.5, leading=10.6, textColor=GREY)
key = ParagraphStyle("key", fontName=BOLD, fontSize=SIZE, leading=LEAD)


def a(url, text):
    return f'<link href="{url}" color="#1F5FA8">{text}</link>'


class Rule(Flowable):
    """Thin blue line under each section heading."""
    def wrap(self, w, h):
        self.w = w
        return w, 3

    def draw(self):
        self.canv.setStrokeColor(BLUE)
        self.canv.setLineWidth(0.8)
        self.canv.line(0, 1.5, self.w, 1.5)


def head(text):
    return [Paragraph(text.upper(), section), Rule()]


def bullets(items, space=1.2):
    return ListFlowable(
        [ListItem(Paragraph(t, bullet), leftIndent=11, value="•") for t in items],
        bulletType="bullet", bulletFontSize=8, leftIndent=11, bulletOffsetY=-0.5, spaceBefore=1, spaceAfter=space,
    )


def row(left, right_text, left_style=role):
    t = Table([[Paragraph(left, left_style), Paragraph(right_text, right)]], colWidths=["72%", "28%"])
    t.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                           ("TOPPADDING", (0, 0), (-1, -1), 2), ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
                           ("VALIGN", (0, 0), (-1, -1), "BOTTOM")]))
    return t


def skills_table(rows):
    data = [[Paragraph(k, key), Paragraph(v, body)] for k, v in rows]
    t = Table(data, colWidths=[92, None])
    t.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                           ("TOPPADDING", (0, 0), (-1, -1), 0.6), ("BOTTOMPADDING", (0, 0), (-1, -1), 0.6),
                           ("VALIGN", (0, 0), (-1, -1), "TOP")]))
    return t



def contact_lines(site_path, site_label):
    return [
        Paragraph(f"Jaipur, India &nbsp;|&nbsp; {a('mailto:Aryajpr2004@gmail.com', 'Aryajpr2004@gmail.com')} &nbsp;|&nbsp; +91 93526 72795", contact),
        Paragraph(" &nbsp;|&nbsp; ".join([
            a("https://linkedin.com/in/arya-gupta-067979256", "linkedin.com/in/arya-gupta-067979256"),
            a("https://github.com/Arya13819", "github.com/Arya13819"),
            a(f"https://arya13819.github.io/{site_path}", site_label),
        ]), contact),
    ]


K2_LINKS = f"{a('https://kharcha-khabhar-k2.onrender.com', 'Live')} | {a('https://github.com/Arya13819/Kharcha-Khabhar-K2', 'GitHub')}"
FRAMES_LINKS = f"{a('https://face-recognition-system-0z08.onrender.com/demo', 'Live')} | {a('https://github.com/Arya13819/face-recognition-system', 'GitHub')}"
IPL_LINKS = a("https://github.com/Arya13819/ipl-data-analysis", "GitHub")
EDU = [
    *head("Education"),
    KeepTogether([
        row("B.Tech, Computer Science &amp; Engineering", "2022 – 2026"),
        Paragraph("Medicaps University, Indore &nbsp;|&nbsp; CGPA: 7.64", sub),
    ]),
]
CYBER = [
    row("AI / ML Intern", "Jul – Aug 2025"),
    Paragraph("Cyber Instant Pvt. Ltd., Indore", sub),
]
CLASSIC = [
    row("ERP Developer Intern", "Jan 2026 – Present"),
    Paragraph("Classic Signages Pvt. Ltd., Jaipur", sub),
]

# ── ERP ──────────────────────────────────────────────────────────────────────
ERP = [
    Paragraph("Arya Gupta", name),
    Paragraph("ERPNext / Frappe Developer", title),
    Paragraph(f"Jaipur, India &nbsp;|&nbsp; {a('mailto:Aryajpr2004@gmail.com', 'Aryajpr2004@gmail.com')} &nbsp;|&nbsp; +91 93526 72795", contact),
    Paragraph(" &nbsp;|&nbsp; ".join([
        a("https://linkedin.com/in/arya-gupta-067979256", "linkedin.com/in/arya-gupta-067979256"),
        a("https://github.com/Arya13819", "github.com/Arya13819"),
        a("https://arya13819.github.io/erp/", "arya13819.github.io/erp"),
    ]), contact),

    *head("Summary"),
    Paragraph(
        "ERP developer and final-year B.Tech CSE student with production experience customizing ERPNext/Frappe at a live "
        "manufacturing company, building and maintaining custom modules across Stock, Buying, Assets, Inventory, Sales and HR "
        "with a team of 10. Comfortable with workflows, scripting, dashboards, reports, permissions and data migration. "
        "Open to ERP roles and relocation.",
        body),

    *head("Key Highlights"),
    bullets([
        "Built and maintained <b>custom ERPNext modules</b> across Stock, Buying, Assets, Inventory, Sales and HR, used daily across multiple departments.",
        "<b>35% faster</b> query processing and <b>50% fewer</b> data-entry errors after SQL tuning and data migration.",
        "Handled workflows, dashboards, reports, role permissions and end-user documentation.",
    ]),

    *head("Technical Skills"),
    skills_table([
        ("ERP &amp; Frappe:", "ERPNext (Stock, Buying, Assets, Inventory, Sales, HR), Frappe Framework, customization, "
                             "workflows, reports, dashboards, permissions, data migration"),
        ("Languages:", "Python, SQL, JavaScript, HTML/CSS, Shell Scripting"),
        ("Databases &amp; OS:", "MariaDB, MySQL, PostgreSQL, Linux (Ubuntu)"),
        ("Tools:", "Flask, GitHub, DBeaver, Postman, pytest, OpenCV, Pandas"),
    ]),

    *head("Experience"),
    row("ERP Developer Intern", "Jan 2026 – Present"),
    Paragraph("Classic Signages Pvt. Ltd., Jaipur", sub),
    bullets([
        "Built and maintained custom ERPNext modules across <b>Stock, Buying, Assets, Inventory, Sales and HR</b> for a manufacturing company, working in a team of 10.",
        "Automated purchase, store and stock processes with approval workflows, and set up asset tracking and maintenance.",
        "Built dashboards and reports for store, purchase, production and attendance.",
        "Managed roles, permissions and server-side validations; set up Ubuntu + MariaDB and migrated legacy data: <b>35% faster query processing, 50% fewer data-entry errors</b>.",
        "Wrote user documentation and release notes.",
    ]),
    row("AI / ML Intern", "Jul – Aug 2025"),
    Paragraph("Cyber Instant Pvt. Ltd., Indore", sub),
    bullets([
        "Built a real-time face recognition attendance system (OpenCV, Dlib) at <b>92% accuracy under 200 ms</b>, integrated with SQL for automated attendance logging and live reporting.",
    ]),

    *head("Projects"),
    row("ERPNext Custom Modules (Production)", "Classic Signages"),
    Paragraph("ERPNext, Frappe, Python, JavaScript, MariaDB, Ubuntu", sub),
    bullets([
        "Custom modules, workflows and reports for daily operations, with legacy data migration and role-based permissions: 35% faster queries, 50% fewer data-entry errors.",
    ]),
    row("K2 – Kharcha Khabar (Expense Tracker)",
        f"{a('https://kharcha-khabhar-k2.onrender.com', 'Live')} | {a('https://github.com/Arya13819/Kharcha-Khabhar-K2', 'GitHub')}"),
    Paragraph("Python, Flask, PostgreSQL, pytest, Render", sub),
    bullets([
        "Live full-stack app with bcrypt auth, recurring transactions, budget alerts and CSV/PDF reports; 34-test pytest suite and 11 releases auto-deployed via GitHub to Render.",
    ]),
    row("FRAMES – Face Recognition Attendance",
        f"{a('https://face-recognition-system-0z08.onrender.com/demo', 'Live')} | {a('https://github.com/Arya13819/face-recognition-system', 'GitHub')}"),
    Paragraph("Python, OpenCV, Dlib, SQL, Render", sub),
    bullets([
        "Real-time attendance system with session auth and SQL-backed logging; 92% accuracy at under 200 ms, 28-test pytest suite.",
    ]),

    *head("Education"),
    KeepTogether([
        row("B.Tech, Computer Science &amp; Engineering", "2022 – 2026"),
        Paragraph("Medicaps University, Indore &nbsp;|&nbsp; CGPA: 7.64", sub),
    ]),
]



# ── Default (all roles) ──────────────────────────────────────────────────────
DEFAULT = [
    Paragraph("Arya Gupta", name),
    Paragraph("Python Developer · ERP Engineer · Data Analyst", title),
    *contact_lines("", "arya13819.github.io"),

    *head("Summary"),
    Paragraph(
        "Computer Science graduate (B.Tech, 2026) with hands-on production experience in ERP development and applied machine learning. "
        "Deployed custom ERPNext modules used daily across departments at a live company, built a real-time face recognition system "
        "achieving 92% accuracy at &lt;200 ms latency, and shipped a live, test-covered full-stack finance web app. Strong in Python, SQL "
        "optimization, and turning manual business workflows into automated systems.", body),

    *head("Key Highlights"),
    bullets([
        "<b>2 internships</b> with production work: ERPNext modules at a manufacturing company and a face recognition system at an AI company.",
        "<b>35% faster</b> query processing and <b>50% fewer</b> data-entry errors in a live ERP.",
        "<b>92% accuracy at under 200 ms</b> for real-time face recognition.",
        "<b>2 live apps</b> on Render (K2 and FRAMES), backed by 34 + 28 pytest tests.",
    ]),

    *head("Experience"),
    *CLASSIC,
    bullets([
        "Built and maintained custom ERPNext modules across Stock, Buying, Assets, Inventory, Sales and HR with a team of 10, used in production daily across departments.",
        "Optimized SQL queries and automated reporting pipelines: <b>35% faster processing</b> and <b>50% fewer data-entry errors</b>.",
        "Integrated manufacturing workflows into the ERP for real-time production tracking.",
        "Built dashboards and reports for daily operations, managed roles and permissions, and wrote user documentation.",
    ]),
    *CYBER,
    bullets([
        "Built a real-time Face Recognition Attendance System using OpenCV and Dlib, fully automating the employee check-in process.",
        "Optimized facial embedding algorithms to achieve <b>92% recognition accuracy with latency under 200 ms</b>.",
        "Integrated the recognition engine with SQL databases for automated attendance logging, timestamps and live reporting.",
    ]),

    *head("Projects"),
    row("K2 (Kharcha Khabar) – Expense Tracker Web App", K2_LINKS),
    Paragraph("Flask, PostgreSQL, pytest, Render", sub),
    bullets([
        "Built and deployed a full-stack expense tracker live on Render with automated GitHub-based deployments; PostgreSQL in production, MySQL locally.",
        "Implemented bcrypt-hashed authentication, environment-based secrets and parameterized queries to prevent SQL injection.",
        "Developed recurring transactions with month-end-safe date logic, monthly budget alerts, server-side search/filter/pagination and CSV/PDF reports.",
        "Wrote a <b>34-test pytest suite</b> and shipped <b>11 versioned releases</b> with tagged GitHub changelogs.",
    ]),
    row("FRAMES – Face Recognition Attendance", FRAMES_LINKS),
    Paragraph("Python, OpenCV, Dlib, SQL, pytest, Render", sub),
    bullets([
        "Real-time attendance system with session auth and SQL-backed logging: <b>92% accuracy at under 200 ms</b>.",
        "Benchmark script to measure accuracy and latency, plus a <b>28-test pytest suite</b>; deployed live on Render.",
    ]),
    row("IPL Cricket Data Analysis", IPL_LINKS),
    Paragraph("Pandas, NumPy, Matplotlib", sub),
    bullets([
        "Exploratory data analysis on 12 years of IPL data (2008–2020): 500+ players, 8 teams, 60+ venues.",
        "Created 15+ visualizations and derived insights on top performers, venue advantages and team strategies using statistical modeling.",
    ]),

    *head("Skills"),
    skills_table([
        ("Languages:", "Python, SQL, JavaScript, Shell Scripting, HTML/CSS"),
        ("Data &amp; ML:", "Pandas, NumPy, Matplotlib, OpenCV, Dlib"),
        ("ERP &amp; Backend:", "ERPNext, Frappe, Flask, MySQL, PostgreSQL, MariaDB, SQLite"),
        ("Tools:", "Git/GitHub, Linux, VS Code, DBeaver, Postman, pytest, Render"),
    ]),
    *EDU,
    *head("Additional Information"),
    bullets([
        "Open to full-time Python, ERP and Data roles, and to relocation.",
        "Portfolio website designed and coded from scratch, hosted on GitHub Pages.",
    ]),
]

# ── SWE ──────────────────────────────────────────────────────────────────────
SWE = [
    Paragraph("Arya Gupta", name),
    Paragraph("Python Developer | Backend &amp; Software Engineering", title),
    *contact_lines("swe/", "arya13819.github.io/swe"),

    *head("Summary"),
    Paragraph(
        "Final-year B.Tech CSE student and Python developer who builds and ships tested, deployed applications. Built K2, a "
        "Flask/PostgreSQL app with a 34-test pytest suite and automated deployment across 11 releases, and delivered custom "
        "ERPNext modules used daily in production during an internship. Open to SWE roles and relocation.", body),

    *head("Key Highlights"),
    bullets([
        "<b>2 internships</b> with production code shipped: ERPNext modules at a live signage company and a face recognition system at an AI company.",
        "<b>34-test pytest suite</b> and <b>11 versioned releases</b> on K2, auto-deployed through a GitHub to Render pipeline.",
        "<b>35% faster</b> query processing and <b>50% fewer</b> data-entry errors after SQL optimization and data migration in ERPNext.",
        "<b>92% accuracy at under 200 ms</b> for real-time face recognition, validated with a benchmark script.",
    ]),

    *head("Technical Skills"),
    skills_table([
        ("Languages:", "Python, SQL, JavaScript, Shell Scripting, HTML/CSS"),
        ("Backend &amp; DBs:", "Flask, ERPNext/Frappe, PostgreSQL, MariaDB, MySQL"),
        ("Testing &amp; DevOps:", "pytest, GitHub, Render (auto-deploy), Linux (Ubuntu)"),
        ("Tools:", "VS Code, DBeaver, Postman, OpenCV, Dlib, Pandas, NumPy"),
    ]),

    *head("Experience"),
    *CLASSIC,
    bullets([
        "Built and maintained custom ERPNext modules across Stock, Buying, Assets, Inventory, Sales and HR with a team of 10, running in production across multiple departments.",
        "Wrote custom scripts, workflows and reports in Python and JavaScript, with server-side validation for business rules.",
        "Optimized SQL queries and automated reporting: <b>35% faster query processing</b> and <b>50% fewer data-entry errors</b>.",
        "Set up Ubuntu + MariaDB with role-based access control and legacy data migration; debugged production issues on live ERPNext instances.",
    ]),
    *CYBER,
    bullets([
        "Built a real-time face recognition attendance system using OpenCV and Dlib, fully automating employee check-in.",
        "Optimized the facial embedding pipeline to <b>92% accuracy at under 200 ms</b> per recognition.",
        "Integrated the engine with SQL databases for automated attendance logging and live reporting.",
    ]),

    *head("Projects"),
    row("K2 – Kharcha Khabar (Expense Tracker)", K2_LINKS),
    Paragraph("Python, Flask, PostgreSQL, pytest, GitHub, Render", sub),
    bullets([
        "Full-stack app live in production with bcrypt authentication, recurring transactions, monthly budget alerts, searchable history, CSV/PDF reports and dark mode.",
        "Wrote a <b>34-test pytest suite</b>; shipped <b>11 versioned releases</b> auto-deployed via GitHub to Render.",
    ]),
    row("FRAMES – Face Recognition Attendance", FRAMES_LINKS),
    Paragraph("Python, OpenCV, Dlib, SQL, pytest, Render", sub),
    bullets([
        "Real-time attendance pipeline with session-based auth and hashed passwords, backed by a <b>28-test pytest suite</b>.",
        "Added a benchmark script to measure the 92% accuracy and sub-200 ms latency; fixed the Render deployment by pinning Python 3.12.7 and installing a prebuilt dlib-bin wheel through a custom build.sh.",
    ]),
    row("IPL Cricket Data Analysis", IPL_LINKS),
    Paragraph("Python, Pandas, NumPy, Matplotlib", sub),
    bullets([
        "Exploratory analysis of 12 years of IPL data (500+ players, 8 teams, 60+ venues) with 15+ visualizations.",
    ]),
    *EDU,
]

# ── Data / ML ────────────────────────────────────────────────────────────────
DATA = [
    Paragraph("Arya Gupta", name),
    Paragraph("Python Developer | Data Analysis &amp; Computer Vision", title),
    *contact_lines("data/", "arya13819.github.io/data"),

    *head("Summary"),
    Paragraph(
        "Final-year B.Tech CSE student with hands-on experience in computer vision, SQL and exploratory data analysis. Built a face "
        "recognition system reaching 92% accuracy at under 200 ms, analysed 12 years of IPL data with 15+ visualizations, and "
        "automated SQL reporting pipelines in production during an ERP internship. Open to Data / ML roles and relocation.", body),

    *head("Key Highlights"),
    bullets([
        "<b>92% accuracy at under 200 ms</b> face recognition (OpenCV + Dlib), validated with a benchmark script.",
        "<b>12 years of IPL data</b> analysed: 500+ players, 8 teams, 60+ venues, 15+ visualizations.",
        "<b>35% faster</b> query processing and <b>50% fewer</b> data-entry errors through SQL optimization and data migration.",
        "Automated reporting: custom ERP reports and an operations dashboard with filters and number cards.",
    ]),

    *head("Technical Skills"),
    skills_table([
        ("Data &amp; ML:", "Pandas, NumPy, Matplotlib, OpenCV, Dlib, exploratory data analysis, data visualization"),
        ("Languages:", "Python, SQL, JavaScript, Shell Scripting"),
        ("Databases:", "PostgreSQL, MariaDB, MySQL, DBeaver"),
        ("Tools:", "Flask, pytest, GitHub, Linux, Postman, ERPNext/Frappe (custom reports)"),
    ]),

    *head("Experience"),
    *CYBER,
    bullets([
        "Built a real-time face recognition attendance system with OpenCV and Dlib, fully automating employee check-in.",
        "Optimized facial embedding algorithms to reach <b>92% accuracy at under 200 ms</b>, production-ready.",
        "Integrated the engine with SQL databases for automated attendance logging and live reporting.",
    ]),
    *CLASSIC,
    bullets([
        "Optimized SQL queries and automated reporting pipelines across the ERP, achieving <b>35% faster query processing</b>.",
        "Built custom reports and an operations dashboard with number cards and filters, including attendance reports for HR.",
        "Migrated legacy data, reducing data-entry errors by <b>50%</b>; integrated manufacturing workflows for real-time production tracking.",
    ]),

    *head("Projects"),
    row("FRAMES – Face Recognition Attendance", FRAMES_LINKS),
    Paragraph("Python, OpenCV, Dlib, SQL, pytest, Render", sub),
    bullets([
        "Rebuilt the system on a real face_recognition/Dlib + OpenCV pipeline with SQL-backed logging.",
        "Wrote a benchmark script (evaluate.py) to measure <b>92% accuracy</b> and sub-200 ms latency; added a 28-test pytest suite; deployed on Render.",
    ]),
    row("IPL Cricket Data Analysis", IPL_LINKS),
    Paragraph("Python, Pandas, NumPy, Matplotlib", sub),
    bullets([
        "EDA on 12 years of IPL data covering 500+ players, 8 teams and 60+ venues.",
        "Produced 15+ interactive visualizations on performance trends.",
        "Cleaned and aggregated the data with Pandas and NumPy; charted trends with Matplotlib.",
    ]),
    row("K2 – Kharcha Khabar (Expense Tracker)", K2_LINKS),
    Paragraph("Python, Flask, PostgreSQL, pytest", sub),
    bullets([
        "Live expense tracker with monthly budget alerts, searchable history and CSV/PDF reports; 34-test pytest suite, auto-deployed via GitHub to Render.",
    ]),
    *EDU,
    *head("Additional Information"),
    bullets([
        "Open to full-time Data / ML roles and relocation.",
        "Portfolio website designed and coded from scratch, hosted on GitHub Pages.",
    ]),
]

RESUMES = {
    "default": ("resume.pdf", "Arya Gupta - Resume", "Resume, Python / ERP / Data", DEFAULT),
    "swe": ("resume-swe.pdf", "Arya Gupta - Software Engineer", "Resume, Software Engineer", SWE),
    "data": ("resume-data_analyst.pdf", "Arya Gupta - Data / ML", "Resume, Data / ML", DATA),
    "erp": ("resume-erp.pdf", "Arya Gupta - ERP Developer", "Resume, ERPNext / Frappe Developer", ERP),
}


def build(key):
    fname, doc_title, subject, story = RESUMES[key]
    out = ROOT / fname
    doc = SimpleDocTemplate(str(out), pagesize=A4, leftMargin=36, rightMargin=36, topMargin=26, bottomMargin=22,
                            title=doc_title, author="Arya Gupta", subject=subject)
    doc.build(list(story))
    return out, doc.page


if __name__ == "__main__":
    import sys
    for key in sys.argv[1:] or RESUMES:
        out, pages = build(key)
        print(f"wrote {out.name}: {pages} page(s)")
