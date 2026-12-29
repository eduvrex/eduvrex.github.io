// Keep the entire history in the HTML, including when scripts are disabled.
const filters = document.querySelector('.filters');
const historyPanel = document.getElementById('roles');
const roles = [...historyPanel.querySelectorAll('details')];
const closeRoles = document.querySelector('.close-roles');
const allRoles = document.getElementById('see-roles');
filters.hidden = closeRoles.hidden = false;

function filterRoles(area) {
  filters.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', item.dataset.filter === area));
  for (const role of roles) {
    role.hidden = area !== 'all' && !role.dataset.areas.split(' ').includes(area);
  }
  document.getElementById('count').textContent = roles.filter(role => !role.hidden).length + ' roles shown';
}

filters.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) filterRoles(button.dataset.filter);
});

function showHistory(hash) {
  const selected = roles.find(role => '#' + role.id === hash);
  if (selected || hash === '#roles') {
    historyPanel.hidden = false;
    filterRoles('all');
    if (selected) selected.open = true;
  } else if (hash === '#experience' || hash === '#top' || !hash) {
    historyPanel.hidden = true;
  }
}

// Reveal the anchor before the browser scrolls to it. Direct links and Back
// work even when a previous visit left a filter active.
historyPanel.hidden = true;
showHistory(location.hash);
window.addEventListener('hashchange', () => showHistory(location.hash));
// A link to one project can load at the top of the page, because the smooth scroll gets cut off.
window.addEventListener('load', () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target && scrollY < 2) target.scrollIntoView({behavior: 'instant'});
});
for (const link of [allRoles, closeRoles, ...document.querySelectorAll('.highlights a')]) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    showHistory(link.hash);
    if (link === closeRoles) allRoles.focus({preventScroll:true});
  });
}

const menu = document.querySelector('.menu');
const nav = menu.closest('nav');
menu.hidden = false;
function setMenu(open) {
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('expanded', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('expanded')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
nav.addEventListener('focusout', event => {
  if (event.relatedTarget && !nav.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('expanded')) {
    setMenu(false);
    menu.focus();
  }
});


const $ = id => document.getElementById(id);
const money = n => n.toLocaleString("en-US", {style: "currency", currency: "USD"});

/* Personal OS: monthly totals from the app's own spending code, run on an invented student. */
{
  const budgets = [860, 220, 140, 60, 50, 40];
  const months = {
    oct: [1360, [846, 210, 177, 55, 36, 35]],
    nov: [1334, [854, 212, 122, 54, 82, 10]],
    dec: [1235, [854, 165, 98, 57, 37, 24]]
  };
  const rows = [...document.querySelectorAll("#budgets .b")];
  const show = month => {
    const [total, spent] = months[month], over = [];
    rows.forEach((row, i) => {
      const extra = spent[i] - budgets[i], name = row.querySelector("dt").textContent;
      if (extra > 0) over.push(`$${extra} over on ${name.toLowerCase()}`);
      row.classList.toggle("over", extra > 0);
      row.querySelector("i").style.setProperty("--used", `${(spent[i] / budgets[i] * 100).toFixed(1)}%`);
      row.querySelector("b").textContent = `$${spent[i]} of $${budgets[i]}`;
    });
    $("os-answer").textContent = over.length ? "Not quite." : month === "dec" ? "Yes, so far." : "Yes.";
    $("os-note").textContent = (month === "dec" ? `$${total.toLocaleString("en-US")} spent by December 22. ` : `$${total.toLocaleString("en-US")} spent, inside the total, but `) + (over.length ? `${over.join(" and ")}.` : "Every category is under its budget.");
  };
  $("os-pick").addEventListener("change", e => show(e.target.value));
  show(document.querySelector("[name=month]:checked").value);
}

/* Kalshi: read a dot. */
{
  const dots = [...document.querySelectorAll(".kx .dot")], first = $("kx-read").textContent, svg = document.querySelector(".kx .plot svg");
  const read = e => {
    const box = svg.getBoundingClientRect(), view = svg.viewBox.baseVal, x = view.x + (e.clientX - box.left) / box.width * view.width;
    const near = dots.reduce((a, b) => Math.abs(b.cx.baseVal.value - x) < Math.abs(a.cx.baseVal.value - x) ? b : a);
    dots.forEach(d => d.classList.toggle("on", d === near));
    $("kx-read").textContent = near.dataset.t;
  };
  svg.addEventListener("pointermove", read);
  svg.addEventListener("pointerdown", read);
  svg.addEventListener("pointerleave", () => { dots.forEach(d => d.classList.remove("on")); $("kx-read").textContent = first; });
}

/* Kalshi: what the dipped contracts cost, measured three ways. Figures from the two published reports. */
{
  const views = {
    average: [4.8, "Looks 1.9 points too cheap.", "This averages the midpoint between bid and ask over every minute the contract was cheap. The gap is 4.7 standard errors wide, which is hard to call luck."],
    first: [6.8, "Priced about right.", "This is the midpoint at the first cheap quote. It’s almost exactly what the contracts were worth, but nobody can count on buying at a midpoint."],
    costs: [7.4, "Buying them loses 10%.", "This is the next minute’s asking price plus Kalshi’s fee, for an order of 100. For every dollar put in, about 90 cents came back."]
  };
  const X = c => Math.round((c - 4.15) * 140), worth = X(6.7), svg = $("kx-ruler");
  const show = view => {
    const [cost, verdict, why] = views[view], near = Math.abs(X(cost) - worth) < 20;
    svg.querySelector(".cost").style.transform = `translateX(${X(cost)}px)`;
    svg.querySelector(".miss").setAttribute("d", `M${X(cost)} 74H${worth}`);
    const label = svg.querySelector(".cost text");
    label.textContent = `Cost ${cost}¢`;
    label.setAttribute("text-anchor", cost > 6.7 ? "start" : "middle");
    label.setAttribute("x", near ? 2 : cost > 6.7 ? -8 : 0);
    svg.setAttribute("aria-label", `They cost ${cost} cents and were worth 6.7 cents.`);
    $("kx-verdict").textContent = verdict;
    $("kx-why").textContent = why;
  };
  $("kx-price").addEventListener("change", e => show(e.target.value));
  show(document.querySelector("[name=price]:checked").value);
}

/* Kalshi: the repo's phantom-edge demo. Every price is the true chance, so no test should find an edge. */
{
  const DIPS = 2830, RUNS = 10, tally = {runs: 0, average: 0, first: 0};
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const chance = z => { const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + .3275911 * x), tail = (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x) / 2; return z > 0 ? 1 - tail : tail; };
  const run = () => {
    let dips = 0, won = 0, averages = 0, gain = 0, squares = 0;
    while (dips < DIPS) {
      let move = 0, first = 0, sum = 0, n = 0;
      for (let left = 14; left > 0; left--) {
        move += gauss();
        if (left > 5 || left < 2) continue;
        const price = chance(move / Math.sqrt(left));
        if (price <= .15) { first ||= price; sum += price; n++; }
      }
      move += gauss();
      if (!n) continue;
      const y = move > 0 ? 1 : 0;
      dips++; won += y; averages += sum / n; gain += y - first; squares += (y - first) ** 2;
    }
    const quoted = averages / dips, mean = gain / dips;
    return {average: (won / dips - quoted) / Math.sqrt(quoted * (1 - quoted) / dips), first: mean / Math.sqrt((squares - dips * mean * mean) / (dips - 1) / dips)};
  };
  const tests = ["average", "first"];
  // One run per step, so the squares fill in and the page stays responsive.
  const simulate = () => {
    const button = $("kx-run");
    if (button.disabled) return;
    if (tally.runs >= 40) {
      tally.runs = tally.average = tally.first = 0;
      for (const test of tests) $("kx-" + test).textContent = "";
    }
    const goal = tally.runs + RUNS;
    button.disabled = true;
    const step = () => {
      const z = run();
      tally.runs++;
      for (const test of tests) {
        const claimed = z[test] > 1.96, mark = document.createElement("i");
        tally[test] += claimed;
        mark.classList.toggle("on", claimed);
        $("kx-" + test).append(mark);
        $(`kx-${test}-n`).textContent = `Claimed an edge in ${tally[test]} of ${tally.runs} runs`;
      }
      if (tally.runs < goal) return setTimeout(step, 40);
      button.disabled = false;
      button.textContent = tally.runs >= 40 ? "Start over" : "Simulate 10 more";
      $("kx-said").textContent = `Edges claimed in ${tally.runs} runs: ${tally.average} by the average-price test, ${tally.first} by the first-price test.`;
    };
    step();
  };
  $("kx-fair").hidden = false;
  // Run once when the panel comes into view.
  new IntersectionObserver((entries, seen) => {
    if (entries.some(entry => entry.isIntersecting)) { seen.disconnect(); simulate(); }
  }, {threshold: .4}).observe($("kx-fair"));
  $("kx-run").addEventListener("click", simulate);
}

/* Battery: yearly dollars per kilowatt from battery_model.xlsx, priced over 20 years the way the workbook does it. */
{
  const GROWTH = 1.0212, RETURN = 1.1049, YEARS = 20;
  const worth = GROWTH * (1 - (GROWTH / RETURN) ** YEARS) / (RETURN - GROWTH);
  const places = {
    city: {built: 2006.29, upkeep: 75.55, real: 111.964, perfect: 116.172, best: 208.447},
    west: {built: 1337.848, upkeep: 37.14, real: 51.241, perfect: 57.465, best: 106.664}
  };
  const why = {
    real: "This is the average for each kilowatt from May 2021 to April 2026.",
    perfect: "This is with every price known in advance, which nobody has.",
    best: "This assumes the latest year’s high payments last 20 years, with the higher trading income NYISO’s consultants modeled."
  };
  const show = () => {
    const place = places[document.querySelector("[name=place]:checked").value], which = document.querySelector("[name=case]:checked").value;
    const earned = place[which], needed = place.built / worth + place.upkeep, share = earned / needed * 100;
    const lost = place.built - (earned - place.upkeep) * worth;
    const dollars = n => "$" + Math.round(n).toLocaleString("en-US");
    $("bt-cell").style.setProperty("--got", share.toFixed(1) + "%");
    $("bt-cell").setAttribute("aria-label", `A battery ${Math.round(share)}% full: it earned ${dollars(earned)} a year and needed ${dollars(needed)}.`);
    $("bt-earned").textContent = dollars(earned);
    $("bt-needed").textContent = dollars(needed);
    $("bt-answer").textContent = which === "real" ? `No. It got ${Math.round(share)}% of the way.` : `Still no. ${Math.round(share)}% of the way.`;
    $("bt-note").textContent = `${why[which]} Building it would ${which === "real" ? "have lost" : "still lose"} ${dollars(lost)} per kilowatt in today’s money.`;
  };
  for (const id of ["bt-place", "bt-case"]) $(id).addEventListener("change", show);
  show();
}

/* Broker fee law: read a month off the chart. */
{
  const svg = $("rl-chart"), rows = svg.dataset.rows.split(" ").map(row => row.split(",")), first = $("rl-read").textContent, line = svg.querySelector(".at");
  const read = e => {
    const box = svg.getBoundingClientRect(), x = (e.clientX - box.left) / box.width * 612;
    const i = Math.min(rows.length - 1, Math.max(0, Math.round((x - 44) / 560 * (rows.length - 1))));
    const month = new Date(2023, 5 + i).toLocaleDateString("en-US", {month: "long", year: "numeric"}), at = 44 + i * 560 / (rows.length - 1);
    line.setAttribute("d", `M${at} 8V330`);
    line.setAttribute("visibility", "visible");
    $("rl-read").textContent = `${month}: up ${rows[i][0]}% on the year in New York, ${rows[i][1]}% nearby.`;
  };
  svg.addEventListener("pointermove", read);
  svg.addEventListener("pointerdown", read);
  svg.addEventListener("pointerleave", () => { line.setAttribute("visibility", "hidden"); $("rl-read").textContent = first; });
}

/* Broker fee law: the same question against four comparisons, in percent. Figures from the memo. */
{
  const views = {
    near: [2.7, [-.2, 5.7], "No effect is still possible.", "The 95% range runs from −0.2% to +5.7%. The rule for a yes needed all of it above zero."],
    close: [2.8, [.7, 5], "This one alone says yes.", "The whole range is above zero, +0.7% to +5.0%. But the rule also needed the big-city check to agree, and it didn’t."],
    trend: [2.2, [-2.4, 7.1], "Now it’s much less certain.", "New York’s rents were already speeding up compared with its neighbors’ before the law. Accounting for that widens the range to −2.4% to +7.1%."],
    mix: [1.7, null, "It showed this before the law, too.", "A blend of big U.S. cities tracked New York’s rents closely until the law. But on two arbitrary start dates before it, the same check gave +1.7% and +1.9%."]
  };
  const X = p => 190 + p * 43.3, svg = $("rl-ruler"), sign = p => (p < 0 ? "−" : "+") + Math.abs(p).toFixed(1) + "%";
  const show = view => {
    const [rise, range, verdict, reason] = views[view];
    svg.querySelector(".est").style.transform = `translateX(${X(rise)}px)`;
    svg.querySelector(".est text").textContent = sign(rise);
    svg.querySelector(".range").setAttribute("d", range ? `M${X(range[0])} 70H${X(range[1])}` : "");
    svg.setAttribute("aria-label", `${sign(rise)}` + (range ? `, with a range from ${sign(range[0])} to ${sign(range[1])}.` : "."));
    $("rl-verdict").textContent = verdict;
    $("rl-why").textContent = reason;
  };
  $("rl-pick").addEventListener("change", e => show(e.target.value));
  show(document.querySelector("[name=versus]:checked").value);
}

/* Reforestation credits: how a ratio and its range turn into a verdict. The five projects are invented. */
{
  const views = {
    a: [1.6, [.9, 2.4], "Too uncertain to assess.", "The best guess is above 1, but the range from 0.9 to 2.4 is wide and includes 1. That doesn’t prove a problem, and it doesn’t back up the credits either."],
    b: [2.4, [1.5, 3.4], "Credits exceed the growth seen.", "The whole range, 1.5 to 3.4, is above 1. The project was credited for more carbon than its trees can be shown to have stored."],
    c: [.6, [.4, .9], "Credits below the growth seen.", "The whole range, 0.4 to 0.9, is below 1. That may come from normal deductions instead of a mistake."],
    d: [1, [.9, 1.1], "Close agreement.", "The whole range, 0.9 to 1.1, sits close to 1. The satellites back up the credits."],
    e: [null, null, "Not yet auditable.", "Trees under about five meters are hard to tell from shrubs from space. A project too young to measure gets no ratio instead of a guess."]
  };
  const X = r => 20 + r * 130, svg = $("cr-ruler");
  const show = view => {
    const [ratio, range, verdict, reason] = views[view], est = svg.querySelector(".est");
    est.style.visibility = ratio ? "visible" : "hidden";
    if (ratio) {
      est.style.transform = `translateX(${X(ratio)}px)`;
      est.querySelector("text").textContent = ratio.toFixed(1);
    }
    svg.querySelector(".range").setAttribute("d", range ? `M${X(range[0])} 70H${X(range[1])}` : "");
    svg.setAttribute("aria-label", range ? `Ratio ${ratio.toFixed(1)}, with a range from ${range[0].toFixed(1)} to ${range[1].toFixed(1)}.` : "No ratio.");
    $("cr-verdict").textContent = verdict;
    $("cr-why").textContent = reason;
  };
  $("cr-pick").addEventListener("change", e => show(e.target.value));
  show(document.querySelector("[name=credit]:checked").value);
}

/* Lithium: pick a year, and see which ponds counted as wet. Yearly averages from the study's monthly tables. */
{
  const years = {"2007": [16.7, 41.1], "2015": [33.9, 49.6], "2025": [26.3, 219.5]}, most = [0, 1].map(i => Math.max(...Object.values(years).map(v => v[i])));
  const show = () => {
    const year = document.querySelector("[name=liyear]:checked").value, [ponds, exports] = years[year], wet = $("li-wet").checked;
    for (const shot of $("li-shots").children) { shot.hidden = shot.dataset.year !== year; shot.querySelector(".wet").hidden = !wet; }
    document.querySelectorAll("#li-bars .yr").forEach(e => e.textContent = year);
    $("li-ponds").textContent = `${Math.round(ponds)} km²`;
    $("li-exports").textContent = `${Math.round(exports)},000 tonnes`;
    document.querySelectorAll("#li-bars i").forEach((bar, i) => bar.style.setProperty("--w", `${(years[year][i] / most[i] * 100).toFixed(0)}%`));
  };
  $("li-year").addEventListener("change", show);
  $("li-wet").addEventListener("change", show);
  show();
}

/* Ledger: the planner from the ledger's app.js on its demo cards, in the three orders it compares. */
{
  const START = [[2400, 22, 80, 6000], [900, 19, 35, 4000], [450, 28, 25, 1000]], MINIMUM = 140;
  const cent = n => Math.round(n * 100) / 100;
  const payoff = (budget, order) => {
    const cards = START.map(([owed, rate, minimum, limit]) => ({owed, rate, minimum, limit}));
    const used = c => c.owed / c.limit, total = () => cent(cards.reduce((s, c) => s + c.owed, 0));
    const byRate = (a, b) => b.rate - a.rate, byUse = (a, b) => used(b) - used(a) || b.rate - a.rate;
    const steps = [total()];
    let interest = 0, left;
    const pay = (c, amount) => { const p = Math.min(cent(amount), c.owed, left); if (p > .005) { c.owed = cent(c.owed - p); left = cent(left - p); } };
    while (steps.at(-1) > .005) {
      for (const c of cards) { const i = Math.round(Math.round(c.owed * 100) * c.rate / 1200 + 1e-7) / 100; interest += i; c.owed = cent(c.owed + i); }
      left = budget;
      for (const c of [...cards].sort(byRate)) pay(c, c.minimum);
      if (order !== "rate") for (const cap of [.9, .7, .5, .3]) {
        for (const c of cards.filter(c => used(c) > cap + .0001).sort((a, b) => used(b) - used(a) || b.rate - a.rate)) pay(c, c.owed - c.limit * cap);
      }
      for (const c of cards.filter(c => c.owed > 0).sort(order === "use" ? byUse : byRate)) pay(c, c.owed);
      steps.push(total());
    }
    return {steps, months: steps.length - 1, interest: cent(interest)};
  };
  const time = m => [[Math.floor(m / 12), "year"], [m % 12, "month"]].filter(([n]) => n).map(([n, unit]) => `${n} ${unit}${n > 1 ? "s" : ""}`).join(" ");
  const slow = payoff(MINIMUM, "rate"), SPAN = slow.months;
  const X = m => (m / SPAN * 800).toFixed(1), Y = b => (320 - b / 3750 * 286).toFixed(1);
  const stairs = steps => `M0 ${Y(steps[0])}` + steps.slice(1).map((b, i) => `H${X(i + 1)}V${Y(b)}`).join("");
  const show = () => {
    const budget = +$("cc-pay").value, plan = payoff(budget, "rate"), n = plan.months, atMinimum = budget === MINIMUM;
    const costs = ["rate", "mixed", "use"].map(order => payoff(budget, order).interest);
    const wide = n > 15;
    $("cc-pay").setAttribute("aria-valuetext", `$${budget} a month`);
    $("cc-amount").textContent = "$" + budget.toLocaleString("en-US");
    $("cc-answer").textContent = `${time(n)}.`;
    $("cc-note").textContent = `${money(plan.interest)} in interest. ` + (atMinimum ? "These are today’s minimums, held fixed. Try paying a little more." : `Paying a fixed $${MINIMUM} a month would take ${time(SPAN)} and cost ${money(slow.interest - plan.interest)} more.`);
    $("cc-order").textContent = money(Math.max(...costs) - Math.min(...costs));
    $("stairs").innerHTML = `<path class="tick" d="M0 320H800"/>` +
      (atMinimum ? "" : `<path class="slow" d="${stairs(slow.steps)}"/>` + (n < 26 ? `<text x="430" y="${Y(slow.steps[20]) - 22}">Fixed $140 a month</text>` : "")) +
      `<path class="owed" d="${stairs(plan.steps)}"/><path class="free" d="M${X(n)} 320H800"/><text x="0" y="22">$3,750</text>` +
      `<text class="done" x="${wide ? 800 : X(n)}" y="358"${wide ? ` text-anchor="end"` : ""}>Month ${n}, nothing owed</text>` + (wide ? "" : `<text x="800" y="358" text-anchor="end">Month ${SPAN}</text>`);
    $("stairs").setAttribute("aria-label", `At $${budget} a month the balance reaches zero in month ${n}. Paying a fixed $140 a month takes until month ${SPAN}.`);
  };
  $("cc-pay").addEventListener("input", show);
  show();
}

/* A link can say who it is for: ?for=energy puts the closest study first and says where to start. */
{
  const lenses = {
    energy: ["energy teams", ["lithium", "battery"]],
    "real-estate": ["real estate teams", ["broker-fee", "battery"]],
    markets: ["markets teams", ["kalshi", "lithium"]],
    policy: ["economics and policy teams", ["broker-fee", "lithium"]]
  };
  const other = {consulting: "policy", economics: "policy", finance: "markets", trading: "markets", realestate: "real-estate", housing: "real-estate"};
  const asked = (new URLSearchParams(location.search).get("for") || "").toLowerCase(), lens = lenses[other[asked] || asked];
  if (lens) {
    const [team, order] = lens, list = $("studies"), line = $("for");
    const tiles = order.map(id => list.querySelector(`[data-id="${id}"]`));
    list.prepend(...tiles);
    const names = {battery: "the NYC battery model", "broker-fee": "the NYC broker fee study", lithium: "the lithium ponds study", kalshi: "the Kalshi research"};
    const link = tile => { const a = document.createElement("a"); a.href = "#" + tile.dataset.id; a.textContent = names[tile.dataset.id]; return a; };
    line.append(`For ${team}: start with `, link(tiles[0]), ", then ", link(tiles[1]), ".");
    line.hidden = false;
  }
}
