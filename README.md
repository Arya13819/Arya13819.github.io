# Arya Gupta: Portfolio

My portfolio website, live at **[arya13819.github.io](https://arya13819.github.io/)**.

I'm a Python and ERP developer based in Jaipur, India. The site covers my experience, projects and skills, with an interactive 3D desk on the home page.

[Download my resume (PDF)](resume.pdf)

## Featured projects

- **K2 (Kharcha Khabar)**: expense tracker built with Flask and PostgreSQL. [Live](https://kharcha-khabhar-k2.onrender.com) · [Code](https://github.com/Arya13819/Kharcha-Khabhar-K2)
- **FRAMES**: face recognition attendance system built with OpenCV and Dlib. [Live demo](https://face-recognition-system-0z08.onrender.com/demo) · [Code](https://github.com/Arya13819/face-recognition-system)
- **IPL Data Analysis**: 12 years of IPL cricket data explored with Pandas and Matplotlib. [Code](https://github.com/Arya13819/ipl-data-analysis)

## Built with

- HTML, CSS and JavaScript modules, with no framework or build step
- [Three.js](https://threejs.org/) for the 3D desk
- Python and ReportLab to generate the resume PDF
- GitHub Pages for hosting

## Run locally

```bash
git clone https://github.com/Arya13819/Arya13819.github.io.git
cd Arya13819.github.io
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly won't work, because browsers block JavaScript modules on `file://` pages.

To rebuild the resume:

```bash
python3 -m pip install reportlab==4.2.5
python3 tools/build_resumes.py default
```

## Project structure

```
index.html        Home page
js/profiles.js    Site content: experience, projects, skills
js/scene.js       3D desk scene
css/              Styles
tools/            Resume generator
```

## Contact

[LinkedIn](https://linkedin.com/in/arya-gupta-067979256) · [GitHub](https://github.com/Arya13819) · [Portfolio](https://arya13819.github.io/)
