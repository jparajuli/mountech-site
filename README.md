# MounTech Solution website

The website of MounTech Solution: technology consulting, applied AI, research, MounTech Academy and the MLDSN Nepal community. The look and the writing rules are in [DESIGN.md](DESIGN.md).

Built with [Astro](https://astro.build) as plain HTML pages. You need Node 22.

```bash
npm install
npm run dev
```

`npm run build` writes the site to `dist/`, and `npm test` then checks every page for accessibility, broken links, sideways scrolling and text under 14px (it needs Playwright). Vercel builds and publishes `main`; other branches get a preview.

| Where | What |
|---|---|
| `src/pages/` | One file per page |
| `src/site.js` | Navigation, contact topics, next event, social links |
| `src/data/` | Courses, school syllabus, professions |
| `src/layouts/`, `src/components/`, `src/styles/` | Shared page frame, pieces and styles |
| `src/pictures/` | Pictures, resized when the site is built |
| `public/demo/` | The demos, served as they are |
| `api/send.js` | Sends the contact form |

The certificate, medical bill, shop and shipments used in the demos are invented.

## Citizenship certificate demo

`public/demo/citizenship/` is copied from `browser/` in [nepali-citizenship-extraction](https://github.com/jparajuli/nepali-citizenship-extraction), where it is tested. Make changes there and copy them here. Photos are read in the visitor's browser; nothing is uploaded.

## Customs demo

`public/demo/customs/` shows recorded output of the trade compliance prototype, which is kept in a private repository. `results.json` is generated there with `python -m tcagents.export_web <path to results.json>`; don't edit it by hand. It holds results for invented shipments only, with no source code. The page uses the colours in `public/demo/citizenship/demo.css`.

## Courses and enrolment

Course information is kept in MounTech Academy (https://academy.mountech.com.np). The pages are built with the lists in `src/data/`, then update themselves from `/api/public/courses` when the academy can be reached. Enrolment happens in the academy.
