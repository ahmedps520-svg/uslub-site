# Uslub Al-Umran website

The public website of Uslub Al-Umran Engineering Consultancy, served by GitHub Pages at https://www.uslub-sa.com/.

- **Website only.** The staff attendance system, the hub and Uslub Brain live in the `Uslub` repository and stay at
  `https://projects.mamar.site/Uslub/…`. They are separate on purpose: a custom domain moves a whole repository.
- **DNS** (at Future Dream Hosting): `www` is a CNAME to `ahmedps520-svg.github.io`. The main domain's A record stays on
  the hosting server, because the company's email uses it (the MX record points at `uslub-sa.com` itself).
- Plain HTML, CSS and JavaScript, no build step. Notes on the design, content sources and the assistant are in the
  `Uslub` repository's README. Bump `?v=` in `index.html` when `style.css` or `main.js` changes.
- The page still carries `noindex`. Remove that line once the domain is live and checked, so Google can list it.
