# MounTech design guide

The look of mountech.com.np: plain, exact and checkable. Styles are in `assets/site.css`, loaded after the older page styles in `index.html`.

## Direction

White pages, one deep navy, serif headings and plenty of space. The picture on the home page is a real piece of work: a sample certificate, the record read from it, and the one value a person still has to check. From naamii.org we took the generous spacing, short headlines, a calm single-colour identity and clear section breaks. We didn't take its red, blob shapes, notched cards or carousels.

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

Navy matches MounTech Academy. Don't add other colours or gradients.

## Type

- **Headings:** Source Serif 4, weight 500. Page titles 35 to 60px, section titles 28 to 40px.
- **Text and buttons:** IBM Plex Sans. Body text is 16px; intros are 17px.
- **Codes only:** IBM Plex Mono, for HS codes and pipeline steps, never for labels or decoration.
- **Nepali:** Noto Sans Devanagari.

## Space, lines and shape

- Content is up to 1240px wide, with side margins of 40px, or 20px on phones.
- Sections have 64 to 112px above and below (`--band`). Grid gaps are 20 to 32px (`--gap`).
- Corners are 8px on cards and 6px on buttons and fields.
- Cards have a 1px border and no shadow. The only shadow is on the record laid over the certificate.
- Breakpoints are 980px (tablet) and 640px (phone). Touch targets are at least 44px.

## Movement

Sections fade up 12px once. Arrows move 4px and borders darken on hover. Pointing at a line of the record outlines the same line on the certificate. All movement stops when the visitor's device asks for less motion, and content shows without JavaScript.

## Home page order

1. **Header:** five links and one button, Contact us.
2. **Opening:** what we do, two buttons, three examples.
3. **What we do:** consulting, enterprise AI, trade compliance, research and speech, Academy.
4. **Selected work:** customs prototype first, then six projects, each with its status, the problem and what it does.
5. **Research and community:** four research topics, MLDSN Nepal and the next event.
6. **Academy:** five programmes.
7. **About:** who we are, how we work, the team.
8. **Contact and footer.**

## Writing

- Say what a thing does, for whom, and how far along it is.
- Every project carries a status: Works today, Free early version, Demo, Prototype, Research or Delivered. A filled green dot means people can use it now.
- Say when a sample or value is invented, recorded or illustrative.
- No clients, numbers, awards or quotes that we can't show.
- Sentence case. No slogans in headings.

## When you change things

- Edit the next event on both Home (`#nextEvent`, with its `data-start`) and Community.
- Page links are `#consulting`, `#research`, `#documents`, `#forecast`, `#customs`, `#academy`, `#community` and `#about`. Add `data-jump="section-id"` to open a page at a section, or `data-pillar` for an Academy programme.

## Forecast dashboard

Lives in `demo/forecast` and opens at `#forecast`. Everything runs in the visitor's browser.

- `engine.js` holds the methods. Add new Dashain and Laxmi Puja dates to `FESTIVALS` each year, once announced.
- `text.js` holds every phrase in English and Nepali. `app.js` is the page, `charts.js` draws, `dash.css` styles.
- `data.json`: the shop and the hourly electricity demand are invented and must stay labelled as sample data. The real part is Kathmandu temperatures (NOAA GSOD, station 44454).
- `dengue.json`: reported cases by district and month, January 2022 to November 2024 (OpenDengue V1.3, CC BY 4.0). December 2024 is left out because its district data is incomplete. `dengue-engine.js` ranks districts, `dengue.js` draws the tab. Always call it a demonstration until current data is connected. A link with `data-dash="dengue"` opens the dashboard on that tab.
- The district map must show Nepal’s official 2020 boundary, with Limpiyadhura, Lipulekh and Kalapani in Darchula. Many public map files don’t. Licence in `MAP-LICENSE.txt`.
- Charts use two colours, blue for what happened and green for the forecast. Amber circles mark unusual days.

## Pictures

Every picture shows the real subject, or is a sample that says it is one. No stock photos, no generated scenes. If a picture could sit on any other company's site, leave it out.

| File in `assets/pictures` | What it is | Source |
| --- | --- | --- |
| `karnali`, `karnali-wide` | Karnali river at Chisapani, 28 November 2025 | Copernicus Sentinel-2 |
| `imja`, `imja-wide` | Imja glacial lake, 17 December 2024 | Copernicus Sentinel-2 |
| `kulekhani` | Kulekhani hydropower reservoir, 25 November 2025 | Copernicus Sentinel-2 |
| `kathmandu`, `kathmandu-wide` | Kathmandu and Lalitpur, 17 December 2024 | Copernicus Sentinel-2 |
| `customs` | The papers of the "Phones and solar panels" sample in `demo/customs/results.json`; the amber marks are the differences the prototype recorded | Drawn from the sample |
| `certificate` | Sample certificate from the citizenship demo, invented person | `demo/citizenship/samples/tilted.jpg` |
| `bill` | The sample German bill on the research page, invented patient | Drawn from the sample |
| `sympsay` | Screens from SympSay's public page, with its sample notes | Screen capture |
| `speech` | Spectrogram of "meeting ma decision bhayo", synthetic voice | eSpeak NG |
| `dengue` | Reported dengue cases by district, September 2024 | Drawn from `demo/forecast/dengue.json` (OpenDengue, CC BY 4.0) |
| `sovereign` | The word Nepali, split into its written syllables | Type |

The footer skyline is the Himalaya from Nagarkot, worked out from Mapzen elevation tiles. The credits line in the footer must stay while these pictures are used.

Save new pictures as WebP, 960 by 600 for cards, with alt text that says what is shown. Real photos of workshops, the team and the office are the best next addition.
