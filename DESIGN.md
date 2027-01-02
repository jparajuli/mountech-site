# MounTech design guide

The look of mountech.com.np: plain, exact and checkable. All styles are in one file, `src/styles/site.css`.

## Direction

White pages, one deep navy, serif headings and plenty of space. The home page opens on a real satellite view of the Everest region, then a picker that shows a real Academy programme for the visitor’s work. From naamii.org we took the generous spacing, short headlines, a calm single-colour identity and clear section breaks. We didn't take its red, blob shapes, notched cards or carousels.

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `--navy` | `#0f2c49` | same | Main button, lead project, footer |
| `--navy-2` | `#163d63` | same | Second navy surface |
| `--text` | `#101a26` | `#eef2f6` | Headings and strong text |
| `--sub` | `#3a4654` | `#c3ccd6` | Paragraphs |
| `--muted` | `#5b6673` | `#94a1af` | Labels |
| `--bg` | `#ffffff` | `#0b1622` | Page |
| `--bg3` | `#f5f6f4` | `#0f1c2a` | Alternate sections |
| `--rule` | `#dfe3e6` | `#22323f` | Lines and borders |
| `--accent` | `#1c734c` | `#6fcf9a` | The one accent, from the logo: current page, focus, "you can use this now" |
| `--flag` | `#8a5300` | `#f0b65a` | Only for something a person must check |

Navy matches MounTech Academy. Don't add other colours. The only gradient is the navy fade where the opening photo meets the text panel. Text is never drawn over the photo.

## Type

Seven sizes, `--t1` to `--t7`. Don't add others, and never go below 14px.

| Token | Size | Use |
|---|---|---|
| `--t1` | 14px | Labels, captions, status |
| `--t2` | 16px | Text, buttons, fields |
| `--t3` | 18px | Introductions, small headings |
| `--t4` | 22px | Row and card headings |
| `--t5` | 28 to 38px | Section titles |
| `--t6` | 34 to 52px | Page titles |
| `--t7` | 38 to 60px | Home page title |

The demos have a few sizes of their own, also 14px or more.

- **Headings:** Source Serif 4, weight 500.
- **Text and buttons:** IBM Plex Sans.
- **Codes only:** IBM Plex Mono, never for labels or decoration.
- **Nepali:** Noto Sans Devanagari, loaded only on pages with Nepali.

The fonts are served from our own site, not from Google.

## Space, lines and shape

- Content is up to 1240px wide, with side margins of 40px, or 20px on phones.
- Sections have 56 to 104px above and below (`--band`). Grid gaps are 20 to 32px (`--gap`).
- Corners are 8px on cards and 6px on buttons and fields.
- Cards have a 1px border and no shadow. The only shadow is on the record laid over the certificate.
- Prefer lines of text over cards. Use a card only for something that stands apart, such as a form or a demo.
- Touch targets are at least 44px.

## Movement

Nothing moves by itself. Pointing at a line of the record outlines the same line on the certificate.

## Home page order

1. **Opening:** the photo, what we offer, two buttons and the next event. The event hides itself once it is over.
2. **MounTech Academy:** the main product. The words in the picker are in `src/pages/index.astro`; hours and outcomes come from `src/data/professions.js`. Programmes marked `planned` there stay out of the picker.
3. **What else we do:** four lines, each linked to its page.
4. **Projects:** six pictures with the name only, each linked to the page that explains it.
5. **About:** a short paragraph.
6. **Contact.**

Each project appears once on a page. Details belong on the project's own page.

## Writing

- Say what a thing does, for whom, and how far along it is.
- Every project carries a status on its own page and on Applied AI, but not on the home page: Free early version, Demo, Prototype, Research or Delivered. A filled green dot means people can use it now for real work, so a demo never gets one.
- Say when a sample or value is invented, recorded or illustrative.
- No clients, numbers, awards or quotes that we can't show.
- A goal is a goal. Don't set it in large numbers that look like results.
- Sentence case. No slogans in headings, no small label above every heading, no “·” or “→” between words.

## When you change things

- The next event, navigation, contact topics and social links are in `src/site.js`. After an event its label changes to "Recent event" by itself.
- Each page sets its own contact topic with `topic` on `Base`.
- Old `/#consulting` style links are sent to the new addresses by a short script in `src/pages/index.astro`. Keep it.
- Run `npm run build` and `npm test` before you publish.

## Forecast dashboard

Lives in `public/demo/forecast` and opens at `/forecast`. Everything runs in the visitor's browser.

- `engine.js` holds the methods. Add new Dashain and Laxmi Puja dates to `FESTIVALS` each year, once announced.
- `text.js` holds every phrase in English and Nepali. `app.js` is the page, `charts.js` draws, `dash.css` styles.
- `data.json`: the shop and the hourly electricity demand are invented and must stay labelled as sample data. The real part is Kathmandu temperatures (NOAA GSOD, station 44454).
- `dengue.json`: reported cases by district and month, January 2022 to November 2024 (OpenDengue V1.3, CC BY 4.0). December 2024 is left out because its district data is incomplete. `dengue-engine.js` ranks districts, `dengue.js` draws the tab. Always call it a demonstration until current data is connected. `/forecast#dengue` opens the dashboard on that tab.
- The district map must show Nepal’s official 2020 boundary, with Limpiyadhura, Lipulekh and Kalapani in Darchula. Many public map files don’t. Licence in `MAP-LICENSE.txt`.
- Charts use two colours, blue for what happened and green for the forecast. Amber circles mark unusual days.

## Pictures

Every picture shows the real subject, or is a sample that says it is one. No stock photos, no generated scenes. If a picture could sit on any other company's site, leave it out.

| File in `src/pictures` | What it is | Source |
| --- | --- | --- |
| `karnali`, `karnali-wide` | Karnali river at Chisapani, 28 November 2025 | Copernicus Sentinel-2 |
| `imja`, `imja-wide`, `imja-tall` (phones) | Imja glacial lake, 17 December 2024 | Copernicus Sentinel-2 |
| `kulekhani` | Kulekhani hydropower reservoir, 25 November 2025 | Copernicus Sentinel-2 |
| `kathmandu`, `kathmandu-wide` | Kathmandu and Lalitpur, 17 December 2024 | Copernicus Sentinel-2 |
| `customs` | The papers of the "Phones and solar panels" sample in `public/demo/customs/results.json`; the amber marks are the differences the prototype recorded | Drawn from the sample |
| `certificate` | Sample certificate from the citizenship demo, invented person | `public/demo/citizenship/samples/tilted.jpg` |
| `sympsay` | Screens from SympSay's public page, with its sample notes | Screen capture |
| `speech` | Spectrogram of "meeting ma decision bhayo", synthetic voice | eSpeak NG |
| `dengue` | Reported dengue cases by district, September 2024 | Drawn from `public/demo/forecast/dengue.json` (OpenDengue, CC BY 4.0) |
| `sovereign` | The word Nepali, split into its written syllables | Type |

The footer skyline is the Himalaya from Nagarkot, worked out from Mapzen elevation tiles. The credits line in the footer must stay while these pictures are used.

Save new pictures in `src/pictures` as WebP. The build makes the smaller sizes. Show them with the `Pic` component, with alt text that says what is shown. Real photos of workshops, the team and the office are the best next addition.


## Page openings (added January 2027)
Inner pages open on the same navy as the home hero (`.open.dark`): white serif headline and lead on the left, and on the right a `.facts` panel holding the three or four things a reader most needs, each taken from that page's own text (timings, status, what it runs on). No pictures behind text. Legal pages and the 404 stay white. Inside pages, emphasis comes from the one accent: lead times and "You receive" in green, large green numerals on numbered steps, and one navy card for the promises a client can hold us to. Nothing else gets colour.
