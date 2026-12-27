/* Problems: tabs, answer check, solutions uncovered line by line, and what you have solved (kept in this browser). */
(function () {
  "use strict";
  const KEY = "qmech-problems", $$ = (s, e = document) => Array.from(e.querySelectorAll(s)), $ = (s, e = document) => e.querySelector(s);
  let mem = {};
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return mem; } };
  const save = (d) => { mem = d; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* private mode */ } };
  const parse = (t) => {
    t = t.trim().replace(/−/g, "-").replace(/\s*[×x*·]\s*10\s*\^?\s*\{?(-?\+?\d+)\}?/i, "e$1").replace(/^10\s*\^\s*\{?(-?\d+)\}?$/, "1e$1").replace(",", ".");
    const f = t.match(/^(-?[\d.]+)\s*\/\s*([\d.]+)$/);
    if (f) return parseFloat(f[1]) / parseFloat(f[2]);
    return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? parseFloat(t) : NaN;
  };
  window.CMParseNumber = parse;

  $$(".prob").forEach((c) => {
    const tab = (t) => {
      $$(".pr-tabs button", c).forEach((b) => b.setAttribute("aria-selected", b.dataset.t === t));
      $$(".pr-pane", c).forEach((p) => { p.hidden = p.dataset.t !== t; });
    };
    $$(".pr-tabs button", c).forEach((b) => b.addEventListener("click", () => tab(b.dataset.t)));
    const steps = $$(".st", c); let shown = 0;
    const next = $("[data-a=next]", c), all = $("[data-a=all]", c);
    const draw = () => {
      steps.forEach((s, i) => { s.hidden = i >= shown; });
      const end = shown >= steps.length;
      next.hidden = end; all.textContent = end ? "Hide the solution again" : "Show all " + steps.length + " lines";
      next.textContent = shown ? "Next line (" + shown + " of " + steps.length + ")" : "Show the first line";
    };
    next.addEventListener("click", () => { shown++; draw(); });
    all.addEventListener("click", () => { shown = shown >= steps.length ? 0 : steps.length; draw(); });
    draw();
    const f = $(".pr-check", c);
    if (f) f.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = +f.dataset.v, tol = +f.dataset.tol, x = parse($("input", f).value), r = $(".pr-res", f);
      let msg, ok = false;
      if (!isFinite(x)) msg = "Write a number, for example 0.36 or 1.6e-9.";
      else if (Math.abs(x - v) <= tol * Math.abs(v) + (v === 0 ? 1e-6 : 0)) { ok = true; msg = "Correct ✓"; }
      else if (v && Math.abs(Math.abs(x) - Math.abs(v)) <= tol * Math.abs(v)) msg = "Right size, wrong sign.";
      else if (v && x && Math.abs(Math.log10(Math.abs(x / v)) - Math.round(Math.log10(Math.abs(x / v)))) < 0.01) msg = "Right digits, wrong power of ten. Check the units.";
      else if (v && Math.abs(x - v) <= 0.1 * Math.abs(v)) msg = "Close. Check your rounding and constants.";
      else msg = "Not yet.";
      r.textContent = msg; r.className = "pr-res " + (ok ? "good" : "bad");
      if (ok) mark(true);
    });
    const box = $(".pr-done", c);
    const mark = (on) => { const d = load(); if (on) d[c.id] = 1; else delete d[c.id]; save(d); box.checked = on; c.classList.toggle("solved", on); };
    box.addEventListener("change", () => mark(box.checked));
    if (load()[c.id]) { box.checked = true; c.classList.add("solved"); }
  });

  if (document.body.dataset.page === "problem-index") {
    const d = load(), links = $$("#pr-topic .pr-link");
    $$(".pr-link").forEach((a) => { if (d[a.dataset.p]) a.classList.add("solved"); });
    const n = links.filter((a) => d[a.dataset.p]).length;
    $("#pr-status").innerHTML = `<div class="meter"><div style="width:${(100 * n) / links.length}%"></div></div><span class="muted">${n} of ${links.length} solved</span>`;
    const view = (v) => { $$("#pr-view button").forEach((b) => b.setAttribute("aria-selected", b.dataset.v === v)); $("#pr-topic").hidden = v !== "topic"; $("#pr-book").hidden = v !== "book"; };
    $$("#pr-view button").forEach((b) => b.addEventListener("click", () => view(b.dataset.v)));
    const filter = () => {
      const l = $("#pr-level").value, open = $("#pr-open").checked;
      $$(".pr-link").forEach((a) => { a.hidden = (l && a.dataset.level !== l) || (open && !!d[a.dataset.p]); });
      $$(".pr-list").forEach((g) => { const e = !$$(".pr-link", g).some((a) => !a.hidden); g.hidden = e; if (g.previousElementSibling && /^H[34]$/.test(g.previousElementSibling.tagName)) g.previousElementSibling.hidden = e; });
    };
    $("#pr-level").addEventListener("change", filter); $("#pr-open").addEventListener("change", filter);
    $("#pr-random").addEventListener("click", () => { const c = links.filter((a) => !a.hidden); if (c.length) location.href = c[Math.floor(Math.random() * c.length)].href; });
    const go = () => {
      const h = decodeURIComponent(location.hash.slice(1)); if (!h) return;
      const t = document.getElementById(h); if (!t || !$("#pr-book").contains(t)) return;
      view("book"); const b = t.closest("details"); if (b) b.open = true; setTimeout(() => t.scrollIntoView(), 30);
    };
    go(); window.addEventListener("hashchange", go);
  }
})();
