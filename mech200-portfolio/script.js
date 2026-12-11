/* Small helpers for the portfolio. You don't need to edit this file. */

// 1. Mobile menu button
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  nav.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", false);
    })
  );
}

// 2. Highlight the page you're on in the menu
const here = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".site-nav a").forEach((a) => {
  if (a.getAttribute("href") === here) a.setAttribute("aria-current", "page");
});

// 3. If a photo hasn't been added to the images folder yet, show a labeled placeholder
//    that tells you which file name to use. Once the file exists, the real photo shows.
document.querySelectorAll("img[data-label]").forEach((img) => {
  const swap = () => {
    const ph = document.createElement("div");
    ph.className = "ph";
    ph.innerHTML =
      "<strong>" + img.dataset.label + "</strong><span>Add your photo as</span><code>" +
      img.getAttribute("src") + "</code>";
    img.replaceWith(ph);
  };
  if (img.complete && img.naturalWidth === 0) swap();
  else img.addEventListener("error", swap);
});

// 4. Footer year
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

// 5. Cost calculator (one-off vs. mass production)
//    Unit cost = Material + (Setup & tooling ÷ Quantity) + (Cycle time ÷ 60 min/hr) × Shop rate
const money = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

document.querySelectorAll("[data-calc]").forEach((calc) => {
  const cols = calc.querySelectorAll("[data-scenario]");
  const summary = calc.querySelector("[data-summary]");

  const run = () => {
    const results = [];
    cols.forEach((col) => {
      const v = (k) => Math.max(0, parseFloat(col.querySelector('[data-k="' + k + '"]').value) || 0);
      const mat = v("mat"), setup = v("setup"), time = v("time"), rate = v("rate");
      const qty = Math.max(1, Math.round(v("qty")));
      const variable = mat + (time / 60) * rate;           // cost that repeats every part
      const unit = mat + setup / qty + (time / 60) * rate;  // full cost per part

      col.querySelector('[data-out="eq"]').textContent =
        money(mat) + " + (" + money(setup) + " ÷ " + num(qty) + ") + (" +
        num(time) + " min ÷ 60 min/hr) × " + money(rate) + "/hr";
      col.querySelector('[data-out="unit"]').textContent = money(unit) + " per part";
      col.querySelector('[data-out="total"]').textContent =
        "Batch total: " + money(unit) + " × " + num(qty) + " parts = " + money(unit * qty);
      results.push({ unit, setup, variable });
    });

    if (!summary || results.length !== 2) return;
    const [a, b] = results;
    const pct = ((a.unit - b.unit) / a.unit) * 100;
    let html =
      "<p><strong>" +
      (pct >= 0
        ? "Mass production cuts the cost per part by " + pct.toFixed(1) + "%"
        : "With these numbers, mass production costs " + Math.abs(pct).toFixed(1) + "% more per part") +
      "</strong> (" + money(a.unit) + " → " + money(b.unit) + ").</p>";

    if (a.variable > b.variable && b.setup > a.setup) {
      const be = (b.setup - a.setup) / (a.variable - b.variable);
      html +=
        "<p>Break-even quantity = (Tooling<sub>mass</sub> − Tooling<sub>one-off</sub>) ÷ " +
        "(Variable cost<sub>one-off</sub> − Variable cost<sub>mass</sub>)</p>" +
        '<p class="eq">= (' + money(b.setup) + " − " + money(a.setup) + ") ÷ (" +
        money(a.variable) + " − " + money(b.variable) + ") ≈ " + num(Math.ceil(be)) + " parts</p>";
    }
    summary.innerHTML = html;
  };

  calc.addEventListener("input", run);
  run();
});
