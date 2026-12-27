# Uslub Al-Umran website

The public website of Uslub Al-Umran Engineering Consultancy, served by GitHub Pages at https://www.uslub-sa.com/.

- **Website only.** The staff attendance system, the hub and Uslub Brain live in the `Uslub` repository and stay at
  `https://projects.mamar.site/Uslub/…`. They are separate on purpose: a custom domain moves a whole repository.
- **DNS** (at Future Dream Hosting): `www` is a CNAME to `ahmedps520-svg.github.io`. The main domain's A record stays on
  the hosting server, because the company's email uses it (the MX record points at `uslub-sa.com` itself).
- Plain HTML, CSS and JavaScript, no build step. Notes on the design, content sources and the assistant are in the
  `Uslub` repository's README. Bump `?v=` in `index.html` when `style.css` or `main.js` changes.
- The page still carries `noindex`. Remove that line once the domain is live and checked, so Google can list it.

## Project album (`#projects`)

- 17 designs chosen from the company portfolio (`assets/uslub-portfolio.pdf`, 77 pages at 3840x2160, 90 MB; the company's full-quality
  file, linearized so page one opens early; GitHub refuses files over 100 MB). Names, places
  and areas are copied from it; the register under the album lists all 57 projects in it (three unnamed villa designs on
  page 58 and the interior pictures on pages 59 to 61 are not counted).
- Each card is an `<li class="pj">` in `index.html`. `data-pics` names its files in `assets/projects/`: `c1.webp` (up to 2000 px),
  `c1-s.webp` (1100 px), `c1-l.webp` / `c1-ll.webp` (the line drawing, small / full size), `c1-2.webp`… (more pictures).
  The viewer is filled from the card, so text is written once, in Arabic with `data-en` for English.
- To replace the PDF, keep the file name and update the page count and size written next to it.
