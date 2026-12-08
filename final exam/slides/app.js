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
  function broadcast() { conns.forEach(c => { if (c.open) c.send({ type: "state", i: cur, n: N }); }); }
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
        c.on("data", m => { if (!m) return; if (m.cmd === "next") next(); else if (m.cmd === "prev") prev(); else if (m.cmd === "goto") go(m.i); else if (m.cmd === "hello") broadcast(); });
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
    let conn = null, state = { i: -1, n: 12 };
    const esc = t => t.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
    function render() {
      const i = state.i;
      $("r-num").textContent = i >= 0 ? `${String(i + 1).padStart(2, "0")} / ${state.n}` : "—";
      const nt = notes[i];
      $("r-meta").textContent = nt ? `meta ${nt.meta} · acum. ${nt.acc}` : "";
      $("r-notes").innerHTML = nt ? esc(nt.text).replace(/\[([^\]]+)\]/g, '<span class="cue">[$1]</span>') : "";
    }
    const send = cmd => { if (conn && conn.open) { conn.send({ cmd }); if (navigator.vibrate) navigator.vibrate(15); } };
    $("r-next").addEventListener("click", () => send("next"));
    $("r-prev").addEventListener("click", () => send("prev"));
    loadScript(CDN.peer).then(() => {
      const p = new Peer();
      function connect() {
        $("r-status").textContent = "Conectando ao apresentador…";
        conn = p.connect(id, { reliable: true });
        conn.on("open", () => { $("r-status").textContent = "Conectado"; conn.send({ cmd: "hello" }); });
        conn.on("data", m => { if (m && m.type === "state") { state = m; render(); } });
        conn.on("close", () => { $("r-status").textContent = "Desconectado — tentando novamente…"; setTimeout(connect, 2500); });
      }
      p.on("open", connect);
      p.on("error", err => { $("r-status").textContent = "Erro: " + err.type + " — tentando novamente…"; if (err.type === "peer-unavailable") setTimeout(connect, 3000); });
    }).catch(() => { $("r-status").textContent = "Sem rede para carregar o controle."; });
  }
})();
