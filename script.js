/* Site helpers. You don't need to edit this file. */

// Mobile menu
const burger = document.querySelector(".burger");
const links = document.querySelector(".links");
if (burger && links) burger.addEventListener("click", () => links.classList.toggle("open"));

// Projects dropdown (hover on desktop, tap on phones)
document.querySelectorAll(".dd > button").forEach((b) =>
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    document.querySelectorAll(".dd").forEach((d) => { if (d !== b.parentElement) d.classList.remove("open"); });
    b.parentElement.classList.toggle("open");
  })
);
document.addEventListener("click", () => document.querySelectorAll(".dd").forEach((d) => d.classList.remove("open")));

// Highlight the current page in the menu
const here = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".links a, .dd-menu a").forEach((a) => {
  if (a.getAttribute("href") === here) {
    a.classList.add("active");
    const dd = a.closest(".dd");
    if (dd) dd.classList.add("active");
  }
});

// Missing photos: show a placeholder with the file name to use
document.querySelectorAll("img[data-label]").forEach((img) => {
  const swap = () => {
    const ph = document.createElement("div");
    ph.className = "ph";
    ph.innerHTML = "<strong>" + img.dataset.label + "</strong><span>Add photo as</span><code>" + img.getAttribute("src") + "</code>";
    img.replaceWith(ph);
  };
  if (img.complete && img.naturalWidth === 0) swap();
  else img.addEventListener("error", swap);
});

// Fade sections in as you scroll
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
  { threshold: 0.1 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Footer year
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

// Cost calculator: Unit cost = Material + (Setup & tooling ÷ Quantity) + (Cycle time ÷ 60 min/hr) × Shop rate
const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
document.querySelectorAll("[data-calc]").forEach((calc) => {
  const cols = calc.querySelectorAll("[data-scenario]");
  const summary = calc.querySelector("[data-summary]");
  const run = () => {
    const res = [];
    cols.forEach((col) => {
      const v = (k) => Math.max(0, parseFloat(col.querySelector('[data-k="' + k + '"]').value) || 0);
      const mat = v("mat"), setup = v("setup"), time = v("time"), rate = v("rate");
      const qty = Math.max(1, Math.round(v("qty")));
      const variable = mat + (time / 60) * rate;
      const unit = mat + setup / qty + (time / 60) * rate;
      col.querySelector('[data-out="eq"]').textContent =
        money(mat) + " + (" + money(setup) + " ÷ " + num(qty) + ") + (" + num(time) + " min ÷ 60 min/hr) × " + money(rate) + "/hr";
      col.querySelector('[data-out="unit"]').textContent = money(unit) + " per part";
      col.querySelector('[data-out="total"]').textContent = "Batch total: " + money(unit) + " × " + num(qty) + " parts = " + money(unit * qty);
      res.push({ unit, setup, variable });
    });
    if (!summary || res.length !== 2) return;
    const [a, b] = res;
    const pct = ((a.unit - b.unit) / a.unit) * 100;
    let html = "<p><strong>" + (pct >= 0
      ? "Mass production cuts the cost per part by " + pct.toFixed(1) + "%"
      : "With these numbers, mass production costs " + Math.abs(pct).toFixed(1) + "% more per part") +
      "</strong> (" + money(a.unit) + " → " + money(b.unit) + ").</p>";
    if (a.variable > b.variable && b.setup > a.setup) {
      const be = (b.setup - a.setup) / (a.variable - b.variable);
      html += "<p>Break-even quantity = (Tooling<sub>mass</sub> − Tooling<sub>one-off</sub>) ÷ (Variable cost<sub>one-off</sub> − Variable cost<sub>mass</sub>)</p>" +
        '<p class="eq">= (' + money(b.setup) + " − " + money(a.setup) + ") ÷ (" + money(a.variable) + " − " + money(b.variable) + ") ≈ " + num(Math.ceil(be)) + " parts</p>";
    }
    summary.innerHTML = html;
  };
  calc.addEventListener("input", run);
  run();
});
