# Eduardo Vázquez Rex

The source for [eduvrex.github.io](https://eduvrex.github.io/), my portfolio. It shows my work history, studies of markets and policy with the answer stated first, and two tools, as a static site on GitHub Pages. Claude, an AI assistant, wrote the site’s code and drafted much of its text. Each project page says which parts were mine.

## Run it locally

Open `index.html` directly or start a local preview from this directory.

```sh
python3 -m http.server 4300 --bind 127.0.0.1
```

Visit http://127.0.0.1:4300. No build step or external scripts are required.

## Editing the site

- The page order is hero, job highlights, research, all roles, about, contact. The job highlights open the matching role further down. The research list shows each study's answer on its tile; if a study's headline number changes, update its tile in `index.html` as well as its page.
- A link can name its audience: `?for=energy`, `?for=real-estate`, `?for=markets` or `?for=policy` (also `consulting`, `finance`, `trading`, `housing`, `economics`) puts the two closest studies first and adds a one-line pointer above them. The lists are at the end of `site.js`. Without the parameter the page is unchanged.
- "Memos and models to download" links the same files as the project pages. Add a row there when a study gains a memo or a workbook.
- The Kalshi page's last block, on the cross-crypto thesis, takes its figures from `reports/cross-crypto-2026-12-22.md` in `kalshi-btc-research`, including the correction at the top of that report.
- `404.html` is the not-found page GitHub Pages serves.
- `index.html` contains the highlights, work history, project demonstrations, education and contact links. Each highlight links to a role by ID. Use the space-separated terms in each role’s `data-areas` to control the filters.
- `style.css` sets the Terrain layout and the themes for individual projects. Direct links to each demonstration work, including on a fresh page load. The original `#work` link leads to the project list.
- `site.js` runs experience navigation, filters, the mobile menu and demo interactions. The full work history remains readable without JavaScript.
- Replace `Eduardo-Vazquez-Rex-Resume.pdf` when roles or dates change. Both résumé links use this file.
- Space Grotesk, IBM Plex Mono, DM Sans and Newsreader are served locally with their OFL licenses in `assets/fonts/`.
- The Personal OS section shows an invented student's budgets. The monthly totals and screenshots come from the app's own spending screen running on that data.
- `Kalshi-Research-Memo.pdf` and `Credit-Card-Payoff-Model.xlsx` are linked from their sections. The model matches the ledger app: $600 a month clears the demo cards in 7 months with $258.29 in interest.
- The battery section uses the yearly dollars per kilowatt from `battery_model.xlsx` and repeats its 20-year math in `site.js`. If the workbook changes, update both. `NYC-Battery-Memo.pdf` is the one-page write-up.
- The broker fee section draws its chart from the study's monthly table, stored in the chart's `data-rows`. The four comparisons in `site.js` match `Broker-Fee-Law-Memo.pdf`. Rents come from the [Zillow Observed Rent Index](https://www.zillow.com/research/data/), which asks for credit wherever it is used.
- The lithium section uses Landsat photos (courtesy of the U.S. Geological Survey) and overlays of the ponds counted as wet, in `assets/lithium-*.webp`. Its yearly figures in `site.js` and the two strips of wrong-date tests come from the study's saved results. `Lithium-Ponds-Memo.pdf` is the one-page write-up.
- The reforestation credits section summarizes `Reforestation-Credit-Audit-Proposal.pdf`, a proposal with no results yet. Its three percentages are the published figures the proposal cites, and the five projects in its picker are invented.
- The Kalshi section draws its two charts from the repo's published reports. Its simulation is a short version of `src/research/phantom-edge.js`, so change both together.
- The ledger section runs the payoff planner from the ledger's `app.js` on the app's demo cards. If the planner or the demo cards change, update `site.js` to match and retake `assets/credit-card-ledger.jpg` and `assets/credit-card-ledger-phone.jpg`.

## Flatirons

The landscape uses a [public-domain photograph of the Flatirons by Eamuscatuli](https://commons.wikimedia.org/wiki/File:Bouldercolorado.jpg), taken near Chautauqua Park in Boulder.

- `flatirons.js` stores the smoothed skyline and shading of the main rock faces. All the data is local.
- `terrain.js` lays curved rows of blue dots over the ridge and adjusts their spacing for smaller screens. A wave rolls across the landscape on load. Moving the pointer creates ripples, and clicking or tapping sends a larger wave across the dots.
- A slow wave continues between interactions. The pause button freezes the landscape. Animation stops offscreen and in background tabs, and reduced motion keeps the landscape still. `assets/terrain.webp` is the static fallback. `assets/card.png` is the social preview.
