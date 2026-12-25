# MounTech Solution website

The website of MounTech Solution — Tech Consulting, Applied AI & Research, MounTech Academy and the MLDSN Nepal community.

The site is one file, `index.html` (HTML, CSS and vanilla JavaScript, no build step), plus `assets/` (design system styles, logo, home page picture) and the demos in `demo/citizenship/` and `demo/customs/`. The look and the writing rules are in [DESIGN.md](DESIGN.md). Serve the repository root with any static host (GitHub Pages, Netlify, Cloudflare Pages) or locally with `python3 -m http.server`; opened directly as a file, the page works but those demos do not.

## Pages

- **Home**
- **Tech Consulting** — eight consulting engagements, how an engagement runs, engagement models, sectors
- **Applied AI & Research** — demos for German medical bill extraction and customs papers (`#customs`); research on disaster management, Nepali speech-to-text, data centres and sovereign AI
- **Nepali documents** (`#documents`) — citizenship certificate demo, customer file check (prototype), what works today, pilots we want, and test results
- **Academy** — courses with 40-hour syllabi
- **Community** — MLDSN Nepal and the National Workshop on Machine Learning & Data Science
- **About** — vision, mission and executive team

The sample certificate, medical bill and shipment used in the demos are synthetic.

## Citizenship certificate demo

`demo/citizenship/` is copied from `browser/` in [nepali-citizenship-extraction](https://github.com/jparajuli/nepali-citizenship-extraction), where it is tested. Make changes there and copy them here. Photos are read in the visitor's browser; nothing is uploaded.

## Customs demo

`demo/customs/` shows recorded output of the trade compliance prototype, which is kept in a private repository. `results.json` is generated there with `python -m tcagents.export_web <path to results.json>`; don't edit it by hand. It holds results for invented shipments only, with no source code. The page uses the colours in `demo/citizenship/demo.css`.

## Courses and enrolment

Course information is kept in MounTech Academy (https://academy.mountech.com.np). The page reads it from `/api/public/courses`, and shows the lists written in `index.html` (`COURSES` and `DOMAIN`) if the academy cannot be reached. "Enrol" opens the course in the academy.
