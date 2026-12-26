/* Topic widgets: one function per ":::widget name args" block. Each receives (element, argString).
 * All numbers come from the formulas of the module that shows the widget. */
(function () {
  "use strict";
  const W = (window.QMWidgets = window.QMWidgets || {});
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const PI = Math.PI, EPS = 1e-9;
  const redraws = [];
  new MutationObserver(() => redraws.forEach((f) => { try { f(); } catch (e) { /* gone */ } })).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const linspace = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  const fx = (v, d = 2) => Number(v).toFixed(d);
  const sig = (v) => (v === 0 ? "0" : Math.abs(v) >= 1e4 || Math.abs(v) < 1e-3 ? Number(v).toExponential(1) : String(+Number(v).toPrecision(3)));

  /* frame with sliders and canvases.  ctl: [key, label, min, max, step, value, format]; plots: [[w, h], ...] */
  function frame(el, title, sub, ctl, plots, draw, extra) {
    el.innerHTML = `<div class="w-head"><span class="w-tag">Interactive</span><b>${title}</b></div><div class="muted small">${sub}</div>` +
      `<div class="w-body">${extra || ""}<div class="w-ctl"></div><div class="${plots.length > 1 ? "w-grid2" : ""} w-plots"></div><p class="w-say"></p></div>`;
    const v = {}, box = el.querySelector(".w-ctl"), outs = [];
    ctl.forEach(([k, label, lo, hi, st, val, f]) => {
      v[k] = val;
      const id = "w" + Math.random().toString(36).slice(2);
      box.insertAdjacentHTML("beforeend", `<label for="${id}">${label}</label><input id="${id}" type="range" min="${lo}" max="${hi}" step="${st}" value="${val}"><b></b>`);
      const inp = box.querySelector("#" + id), out = inp.nextElementSibling, show = () => { out.textContent = f ? f(v[k]) : fx(v[k]); };
      outs.push(show);
      inp.addEventListener("input", () => { v[k] = +inp.value; show(); go(); });
    });
    const cs = plots.map(([w, h, fix]) => {
      const c = document.createElement("canvas"); c.className = "w-canvas"; c.style.maxWidth = w + "px"; c.style.aspectRatio = `${w} / ${h}`;
      el.querySelector(".w-plots").appendChild(c); return { c, w, h, w0: w, h0: h, fix: fix || w < 560 };
    });
    const say = el.querySelector(".w-say");
    function go() {
      cs.forEach((p) => {
        if (!p.fix) { const a = p.c.parentElement.clientWidth || p.w0; p.w = Math.min(p.w0, Math.max(330, a)); p.h = p.h0 * Math.max(0.85, p.w / p.w0); p.c.style.aspectRatio = `${p.w} / ${p.h}`; }   // on a phone: fewer logical pixels, so labels stay readable
        const dpr = window.devicePixelRatio || 1, cw = p.c.clientWidth || p.w; p.c.width = cw * dpr; p.c.height = cw * p.h / p.w * dpr;
        p.ctx = p.c.getContext("2d"); p.ctx.setTransform(dpr * cw / p.w, 0, 0, dpr * cw / p.w, 0, 0);
      });
      say.innerHTML = draw(v, cs, go) || "";
    }
    outs.forEach((f) => f()); redraws.push(go); window.addEventListener("resize", go); go();
    return { v, go, el };
  }

  /* line plot: o = {x:[a,b], y:[a,b], xl, yl, s:[{p:[[x,y]...], c, w, dash, t}], v:[{x,t,c}], h:[...], dots:[{x,y,c,t}]} */
  function plot(p, o) {
    const { ctx: g, w, h } = p, L = 52, R = 12, T = 14, B = 38, col = (c) => css("--" + (c || "accent"));
    const X = (x) => L + (x - o.x[0]) / (o.x[1] - o.x[0]) * (w - L - R), Y = (y) => h - B - (y - o.y[0]) / (o.y[1] - o.y[0]) * (h - T - B);
    g.clearRect(0, 0, w, h); g.font = "12px system-ui"; g.lineWidth = 1; g.strokeStyle = css("--line"); g.fillStyle = css("--muted");
    const ticks = (a, b) => { const r = (b - a) / 4, m = Math.pow(10, Math.floor(Math.log10(r))), s = [1, 2, 2.5, 5, 10].map((k) => k * m).find((k) => k >= r * 0.8); const t = []; for (let k = Math.ceil(a / s - 1e-9); k * s <= b + 1e-9 * s; k++) t.push(k * s); return t; };
    ticks(...o.x).forEach((t) => { g.beginPath(); g.moveTo(X(t), T); g.lineTo(X(t), h - B); g.stroke(); g.textAlign = "center"; g.fillText(sig(+t.toPrecision(6)), X(t), h - B + 15); });
    ticks(...o.y).forEach((t) => { g.beginPath(); g.moveTo(L, Y(t)); g.lineTo(w - R, Y(t)); g.stroke(); g.textAlign = "right"; g.fillText(sig(+t.toPrecision(6)), L - 5, Y(t) + 4); });
    g.fillStyle = css("--ink"); g.textAlign = "center"; g.fillText(o.xl || "", (L + w - R) / 2, h - 6);
    g.save(); g.translate(12, (T + h - B) / 2); g.rotate(-PI / 2); g.fillText(o.yl || "", 0, 0); g.restore();
    g.save(); g.beginPath(); g.rect(L, T, w - L - R, h - T - B); g.clip();
    (o.area || []).forEach((a) => { g.fillStyle = col(a.c); g.globalAlpha = 0.14; g.beginPath(); a.p.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); g.fill(); g.globalAlpha = 1; });
    (o.v || []).forEach((q) => { g.strokeStyle = col(q.c || "muted"); g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(q.x), T); g.lineTo(X(q.x), h - B); g.stroke(); g.setLineDash([]); });
    (o.h || []).forEach((q) => { g.strokeStyle = col(q.c || "muted"); g.setLineDash([4, 4]); g.beginPath(); g.moveTo(L, Y(q.y)); g.lineTo(w - R, Y(q.y)); g.stroke(); g.setLineDash([]); });
    (o.s || []).forEach((s) => {
      g.strokeStyle = col(s.c); g.lineWidth = s.w || 2.4; g.setLineDash(s.dash ? [6, 5] : []); g.beginPath(); let pen = false;
      s.p.forEach(([x, y]) => { if (!isFinite(y)) { pen = false; return; } const yy = Math.max(-2000, Math.min(2000, Y(y))); pen ? g.lineTo(X(x), yy) : g.moveTo(X(x), yy); pen = true; }); g.stroke(); g.setLineDash([]); g.lineWidth = 1;
    });
    (o.dots || []).forEach((d) => { g.fillStyle = col(d.c || "bad"); g.beginPath(); g.arc(X(d.x), Y(d.y), d.r || 5, 0, 2 * PI); g.fill(); });
    g.restore();
    g.textAlign = "left"; g.font = "600 12px system-ui";
    (o.v || []).forEach((q) => { if (q.t) { const right = X(q.x) > w - 80; g.textAlign = right ? "right" : "left"; g.fillStyle = col(q.c || "muted"); g.fillText(q.t, X(q.x) + (right ? -4 : 4), T + 12 + (q.dy || 0)); } });
    let ky = T + 14; const keys = (o.s || []).filter((s) => s.t); const kx = o.key === "left" ? L + 8 : w - R - 8;
    if (o.key !== "none") keys.forEach((s) => { g.fillStyle = col(s.c); g.textAlign = o.key === "left" ? "left" : "right"; g.fillText(s.t, kx, ky + (o.ky || 0)); ky += 15; });
    (o.dots || []).forEach((d) => { if (d.t) { g.fillStyle = col(d.c || "bad"); const rt = d.left || X(d.x) > w - 90; g.textAlign = rt ? "right" : "left"; g.fillText(d.t, X(d.x) + (rt ? -8 : 8), Y(d.y) - 7); } });
    return { X, Y };
  }
  const fn = (f, a, b, n = 200) => linspace(a, b, n).map((x) => [x, f(x)]);


  /* ---------- small numerical helpers ---------- */
  const fact = (n) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
  function eigsym(A) {                       // Jacobi: eigenvalues (ascending) and vectors of a real symmetric matrix
    const n = A.length, a = A.map((r) => r.slice()), V = a.map((_, i) => a.map((_, j) => +(i === j)));
    for (let s = 0; s < 60; s++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) off += a[i][j] ** 2; if (off < 1e-18) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-14) continue;
        const th = (a[q][q] - a[p][p]) / 2 / a[p][q], t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), z = t * c;
        for (let k = 0; k < n; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - z * y; a[k][q] = z * x + c * y; }
        for (let k = 0; k < n; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - z * y; a[q][k] = z * x + c * y; }
        for (let k = 0; k < n; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x - z * y; V[k][q] = z * x + c * y; }
      }
    }
    const o = a.map((_, i) => i).sort((i, j) => a[i][i] - a[j][j]); return { e: o.map((i) => a[i][i]), v: o.map((i) => V.map((r) => r[i])) };
  }
  const herm = (n, x) => { let a = 1, b = Math.SQRT2 * x; if (!n) return Math.exp(-x * x / 2) / PI ** 0.25; for (let k = 1; k < n; k++) [a, b] = [b, Math.sqrt(2 / (k + 1)) * x * b - Math.sqrt(k / (k + 1)) * a]; return b * Math.exp(-x * x / 2) / PI ** 0.25; };
  const lague = (n, a, x) => { let p = 1, q = 1 + a - x; if (!n) return 1; for (let k = 1; k < n; k++) [p, q] = [q, ((2 * k + 1 + a - x) * q - (k + a) * p) / (k + 1)]; return q; };
  const ball = (g, cx, cy, R) => { g.strokeStyle = css("--line"); g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R, 0, 2 * PI); g.stroke(); g.beginPath(); g.ellipse(cx, cy, R, R * 0.32, 0, 0, 2 * PI); g.stroke(); };
  const proj = (cx, cy, R, [x, y, z]) => [cx + R * (y - 0.35 * x) * 0.95, cy - R * (z - 0.3 * x) * 0.95];
  const line = (g, a, b, c, w) => { g.strokeStyle = css("--" + c); g.lineWidth = w || 2; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.lineWidth = 1; };
  const txt = (g, s, x, y, c, al) => { g.fillStyle = css("--" + (c || "ink")); g.font = "12px system-ui"; g.textAlign = al || "center"; g.fillText(s, x, y); };
  const n0 = (v) => fx(v, 0);

  /* ---------- Part I ---------- */
  W.doubleslit = (el) => frame(el, "One electron at a time", "Each electron makes one dot. The histogram grows into stripes, unless the slit is detected.", [["n", "electrons", 1, 4.5, 0.05, 2.5, (v) => n0(10 ** v)], ["q", "chance that the slit is detected", 0, 1, 0.01, 0], ["d", "distance of the slits / wavelength", 3, 14, 0.5, 8]], [[560, 290]], (v, [p]) => {
    let r = 12345; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, N = Math.round(10 ** v.n), H = new Array(80).fill(0), D = (x) => { const u = 2 * PI * x; return u ? (Math.sin(u) / u) ** 2 : 1; };
    const P = (x) => D(x) * (1 + (1 - v.q) * Math.cos(2 * PI * v.d * x));
    for (let i = 0; i < N; i++) for (;;) { const x = rnd() - 0.5; if (rnd() * 2 < P(x)) { H[Math.floor((x + 0.5) * 80)]++; break; } }
    const s = linspace(-0.5, 0.5, 400); let I = 0; s.forEach((x) => (I += P(x) / 400)); const k = N / 80 / I, m = Math.max(...H, 2 * k) * 1.05;
    const st = []; H.forEach((h, i) => { const a = i / 80 - 0.5; st.push([a, 0], [a, h], [a + 1 / 80, h], [a + 1 / 80, 0]); });
    plot(p, { x: [-0.5, 0.5], y: [0, m], xl: "angle (rad)", yl: "electrons per bin", s: [{ p: st, c: "accent", w: 1.2 }, { p: s.map((x) => [x, k * P(x)]), c: "warn" }], area: [{ p: st, c: "accent" }] });
    return `Orange: the prediction. ${v.q > 0.95 ? "The slit is always known: probabilities add, no stripes." : v.q > 0.02 ? `Contrast of the stripes: ${fx(1 - v.q)}.` : N < 60 ? "A handful of dots looks random. Add more." : "Dark stripes appear where <b>both</b> slits are open: amplitudes cancel."}`;
  });
  W.matvec = (el) => frame(el, "What a matrix does to vectors", "A real symmetric 2 × 2 matrix acts on the unit circle. Vectors that only get longer or shorter are eigenvectors.", [["a", "a (upper left)", -2, 2, 0.05, 1.5], ["b", "b (lower right)", -2, 2, 0.05, 0.5], ["c", "c (off-diagonal)", -1.5, 1.5, 0.05, 0.6], ["t", "direction of the test vector", 0, 180, 1, 30, (v) => n0(v) + "°"]], [[330, 300]], (v, [p]) => {
    const { ctx: g, w, h } = p, S = 60, X = (x) => w / 2 + S * x, Y = (y) => h / 2 - S * y; g.clearRect(0, 0, w, h); line(g, [0, h / 2], [w, h / 2], "line", 1); line(g, [w / 2, 0], [w / 2, h], "line", 1);
    const f = (x, y) => [v.a * x + v.c * y, v.c * x + v.b * y];
    g.strokeStyle = css("--muted"); g.beginPath(); g.arc(w / 2, h / 2, S, 0, 7); g.stroke(); g.strokeStyle = css("--accent"); g.lineWidth = 2; g.beginPath(); linspace(0, 2 * PI, 90).forEach((t, i) => { const q = f(Math.cos(t), Math.sin(t)); i ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1])); }); g.stroke();
    const m = (v.a + v.b) / 2, r = Math.hypot((v.a - v.b) / 2, v.c), th = 0.5 * Math.atan2(2 * v.c, v.a - v.b); [[th, m + r], [th + PI / 2, m - r]].forEach(([q]) => line(g, [X(-2.2 * Math.cos(q)), Y(-2.2 * Math.sin(q))], [X(2.2 * Math.cos(q)), Y(2.2 * Math.sin(q))], "good", 1));
    const t = v.t * PI / 180, u = [Math.cos(t), Math.sin(t)], z = f(...u); line(g, [X(0), Y(0)], [X(u[0]), Y(u[1])], "muted", 3); line(g, [X(0), Y(0)], [X(z[0]), Y(z[1])], "warn", 3); const cr = Math.abs(u[0] * z[1] - u[1] * z[0]);
    return `Grey: the vector. Orange: after the matrix. Green lines: eigenvectors, eigenvalues <b>${fx(m + r)}</b> and <b>${fx(m - r)}</b>. They're always at right angles. ${cr < 0.04 ? "Your vector is an eigenvector: same line." : "Turn the vector until both lie on one line."}`;
  });
  W.uncertainty = (el) => frame(el, "Narrow here, wide there", "A packet in position (left) and momentum (right). ħ = 1.", [["s", "width Δx of the packet", 0.2, 3, 0.02, 0.8], ["b", "chirp (momentum depends on position)", 0, 2, 0.02, 0]], [[330, 260], [330, 260]], (v, [p, q]) => {
    const dp = Math.sqrt(1 / (4 * v.s ** 2) + (v.b * v.s) ** 2), G = (x, s) => Math.exp(-x * x / 2 / s / s) / s / Math.sqrt(2 * PI), xs = linspace(-6, 6, 300);
    plot(p, { x: [-6, 6], y: [0, 2], xl: "x", yl: "probability density", s: [{ p: xs.map((x) => [x, G(x, v.s)]) }] }); plot(q, { x: [-6, 6], y: [0, 2], xl: "p", yl: "", s: [{ p: xs.map((x) => [x, G(x, dp)]), c: "warn" }] });
    return `Δx = ${fx(v.s)}, Δp = ${fx(dp)}, product <b>${fx(v.s * dp, 3)}</b> ≥ 0.5. ${v.b < 0.02 ? "A pure Gaussian reaches the limit." : "With a chirp the product is larger: a freely spreading packet looks like this."}`;
  });
  W.bloch = (el) => frame(el, "The Bloch sphere", "Rabi oscillation of a two-level system: the state turns about the axis given by drive and detuning.", [["d", "detuning δ / Ω", -3, 3, 0.05, 0], ["t", "time (Ω t / 2π)", 0, 2, 0.005, 0.25]], [[300, 280], [380, 280]], (v, [p, q]) => {
    const { ctx: g, w, h } = p, R = 105, cx = w / 2, cy = h / 2; g.clearRect(0, 0, w, h); ball(g, cx, cy, R); const O = Math.hypot(1, v.d), n = [1 / O, 0, v.d / O];
    const r = (t) => { const a = O * t * 2 * PI, c = Math.cos(a), s = Math.sin(a), k = n[2] * (1 - c); return [n[0] * k, -n[0] * s, c + n[2] * k]; };
    g.strokeStyle = css("--accent"); g.beginPath(); linspace(0, 1 / O, 120).forEach((t, i) => { const z = proj(cx, cy, R, r(t)); i ? g.lineTo(...z) : g.moveTo(...z); }); g.stroke();
    line(g, [cx, cy], proj(cx, cy, R, n), "muted", 2); line(g, [cx, cy], proj(cx, cy, R, r(v.t)), "warn", 3.5); txt(g, "0", cx, cy - R - 6); txt(g, "1", cx, cy + R + 16);
    const P = (t) => (1 / (O * O)) * Math.sin(PI * O * t) ** 2; plot(q, { x: [0, 2], y: [0, 1.05], xl: "Ω t / 2π", yl: "probability of state 1", s: [{ p: linspace(0, 2, 400).map((t) => [t, P(t)]) }], dots: [{ x: v.t, y: P(v.t), c: "warn" }] });
    return `Highest transfer: 1/(1 + δ²/Ω²) = <b>${fx(1 / O / O)}</b>. ${Math.abs(v.d) < 0.03 ? "On resonance a π pulse (time ½) flips the state completely, a π/2 pulse (¼) puts it on the equator." : "Off resonance the axis tilts: faster, but never complete."}`;
  });

  /* ---------- Part II ---------- */
  function propagate(pot, k0, s, x0, n, L, steps, dt) {                       // Crank–Nicolson for hbar = m = 1
    const h = L / n, a = -0.5 / h / h, re = new Float64Array(n), im = new Float64Array(n), V = new Float64Array(n); let N = 0;
    for (let i = 0; i < n; i++) { const x = -L / 2 + i * h, e = Math.exp(-((x - x0) ** 2) / 4 / s / s); re[i] = e * Math.cos(k0 * x); im[i] = e * Math.sin(k0 * x); N += e * e * h; V[i] = pot(x); }
    const f = 1 / Math.sqrt(N); for (let i = 0; i < n; i++) { re[i] *= f; im[i] *= f; }
    const cr = new Float64Array(n), ci = new Float64Array(n), dr = new Float64Array(n), di = new Float64Array(n), q = dt / 2, o = q * a;    // (1 + i q H) psi' = (1 - i q H) psi
    for (let t = 0; t < steps; t++) {
      for (let i = 0; i < n; i++) {
        const b = q * (V[i] - 2 * a), lr = i ? re[i - 1] : 0, li = i ? im[i - 1] : 0, rr = i < n - 1 ? re[i + 1] : 0, ri = i < n - 1 ? im[i + 1] : 0;
        const Dr = re[i] + b * im[i] + o * (li + ri), Di = im[i] - b * re[i] - o * (lr + rr);
        const pr = i ? 1 + o * ci[i - 1] : 1, pi = i ? b - o * cr[i - 1] : b, m = pr * pr + pi * pi;                 // pivot = 1 + i b - i o c
        cr[i] = o * pi / m; ci[i] = o * pr / m;
        const ur = Dr + (i ? o * di[i - 1] : 0), ui = Di - (i ? o * dr[i - 1] : 0); dr[i] = (ur * pr + ui * pi) / m; di[i] = (ui * pr - ur * pi) / m;
      }
      re[n - 1] = dr[n - 1]; im[n - 1] = di[n - 1];
      for (let i = n - 2; i >= 0; i--) { re[i] = dr[i] - (cr[i] * re[i + 1] - ci[i] * im[i + 1]); im[i] = di[i] - (cr[i] * im[i + 1] + ci[i] * re[i + 1]); }
    }
    return { re, im, h };
  }
  W.packet = (el) => frame(el, "A wave packet meets an obstacle", "Solved live from Schrödinger's equation (ħ = m = 1). The energy of the packet is k²/2.", [["t", "time", 0, 60, 1, 0, n0], ["k", "wave number k", 0.4, 2, 0.05, 1], ["V", "height of the barrier / energy", -3, 3, 0.05, 1.2], ["a", "width of the barrier", 0.5, 8, 0.25, 1.5]], [[620, 280]], (v, [p]) => {
    const E = v.k * v.k / 2, pot = (x) => (Math.abs(x) < v.a / 2 ? v.V * E : 0), L = 200, n = 1000, r = propagate(pot, v.k, 5, -25, n, L, Math.round(v.t / 0.1), 0.1), d = [], c = []; let R = 0, T = 0;
    for (let i = 0; i < n; i++) { const x = -L / 2 + i * r.h, q = r.re[i] ** 2 + r.im[i] ** 2; if (Math.abs(x) < 72) { d.push([x, q]); c.push([x, 0.18 * r.re[i] / 0.283 * 0.4]); } if (x < -v.a / 2) R += q * r.h; if (x > v.a / 2) T += q * r.h; }
    const b = v.V >= 0 ? [0, Math.min(0.2, 0.06 * v.V)] : [Math.max(-0.05, 0.03 * v.V), 0];
    plot(p, { x: [-70, 70], y: [-0.08, 0.2], xl: "position x", yl: "|ψ|²", s: [{ p: c, c: "muted", w: 0.9 }, { p: d, c: "accent" }], area: [{ p: [[-v.a / 2, b[0]], [-v.a / 2, b[1]], [v.a / 2, b[1]], [v.a / 2, b[0]]], c: "bad" }, { p: d, c: "accent" }] });
    return `Left of the obstacle ${fx(100 * R, 1)} %, right of it <b>${fx(100 * T, 1)} %</b>. Move the time forward. ${v.V > 1 ? "The barrier is higher than the energy, and still some gets through: tunnelling." : v.V < 0 ? "Even a well reflects a part." : "The energy is above the barrier, and still a part is reflected."} Grey: real part of ψ.`;
  });
  W.barrier = (el) => frame(el, "Wells and barriers", "Left: levels of a well with an electron in it. Right: transmission of one barrier and of two, 5 Å apart.", [["V", "depth and height", 0.2, 5, 0.05, 1.5, (v) => fx(v) + " eV"], ["L", "width of the well", 3, 25, 0.5, 12, (v) => fx(v, 1) + " Å"], ["b", "width of each barrier", 1, 10, 0.25, 3, (v) => fx(v) + " Å"]], [[330, 280], [380, 280]], (v, [p, q]) => {
    const c = 7.62 / 2, z0 = v.L / 2 * Math.sqrt(v.V / c), lev = []; for (let n = 1; n < 2 * z0 / PI + 1; n++) { let a = 0, b = z0; for (let i = 0; i < 60; i++) { const z = (a + b) / 2; if (z < n * PI / 2 - Math.asin(z / z0)) a = z; else b = z; } lev.push([a, c * (2 * a / v.L) ** 2]); }
    const xs = linspace(-20, 20, 300), well = [[-20, v.V], [-v.L / 2, v.V], [-v.L / 2, 0], [v.L / 2, 0], [v.L / 2, v.V], [20, v.V]];
    plot(p, { x: [-20, 20], y: [0, v.V * 1.25], xl: "x (Å)", yl: "energy (eV)", s: [{ p: well, c: "muted" }].concat(lev.map(([z, E], n) => { const k = 2 * z / v.L, K = Math.sqrt((v.V - E) / c), A = v.V * 0.09, e = n % 2 ? Math.sin(z) : Math.cos(z); return { p: xs.map((x) => [x, E + A * (Math.abs(x) < v.L / 2 ? (n % 2 ? Math.sin(k * x) : Math.cos(k * x)) : (n % 2 ? Math.sign(x) : 1) * e * Math.exp(-K * (Math.abs(x) - v.L / 2)))]), c: ["accent", "warn", "good", "bad"][n % 4], w: 1.8 }; })) });
    const T = (E, two) => { let M = [1, 0, 0, 1]; const st = (U, d) => { const u = (E - U) / c, k = Math.sqrt(Math.abs(u)) + 1e-9, C = u > 0 ? Math.cos(k * d) : Math.cosh(k * d), S = u > 0 ? Math.sin(k * d) / k : Math.sinh(k * d) / k, D = u > 0 ? -k * Math.sin(k * d) : k * Math.sinh(k * d); M = [C * M[0] + S * M[2], C * M[1] + S * M[3], D * M[0] + C * M[2], D * M[1] + C * M[3]]; }; st(v.V, v.b); if (two) { st(0, 5); st(v.V, v.b); } const k = Math.sqrt(E / c); return 4 / ((M[0] + M[3]) ** 2 + (M[1] * k - M[2] / k) ** 2); };
    const Es = linspace(0.002, 1.6 * v.V, 900); plot(q, { x: [0, 1.6 * v.V], y: [0, 1.03], xl: "energy (eV)", yl: "transmission", s: [{ p: Es.map((E) => [E, T(E)]), c: "muted" }, { p: Es.map((E) => [E, T(E, 1)]), c: "accent", w: 1.8 }], v: [{ x: v.V }] });
    return `<b>${lev.length}</b> bound level${lev.length > 1 ? "s" : ""}: ${lev.slice(0, 5).map((l) => fx(l[1])).join(", ")}${lev.length > 5 ? " …" : ""} eV. Blue on the right: two barriers together. At a resonance they let everything pass, although a single one (grey) doesn't.`;
  });
  W.oscillator = (el) => frame(el, "Number state and coherent state", "Probability density in a harmonic well (x in units of √(ħ/mω)).", [["n", "quantum number n", 0, 30, 1, 3, n0], ["a", "coherent state: |α|", 0, 4, 0.05, 2], ["t", "time (periods)", 0, 1, 0.01, 0.1]], [[560, 290]], (v, [p]) => {
    const xs = linspace(-9, 9, 700), x0 = Math.SQRT2 * v.a * Math.cos(2 * PI * v.t), A = Math.sqrt(2 * v.n + 1);
    plot(p, { x: [-9, 9], y: [0, 0.65], xl: "x", yl: "probability density", s: [{ p: xs.map((x) => [x, x * x / 80]), c: "line" }, { p: xs.map((x) => [x, Math.abs(x) < A - 0.02 ? 1 / PI / Math.sqrt(A * A - x * x) : NaN]), c: "muted", dash: 1 }, { p: xs.map((x) => [x, herm(v.n, x) ** 2]), c: "accent", w: 1.7 }, { p: xs.map((x) => [x, Math.exp(-((x - x0) ** 2)) / Math.sqrt(PI)]), c: "warn" }] });
    return `Blue: state n = ${v.n}, energy ${v.n + 0.5} ħω. It never moves. Dashed: a classical particle of the same energy, which blue approaches for large n. Orange: a coherent state with ${fx(v.a ** 2, 1)} ± ${fx(v.a, 1)} quanta swings without changing its shape.`;
  });
  W.wellmotion = (el) => frame(el, "Spreading and revival in a box", "A packet in a box of width 1. T is the revival time 4mL²/πħ.", [["t", "time / T", 0, 1, 0.0005, 0, (v) => fx(v, 4)], ["x", "starting point", 0.1, 0.9, 0.01, 0.3], ["k", "starting momentum (units of π)", 0, 20, 1, 0, n0]], [[560, 280]], (v, [p]) => {
    const M = 60, N = 400, s = 0.05, cr = [], ci = [], xs = linspace(0, 1, N);
    for (let n = 1; n <= M; n++) { let a = 0, b = 0; xs.forEach((x) => { const g = Math.exp(-((x - v.x) ** 2) / 4 / s / s) * Math.sin(n * PI * x) / N; a += g * Math.cos(v.k * PI * x); b += g * Math.sin(v.k * PI * x); }); cr.push(a); ci.push(b); }
    const nm = Math.sqrt(cr.reduce((q, a, i) => q + a * a + ci[i] ** 2, 0)), d = xs.map((x) => { let a = 0, b = 0; for (let n = 1; n <= M; n++) { const f = -2 * PI * n * n * v.t, c = Math.cos(f), z = Math.sin(f), S = Math.SQRT2 * Math.sin(n * PI * x) / nm; a += S * (cr[n - 1] * c - ci[n - 1] * z); b += S * (cr[n - 1] * z + ci[n - 1] * c); } return [x, a * a + b * b]; });
    plot(p, { x: [0, 1], y: [0, 10], xl: "x / L", yl: "|ψ|²", s: [{ p: d }], area: [{ p: [[0, 0], ...d, [1, 0]] }], v: [{ x: v.x }] });
    const f = [[0, "the start"], [0.25, "a quarter: two half-sized copies"], [1 / 3, "a third: several copies"], [0.5, "a half: the mirror image"], [1, "complete revival"]].find(([a]) => Math.abs(a - v.t) < 0.0012);
    return f ? `Now it's <b>${f[1]}</b>.` : "The packet spreads, hits the walls and interferes with itself. Go to 1/4, 1/2 and 1.";
  });
  W.pathsum = (el) => frame(el, "All paths vote", "Paths from left to right through a point at height y in the middle. Each contributes an arrow of length 1 with angle S/ħ. The arrows are joined head to tail.", [["S", "size of the action / ħ", 0.5, 60, 0.5, 12], ["m", "include paths up to height", 0.1, 2, 0.02, 2]], [[330, 280], [330, 280]], (v, [p, q]) => {
    const { ctx: g, w, h } = p; g.clearRect(0, 0, w, h); const ys = linspace(-v.m, v.m, 401), A = [30, h / 2], B = [w - 30, h / 2], near = 1 / Math.sqrt(v.S);
    for (let i = 0; i < 401; i += 10) { const y = ys[i], c = Math.abs(y) < 1.8 * near; line(g, A, [w / 2, h / 2 - y * h / 4.6], c ? "warn" : "line", c ? 2 : 1); line(g, [w / 2, h / 2 - y * h / 4.6], B, c ? "warn" : "line", c ? 2 : 1); } txt(g, "start", 30, h / 2 + 18); txt(g, "end", w - 30, h / 2 + 18);
    let a = 0, b = 0; const P = [[0, 0]]; ys.forEach((y) => { a += Math.cos(v.S * y * y) * v.m / 200; b += Math.sin(v.S * y * y) * v.m / 200; P.push([a, b]); }); const m = 1.15 * Math.max(...P.map(([x, y]) => Math.max(Math.abs(x), Math.abs(y))), 0.3);
    plot(q, { x: [-0.35 * m, m], y: [-0.35 * m, m], xl: "real part", yl: "imaginary part", s: [{ p: P, w: 1.4 }, { p: [[0, 0], [a, b]], c: "warn", w: 3 }] });
    return `Orange paths have an action within a few ħ of the classical one and give nearly the whole sum (orange arrow, length ${fx(Math.hypot(a, b))}, exact ${fx(Math.sqrt(PI / v.S))}). Far away the arrows curl up and cancel. Larger action: a thinner tube, classical physics.`;
  });
  W.wkb = (el) => frame(el, "Alpha decay", "The Coulomb barrier for an α particle leaving a nucleus, and Gamow's half-life.", [["E", "energy of the α particle", 3.5, 9.5, 0.05, 4.3, (v) => fx(v) + " MeV"], ["Z", "charge Z of the parent", 60, 100, 1, 92, n0]], [[560, 290]], (v, [p]) => {
    const Zd = v.Z - 2, Ad = 2.55 * v.Z - 4, R = 1.171 * (Ad ** (1 / 3) + 4 ** (1 / 3)), b = 2 * Zd * 1.44 / v.E, mu = 4 * Ad / (4 + Ad) * 931.5, G = Math.sqrt(2 * mu * v.E) / 197.33 * b * (Math.acos(Math.sqrt(R / b)) - Math.sqrt(R / b * (1 - R / b))), lt = Math.log10(Math.log(2) * 2 * R / (Math.sqrt(2 * v.E / mu) * 2.998e23)) + 2 * G / Math.LN10;
    const xs = linspace(R, 80, 300), cv = xs.map((r) => [r, 2 * Zd * 1.44 / r]), inn = xs.filter((r) => r < b);
    plot(p, { x: [0, 80], y: [-10, 32], xl: "distance r (fm)", yl: "energy (MeV)", s: [{ p: [[0, -8], [R, -8], [R, cv[0][1]], ...cv] }, { p: [[0, v.E], [80, v.E]], c: "warn", dash: 1 }], area: [{ p: [[R, v.E], ...inn.map((r) => [r, 2 * Zd * 1.44 / r]), [b, v.E]], c: "bad" }] });
    const s = 10 ** lt; return `Tunnelling from ${fx(R, 1)} to ${fx(b, 1)} fm, exponent 2γ = ${fx(2 * G, 1)}. Half-life about <b>${s > 3e9 ? sig(s / 3.156e7) + " years" : s > 1e5 ? sig(s / 86400) + " days" : sig(s) + " s"}</b>. A little more energy changes it by many powers of ten.`;
  });

  /* ---------- Part III ---------- */
  W.symmetry = (el) => frame(el, "Parity and selection rules", "Two states of a symmetric well and the integrand of the dipole element ⟨m|x|n⟩.", [["m", "state m", 1, 6, 1, 1, n0], ["n", "state n", 1, 6, 1, 2, n0]], [[330, 260], [380, 260]], (v, [p, q]) => {
    const u = (n, x) => Math.SQRT2 * Math.sin(n * PI * (x + 0.5)), xs = linspace(-0.5, 0.5, 300), f = xs.map((x) => [x, u(v.m, x) * x * u(v.n, x)]), D = f.reduce((a, b) => a + b[1] / 300, 0);
    plot(p, { x: [-0.5, 0.5], y: [-1.6, 1.6], xl: "x / L", yl: "wave functions", s: [{ p: xs.map((x) => [x, u(v.m, x)]) }, { p: xs.map((x) => [x, u(v.n, x)]), c: "warn" }] });
    plot(q, { x: [-0.5, 0.5], y: [-1, 1], xl: "x / L", yl: "ψₘ x ψₙ", s: [{ p: f, c: "good" }], area: [{ p: [[-0.5, 0], ...f, [0.5, 0]], c: "good" }], h: [{ y: 0 }] });
    const pr = (n) => (n % 2 ? "even" : "odd"); return `State ${v.m} is ${pr(v.m)}, state ${v.n} is ${pr(v.n)}. Integral: <b>${fx(Math.abs(D) < 1e-3 ? 0 : D, 3)}</b> L. ${(v.m + v.n) % 2 ? "Different parity: light can connect them." : "Same parity: the two halves cancel exactly. No calculation needed."}`;
  });
  W.rotor = (el) => frame(el, "Spherical harmonics", "Left: |Y|² as distance from the origin in a plane through the z axis. Right: possible projections.", [["l", "l", 0, 6, 1, 2, n0], ["m", "m (cut at l)", 0, 6, 1, 0, n0]], [[330, 300], [260, 300]], (v, [p, q]) => {
    const l = v.l, m = Math.min(v.m, l), Y = (th) => { const x = Math.cos(th); let a = 1; for (let k = 1; k <= m; k++) a *= -(2 * k - 1) * Math.sin(th); let b = x * (2 * m + 1) * a; if (l > m) for (let k = m + 2; k <= l; k++) [a, b] = [b, ((2 * k - 1) * x * b - (k + m - 1) * a) / (k - m)]; return (l === m ? a : b) * Math.sqrt((2 * l + 1) / 4 / PI * fact(l - m) / fact(l + m)); };
    const { ctx: g, w, h } = p; g.clearRect(0, 0, w, h); const t = linspace(0, 2 * PI, 500), r = t.map((a) => Y(a > PI ? 2 * PI - a : a) ** 2), M = Math.max(...r), S = 130; line(g, [w / 2, 5], [w / 2, h - 5], "line", 1); line(g, [5, h / 2], [w - 5, h / 2], "line", 1);
    g.fillStyle = g.strokeStyle = css("--accent"); g.beginPath(); t.forEach((a, i) => { const x = w / 2 + S * r[i] / M * Math.sin(a), y = h / 2 - S * r[i] / M * Math.cos(a); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.globalAlpha = 0.2; g.fill(); g.globalAlpha = 1; g.lineWidth = 2; g.stroke(); txt(g, "z", w / 2 + 10, 14);
    const c = q.ctx, R = Math.sqrt(l * (l + 1)), s = 120 / Math.max(R, 1); c.clearRect(0, 0, q.w, q.h); line(c, [60, 10], [60, q.h - 10], "line", 1); for (let k = -l; k <= l; k++) { const y = q.h / 2 - s * k, x = 60 + s * Math.sqrt(Math.max(0, R * R - k * k)); line(c, [60, q.h / 2], [x, y], Math.abs(k) === m ? "warn" : "muted", Math.abs(k) === m ? 3 : 1.2); txt(c, String(k), 45, y + 4); } txt(c, "m", 45, 12, "muted");
    return `Length √(l(l+1)) = ${fx(R)} ħ, projection ±${m} ħ, ${2 * l + 1} state${l ? "s" : ""}, parity ${l % 2 ? "odd" : "even"}. The arrow never points exactly along z: the length is larger than the largest projection.`;
  });
  W.hydrogen = (el) => frame(el, "Hydrogen, radially", "Probability per distance, r²R², in units of the Bohr radius, with the effective potential.", [["n", "n", 1, 6, 1, 3, n0], ["l", "l (at most n − 1)", 0, 5, 1, 0, n0]], [[560, 290]], (v, [p]) => {
    const n = v.n, l = Math.min(v.l, n - 1), N = Math.sqrt((2 / n) ** 3 * fact(n - l - 1) / 2 / n / fact(n + l)), R = (r) => { const x = 2 * r / n; return N * Math.exp(-x / 2) * x ** l * lague(n - l - 1, 2 * l + 1, x); }, X = 2.2 * n * n + 6, xs = linspace(0, X, 600), d = xs.map((r) => [r, (r * R(r)) ** 2]), M = Math.max(...d.map((q) => q[1])) * 1.2, E = -13.606 / n / n, mean = (3 * n * n - l * (l + 1)) / 2;
    const e = Math.max(1.5 / n / n, 0.05); plot(p, { x: [0, X], y: [-M * 0.6, M], xl: "r / a₀", yl: "probability per distance", s: [{ p: xs.slice(1).map((r) => [r, (-1 / r + l * (l + 1) / 2 / r / r) / e * M * 0.6]), c: "muted", w: 1.4 }, { p: d }], area: [{ p: d }], v: [{ x: mean, c: "warn" }], h: [{ y: -0.5 / n / n / e * M * 0.6, c: "good" }] });
    return `<b>${n}${"spdfgh"[l]}</b>: energy ${fx(E, 3)} eV, ${n - l - 1} radial node${n - l === 2 ? "" : "s"}, mean radius ${fx(mean, 1)} a₀ (orange). Grey: potential with centrifugal part. Raise l at fixed n: same energy, more circular, further from the nucleus.`;
  });
  W.resonance = (el) => frame(el, "Magnetic resonance", "Spin-flip probability after a pulse of the rotating field, against its frequency.", [["w", "strength ω₁ / ω₀", 0.005, 0.2, 0.005, 0.05, (v) => fx(v, 3)], ["t", "pulse angle on resonance (units of π)", 0.1, 5, 0.05, 1]], [[560, 270]], (v, [p]) => {
    const P = (x) => { const d = 1 - x, O = Math.hypot(d, v.w); return (v.w / O) ** 2 * Math.sin(O * v.t * PI / v.w / 2) ** 2; }; plot(p, { x: [0.5, 1.5], y: [0, 1.05], xl: "frequency / Larmor frequency", yl: "probability of a flip", s: [{ p: linspace(0.5, 1.5, 1500).map((x) => [x, P(x)]), w: 1.8 }] });
    return `On resonance: <b>${fx(P(1), 2)}</b>. ${Math.abs(v.t - 1) < 0.03 ? "A π pulse." : "Angle 1 flips the spin, 0.5 makes a superposition, 2 brings it back."} A weaker field needs a longer pulse and gives a sharper line: that's how atomic clocks reach their precision.`;
  });
  W.cgvector = (el) => frame(el, "Adding two angular momenta", "All products of m₁ and m₂. Dots on a diagonal have the same total m. Counting them gives the allowed j.", [["a", "2 j₁", 1, 8, 1, 4, n0], ["b", "2 j₂", 1, 8, 1, 2, n0], ["j", "which j (0 = largest)", 0, 8, 1, 0, n0]], [[330, 290], [330, 290]], (v, [p, q]) => {
    const a = v.a / 2, b = v.b / 2, J = Array.from({ length: Math.min(v.a, v.b) + 1 }, (_, i) => a + b - i), j = J[Math.min(v.j, J.length - 1)], d = []; for (let x = -a; x <= a; x++) for (let y = -b; y <= b; y++) d.push({ x, y, c: Math.abs(x + y) <= j ? "accent" : "line" });
    plot(p, { x: [-4.6, 4.6], y: [-4.6, 4.6], xl: "m₁", yl: "m₂", s: [{ p: [[-5, 5 + j], [5, j - 5]], c: "warn", dash: 1, w: 1 }, { p: [[-5, 5 - j], [5, -j - 5]], c: "warn", dash: 1, w: 1 }], dots: d });
    const { ctx: g, w, h } = q, s = 26, A = Math.sqrt(a * (a + 1)), B = Math.sqrt(b * (b + 1)), C = Math.sqrt(j * (j + 1)); g.clearRect(0, 0, w, h); const c = C ? (A * A + C * C - B * B) / 2 / A / C : 0, S = Math.sqrt(Math.max(0, 1 - c * c)), o = [w / 2, h - 30], t = [o[0] - s * A * S, o[1] - s * A * c], e = [o[0], o[1] - s * C]; line(g, o, t, "accent", 3); line(g, t, e, "good", 3); line(g, o, e, "warn", 3); txt(g, "J₁", (o[0] + t[0]) / 2 - 12, (o[1] + t[1]) / 2); txt(g, "J₂", (e[0] + t[0]) / 2 - 8, (e[1] + t[1]) / 2 - 8); txt(g, "J", o[0] + 12, (o[1] + e[1]) / 2);
    const f = (x) => (x % 1 ? 2 * x + "/2" : String(x)); return `Allowed j: <b>${J.map(f).join(", ")}</b>. Shown: j = ${f(j)} with ${2 * j + 1} states. Check: ${J.map((x) => 2 * x + 1).join(" + ")} = ${(v.a + 1) * (v.b + 1)} = ${v.a + 1} × ${v.b + 1}.`;
  });

  /* ---------- Part IV ---------- */
  W.perturb = (el) => frame(el, "Levels that repel", "Two levels with distance Δ and coupling V: exact against second-order perturbation theory.", [["V", "coupling V", 0.02, 1, 0.01, 0.3]], [[560, 290]], (v, [p]) => {
    const xs = linspace(-2, 2, 400), E = (d, s) => s * Math.hypot(d / 2, v.V); plot(p, { x: [-2, 2], y: [-1.8, 1.8], xl: "distance Δ of the uncoupled levels", yl: "energy", s: [{ p: xs.map((x) => [x, x / 2]), c: "line" }, { p: xs.map((x) => [x, -x / 2]), c: "line" }, ...[1, -1].map((s) => ({ p: xs.map((x) => [x, Math.abs(x) < 0.02 ? NaN : s * (Math.abs(x) / 2 + v.V ** 2 / Math.abs(x))]), c: "warn", dash: 1 })), { p: xs.map((x) => [x, E(x, 1)]) }, { p: xs.map((x) => [x, E(x, -1)]) }] });
    return `Smallest gap 2V = <b>${fx(2 * v.V)}</b>. Orange: second order, ±(Δ/2 + V²/Δ). Good for |Δ| ≫ ${fx(2 * v.V)}, useless near the crossing. There one must diagonalise first.`;
  });
  W.zeeman = (el) => frame(el, "Hyperfine levels in a magnetic field", "Breit–Rabi diagram of hydrogen's ground state.", [["B", "magnetic field", 0, 200, 1, 20, (v) => n0(v) + " mT"]], [[560, 300]], (v, [p]) => {
    const A = 1.4204, lv = (B) => { const x = 0.02802 * B; return [A / 4 + x / 2, A / 4 - x / 2, -A / 4 + 0.5 * Math.hypot(A, x), -A / 4 - 0.5 * Math.hypot(A, x)]; }, xs = linspace(0, 200, 200), L = lv(v.B), nm = ["F=1, m=+1", "F=1, m=−1", "F=1, m=0", "F=0, m=0"];
    plot(p, { x: [0, 200], y: [-3.6, 3.6], xl: "field (mT)", yl: "energy / h (GHz)", s: nm.map((_, i) => ({ p: xs.map((b) => [b, lv(b)[i]]), c: ["accent", "warn", "good", "bad"][i] })), dots: L.map((y, i) => ({ x: v.B, y, c: ["accent", "warn", "good", "bad"][i] })).concat(lv(140).map((y, i) => ({ x: 140, y: y + [0.12, -0.75, -0.6, 0.12][i], r: 0.1, c: ["accent", "warn", "good", "bad"][i], t: nm[i] }))), v: [{ x: v.B }] });
    return `The two m = 0 levels differ by <b>${fx(1000 * (L[2] - L[3]), 1)} MHz</b> (1420.4 at zero field: the 21 cm line). ${v.B < 8 ? "Flat at zero field: this transition is insensitive to weak fields, good for clocks." : v.B > 100 ? "Strong field: electron and proton spins are decoupled, two pairs of parallel lines." : "Between weak and strong field neither simple picture holds."}`;
  });
  W.variational = (el) => frame(el, "Helium with one parameter", "Energy of two electrons in orbitals exp(−ζr). Find the lowest point.", [["z", "effective charge ζ", 1, 2.4, 0.005, 2, (v) => fx(v, 3)], ["Z", "nuclear charge Z", 1, 4, 1, 2, n0]], [[560, 280]], (v, [p]) => {
    const f = (z) => z * z - 2 * v.Z * z + 0.625 * z, ex = { 1: -0.52775, 2: -2.90372, 3: -7.27991, 4: -13.65557 }[v.Z], zo = v.Z - 5 / 16, c = v.Z - 1; const zz = v.z + (v.Z - 2), xs = linspace(Math.max(0.3, v.Z - 1.2), v.Z + 0.5, 200), y0 = Math.min(ex, f(zo));
    plot(p, { x: [xs[0], xs[199]], y: [y0 - 0.12, y0 + 0.9], xl: "ζ", yl: "energy (Hartree)", s: [{ p: xs.map((x) => [x, f(x)]) }], h: [{ y: ex, c: "good" }], dots: [{ x: zz, y: f(zz), c: "warn" }] });
    return `E(${fx(zz, 3)}) = <b>${fx(f(zz), 4)}</b> Ha. Best: ζ = Z − 5/16 = ${fx(zo, 4)}, E = ${fx(f(zo), 4)}. Green: exact, ${fx(ex, 4)}. ${v.Z === 1 ? "For H⁻ this function stays above −0.5: it fails to show that the ion is bound." : "No choice gets below the green line."}`;
  });
  W.golden = (el) => frame(el, "From oscillation to rate", "First-order transition probability against energy mismatch after a time t. Its area grows in proportion to t.", [["t", "time t", 1, 40, 0.5, 8], ["V", "coupling", 0.005, 0.05, 0.001, 0.02, (v) => fx(v, 3)]], [[380, 270], [330, 270]], (v, [p, q]) => {
    const f = (w, t) => (Math.abs(w) < 1e-6 ? v.V ** 2 * t * t : (2 * v.V * Math.sin(w * t / 2) / w) ** 2); plot(p, { x: [-2, 2], y: [0, Math.max(0.02, 1.1 * f(0, v.t))], xl: "energy mismatch (E_f − E_i)/ħ − ω", yl: "probability", s: [{ p: linspace(-2, 2, 1200).map((w) => [w, f(w, v.t)]), w: 1.8 }], area: [{ p: linspace(-2, 2, 1200).map((w) => [w, f(w, v.t)]) }] });
    const T = (t) => 2 * PI * v.V ** 2 * t * 20; plot(q, { x: [0, 40], y: [0, Math.max(0.1, T(40))], xl: "time", yl: "sum over 20 levels per unit energy", s: [{ p: [[0, 0], [40, T(40)]], c: "warn" }], dots: [{ x: v.t, y: T(v.t), c: "warn" }] });
    return `Peak ∝ t², width ∝ 1/t: area ∝ t. Rate 2π V² ρ = <b>${sig(2 * PI * v.V ** 2 * 20)}</b> per unit time. ${T(v.t) > 0.3 ? "The total isn't small any more: first order is no longer valid, and the decay becomes exponential." : ""}`;
  });
  W.partialwaves = (el) => frame(el, "Partial waves of a square well", "Cross section of a spherical well of radius 1 and its s, p and d parts (ħ = m = 1).", [["V", "depth V₀", 0, 14, 0.05, 1], ["k", "marker: wave number k", 0.05, 4, 0.05, 0.5]], [[560, 300]], (v, [p]) => {
    const j = (l, x) => { const s = Math.sin(x), c = Math.cos(x); return l === 0 ? s / x : l === 1 ? s / x / x - c / x : (3 / x ** 3 - 1 / x) * s - 3 * c / x / x; }, n = (l, x) => { const s = Math.sin(x), c = Math.cos(x); return l === 0 ? -c / x : l === 1 ? -c / x / x - s / x : (-3 / x ** 3 + 1 / x) * c - 3 * s / x / x; }, dj = (f, l, x) => (f(l, x + 1e-4) - f(l, x - 1e-4)) / 2e-4;
    const sg = (l, k) => { const K = Math.hypot(k, Math.sqrt(2 * v.V)), b = K * dj(j, l, K) / j(l, K), t = (k * dj(j, l, k) - b * j(l, k)) / (k * dj(n, l, k) - b * n(l, k)); return 4 * PI / k / k * (2 * l + 1) * t * t / (1 + t * t); }, ks = linspace(0.05, 4, 500), S = [0, 1, 2].map((l) => ks.map((k) => [k, sg(l, k)])), tot = ks.map((k, i) => [k, S[0][i][1] + S[1][i][1] + S[2][i][1]]), M = Math.min(150, Math.max(4, ...tot.map((q) => q[1])) * 1.1), z = Math.sqrt(2 * v.V), a = z ? 1 - Math.tan(z) / z : 0;
    plot(p, { x: [0, 4], y: [0, M], xl: "k", yl: "cross section", s: [{ p: tot, c: "muted", w: 4 }, { p: S[0] }, { p: S[1], c: "warn" }, { p: S[2], c: "good" }, { p: ks.map((k) => [k, 4 * PI / k / k]), c: "line", dash: 1 }], v: [{ x: v.k }] });
    return `s blue, p orange, d green, sum grey. Scattering length <b>${Math.abs(a) > 99 ? "very large" : fx(a)}</b>, bound s states: ${Math.floor(z / PI + 0.5)}. At k = ${fx(v.k)}: s ${fx(sg(0, v.k), 1)}, p ${fx(sg(1, v.k), 1)}. Dashed: largest possible s wave. Try V₀ = 1.23 (first bound state) and 10.1 (invisible to slow particles); sharp peaks are p and d resonances.`;
  });
  W.fano = (el) => frame(el, "Line shapes", "A resonance on a background. The parameter q tells how the direct and the resonant way interfere.", [["q", "Fano parameter q", -6, 6, 0.05, 1]], [[560, 270]], (v, [p]) => {
    const f = (e) => (v.q + e) ** 2 / (1 + e * e) / (1 + v.q ** 2), xs = linspace(-10, 10, 700); plot(p, { x: [-10, 10], y: [0, 1.1], xl: "ε = (E − E_r) / (Γ/2)", yl: "cross section (scaled)", s: [{ p: xs.map((e) => [e, 1 / (1 + e * e)]), c: "muted", dash: 1 }, { p: xs.map((e) => [e, f(e)]) }], v: [{ x: -v.q, c: "bad" }] });
    return `Exact zero at ε = −q = <b>${fx(-v.q)}</b>. ${Math.abs(v.q) < 0.1 ? "q = 0: a dip, a window in the background." : Math.abs(v.q) > 5 ? "Large q: nearly a Lorentzian (dashed)." : "In between: an asymmetric line."}`;
  });

  /* ---------- Part V ---------- */
  W.landau = (el) => frame(el, "Flux and Landau levels", "Left: a ring threaded by a magnetic flux. Right: density of states of a 2D electron gas in a field.", [["f", "flux / (h/e)", -1, 2, 0.01, 0.2], ["B", "field B", 0.5, 12, 0.1, 5, (v) => fx(v, 1) + " T"], ["n", "electron density", 1, 6, 0.1, 3, (v) => fx(v, 1) + "·10¹¹ cm⁻²"]], [[330, 270], [380, 270]], (v, [p, q]) => {
    const xs = linspace(-1, 2, 300); plot(p, { x: [-1, 2], y: [0, 3], xl: "flux / flux quantum", yl: "energy", s: [-3, -2, -1, 0, 1, 2, 3, 4].map((n) => ({ p: xs.map((f) => [f, (n - f) ** 2]), c: "muted", w: 1.2 })).concat([{ p: xs.map((f) => [f, (Math.round(f) - f) ** 2]), w: 3 }]), dots: [{ x: v.f, y: (Math.round(v.f) - v.f) ** 2, c: "warn" }] });
    const wc = 0.1158 / 0.067 * v.B, nL = 0.4836 * v.B, nu = v.n / nL * 1, g = 1, es = linspace(0, 40, 800), D = (e) => { let s = 0; for (let k = 0; k < 40; k++) s += Math.exp(-(((e - wc * (k + 0.5)) / g) ** 2) / 2); return s * wc / g / Math.sqrt(2 * PI); };
    let acc = 0, EF = 0; for (const e of es) { acc += D(e) * 0.05 / wc; if (acc > nu / 1) { EF = e; break; } } plot(q, { x: [0, 40], y: [0, Math.max(3, 1.15 * D(wc / 2))], xl: "energy (meV, GaAs)", yl: "density of states / zero-field value", s: [{ p: es.map((e) => [e, D(e)]), w: 1.6 }], area: [{ p: [[0, 0], ...es.filter((e) => e <= EF).map((e) => [e, D(e)]), [EF, 0]] }], v: [{ x: EF, c: "warn" }] });
    return `The ground state of the ring is periodic in the flux, and between whole values a current flows. In 2D: spacing ħω_c = ${fx(wc, 1)} meV, filling factor <b>${fx(2 * nu, 1)}</b> (spin counted). Near even whole numbers the Fermi level sits in a gap: a Hall plateau.`;
  });
  W.exchange = (el) => frame(el, "The exchange hole", "Two particles in a box in states 1 and 2. Probability to find them at x₁ and x₂.", [["s", "symmetry: −1 fermions (space), 0 distinct, +1 bosons", -1, 1, 1, -1, n0]], [[300, 300, 1], [330, 280]], (v, [p, q]) => {
    const N = 60, a = (x) => Math.SQRT2 * Math.sin(PI * x), b = (x) => Math.SQRT2 * Math.sin(2 * PI * x), P = (x, y) => (v.s ? (a(x) * b(y) + v.s * b(x) * a(y)) ** 2 / 2 : (a(x) ** 2 * b(y) ** 2 + b(x) ** 2 * a(y) ** 2) / 2), g = p.ctx, w = p.w; g.clearRect(0, 0, w, p.h);
    const c = document.documentElement.dataset.theme === "dark" ? [127, 179, 245] : [31, 95, 168]; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { g.fillStyle = `rgba(${c},${Math.min(1, P((i + 0.5) / N, (j + 0.5) / N) / 4.5)})`; g.fillRect(i * w / N, p.h - (j + 1) * p.h / N, w / N + 0.6, p.h / N + 0.6); } line(g, [0, p.h], [w, 0], "warn", 1); txt(g, "x₁ →", w - 24, p.h - 8); txt(g, "x₂ ↑", 22, 16);
    const D = linspace(0, 1, 60).map((d) => { let s = 0; for (let i = 0; i < 200; i++) { const x = (i + 0.5) / 200; if (x + d < 1) s += 2 * P(x, x + d) / 200; } return [d, s]; }); plot(q, { x: [0, 1], y: [0, 3.6], xl: "distance of the two particles", yl: "probability density", s: [{ p: D }] }); let m = 0; D.forEach(([d, y]) => (m += d * y / 59));
    return `Mean distance <b>${fx(m)}</b>. ${v.s < 0 ? "Never at the same place: the diagonal is empty. Electrons with parallel spins do this, and repel less." : v.s > 0 ? "Bosons (or electrons with opposite spins) like to be together." : "Without symmetry: the plain product."} No force acts between them.`;
  });
  W.atoms = (el) => frame(el, "Filling the shells", "Ionisation energy of the elements (measured) and the electron configuration.", [["Z", "atomic number Z", 1, 54, 1, 6, n0]], [[620, 280]], (v, [p]) => {
    const I = [13.6, 24.59, 5.39, 9.32, 8.3, 11.26, 14.53, 13.62, 17.42, 21.56, 5.14, 7.65, 5.99, 8.15, 10.49, 10.36, 12.97, 15.76, 4.34, 6.11, 6.56, 6.83, 6.75, 6.77, 7.43, 7.9, 7.88, 7.64, 7.73, 9.39, 6, 7.9, 9.79, 9.75, 11.81, 14, 4.18, 5.69, 6.22, 6.63, 6.76, 7.09, 7.28, 7.36, 7.46, 8.34, 7.58, 8.99, 5.79, 7.34, 8.61, 9.01, 10.45, 12.13], S = "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe".split(" ");
    let z = v.Z; const c = []; for (const [n, o] of [["1s", 2], ["2s", 2], ["2p", 6], ["3s", 2], ["3p", 6], ["4s", 2], ["3d", 10], ["4p", 6], ["5s", 2], ["4d", 10], ["5p", 6]]) { if (z <= 0) break; c.push(n + `<sup>${Math.min(z, o)}</sup>`); z -= o; }
    plot(p, { x: [0, 55], y: [0, 27], xl: "atomic number", yl: "ionisation energy (eV)", s: [{ p: I.map((y, i) => [i + 1, y]), w: 1.6 }], dots: [2, 10, 18, 36, 54].map((k) => ({ x: k, y: I[k - 1], c: "good", t: S[k - 1] })).concat([{ x: v.Z, y: I[v.Z - 1], c: "warn", t: S[v.Z - 1] }]) });
    const odd = { 24: 1, 29: 1, 41: 1, 42: 1, 44: 1, 45: 1, 46: 1, 47: 1 }; return `<b>${S[v.Z - 1]}</b>: ${c.join(" ")}${odd[v.Z] ? " by the n + l rule; the real atom moves one or two s electrons into the d shell" : ""}. ${[2, 10, 18, 36, 54].includes(v.Z) ? "A closed shell: hard to ionise." : [3, 11, 19, 37].includes(v.Z) ? "One electron outside a closed shell: easily lost." : [8, 16, 34].includes(v.Z) ? "Lower than its left neighbour: the first doubly occupied p orbital." : ""}`;
  });
  W.bond = (el) => frame(el, "A bond from one electron", "H₂⁺ from two 1s orbitals: energy curves and electron density.", [["R", "distance R / a₀", 0.8, 8, 0.05, 2.5]], [[380, 280], [330, 280]], (v, [p, q]) => {
    const E = (R, s) => { const S = Math.exp(-R) * (1 + R + R * R / 3), j = 1 / R - Math.exp(-2 * R) * (1 + 1 / R), k = Math.exp(-R) * (1 + R); return 27.211 * (-(j + s * k) / (1 + s * S) + 1 / R); }, xs = linspace(0.8, 8, 300), S = Math.exp(-v.R) * (1 + v.R + v.R ** 2 / 3);
    plot(p, { x: [0.8, 8], y: [-3, 8], xl: "R / a₀", yl: "energy (eV)", s: [{ p: xs.map((R) => [R, E(R, 1)]) }, { p: xs.map((R) => [R, E(R, -1)]), c: "bad" }], h: [{ y: 0 }], dots: [{ x: v.R, y: E(v.R, 1), c: "accent" }, { x: v.R, y: E(v.R, -1), c: "bad" }] });
    const d = (x, s) => (Math.exp(-Math.abs(x + v.R / 2)) + s * Math.exp(-Math.abs(x - v.R / 2))) ** 2 / 2 / (1 + s * S) / PI, x = linspace(-7, 7, 400); plot(q, { x: [-7, 7], y: [0, 0.35], xl: "position on the axis / a₀", yl: "electron density", s: [{ p: x.map((t) => [t, d(t, 1)]) }, { p: x.map((t) => [t, d(t, -1)]), c: "bad" }] });
    return `Bonding (blue): <b>${fx(E(v.R, 1))} eV</b>, antibonding (red): ${fx(E(v.R, -1))} eV, against a separate atom. The minimum of this simple function is −1.76 eV at 2.49 a₀ (exact −2.79 at 2.00). The red density vanishes in the middle: a node costs kinetic energy.`;
  });
  W.bcs = (el) => frame(el, "Pairs and gaps", "Occupation and excitation energy near the Fermi level in BCS theory.", [["d", "gap Δ", 0, 1, 0.01, 0.3]], [[330, 270], [380, 270]], (v, [p, q]) => {
    const xs = linspace(-2, 2, 400), E = (x) => Math.hypot(x, v.d); plot(p, { x: [-2, 2], y: [0, 1.05], xl: "ξ = energy from the Fermi level", yl: "occupation v²", s: [{ p: xs.map((x) => [x, 0.5 * (1 - x / (E(x) || 1e-9))]) }] });
    plot(q, { x: [-2, 2], y: [0, 2], xl: "ξ", yl: "energy to create an excitation", s: [{ p: xs.map((x) => [x, Math.abs(x)]), c: "muted", dash: 1 }, { p: xs.map((x) => [x, E(x)]), c: "warn" }], h: [{ y: v.d, c: "bad" }] });
    return `Lowest excitation: <b>Δ = ${fx(v.d)}</b>, a pair costs 2Δ. ${v.d < 0.02 ? "Normal metal: a sharp step, no gap." : "The step is smeared, although the temperature is zero: pairs mix empty and full states. At ξ = 0 a quasi-particle is half electron, half hole."}`;
  });

  /* ---------- Part VI ---------- */
  W.fermi = (el) => frame(el, "Only the edge counts", "Occupied states of a free electron gas at temperature T.", [["T", "temperature / T_F", 0.002, 0.6, 0.002, 0.05, (v) => fx(v, 3)]], [[560, 270]], (v, [p]) => {
    const f = (e, m) => 1 / (Math.exp(Math.min(700, (e - m) / v.T)) + 1), x = linspace(0.0005, 8, 4000); let a = -8, b = 1.2; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; let s = 0; x.forEach((e) => (s += 1.5 * Math.sqrt(e) * f(e, m) * 0.002)); if (s < 1) a = m; else b = m; }
    const xs = linspace(0, 3, 500), g = (e) => 1.5 * Math.sqrt(e); plot(p, { x: [0, 3], y: [0, 2.6], xl: "energy / E_F", yl: "states, occupied states", s: [{ p: xs.map((e) => [e, g(e)]), c: "muted" }, { p: xs.map((e) => [e, g(e) * f(e, a)]) }], area: [{ p: [[0, 0], ...xs.map((e) => [e, g(e) * f(e, a)])] }], v: [{ x: a, c: "warn" }] });
    return `Chemical potential <b>${fx(a, 3)} E_F</b> (orange). For copper (T_F = 81 600 K) this is ${n0(v.T * 81600)} K. Room temperature is T/T_F = 0.0037: practically a sharp step, so only about one electron in 200 can take up heat.`;
  });
  W.kronig = (el) => frame(el, "Bands from a periodic potential", "Kronig–Penney model: delta barriers at distance a. Left: bands. Right: the condition that allows a wave.", [["P", "strength P", 0, 10, 0.1, 3], ["n", "electrons per cell", 1, 6, 1, 1, n0]], [[380, 300], [330, 300]], (v, [p, q]) => {
    const F = (z) => Math.cos(z) + v.P * Math.sin(z) / z, b = [], N = 4000; let cur = null; for (let i = 1; i < N; i++) { const z = i * 11 / N, c = F(z); if (Math.abs(c) <= 1) { if (!cur) b.push((cur = [])); cur.push([Math.acos(c) / PI, z * z / 2 / 4.9348]); if (cur.length > 2) { const m = cur.length, d1 = cur[m - 1][0] - cur[m - 2][0], d0 = cur[m - 2][0] - cur[m - 3][0]; if (d1 * d0 < 0 && v.P < 0.02) { cur = [cur[m - 1]]; b.push(cur); } } } else cur = null; }
    const m = v.n % 2 ? (v.n + 1) / 2 : v.n / 2, bd = b[m - 1] || [], EF = v.n % 2 ? (bd[Math.floor(bd.length / 2)] || [0, 0])[1] : b[m] && bd.length ? (Math.max(...bd.map((t) => t[1])) + Math.min(...b[m].map((t) => t[1]))) / 2 : 0, cs = ["accent", "good", "bad", "muted"];
    plot(p, { x: [-1, 1], y: [0, 12], xl: "k / (π/a)", yl: "energy / (ħ²π²/2ma²)", s: b.flatMap((x, i) => [{ p: x, c: cs[i % 4] }, { p: x.map(([k, e]) => [-k, e]), c: cs[i % 4] }]), h: [{ y: EF, c: "warn" }] });
    const zs = linspace(0.02, 11, 900); plot(q, { x: [0, 11], y: [-2, 4], xl: "q a", yl: "cos(qa) + P sin(qa)/(qa)", s: [{ p: zs.map((z) => [z, F(z)]) }], h: [{ y: 1 }, { y: -1 }] });
    const gap = b[1] && b[0] ? Math.min(...b[1].map((t) => t[1])) - Math.max(...b[0].map((t) => t[1])) : 0; return `Allowed where the right-hand curve lies between −1 and 1. First gap <b>${fx(Math.max(0, gap))}</b>. ${v.n} electron${v.n > 1 ? "s" : ""} per cell: ${v.n % 2 ? "a half-filled band, a <b>metal</b>" : v.P > 0.05 ? "full bands, an <b>insulator</b>" : "no gap yet, a metal"}. Each band holds two.`;
  });
  W.tightbinding = (el) => frame(el, "Hopping makes bands", "Square lattice: the filled states in the Brillouin zone, and the density of states.", [["m", "Fermi level / t", -4, 4, 0.05, -1], ["s", "second-neighbour hopping t′ / t", -0.4, 0.4, 0.02, 0]], [[300, 300, 1], [380, 290]], (v, [p, q]) => {
    const E = (x, y) => -2 * (Math.cos(x) + Math.cos(y)) - 4 * v.s * Math.cos(x) * Math.cos(y), N = 100, g = p.ctx, w = p.w; g.clearRect(0, 0, w, p.h); let f = 0; const H = new Array(80).fill(0); g.fillStyle = css("--accent"); g.globalAlpha = 0.55;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const e = E(PI * (2 * (i + 0.5) / N - 1), PI * (2 * (j + 0.5) / N - 1)); if (e < v.m) { f++; g.fillRect(i * w / N, j * p.h / N, w / N + 0.5, p.h / N + 0.5); } }
    g.globalAlpha = 1; g.strokeStyle = css("--ink"); g.strokeRect(0.5, 0.5, w - 1, p.h - 1); txt(g, "Γ", w / 2, p.h / 2 + 4); txt(g, "M", w - 12, 16); txt(g, "X", w - 12, p.h / 2 + 4); const M = 320; for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) { const k = Math.floor((E(2 * PI * (i + 0.5) / M, 2 * PI * (j + 0.5) / M) + 6) / 12 * 80); if (k >= 0 && k < 80) H[k]++; }
    const D = H.map((h, i) => [-6 + 12 * (i + 0.5) / 80, h / M / M / 0.15]); plot(q, { x: [-6, 6], y: [0, 0.6], xl: "energy / t", yl: "density of states", s: [{ p: D }], area: [{ p: [[-6, 0], ...D.filter((d) => d[0] <= v.m), [v.m, 0]] }], v: [{ x: v.m, c: "warn" }] });
    return `Filling: <b>${fx(2 * f / N / N)}</b> electrons per site. ${Math.abs(v.m) < 0.08 && Math.abs(v.s) < 0.01 ? "Half filling: a square Fermi surface through the van Hove points X, with a peak in the density of states." : f < N * N * 0.25 ? "Few electrons: a circle, as for free particles." : f > N * N * 0.75 ? "Nearly full: a pocket of holes around M." : "The surface feels the lattice."}`;
  });
  W.blochosc = (el) => frame(el, "A constant force that doesn't move you on", "An electron in one band under a constant electric field.", [["t", "time / Bloch period", 0, 2, 0.01, 0.2], ["g", "scattering time / Bloch period", 0.02, 5, 0.02, 5]], [[330, 270], [380, 270]], (v, [p, q]) => {
    const a = Math.exp(-v.t / v.g), k = ((v.t * 2 + 1) % 2) - 1, xs = linspace(-1, 1, 200); plot(p, { x: [-1, 1], y: [-2.3, 2.3], xl: "k / (π/a)", yl: "energy / t", s: [{ p: xs.map((x) => [x, -2 * Math.cos(PI * x)]) }], dots: [{ x: k, y: -2 * Math.cos(PI * k), c: "warn" }] });
    const r = 2 * PI * v.g; plot(q, { x: [0, 2], y: [-1.1, 1.1], xl: "time / Bloch period", yl: "mean velocity", s: [{ p: linspace(0, 2, 400).map((t) => [t, (r / (1 + r * r)) * (1 - Math.exp(-t / v.g) * Math.cos(2 * PI * t)) + (1 / (1 + r * r)) * Math.exp(-t / v.g) * Math.sin(2 * PI * t) * r * r]) }], h: [{ y: r / (1 + r * r), c: "warn" }], v: [{ x: v.t }] });
    return `Steady velocity (orange) ∝ ωτ/(1 + ω²τ²) = <b>${fx(r / (1 + r * r))}</b>. ${v.g > 1 ? "Little scattering: the electron runs through the zone, turns round and swings. Hardly any current." : v.g < 0.1 ? "Strong scattering: ordinary conduction, Ohm's law." : "In between the current is largest: more field then gives less current."}`;
  });
  W.phonon = (el) => frame(el, "Vibrations of a chain with two kinds of atoms", "Acoustic and optical branch, and how the atoms move.", [["m", "mass ratio", 1, 5, 0.05, 2], ["k", "wave number k a / π", 0, 1, 0.01, 0.4], ["b", "branch (0 acoustic, 1 optical)", 0, 1, 1, 0, n0]], [[380, 270], [330, 200, 1]], (v, [p, q]) => {
    const w = (k, s) => { const a = 1 + 1 / v.m; return Math.sqrt(Math.max(0, a + s * Math.sqrt(a * a - 4 * Math.sin(k * PI / 2) ** 2 / v.m))); }, xs = linspace(-1, 1, 300); plot(p, { x: [-1, 1], y: [0, 2.2], xl: "k a / π", yl: "frequency / √(K/m)", s: [{ p: xs.map((k) => [k, w(k, -1)]) }, { p: xs.map((k) => [k, w(k, 1)]), c: "warn" }], dots: [{ x: v.k, y: w(v.k, v.b ? 1 : -1), c: v.b ? "warn" : "accent" }] });
    const W2 = w(v.k, v.b ? 1 : -1) ** 2, c = 2 * Math.cos(v.k * PI / 2), g = q.ctx; g.clearRect(0, 0, q.w, q.h); let A = c, B = 2 - W2; if (Math.hypot(A, B) < 1e-6) { A = 1; B = v.b ? -1 : 1; } const n = Math.max(Math.abs(A), Math.abs(B)); A /= n; B /= n;
    for (let i = 0; i < 12; i++) { const h = i % 2, X = 18 + i * (q.w - 36) / 11, y = q.h / 2, d = 30 * (h ? B : A) * Math.cos(v.k * PI * i / 2); line(g, [X, y], [X, y - d], "muted", 1.5); g.fillStyle = css(h ? "--warn" : "--accent"); g.beginPath(); g.arc(X, y - d, h ? 5 + 1.5 * Math.sqrt(v.m) : 6, 0, 7); g.fill(); } txt(g, "displacements (drawn upwards)", q.w / 2, q.h - 8, "muted");
    return `Gap at the zone boundary: <b>${fx(w(1, 1) - w(1, -1))}</b>. ${v.b ? "Optical: the two kinds move against each other. In an ionic crystal light can drive this." : "Acoustic: for small k all move together. That's sound."} ${v.m < 1.03 ? "Equal masses: the gap closes, and it's one branch folded back." : ""}`;
  });
  W.magnet = (el) => frame(el, "Mean-field magnet", "Magnetisation of spins ½ that feel the average of their neighbours.", [["T", "temperature / T_c", 0.02, 2, 0.01, 0.7], ["h", "external field", 0, 0.5, 0.005, 0]], [[330, 270], [380, 270]], (v, [p, q]) => {
    const sol = (T, h) => { let m = 1; for (let i = 0; i < 400; i++) m = Math.tanh((m + h) / T); return m; }, ms = linspace(-1, 1, 300), M = sol(v.T, v.h); plot(p, { x: [-1, 1], y: [-1.05, 1.05], xl: "assumed magnetisation m", yl: "resulting magnetisation", s: [{ p: [[-1, -1], [1, 1]], c: "muted", dash: 1 }, { p: ms.map((m) => [m, Math.tanh((m + v.h) / v.T)]) }], dots: [{ x: M, y: M, c: "warn" }] });
    const Ts = linspace(0.02, 2, 160); plot(q, { x: [0, 2], y: [0, 1.05], xl: "T / T_c", yl: "magnetisation", s: [{ p: Ts.map((T) => [T, sol(T, v.h)]) }], dots: [{ x: v.T, y: M, c: "warn" }], v: [{ x: 1 }] });
    return `Self-consistent solution m = <b>${fx(M)}</b>. ${v.h > 0.004 ? "A field smears the transition." : v.T < 1 ? "Below T_c the curve crosses the line at a non-zero m: the spins hold each other up." : "Above T_c only m = 0 is left."}`;
  });

  /* ---------- Part VII ---------- */
  W.planck = (el) => frame(el, "Thermal light", "Planck's law against the classical one, and the number of photons in one mode.", [["T", "temperature", 300, 8000, 50, 5800, (v) => n0(v) + " K"], ["l", "wavelength", 0.3, 12, 0.05, 0.55, (v) => fx(v) + " μm"]], [[380, 280], [330, 280]], (v, [p, q]) => {
    const pk = 2897.8 / v.T, X = 5 * pk, B = (l) => 1 / l ** 5 / Math.expm1(Math.min(600, 14388 / l / v.T)), M = B(pk), xs = linspace(X / 300, X, 400); plot(p, { x: [0, X], y: [0, 1.3], xl: "wavelength (μm)", yl: "intensity (scaled)", s: [{ p: xs.map((l) => [l, l < 0.25 * pk ? NaN : (l * v.T / 14388) / l ** 5 / M]), c: "bad", dash: 1 }, { p: xs.map((l) => [l, B(l) / M]) }], v: [{ x: pk, c: "warn" }, ...(v.l < X ? [{ x: v.l }] : [])] });
    const n = 1 / Math.expm1(Math.min(600, 14388 / v.l / v.T)), r = n / (1 + n), P = Array.from({ length: 12 }, (_, i) => (1 - r) * r ** i), st = []; P.forEach((y, i) => st.push([i, 0], [i, y], [i + 0.8, y], [i + 0.8, 0])); plot(q, { x: [0, 12], y: [0, 1], xl: "photons in one mode", yl: "probability", s: [{ p: st, w: 1.4 }], area: [{ p: st }] });
    return `Peak at <b>${fx(pk)} μm</b>. Mean number of photons in a mode of ${fx(v.l)} μm: <b>${sig(n)}</b>. ${n < 0.1 ? "Mostly none: quantum light, emission is spontaneous." : n > 2 ? "Many: the classical formula works, and stimulated emission dominates." : ""} Red: the classical law, which explodes at short waves.`;
  });
  W.dirac = (el) => frame(el, "Relativistic electron at a potential step", "Energy bands ±√(p² + m²) on both sides of a barrier of height V and width 3 (ħ = c = 1).", [["V", "height V", 0, 5, 0.02, 2.6], ["m", "mass m", 0, 1, 0.01, 0.5], ["E", "energy E", 0.2, 2, 0.01, 1.2]], [[380, 280], [330, 280]], (v, [p, q]) => {
    const E = Math.max(v.E, v.m + 0.01), ks = linspace(-1.6, 1.6, 120), b = (o, V, s, c) => ({ p: ks.map((k) => [o + k * 0.5, V + s * Math.hypot(k, v.m)]), c }); plot(p, { x: [-1, 3], y: [-2.2, 5], xl: "outside                    inside the barrier", yl: "energy", s: [b(0, 0, 1, "accent"), b(0, 0, -1, "muted"), b(2, v.V, 1, "accent"), b(2, v.V, -1, "warn")], h: [{ y: E, c: "good" }] });
    const T = (V) => { const k = Math.sqrt(E * E - v.m ** 2), u = (E - V) ** 2 - v.m ** 2, K = Math.sqrt(Math.abs(u)) + 1e-7, A = k / (E + v.m), Bq = K / (E - V + v.m || 1e-9), r = A / Bq; return u > 0 ? 1 / (Math.cos(3 * K) ** 2 + 0.25 * (r + 1 / r) ** 2 * Math.sin(3 * K) ** 2) : 1 / (Math.cosh(3 * K) ** 2 + 0.25 * (r - 1 / r) ** 2 * Math.sinh(3 * K) ** 2); };
    plot(q, { x: [0, 5], y: [0, 1.05], xl: "V", yl: "transmission", s: [{ p: linspace(0.003, 5, 700).map((V) => [V, T(V)]), w: 1.8 }], v: [{ x: v.V }] }); const z = v.V > E + v.m ? 2 : v.V > E - v.m ? 1 : 0;
    return `Transmission <b>${fx(T(v.V + 1e-6))}</b>. ${v.m < 0.01 ? "Without mass nothing is ever reflected: Klein tunnelling, as in graphene at normal incidence." : z === 2 ? "The energy (green) meets the lower band inside (orange): the particle passes as a negative-energy state." : z === 1 ? "The energy lies in the gap inside: only tunnelling." : "Ordinary motion over the step."}`;
  });
  W.decoherence = (el) => frame(el, "How a superposition dies", "Two packets at distance d in contact with surroundings. Left: density matrix |ρ(x, x′)|. Right: what an interference experiment sees.", [["d", "distance d", 0.5, 4, 0.05, 2.5], ["t", "time", 0, 2, 0.01, 0]], [[300, 300, 1], [330, 280]], (v, [p, q]) => {
    const G = 0.5, s = 0.35, N = 70, f = (x) => Math.exp(-((x - v.d / 2) ** 2) / 4 / s / s) + Math.exp(-((x + v.d / 2) ** 2) / 4 / s / s), g = p.ctx, w = p.w, c = document.documentElement.dataset.theme === "dark" ? [127, 179, 245] : [31, 95, 168]; g.clearRect(0, 0, w, p.h);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i + 0.5) / N * 7 - 3.5, y = (j + 0.5) / N * 7 - 3.5; g.fillStyle = `rgba(${c},${Math.min(1, f(x) * f(y) * Math.exp(-G * v.t * (x - y) ** 2))})`; g.fillRect(i * w / N, p.h - (j + 1) * p.h / N, w / N + 0.6, p.h / N + 0.6); } txt(g, "x →", w - 18, p.h - 8); txt(g, "x′ ↑", 20, 16);
    const C = Math.exp(-G * v.t * v.d ** 2), xs = linspace(-6, 6, 500); plot(q, { x: [-6, 6], y: [0, 2.1], xl: "position on the screen", yl: "intensity", s: [{ p: xs.map((x) => [x, Math.exp(-x * x / 12) * (1 + C * Math.cos(v.d * 2 * x))]), w: 1.8 }] });
    return `Contrast <b>${fx(C)}</b>. The rate grows with d²: twice the distance, four times as fast. The two spots off the diagonal vanish, the two on it stay: what's left is "either here or there".`;
  });
  W.chsh = (el) => frame(el, "Bell test", "Correlation of two spins in the singlet state against the angle between the detectors, and the CHSH sum S.", [["a", "step between the four settings", 0, 90, 1, 45, (v) => n0(v) + "°"], ["q", "purity of the pairs", 0.4, 1, 0.01, 1]], [[330, 270], [380, 270]], (v, [p, q]) => {
    const E = (x) => -v.q * Math.cos(x * PI / 180), L = (x) => -1 + x / 90, S = (a) => Math.abs(3 * E(a) - E(3 * a)), xs = linspace(0, 180, 200); plot(p, { x: [0, 180], y: [-1.05, 1.05], xl: "angle between detectors (degrees)", yl: "correlation E", s: [{ p: xs.map((x) => [x, L(x)]), c: "muted", dash: 1 }, { p: xs.map((x) => [x, E(x)]) }], dots: [{ x: v.a, y: E(v.a), c: "warn" }, { x: Math.min(180, 3 * v.a), y: E(3 * v.a), c: "bad" }] });
    plot(q, { x: [0, 90], y: [0, 3.1], xl: "step (degrees)", yl: "|S|", s: [{ p: linspace(0, 90, 200).map((a) => [a, S(a)]) }], h: [{ y: 2, c: "bad" }], dots: [{ x: v.a, y: S(v.a), c: "warn" }] });
    return `|S| = <b>${fx(S(v.a))}</b>. ${S(v.a) > 2.001 ? "Above 2: impossible for any local theory with predetermined answers." : "Not above 2: a local model could explain this."} The best step is 45°, giving 2√2 = 2.83. Below a purity of 0.71 no setting violates the bound. Dashed: a simple local model.`;
  });
  W.shell = (el) => frame(el, "Nuclear shells and binding", "Left: oscillator levels with spin–orbit coupling. Right: binding energy per nucleon from the mass formula.", [["k", "spin–orbit strength", 0, 0.08, 0.001, 0.06, (v) => fx(v, 3)], ["A", "mass number A", 8, 250, 1, 56, n0]], [[380, 310], [330, 300]], (v, [p, q]) => {
    const L = []; for (let N = 0; N < 7; N++) for (let l = N % 2; l <= N; l += 2) for (const j of l ? [l + 0.5, l - 0.5] : [0.5]) { const ls = (j * (j + 1) - l * (l + 1) - 0.75) / 2; L.push([N + 1.5 - v.k * (2 * ls + 0.4 * (l * (l + 1) - N * (N + 3) / 2)), 2 * j + 1, `${"spdfghi"[l]}${2 * j}/2`]); } L.sort((a, b) => a[0] - b[0]);
    const { ctx: g, w, h } = p, Y = (e) => h - 12 - (e - 1.3) / 6.2 * (h - 20); g.clearRect(0, 0, w, h); let t = 0; const mg = []; L.forEach(([e, d, n], i) => { t += d; line(g, [60, Y(e)], [w - 130, Y(e)], "accent", 1.8); const nx = L[i + 1]; if (nx && nx[0] - e > 0.27) { mg.push(t); if (Y(nx[0]) > 8) txt(g, String(t), w - 90, (Y(e) + Y(nx[0])) / 2 + 4, "warn"); } if (!L[i - 1] || Math.abs(Y(e) - Y(L[i - 1][0])) > 9) txt(g, n, 32, Y(e) + 4, "muted"); }); txt(g, "energy ↑", w - 40, 14, "muted");
    const B = (A) => { let b = -1e9, z = 0; for (let Z = Math.floor(A / 3); Z <= A / 2 + 1; Z++) { const e = 15.75 * A - 17.8 * A ** (2 / 3) - 0.711 * Z * (Z - 1) / A ** (1 / 3) - 23.7 * (A - 2 * Z) ** 2 / A; if (e > b) { b = e; z = Z; } } return [b / A, z]; }; const [bA, zA] = B(v.A); plot(q, { x: [0, 250], y: [6, 9.2], xl: "mass number A", yl: "binding per nucleon (MeV)", s: [{ p: linspace(8, 250, 243).map((A) => [A, B(Math.round(A))[0]]) }], dots: [{ x: v.A, y: bA, c: "warn" }] });
    return `Large gaps after <b>${mg.filter((x) => x < 130).join(", ")}</b> nucleons. Nature: 2, 8, 20, 28, 50, 82, 126. ${v.k < 0.01 ? "Without spin–orbit coupling: 2, 8, 20, 40, 70, 112." : ""} Best charge for A = ${v.A}: Z = ${zA}, ${fx(bA)} MeV per nucleon.`;
  });
  W.convergence = (el) => frame(el, "How fast does it converge?", "Error of the ground state of a quartic well, computed in your browser by two methods.", [["n", "number of points or basis functions", 4, 40, 1, 16, n0]], [[560, 290]], (v, [p]) => {
    const st = W._conv || (W._conv = {}), ex = 0.4208049744754;
    const fd = (n) => { const L = 9, h = L / (n + 1), H = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 / h / h + (-L / 2 + (i + 1) * h) ** 4 / 4 : Math.abs(i - j) === 1 ? -0.5 / h / h : 0))); return eigsym(H).e[0]; };
    const ho = (n) => { const m = n + 4, X = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (Math.abs(i - j) === 1 ? Math.sqrt(Math.max(i, j) / 2 / 1.6) : 0))), mul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0))), X2 = mul(X, X), X4 = mul(X2, X2); return eigsym(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1.6 * (i + 0.5) : 0) - 0.5 * 2.56 * X2[i][j] + X4[i][j] / 4))).e[0]; };
    if (!st.a) { st.n = [4, 6, 8, 10, 12, 16, 20, 24, 30, 40]; st.a = st.n.map((n) => [n, Math.log10(Math.abs(fd(n) - ex) + 1e-13)]); st.b = st.n.map((n) => [n, Math.log10(Math.abs(ho(n) - ex) + 1e-13)]); }
    const A = fd(v.n), B = ho(v.n); plot(p, { x: [4, 40], y: [-11, 1], xl: "size of the matrix", yl: "log₁₀ of the error", s: [{ p: st.a }, { p: st.b, c: "warn" }], v: [{ x: v.n }] });
    return `Finite differences (blue): ${fx(A, 6)}, error ${sig(Math.abs(A - ex))}. Oscillator functions (orange): <b>${fx(B, 8)}</b>, error ${sig(Math.abs(B - ex))}. Exact 0.42080497. A power law against an exponential: a basis that fits the problem wins by far. The orange values never lie below the exact one.`;
  });
  W.chooser = (el) => {
    el.innerHTML = `<div class="w-head"><span class="w-tag">Interactive</span><b>Which method should I use?</b></div><div class="muted small">Answer four questions. The advice leads to the module that teaches the method.</div>
      <div class="w-row">How many particles? <select class="a"><option value="1">one, or a relative motion</option><option value="2">a few (2 to 10)</option><option value="m">many</option></select></div>
      <div class="w-row">What do you want? <select class="b"><option value="e">bound states and energies</option><option value="s">scattering</option><option value="t">motion in time</option><option value="T">properties at a temperature</option></select></div>
      <div class="w-row">Is there a small parameter? <select class="c"><option value="n">no</option><option value="p">yes: close to a solvable problem</option><option value="w">yes: the wavelength is short</option></select></div>
      <div class="w-row">Isolated? <select class="d"><option value="i">isolated</option><option value="o">coupled to surroundings</option></select></div><p class="w-say"></p>`;
    const q = (s) => el.querySelector(s), go = () => {
      const a = q(".a").value, b = q(".b").value, c = q(".c").value, d = q(".d").value; let t;
      if (d === "o") t = "<b>Density matrix and master equation</b>, or quantum jumps for large spaces. Modules 33, 35.";
      else if (b === "e") t = c === "w" ? "<b>WKB quantisation</b>: one integral. Module 10." : c === "p" ? "<b>Perturbation theory</b>. Diagonalise degenerate groups first. Module 16." : a === "1" ? "<b>Grid and matrix, or shooting</b> (Numerov). Central force: the radial equation. Modules 6, 13, 38." : a === "2" ? "<b>Variational method</b> with a good basis, or diffusion Monte Carlo. Modules 18, 38." : "<b>Mean field</b> (Hartree–Fock, density functionals) first. Strong correlation: exact diagonalisation, DMRG. Modules 24, 26, 38.";
      else if (b === "s") t = c === "p" ? "<b>Born approximation</b>: Fourier transform of the potential. Module 20." : c === "w" ? "<b>Tunnelling exponent</b> or classical orbits with phases. Module 10." : a === "1" ? "<b>Phase shifts</b> for slow particles, transfer matrices in one dimension. Modules 6, 20." : "<b>Coupled channels</b> and the S matrix. Module 21.";
      else if (b === "t") t = c === "p" ? "<b>Time-dependent perturbation theory</b>, the golden rule for a continuum. Module 19." : c === "w" ? "<b>Classical motion of packets</b>, Ehrenfest and Bloch electrons. Modules 5, 10, 30." : a === "m" ? "<b>Krylov or tensor-network evolution</b>. Modules 8, 38." : "<b>Split operator</b>, or Chebyshev for constant H. Modules 5, 8.";
      else t = a === "m" ? "<b>Quantum statistics</b> for free particles, path-integral Monte Carlo for bosons. Modules 9, 23, 27." : "<b>Sum over levels</b> with Boltzmann weights, or path integrals in imaginary time. Modules 7, 9.";
      q(".w-say").innerHTML = t;
    };
    el.querySelectorAll("select").forEach((s) => (s.onchange = go)); go();
  };
})();
