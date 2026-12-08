/* Motor de cenas: varredura → superfície vazia → entradas → leitura estável  (ver storyboard.md) */
(function () {
  const params = new URLSearchParams(location.search);
  const REMOTE_ID = params.get("remote");
  const CDN = {
    peer: "https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js",
    qr: "https://cdn.jsdelivr.net/npm/qrcode-generator@2.0.4/dist/qrcode.js",
  };
  const loadScript = src => new Promise((ok, fail) => {
    const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => fail(new Error("falha ao carregar " + src));
    document.head.appendChild(s);
  });

  /* tempo planejado (acumulado) por slide, vindo da transcrição */
  const PLAN = (window.DECK_NOTES || []).map(n => { const [m, x] = String(n.acc).split(":").map(Number); return (m * 60 + x) * 1000; });
  const TOTAL = PLAN.length ? PLAN[PLAN.length - 1] : 16 * 60000;
  const mmss = ms => { const t = Math.floor(Math.max(0, ms) / 1000); return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); };
  function paceOf(e, i, active) {      // ritmo contra a janela planejada do slide atual
    if (!active || i < 0 || !PLAN.length) return { k: "", txt: "" };
    const lo = i > 0 ? PLAN[i - 1] : 0, hi = PLAN[i];
    if (e > hi) return { k: "late", txt: "atrasado +" + mmss(e - hi) };
    if (e < lo) return { k: "early", txt: "adiantado −" + mmss(lo - e) };
    return { k: "ok", txt: "no ritmo" };
  }

  if (REMOTE_ID) { startRemote(REMOTE_ID); return; }

  /* ---------------- palco ---------------- */
  const stage = document.getElementById("stage");
  function fit() {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  }
  window.addEventListener("resize", fit); fit();

  window.buildCharts();
  const slides = [...document.querySelectorAll(".slide")];
  const N = slides.length;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // normaliza elementos: linhas tracejadas não usam pathLength (quebraria o tracejado)
  document.querySelectorAll("[pathLength]").forEach(e => {
    const da = e.getAttribute("stroke-dasharray") || getComputedStyle(e).strokeDasharray;
    if (da && da !== "none") { e.removeAttribute("pathLength"); e.setAttribute("data-e", "fade"); }
  });
  document.querySelectorAll('[data-e="grow"],[data-e="growl"],[data-e="growy"],[data-e="pop"]').forEach(e => {
    e.style.transformBox = "fill-box";
    const t = e.getAttribute("data-e");
    e.style.transformOrigin = t === "grow" ? "left center" : t === "growl" ? "right center" : t === "growy" ? "center bottom" : "center";
  });
  slides.forEach(s => { s.setAttribute("aria-hidden", "true"); s.classList.add("pre"); });

  /* ---------------- estado ---------------- */
  let cur = -1, target = -1, runId = 0, transitioning = false, pending = null, live = [];
  const numEl = document.getElementById("num");
  const sweepEl = document.getElementById("sweep"), band = sweepEl.querySelector(".band");
  const flash = document.getElementById("flash");
  const frames = n => new Promise(r => { const f = k => k ? requestAnimationFrame(() => f(k - 1)) : r(); f(n); });

  function cancelLive() { live.forEach(a => { try { a.cancel(); } catch (e) {} }); live = []; }

  function prepare(s) {           // estado oculto aplicado ANTES de expor a superfície
    s.classList.remove("stable"); s.classList.add("pre");
    s.querySelectorAll(".chip").forEach(c => c.classList.remove("gone"));
    s.classList.add("on"); s.setAttribute("aria-hidden", "true");
  }
  function retire(s) { s.classList.remove("on", "stable"); s.classList.add("pre"); s.setAttribute("aria-hidden", "true"); s.style.clipPath = ""; s.style.zIndex = ""; s.style.opacity = ""; }

  function setNum(i) {
    numEl.innerHTML = `<b>${String(i + 1).padStart(2, "0")}</b> / ${N}`;
    document.getElementById("b-prev").disabled = i === 0;
    document.getElementById("b-next").disabled = i === N - 1;
    if (location.hash !== "#" + (i + 1)) history.replaceState(null, "", "#" + (i + 1));
    renderHud();
    broadcast();
  }

  function sweep(from, to, dir) {
    const dur = 700, ease = "cubic-bezier(.7,0,.3,1)";
    from.style.zIndex = 2; to.style.zIndex = 1;
    sweepEl.style.display = "block";
    const fwd = dir >= 0;
    const a1 = from.animate(fwd
      ? [{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 0 100%)" }]
      : [{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 100% 0 0)" }], { duration: dur, easing: ease, fill: "forwards" });
    const a2 = band.animate(fwd
      ? [{ transform: "translateX(-130px)" }, { transform: "translateX(1790px)" }]
      : [{ transform: "translateX(1790px)" }, { transform: "translateX(-130px)" }], { duration: dur, easing: ease, fill: "forwards" });
    live.push(a1, a2);
    return Promise.all([a1.finished, a2.finished]).catch(() => {}).then(() => { sweepEl.style.display = "none"; a2.cancel(); });
  }

  async function go(i, dir) {
    i = Math.max(0, Math.min(N - 1, i));
    if (transitioning) { pending = i; return; }
    if (i === cur) return;                       // clicar na cena atual não reinicia a entrada
    const id = ++runId;
    cancelLive();
    const from = cur >= 0 ? slides[cur] : null, to = slides[i];
    dir = dir == null ? (i > cur ? 1 : -1) : dir;
    prepare(to);
    transitioning = true; target = i;
    if (from) {
      if (reduced) {
        const a = from.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" }); live.push(a);
        await a.finished.catch(() => {});
      } else {
        await sweep(from, to, dir);
      }
      retire(from);
    }
    cancelLive();
    cur = i; to.style.zIndex = ""; to.setAttribute("aria-hidden", "false");
    setNum(i);
    transitioning = false;
    if (pending != null) { const p = pending; pending = null; if (p !== cur) return go(p); }
    await frames(2);                               // superfície vazia pintada antes das entradas
    if (id !== runId) return;
    enter(to, id);
  }

  /* ---------------- entradas ---------------- */
  const KF = {
    fade: [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
    wipe: [{ opacity: 1, clipPath: "inset(0 100% 0 0)" }, { opacity: 1, clipPath: "inset(0 0% 0 0)" }],
    draw: [{ opacity: 1, strokeDasharray: "1 1", strokeDashoffset: 1 }, { opacity: 1, strokeDasharray: "1 1", strokeDashoffset: 0 }],
    grow: [{ opacity: 1, transform: "scaleX(0)" }, { opacity: 1, transform: "scaleX(1)" }],
    growl: [{ opacity: 1, transform: "scaleX(0)" }, { opacity: 1, transform: "scaleX(1)" }],
    growy: [{ opacity: 1, transform: "scaleY(0)" }, { opacity: 1, transform: "scaleY(1)" }],
    pop: [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1)" }],
    chip: [{ opacity: 0, transform: "translateX(-14px)" }, { opacity: 1, transform: "none" }],
    henshin: [{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }],
  };
  const BASE = { wipe: [0, 0, 520], fade: [260, 70, 480], draw: [180, 40, 850], grow: [420, 32, 620], growl: [420, 32, 620], growy: [380, 30, 600], pop: [560, 7, 360], chip: [320, 120, 380], henshin: [0, 0, 700] };

  function enter(s, id) {
    if (reduced) { s.classList.remove("pre"); s.classList.add("stable"); s.querySelectorAll(".chip").forEach(c => c.classList.add("gone")); return; }
    const els = [...s.querySelectorAll("[data-e]")];
    const count = {}, anims = [];
    let chipEnd = 0;
    els.forEach(e => {
      const t = e.getAttribute("data-e"); const b = BASE[t] || BASE.fade;
      const k = count[t] = (count[t] || 0) + 1;
      let delay = b[0] + (k - 1) * b[1];
      if (t === "fade") delay = Math.min(delay, 1500);
      if (t === "pop") delay = Math.min(delay, 1300);
      const dd = parseInt(e.getAttribute("data-d"), 10); if (!isNaN(dd)) delay = dd;
      if (t === "chip") chipEnd = Math.max(chipEnd, delay + b[2]);
      if (t === "henshin") delay = chipEnd + 700;
      const a = e.animate(KF[t] || KF.fade, { duration: b[2], delay, easing: "cubic-bezier(.2,.7,.2,1)", fill: "both" });
      anims.push(a); live.push(a);
      if (t === "chip") setTimeout(() => { if (id === runId) e.classList.add("gone"); }, chipEnd + 120 + (k - 1) * 80);
      if (t === "henshin") {
        const f = flash.animate([{ opacity: 0 }, { opacity: .38 }, { opacity: 0 }], { duration: 300, delay, easing: "ease-out" });
        live.push(f);
        e.querySelectorAll(".metal").forEach(m => { const g = m.animate([{ backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0" }], { duration: 1100, delay: delay + 120, easing: "ease-out", fill: "both" }); anims.push(g); live.push(g); });
      }
    });
    s.querySelectorAll(".s12-final").forEach(m => { const g = m.animate([{ backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0" }], { duration: 1400, delay: 900, easing: "ease-out", fill: "both" }); anims.push(g); live.push(g); });
    Promise.all(anims.map(a => a.finished)).then(() => {
      if (id !== runId) return;
      s.classList.remove("pre"); s.classList.add("stable");   // estado final fixado antes de limpar
      s.querySelectorAll(".chip").forEach(c => c.classList.add("gone"));
      anims.forEach(a => a.cancel()); live = [];
    }).catch(() => {});
  }

  /* ---------------- cronômetro de missão ---------------- */
  const TKEY = "est074-timer";
  let tm = { base: 0, start: null };     // start = Date.now() enquanto corre; sobrevive a recarregar
  try { const v = JSON.parse(localStorage.getItem(TKEY)); if (v && typeof v.base === "number") tm = v; } catch (e) {}
  const running = () => tm.start != null;
  const elapsed = () => tm.base + (running() ? Date.now() - tm.start : 0);
  const hud = document.getElementById("hud"), hudT = document.getElementById("hud-t"),
        hudState = document.getElementById("hud-state"), hudPace = document.getElementById("hud-pace");
  const segs = PLAN.map((hi, k) => {
    const d = document.createElement("div"); d.className = "sg";
    d.style.flexGrow = (hi - (k ? PLAN[k - 1] : 0)) / 1000; d.appendChild(document.createElement("i"));
    document.getElementById("hud-seg").appendChild(d); return d;
  });
  function renderHud() {
    const e = elapsed(), run = running(), active = run || e > 0, over = e > TOTAL, i = Math.max(cur, 0);
    hud.className = (run ? "run" : active ? "pause" : "idle") + (over ? " over" : "");
    hudT.textContent = mmss(e);
    hudState.textContent = over ? "tempo esgotado" : run ? "em curso" : active ? "pausado" : "em espera";
    const p = paceOf(e, i, active); hudPace.textContent = p.txt; hudPace.className = "hud-pace " + p.k;
    segs.forEach((g, k) => {
      const lo = k ? PLAN[k - 1] : 0, hi = PLAN[k];
      g.firstChild.style.width = Math.max(0, Math.min(1, (e - lo) / (hi - lo))) * 100 + "%";
      g.classList.toggle("cur", k === i);
    });
  }
  function timerSet(next) { tm = next; localStorage.setItem(TKEY, JSON.stringify(tm)); renderHud(); broadcast(); }
  const timerToggle = () => timerSet(running() ? { base: elapsed(), start: null } : { base: tm.base, start: Date.now() });
  const timerReset = () => timerSet({ base: 0, start: null });
  setInterval(renderHud, 250); renderHud();

  /* ---------------- navegação ---------------- */
  const base = () => pending != null ? pending : (transitioning ? target : cur);
  const next = () => go(base() + 1, 1);
  const prev = () => go(base() - 1, -1);
  document.addEventListener("keydown", e => {
    if (e.target.closest && e.target.closest("input,textarea,select")) return;
    if (document.getElementById("qrbox").classList.contains("show")) { if (e.key === "Escape") closeQR(); return; }
    if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); next(); }
    else if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === "Home") go(0); else if (e.key === "End") go(N - 1);
    else if (e.key === "f" || e.key === "F") toggleFull();
    else if (e.key === "t" || e.key === "T") { if (e.shiftKey) timerReset(); else timerToggle(); }
  });
  stage.addEventListener("click", e => { if (!e.target.closest("button")) next(); });
  document.getElementById("b-next").addEventListener("click", e => { e.stopPropagation(); next(); });
  document.getElementById("b-prev").addEventListener("click", e => { e.stopPropagation(); prev(); });
  document.getElementById("b-full").addEventListener("click", toggleFull);
  function toggleFull() { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else document.exitFullscreen(); }
  window.addEventListener("hashchange", () => { const h = parseInt(location.hash.slice(1), 10); if (h >= 1 && h <= N && h - 1 !== cur) go(h - 1); });

  /* ---------------- controle remoto (apresentador) ---------------- */
  let peer = null; const conns = new Set();
  const dot = document.getElementById("link-dot");
  function broadcast() { const msg = { type: "state", i: cur, n: N, t: { e: elapsed(), run: running() } }; conns.forEach(c => { if (c.open) c.send(msg); }); }
  function closeQR() { document.getElementById("qrbox").classList.remove("show"); }
  document.getElementById("qrbox").addEventListener("click", e => { if (e.target.id === "qrbox") closeQR(); });
  document.getElementById("b-remote").addEventListener("click", async e => {
    e.stopPropagation();
    document.getElementById("qrbox").classList.add("show");
    if (peer) return;
    const st = document.getElementById("qr-status");
    try {
      await Promise.all([loadScript(CDN.peer), loadScript(CDN.qr)]);
      let pid = localStorage.getItem("est074-peer");
      if (!pid) { pid = "est074-likes-" + Math.random().toString(36).slice(2, 10); localStorage.setItem("est074-peer", pid); }
      peer = new Peer(pid);
      peer.on("open", id => {
        const url = location.origin + location.pathname + "?remote=" + encodeURIComponent(id);
        const q = qrcode(0, "M"); q.addData(url); q.make();
        document.getElementById("qr").innerHTML = q.createSvgTag({ cellSize: 6, margin: 0, scalable: true });
        document.getElementById("qr-url").textContent = url;
        st.textContent = "Aponte a câmera do celular";
      });
      peer.on("connection", c => {
        c.on("open", () => { conns.add(c); dot.classList.add("on"); dot.title = "Celular conectado"; st.textContent = "Celular conectado"; broadcast(); });
        c.on("data", m => { if (!m) return; if (m.cmd === "next") next(); else if (m.cmd === "prev") prev(); else if (m.cmd === "goto") go(m.i); else if (m.cmd === "timer-toggle") timerToggle(); else if (m.cmd === "timer-reset") timerReset(); else if (m.cmd === "hello") broadcast(); });
        c.on("close", () => { conns.delete(c); if (!conns.size) { dot.classList.remove("on"); dot.title = "Celular desconectado"; } });
      });
      peer.on("disconnected", () => { try { peer.reconnect(); } catch (e) {} });
      peer.on("error", err => {
        if (err.type === "unavailable-id") { localStorage.removeItem("est074-peer"); st.textContent = "ID em uso — recarregue a página."; }
        else st.textContent = "Sem conexão com o servidor P2P (" + err.type + "). Use o teclado.";
      });
    } catch (err) { st.textContent = "Não foi possível carregar o controle remoto (rede). Use o teclado."; }
  });

  /* ---------------- início ---------------- */
  const startAt = Math.max(0, Math.min(N - 1, (parseInt(location.hash.slice(1), 10) || 1) - 1));
  document.fonts.ready.then(() => go(startAt, 1));

  /* ================= modo celular ================= */
  function startRemote(id) {
    document.body.classList.add("remote");
    const notes = window.DECK_NOTES || [];
    const $ = s => document.getElementById(s);
    let conn = null, state = { i: -1, n: 12 }, tstate = { e: 0, run: false, at: Date.now() };
    const esc = t => t.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
    function render() {
      const i = state.i;
      $("r-num").textContent = i >= 0 ? `${String(i + 1).padStart(2, "0")} / ${state.n}` : "—";
      const nt = notes[i];
      $("r-meta").textContent = nt ? `meta ${nt.meta} · acum. ${nt.acc}` : "";
      $("r-notes").innerHTML = nt ? esc(nt.text).replace(/\[([^\]]+)\]/g, '<span class="cue">[$1]</span>') : "";
    }
    const send = cmd => { if (conn && conn.open) { conn.send({ cmd }); if (navigator.vibrate) navigator.vibrate(15); } };
    function renderTimer() {
      const e = tstate.e + (tstate.run ? Date.now() - tstate.at : 0), active = tstate.run || e > 0;
      $("r-t").textContent = mmss(e);
      $("r-t").parentNode.className = "rtimer " + (e > TOTAL ? "over" : tstate.run ? "run" : active ? "pause" : "idle");
      const p = paceOf(e, state.i, active); $("r-pace").textContent = p.txt; $("r-pace").className = "rpace " + p.k;
      const b = $("r-tgo"); b.textContent = tstate.run ? "❚❚ Pausar tempo" : active ? "▶ Retomar tempo" : "▶ Iniciar tempo"; b.classList.toggle("on", tstate.run);
    }
    setInterval(renderTimer, 250);
    $("r-tgo").addEventListener("click", () => send("timer-toggle"));
    let armed = null;                                   // zerar pede um segundo toque
    $("r-trst").addEventListener("click", () => {
      const b = $("r-trst");
      if (armed) { clearTimeout(armed); armed = null; b.classList.remove("arm"); b.textContent = "Zerar"; send("timer-reset"); return; }
      b.classList.add("arm"); b.textContent = "Confirmar?";
      armed = setTimeout(() => { armed = null; b.classList.remove("arm"); b.textContent = "Zerar"; }, 3000);
    });
    $("r-next").addEventListener("click", () => send("next"));
    $("r-prev").addEventListener("click", () => send("prev"));
    loadScript(CDN.peer).then(() => {
      const p = new Peer();
      function connect() {
        $("r-status").textContent = "Conectando ao apresentador…";
        conn = p.connect(id, { reliable: true });
        conn.on("open", () => { $("r-status").textContent = "Conectado"; conn.send({ cmd: "hello" }); });
        conn.on("data", m => { if (m && m.type === "state") { state = m; if (m.t) tstate = { e: m.t.e, run: m.t.run, at: Date.now() }; render(); renderTimer(); } });
        conn.on("close", () => { $("r-status").textContent = "Desconectado — tentando novamente…"; setTimeout(connect, 2500); });
      }
      p.on("open", connect);
      p.on("error", err => { $("r-status").textContent = "Erro: " + err.type + " — tentando novamente…"; if (err.type === "peer-unavailable") setTimeout(connect, 3000); });
    }).catch(() => { $("r-status").textContent = "Sem rede para carregar o controle."; });
  }
})();
