# MounTech Solution website

The website of MounTech Solution — Tech Consulting, Applied AI & Research, MounTech Academy and the MLDSN Nepal community.

The whole site is a single self-contained file, `index.html` (HTML, CSS and vanilla JavaScript, no build step). Open it in a browser to view it locally, or serve the repository root with any static host (GitHub Pages, Netlify, Cloudflare Pages).

## Pages

- **Home**
- **Tech Consulting** — eight consulting engagements, how an engagement runs, engagement models, sectors
- **Applied AI & Research** — demos for Nepali citizenship certificate extraction, German medical bill extraction and HS code classification; research on disaster management, Nepali speech-to-text, data centres and sovereign AI
- **Academy** — courses with 40-hour syllabi
- **Community** — MLDSN Nepal and the National Workshop on Machine Learning & Data Science
- **About** — vision, mission and executive team

The sample certificate, medical bill and shipment used in the demos are synthetic.

## Courses and enrolment

Course information is kept in MounTech Academy (https://academy.mountech.com.np). The page reads it from `/api/public/courses`, and shows the lists written in `index.html` (`COURSES` and `DOMAIN`) if the academy cannot be reached. "Enrol" opens the course in the academy.
