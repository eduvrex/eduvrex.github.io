# Eduardo Vázquez Rex

A static portfolio for GitHub Pages. Open `index.html` directly or start a local preview from this directory.

```sh
python3 -m http.server 4300 --bind 127.0.0.1
```

Visit http://127.0.0.1:4300. No build step or external scripts are required.

## Editing the site

- `index.html` contains the highlights, work history, project demonstrations, education and contact links. Each highlight links to a role by ID. Use the space-separated terms in each role’s `data-areas` to control the filters.
- `style.css` sets the Terrain layout and the themes for individual projects. Direct links to each demonstration work, including on a fresh page load. The original `#work` link leads to the project list.
- `site.js` runs experience navigation, filters, the mobile menu and demo interactions. The full work history remains readable without JavaScript.
- Replace `Eduardo-Vazquez-Rex-Resume.pdf` when roles or dates change. Both résumé links use this file.
- Space Grotesk, IBM Plex Mono, DM Sans and Newsreader are served locally with their OFL licenses in `assets/fonts/`.
- The Personal OS section shows an invented student's budgets. The monthly totals and screenshots come from the app's own spending screen running on that data.
- `Kalshi-Research-Memo.pdf` and `Credit-Card-Payoff-Model.xlsx` are linked from their sections. The model matches the ledger app: $600 a month clears the demo cards in 7 months with $258.29 in interest.
- The Kalshi section draws its two charts from the repo's published reports. Its simulation is a short version of `src/research/phantom-edge.js`, so change both together.
- The ledger section runs the payoff planner from the ledger's `app.js` on the app's demo cards. If the planner or the demo cards change, update `site.js` to match and retake `assets/credit-card-ledger.jpg` and `assets/credit-card-ledger-phone.jpg`.

## Flatirons

The landscape uses a [public-domain photograph of the Flatirons by Eamuscatuli](https://commons.wikimedia.org/wiki/File:Bouldercolorado.jpg), taken near Chautauqua Park in Boulder.

- `flatirons.js` stores the smoothed skyline and shading of the main rock faces. All the data is local.
- `terrain.js` lays curved rows of blue dots over the ridge and adjusts their spacing for smaller screens. A wave rolls across the landscape on load. Moving the pointer creates ripples, and clicking or tapping sends a larger wave across the dots.
- A slow wave continues between interactions. The pause button freezes the landscape. Animation stops offscreen and in background tabs, and reduced motion keeps the landscape still. `assets/terrain.webp` is the static fallback. `assets/card.png` is the social preview.
