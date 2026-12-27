# Arya Gupta: Portfolio

My portfolio website, live at **[arya13819.github.io](https://arya13819.github.io/)**.

I'm a Python and ERP developer based in Jaipur, India. The site has four versions, each designed for a different kind of role and paired with its own resume.

| Page | Focus | Design | Resume |
|---|---|---|---|
| [Home](https://arya13819.github.io/) | Overview of all my work | Scroll-driven page with an interactive 3D desk | [PDF](resume.pdf) |
| [/swe](https://arya13819.github.io/swe/) | Backend and software engineering | Code editor | [PDF](resume-swe.pdf) |
| [/data](https://arya13819.github.io/data/) | Data analysis and computer vision | BI dashboard | [PDF](resume-data_analyst.pdf) |
| [/erp](https://arya13819.github.io/erp/) | ERPNext / Frappe development | ERP desk with search and light/dark themes | [PDF](resume-erp.pdf) |

## Featured projects

- **K2 (Kharcha Khabar)**: expense tracker built with Flask and PostgreSQL. [Live](https://kharcha-khabhar-k2.onrender.com) · [Code](https://github.com/Arya13819/Kharcha-Khabhar-K2)
- **FRAMES**: face recognition attendance system built with OpenCV and Dlib. [Live demo](https://face-recognition-system-0z08.onrender.com/demo) · [Code](https://github.com/Arya13819/face-recognition-system)
- **IPL Data Analysis**: 12 years of IPL cricket data explored with Pandas and Matplotlib. [Code](https://github.com/Arya13819/ipl-data-analysis)

## Built with

- HTML, CSS and JavaScript modules, with no framework or build step
- [Three.js](https://threejs.org/) for the 3D desk and [Chart.js](https://www.chartjs.org/) for the dashboard charts
- Python and ReportLab to generate the resume PDFs
- GitHub Pages for hosting

The IPL explorer on the `/data` page uses sample data and is labelled that way on the page.

## Run locally

```bash
git clone https://github.com/Arya13819/Arya13819.github.io.git
cd Arya13819.github.io
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly won't work, because browsers block JavaScript modules on `file://` pages.

To rebuild the resumes:

```bash
python3 -m pip install reportlab==4.2.5
python3 tools/build_resumes.py
```

## Project structure

```
index.html            Home page
swe/ data/ erp/       One page per role
js/profiles.js        Main site content: experience, projects, skills
js/layout-*.js        Layout and behaviour of each page
js/scene.js           3D desk scene
css/                  Shared base styles and one theme per page
tools/                Resume generator
```

## Contact

[LinkedIn](https://linkedin.com/in/arya-gupta-067979256) · [GitHub](https://github.com/Arya13819) · [Portfolio](https://arya13819.github.io/)
