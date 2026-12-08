/* Gráficos SVG nativos — dados reais exportados por build/export_data.R */
(function () {
  const D = window.DECK_DATA;
  const NS = "http://www.w3.org/2000/svg";
  const C = { gold: "#E2B33C", red: "#E0413A", data: "#5C6470", data2: "#8A919C", line: "#2A2A30", text: "#ECE8DF", muted: "#9A968C", pt: "#B8BDC6" };

  function el(parent, tag, attrs, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    parent.appendChild(e);
    return e;
  }
  const fmt = (x, d = 2) => x.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const lin = (d0, d1, r0, r1) => v => r0 + (v - d0) / (d1 - d0) * (r1 - r0);

  /* ---------- eixos genéricos ---------- */
  function axes(g, x0, y0, w, h, sx, sy, xt, yt, xf, yf) {
    xt.forEach(v => { el(g, "line", { x1: sx(v), x2: sx(v), y1: y0, y2: y0 + h, class: "grid" }); el(g, "text", { x: sx(v), y: y0 + h + 22, "text-anchor": "middle", class: "tick" }, xf(v)); });
    yt.forEach(v => { el(g, "line", { x1: x0, x2: x0 + w, y1: sy(v), y2: sy(v), class: "grid" }); el(g, "text", { x: x0 - 10, y: sy(v) + 5, "text-anchor": "end", class: "tick" }, yf(v)); });
    el(g, "path", { d: `M${x0} ${y0} V${y0 + h} H${x0 + w}`, class: "ax", "data-e": "draw", pathLength: 1 });
  }

  /* ================= S2 · box-plots ================= */
  function boxplots() {
    const svg = document.getElementById("c-box");
    const spec = [
      { k: "Likes", t: "Likes (milhares)", max: 60, ticks: [0, 20, 40, 60], f: v => fmt(v, 0) },
      { k: "Views", t: "Views", max: 3200000, ticks: [0, 1e6, 2e6], f: v => v === 0 ? "0" : fmt(v / 1e6, 0) + " mi" },
      { k: "Comments", t: "Comments", max: 8000, ticks: [0, 2000, 4000, 6000, 8000], f: v => fmt(v, 0) },
      { k: "Length", t: "Length (segundos)", max: 800, ticks: [0, 200, 400, 600, 800], f: v => fmt(v, 0) },
    ];
    const lab = {
      Likes: { 3: "#3 RX · 57,0 mil", 5: "#5 Jaspion · 55,0 mil" },
      Views: { 3: "#3 RX · 3.029.958" },
      Comments: { 5: "#5 Jaspion · 7.165" },
      Length: { 5: "#5 Jaspion · 753 s" },
    };
    const pw = 245, top = 50, h = 580;
    spec.forEach((s, i) => {
      const b = D.box[s.k], x0 = i * pw + 62, cx = x0 + 52;
      const g = el(svg, "g", {});
      el(g, "text", { x: x0 - 50, y: 20, class: "cap" }, s.t);
      const sy = lin(0, s.max, top + h, top);
      s.ticks.forEach(v => el(g, "text", { x: x0 - 8, y: sy(v) + 5, "text-anchor": "end", class: "tick" }, s.f(v)));
      el(g, "path", { d: `M${x0} ${top} V${top + h}`, class: "ax", "data-e": "draw", pathLength: 1 });
      const bw = 66;
      el(g, "path", { d: `M${cx} ${sy(b.lo)} V${sy(b.q1)} M${cx} ${sy(b.q3)} V${sy(b.hi)} M${cx - 16} ${sy(b.lo)} h32 M${cx - 16} ${sy(b.hi)} h32`, stroke: C.data2, "stroke-width": 2, fill: "none", "data-e": "draw", pathLength: 1 });
      el(g, "rect", { x: cx - bw / 2, y: sy(b.q3), width: bw, height: sy(b.q1) - sy(b.q3), fill: "rgba(92,100,112,.35)", stroke: C.data2, "stroke-width": 2, "data-e": "growy" });
      el(g, "line", { x1: cx - bw / 2, x2: cx + bw / 2, y1: sy(b.med), y2: sy(b.med), stroke: C.text, "stroke-width": 3, "data-e": "fade" });
      const my = sy(b.mean);
      el(g, "path", { d: `M${cx} ${my - 9} l9 9 l-9 9 l-9 -9 z`, fill: C.gold, "data-e": "pop" });
      (b.out || []).forEach(o => {
        const y = sy(o.v), L = lab[s.k][o.obs];
        el(g, "circle", { cx, cy: y, r: L ? 7 : 5, fill: L ? C.gold : "none", stroke: L ? C.gold : C.data2, "stroke-width": 2, "data-e": "pop" });
        if (L) el(g, "text", { x: cx + 14, y: y + (s.k === "Likes" && o.obs === 5 ? 20 : 2), class: "labg", "data-e": "fade" }, L);
      });
    });
    // legenda
    const lg = el(svg, "g", { "data-e": "fade" });
    el(lg, "path", { d: `M66 671 l8 8 l-8 8 l-8 -8 z`, fill: C.gold });
    el(lg, "text", { x: 82, y: 685, class: "lab", fill: C.muted }, "média");
    el(lg, "line", { x1: 160, x2: 190, y1: 679, y2: 679, stroke: C.text, "stroke-width": 3 });
    el(lg, "text", { x: 198, y: 685, class: "lab" }, "mediana");
    el(lg, "circle", { cx: 300, cy: 679, r: 6, fill: C.gold });
    el(lg, "text", { x: 314, y: 685, class: "lab" }, "atípicos rotulados (#3 RX, #5 Jaspion)");
  }

  /* ================= S3 · waffle ================= */
  function waffle() {
    const box = document.getElementById("c-waffle");
    const shades = ["#8A919C", "#5C6470", "#454B55", "#33373F"];
    const pct = n => fmt(100 * n / 29, 1) + "%";
    D.waffle.forEach(w => {
      const row = document.createElement("div"); row.className = "wrow"; row.setAttribute("data-e", "fade");
      const name = document.createElement("span"); name.className = "wn"; name.textContent = w.var;
      const sq = document.createElement("div"); sq.className = "wsq";
      const leg = document.createElement("div"); leg.className = "wleg";
      const parts = [];
      w.levels.forEach((l, li) => {
        const isRec = l.name === "Rede Record";
        [].concat(l.obs).forEach((o, k) => {
          const i = document.createElement("i");
          i.style.background = isRec ? C.red : shades[li];
          if (isRec) { i.classList.add("gap"); i.style.boxShadow = "0 0 0 3px rgba(224,65,58,.35)"; }
          i.title = "#" + o;
          sq.appendChild(i);
        });
        parts.push(isRec
          ? `<span class="rec"><span class="sw" style="background:${C.red}"></span>${l.name} ${l.n} (${pct(l.n)}) — #22 <i>Spectreman</i></span>`
          : `<b><span class="sw" style="background:${shades[li]}"></span>${l.name}</b> ${l.n} (${pct(l.n)})`);
      });
      leg.innerHTML = parts.join(" &nbsp;|&nbsp; ");
      row.append(name, sq, leg);
      box.appendChild(row);
    });
  }

  /* ================= S3 · dispersões ================= */
  function scatters() {
    const svg = document.getElementById("c-scat");
    const P = D.pts;
    const panels = [
      { t: "Likes × Views (r = 0,9265)", x: "views", y: "likes", xm: 3.2e6, ym: 60, xt: [0, 1e6, 2e6, 3e6], yt: [0, 20, 40, 60], xf: v => v ? fmt(v / 1e6, 0) + " mi" : "0" },
      { t: "Likes × Comments (r = 0,8899)", x: "comments", y: "likes", xm: 8000, ym: 60, xt: [0, 2000, 4000, 6000, 8000], yt: [0, 20, 40, 60], xf: v => fmt(v, 0) },
      { t: "Length × Comments (r = 0,8671)", x: "length", y: "comments", xm: 800, ym: 8000, xt: [0, 200, 400, 600, 800], yt: [0, 4000, 8000], xf: v => fmt(v, 0), yf: v => fmt(v, 0), remote: true },
    ];
    const W = 500, H = 250, gap = 118;
    panels.forEach((p, i) => {
      const x0 = 70 + i * (W + gap), y0 = 34;
      const g = el(svg, "g", {});
      el(g, "text", { x: x0 - 60, y: 14, class: "cap" }, p.t);
      const sx = lin(0, p.xm, x0, x0 + W), sy = lin(0, p.ym, y0 + H, y0);
      axes(g, x0, y0, W, H, sx, sy, p.xt, p.yt, p.xf, p.yf || (v => fmt(v, 0)));
      P.forEach(d => {
        const hi = d.obs === 3 || d.obs === 5;
        el(g, "circle", { cx: sx(d[p.x]), cy: sy(d[p.y]), r: hi ? 7 : 5, fill: hi ? C.gold : C.pt, "fill-opacity": hi ? 1 : .8, "data-e": "pop" });
        if (hi) {
          const lbl = d.obs === 3 ? "#3 RX" : (p.remote ? "#5 Jaspion · ponto remoto" : "#5 Jaspion");
          el(g, "text", { x: sx(d[p.x]) - 12, y: sy(d[p.y]) + (d.obs === 5 && p.x === "views" ? 24 : -12), "text-anchor": "end", class: "labg", "data-e": "fade" }, lbl);
        }
      });
    });
  }

  /* ================= S4/S5 · barras horizontais (componente compartilhado) ================= */
  function hbars(svgId, items, o) {
    const svg = document.getElementById(svgId);
    const x0 = 180, xw = 760, rowH = 40, top = 10;
    const sx = lin(0, o.max, x0, x0 + xw);
    const g = el(svg, "g", {});
    o.ticks.forEach(v => { el(g, "line", { x1: sx(v), x2: sx(v), y1: top, y2: top + rowH * 13, class: "grid" }); el(g, "text", { x: sx(v), y: top + rowH * 13 + 26, "text-anchor": "middle", class: "tick" }, fmt(v, o.tickDec || 0)); });
    el(g, "text", { x: x0 + xw, y: top + rowH * 13 + 54, "text-anchor": "end", class: "cap" }, o.axis);
    items.forEach((it, i) => {
      const y = top + i * rowH;
      const strong = o.strong(it);
      el(g, "text", { x: x0 - 14, y: y + rowH / 2 + 6, "text-anchor": "end", class: "lab", fill: strong ? o.strongText : C.muted, "font-family": "B612 Mono" }, it.name);
      el(g, "rect", { x: x0, y: y + 8, width: Math.max(2, sx(it.v) - x0), height: rowH - 16, fill: strong ? o.strongFill : C.data, "data-e": "grow", "data-d": o.delay ? o.delay(it, i) : null });
      const L = o.label(it);
      if (L) el(g, "text", { x: sx(it.v) + 10, y: y + rowH / 2 + 6, class: strong ? o.strongLab : "lab", "data-e": "fade" }, L);
    });
    el(g, "line", { x1: sx(o.cut), x2: sx(o.cut), y1: top - 6, y2: top + rowH * 13 + 4, class: o.cutClass, "data-e": "draw", pathLength: 1 });
    el(g, "text", { x: sx(o.cut) + 8, y: top + rowH * 13 - 4, class: o.cutClass === "cut" ? "labr" : "labg", "data-e": "fade" }, o.cutLabel);
    if (o.note) el(g, "text", { x: x0 + xw, y: top + rowH * 13 - 4, "text-anchor": "end", class: "lab", fill: C.muted, "data-e": "fade" }, o.note);
    return g;
  }

  function vifs() {
    const full = D.vif_full.map(d => ({ name: d.name, v: d.vif })).sort((a, b) => b.v - a.v);
    const rt = { Comments: "5,31", Length: "4,32", Views: "2,62" };
    hbars("c-vif1", full, {
      max: 30, ticks: [0, 5, 10, 15, 20, 25, 30], axis: "VIF", cut: 5, cutClass: "cut", cutLabel: "VIF = 5",
      strong: it => it.v > 5, strongFill: C.red, strongText: "#FFB3AE", strongLab: "labr",
      label: it => it.v > 5 ? `${fmt(it.v, 2)} · √VIF = ${rt[it.name]}` : null,
      note: "demais 10 colunas: todos ≤ 3,35",
      delay: it => it.v > 5 ? 900 : null,
    });
    const nl = D.vif_nolen.map(d => ({ name: d.name, v: d.vif })).sort((a, b) => b.v - a.v);
    const shown = { Comments: 1, Views: 1, Singers: 1, Year: 1, "Broad:Record": 1, Lifetime: 1 };
    hbars("c-vif2", nl, {
      max: 30, ticks: [0, 5, 10, 15, 20, 25, 30], axis: "VIF", cut: 5, cutClass: "cut", cutLabel: "VIF = 5",
      strong: () => false,
      label: it => shown[it.name] ? `${it.name} = ${fmt(it.v, 2)}` : null,
      note: "demais 6 colunas entre 1,30 e 1,75",
    });
  }

  function eig() {
    const svg = document.getElementById("c-eig");
    const rows = [["Length*", D.eigvec.Length, "+0,5817"], ["Views*", D.eigvec.Views, "+0,3045"], ["Comments*", D.eigvec.Comments, "−0,7301"]];
    const z = 300, k = 300, rh = 54;
    el(svg, "line", { x1: z, x2: z, y1: 4, y2: rh * 3 + 6, stroke: C.muted, "stroke-width": 1.5, "data-e": "draw", pathLength: 1 });
    el(svg, "text", { x: z, y: rh * 3 + 30, "text-anchor": "middle", class: "tick" }, "0");
    rows.forEach((r, i) => {
      const y = 10 + i * rh, w = Math.abs(r[1]) * k;
      const x = r[1] >= 0 ? z : z - w;
      el(svg, "rect", { x, y, width: w, height: rh - 18, fill: C.red, "data-e": r[1] >= 0 ? "grow" : "growl", "data-d": 1100 + i * 90 });
      el(svg, "text", { x: r[1] >= 0 ? z - 12 : z + 12, y: y + rh / 2 - 2, "text-anchor": r[1] >= 0 ? "end" : "start", class: "lab", "font-family": "B612 Mono" }, r[0]);
      el(svg, "text", { x: r[1] >= 0 ? z + w + 10 : z - w - 10, y: y + rh / 2 - 2, "text-anchor": r[1] >= 0 ? "start" : "end", class: "labr", "data-e": "fade" }, r[2]);
    });
  }

  /* ================= S6 · |t_c| ================= */
  function tbars() {
    const items = D.tvals.map(d => ({ name: d.name, v: d.t })).sort((a, b) => b.v - a.v);
    const shown = { Views: "10,063", Comments: "6,818", Length: "2,022", "Broad:Band": "1,933", Year: "1,184", "Studio:Yes": "1,148", Singers: "0,991" };
    hbars("c-t", items, {
      max: 11, ticks: [0, 2, 4, 6, 8, 10], axis: "|t_c|", cut: 2.1314, cutClass: "cutg", cutLabel: "2,1314",
      strong: it => it.v > 2.1314, strongFill: C.gold, strongText: C.gold, strongLab: "labg",
      label: it => shown[it.name] ? shown[it.name] + (it.v > 2.1314 ? "  · rejeito H0" : "") : null,
      note: "demais entre 0,250 e 0,868 · não rejeito H0",
    });
  }

  /* ================= S8 · painel de resíduos ================= */
  function residuals() {
    const svg = document.getElementById("c-res");
    const R = D.resid;
    const W = 760, H = 220, gx = 868, gy = 318;
    const hi = d => d.obs === 5 || d.obs === 15;
    const name = d => d.obs === 5 ? "#5 Jaspion" : "#15 Jiraiya";
    const yt = [-3, 0, 3], sy0 = y0 => lin(-4, 4, y0 + H, y0);
    function panel(ix, iy, title, xs, xm, xt, xf, bands, refline) {
      const x0 = 80 + ix * gx, y0 = 34 + iy * gy;
      const g = el(svg, "g", {});
      el(g, "text", { x: x0 - 70, y: y0 - 14, class: "cap" }, title);
      const sx = lin(xs[0], xs[1], x0, x0 + W), sy = sy0(y0);
      axes(g, x0, y0, W, H, sx, sy, xt, yt, xf, v => fmt(v, 0));
      el(g, "line", { x1: x0, x2: x0 + W, y1: sy(0), y2: sy(0), stroke: C.muted, "stroke-width": 1 });
      if (bands) [-3, 3].forEach(b => el(g, "line", { x1: x0, x2: x0 + W, y1: sy(b), y2: sy(b), class: "cut", "data-e": "draw", pathLength: 1 }));
      if (refline) el(g, "line", { x1: sx(-3), y1: sy(-3), x2: sx(3), y2: sy(3), class: "cutg", "data-e": "draw", pathLength: 1 });
      R.forEach(d => {
        el(g, "circle", { cx: sx(xm(d)), cy: sy(d.t), r: hi(d) ? 7 : 5, fill: hi(d) ? C.gold : C.pt, "fill-opacity": hi(d) ? 1 : .8, "data-e": "pop" });
        if (hi(d)) el(g, "text", { x: sx(xm(d)) + 12, y: sy(d.t) + (d.t > 0 ? 6 : 6), class: "labg", "data-e": "fade" }, name(d));
      });
    }
    panel(0, 0, "1 · QQ-plot normal (R-student)", [-2.6, 2.6], d => d.qx, [-2, -1, 0, 1, 2], v => fmt(v, 0), false, true);
    panel(1, 0, "2 · R-student vs. Ŷ (bandas em ±3)", [0, 60], d => d.yhat, [0, 20, 40, 60], v => fmt(v, 0), true, false);
    panel(0, 1, "3 · R-student vs. ordem temporal de postagem", [0, 30], d => d.ord, [1, 10, 20, 29], v => fmt(v, 0), true, false);
    // painel 4: duas regressões parciais
    const x0b = 80 + gx, y0b = 34 + gy, w2 = 340;
    el(svg, "text", { x: x0b - 70, y: y0b - 14, class: "cap" }, "4 · Regressões parciais (VIF = 1,83)");
    [["Views | Comments", "avp_vx", "avp_vy", D.avp_slopes.v], ["Comments | Views", "avp_cx", "avp_cy", D.avp_slopes.c]].forEach((p, i) => {
      const x0 = x0b + i * (w2 + 80);
      const xs = R.map(d => d[p[1]]), ys = R.map(d => d[p[2]]);
      const xmn = Math.min(...xs), xmx = Math.max(...xs), ymn = Math.min(...ys), ymx = Math.max(...ys);
      const padx = (xmx - xmn) * .08, pady = (ymx - ymn) * .1;
      const sx = lin(xmn - padx, xmx + padx, x0, x0 + w2), sy = lin(ymn - pady, ymx + pady, y0b + H, y0b);
      const g = el(svg, "g", {});
      el(g, "text", { x: x0, y: y0b + 18, class: "lab", fill: C.muted }, p[0]);
      el(g, "path", { d: `M${x0} ${y0b} V${y0b + H} H${x0 + w2}`, class: "ax", "data-e": "draw", pathLength: 1 });
      const xa = xmn - padx, xb = xmx + padx;
      el(g, "line", { x1: sx(xa), y1: sy(p[3] * xa), x2: sx(xb), y2: sy(p[3] * xb), class: "cutg", "data-e": "draw", pathLength: 1 });
      R.forEach(d => el(g, "circle", { cx: sx(d[p[1]]), cy: sy(d[p[2]]), r: hi(d) ? 6 : 4.5, fill: hi(d) ? C.gold : C.pt, "fill-opacity": hi(d) ? 1 : .8, "data-e": "pop" }));
      el(g, "text", { x: x0 + w2, y: y0b + H + 24, "text-anchor": "end", class: "tick" }, "resíduo da preditora | outra");
    });
  }

  /* ================= S10 · Box-Cox ================= */
  function boxcox() {
    const B = D.boxcox;
    function curve(svgId, lam, ll, xr, xt, W, H, zoom) {
      const svg = document.getElementById(svgId);
      const x0 = 70, y0 = 14;
      const idx = lam.map((l, i) => i).filter(i => lam[i] >= xr[0] - 1e-9 && lam[i] <= xr[1] + 1e-9);
      const ys = idx.map(i => ll[i]);
      const ymn = zoom ? B.lim95 - (Math.max(...ys) - B.lim95) * .9 : Math.min(...ys), ymx = Math.max(...ys);
      const pad = (ymx - ymn) * .08;
      const sx = lin(xr[0], xr[1], x0, x0 + W), sy = lin(ymn - pad, ymx + pad, y0 + H, y0);
      const g = el(svg, "g", {});
      el(g, "rect", { x: sx(B.ci[0]), y: y0, width: sx(B.ci[1]) - sx(B.ci[0]), height: H, fill: "rgba(226,179,60,.14)", "data-e": "fade" });
      xt.forEach(v => el(g, "text", { x: sx(v), y: y0 + H + 24, "text-anchor": "middle", class: "tick" }, fmt(v, zoom ? 2 : 1)));
      el(g, "path", { d: `M${x0} ${y0} V${y0 + H} H${x0 + W}`, class: "ax", "data-e": "draw", pathLength: 1 });
      el(g, "text", { x: x0 + W, y: y0 + H + 50, "text-anchor": "end", class: "cap" }, "λ");
      el(g, "text", { x: x0 - 16, y: y0 + 10, "text-anchor": "end", class: "tick", transform: `rotate(-90 ${x0 - 40} ${y0 + H / 2})` }, "");
      const dpath = idx.map((i, k) => (k ? "L" : "M") + sx(lam[i]).toFixed(1) + " " + sy(ll[i]).toFixed(1)).join(" ");
      el(g, "path", { d: dpath, stroke: C.text, "stroke-width": 3, fill: "none", "data-e": "draw", pathLength: 1 });
      if (zoom) {
        el(g, "line", { x1: x0, x2: x0 + W, y1: sy(B.lim95), y2: sy(B.lim95), class: "cut", "data-e": "draw", pathLength: 1 });
        el(g, "text", { x: sx(B.ci[0]) + 6, y: y0 + H - 10, class: "labg", "data-e": "fade" }, "1,010");
        el(g, "text", { x: sx(B.ci[1]) - 6, y: y0 + H - 10, "text-anchor": "end", class: "labg", "data-e": "fade" }, "1,197");
        el(g, "line", { x1: sx(1), x2: sx(1), y1: y0, y2: y0 + H, stroke: "#ECE8DF", "stroke-width": 2.5, "stroke-dasharray": "3 5", "data-e": "draw", pathLength: 1 });
        el(g, "text", { x: sx(1) - 8, y: y0 + 26, "text-anchor": "end", class: "lab", "data-e": "fade" }, "λ = 1");
        el(g, "line", { x1: sx(B.lam_hat), x2: sx(B.lam_hat), y1: y0, y2: y0 + H, stroke: C.gold, "stroke-width": 2, "data-e": "draw", pathLength: 1 });
        el(g, "text", { x: sx(B.lam_hat) + 10, y: sy(B.lim95) + 52, class: "labg", "data-e": "fade" }, "λ̂ = 1,109");
      } else {
        const marks = [[0, "log Y (λ = 0)"], [0.5, "√Y (λ = 0,5)"], [1, "sem transformação (λ = 1)"]];
        marks.forEach(([v, t], i) => {
          el(g, "line", { x1: sx(v), x2: sx(v), y1: y0, y2: y0 + H, stroke: v === 1 ? C.text : C.data2, "stroke-width": 2, "stroke-dasharray": "3 6", "data-e": "draw", pathLength: 1 });
          el(g, "text", { x: sx(v) + (v === 1 ? -10 : 10), y: v === 1 ? y0 + H - 40 : y0 + 26 + i * 30, "text-anchor": v === 1 ? "end" : "start", class: v === 1 ? "lab" : "lab", fill: v === 1 ? C.text : C.muted, "data-e": "fade" }, t);
        });
        el(g, "circle", { cx: sx(B.lam_hat), cy: sy(Math.max(...ys)), r: 7, fill: C.gold, "data-e": "pop" });
        el(g, "text", { x: sx(B.ci[1]) + 22, y: y0 + 22, class: "labg", "data-e": "fade" }, "λ̂ = 1,109");
        el(g, "text", { x: sx(B.ci[1]) + 8, y: y0 + H - 12, class: "labg", "data-e": "fade" }, "IC 95%");
      }
    }
    curve("c-bc", B.lambda, B.ll, [-1, 2], [-1, -0.5, 0, 0.5, 1, 1.5, 2], 970, 370, false);
    curve("c-bcz", B.fine_lambda, B.fine_ll, [0.95, 1.25], [0.95, 1, 1.05, 1.1, 1.15, 1.2, 1.25], 510, 270, true);
  }

  /* ================= S11 · observado vs predito ================= */
  function obsPred() {
    const svg = document.getElementById("c-op");
    const x0 = 60, y0 = 12, W = 230, H = 230;
    const sx = lin(0, 60, x0, x0 + W), sy = lin(0, 60, y0 + H, y0);
    const g = el(svg, "g", {});
    axes(g, x0, y0, W, H, sx, sy, [0, 30, 60], [0, 30, 60], v => fmt(v, 0), v => fmt(v, 0));
    el(g, "line", { x1: sx(0), y1: sy(0), x2: sx(60), y2: sy(60), class: "cutg", "data-e": "draw", pathLength: 1 });
    el(g, "text", { x: sx(46) + 8, y: sy(40), class: "tick" }, "y = x");
    const lbl = { 3: "#3 RX", 5: "#5 Jaspion", 15: "#15 Jiraiya" };
    D.resid.forEach(d => {
      const h = lbl[d.obs];
      el(g, "circle", { cx: sx(d.yhat), cy: sy(d.obsY), r: h ? 6 : 4.5, fill: h ? C.gold : C.pt, "fill-opacity": h ? 1 : .8, "data-e": "pop" });
      if (h) el(g, "text", { x: sx(d.yhat) + (d.obs === 15 ? 10 : -10), y: sy(d.obsY) + (d.obs === 5 ? 20 : -8), "text-anchor": d.obs === 15 ? "start" : "end", class: "labg", "font-size": 15, "data-e": "fade" }, h);
    });
    el(g, "text", { x: x0 + W / 2, y: y0 + H + 44, "text-anchor": "middle", class: "tick" }, "predito (mil)");
    el(g, "text", { x: 12, y: y0 + H / 2, "text-anchor": "middle", class: "tick", transform: `rotate(-90 12 ${y0 + H / 2})` }, "observado (mil)");
    const q = el(g, "g", { "data-e": "fade" });
    [["Observado vs. Predito", "cap"], ["R² = 98,81%", "lab"], ["R²a = 98,72%", "lab"], ["R²PRESS = 91,77%", "labg"]].forEach((t, i) =>
      el(q, "text", { x: x0 + W + 40, y: y0 + 30 + i * 36, class: t[1] }, t[0]));
  }

  window.buildCharts = function () {
    boxplots(); waffle(); scatters(); vifs(); eig(); tbars(); residuals(); boxcox(); obsPred();
  };
})();
