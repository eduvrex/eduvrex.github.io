# eduvrex.github.io

Source for my portfolio at <https://eduvrex.github.io>: one static HTML page, no build step.

- `index.html` holds the page and its styles.
- `assets/` holds screenshots of each project, taken from the real apps running on demo data.

To preview locally:

```bash
python3 -m http.server 4300 --directory .
```

## Design

Every project here answers one question. The page follows one rule: **color only marks the answer.**

- The shell (hero, about, contact) is black on white and has no color of its own.
- Each project gets one shape taken from its own work, one answer color, one display face and one ground. Everything else in its section is ink.
- Every section reads in the same order: name, question, answer, then the work.

| Project | Question | Shape | Answer color | Display face |
| --- | --- | --- | --- | --- |
| Personal OS | What should I be doing now? | A day, in blocks | Pink | Fraunces |
| Adaptive RIR | How much do I lift next? | A loaded bar | Orange | San Francisco |
| Kalshi BTC research | Can the price be trusted? | The calibration line | Blue | Chivo Mono |
| Pokémon pack simulator | What's in the pack? | Ten cards | Red | Bungee |
| Credit card ledger | When does it hit zero? | A staircase to zero | Teal | Libre Baskerville |

The graphics are computed, not drawn to look right. The weights follow the rules in Adaptive RIR's `PlanEngine.swift`, the price chart comes from the Kalshi calibration report, the pull rates are the ones in `packSimulator.ts`, and the payoff schedules are output from the ledger's own planner on its demo cards.

To add a project, find its question first, then the shape its work already has.
