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
