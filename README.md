# chery-winder.com Site Code

Source for www.chery-winder.com, the Chery-Winder family website. It's plain
static HTML, CSS and JavaScript with no build step: the files in this repo are
exactly what gets served.

This repo used to hold www.mhwinder.com. That site now lives on inside this one
as a historical record (see [Archive](#archive) below), and the commits from
before the switch are still in the git history.

## Layout

- `index.html` - Family landing page linking to each person's page
- `mike.html`, `steph.html`, `tobin.html`, `cassie.html` - Family member pages
- `javascript_index.html` - Index of the JavaScript and canvas experiments
- `javascript/` - Animated backgrounds and experiments
  - `javascript/canvas/` - The canvas programs from the old mhwinder.com
  - `javascript/vibes/` - Newer experiments
- `archive_index.html` - Index of old pages
- `archive/` - Old websites and pages, kept as they were
- `images/logos/`, `images/photos/` - Images
- `site_style.css` - Shared styles
- `404.html` - Custom 404 page (used by both DreamHost and GitHub Pages)
- `.htaccess` - Apache config: the 404 page, plus redirects that keep old
  mhwinder.com links working

## Archive

- `archive/mhwinder_2023_index.html` - The old mhwinder.com home page
- `archive/about_2021.html`, `about_2023.html`, `about_2026.html` - Bio pages
- `archive/chery-winder_resume_2023.pdf` - Resume linked from the old home page
- `archive/undergrad/` - Undergrad-era website and the UNH Wildlife Society site
- `archive/wedding_site_clean/` - Local copy of the WedSites wedding website
- `archive/lab_timer.html` - Lab final exam timer

## Deploying

The site is hosted on DreamHost.
