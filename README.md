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
  and areas are copied from it. The list of all projects was removed at the company's request (28 Dec 2026): it read as if
  those were the only ones. For the same reason the page shows no project totals.
- The wall's layout follows `data-n` on `#pjs` (how many cards are showing). Adding or removing a card means a new shape in `style.css`.
- Each card is an `<li class="pj">` in `index.html`. `data-pics` names its files in `assets/projects/`: `c1.webp` (up to 2000 px),
  `c1-s.webp` (1100 px), `c1-l.webp` / `c1-ll.webp` (the line drawing, small / full size), `c1-2.webp`… (more pictures).
  The viewer is filled from the card, so text is written once, in Arabic with `data-en` for English.
- To replace the PDF, keep the file name and update the page count and size written next to it, then remake the book's pages.

## Profile book (`#book`)

- The PDF as a book that turns page by page: `assets/book/01.webp` (2000 px, full screen) and `01-s.webp` (1000 px), one pair per
  PDF page. The page count is `BN` in `main.js` (section 9c) and `max` on `#bkRange`; the section tabs carry their page in `data-p`.
- It always opens from the right, in both languages, because the document is Arabic. Wide screens show two pages, phones and full screen one.
- The turning page is drawn on a canvas, not with CSS 3D, so it curls the same way in every browser.
