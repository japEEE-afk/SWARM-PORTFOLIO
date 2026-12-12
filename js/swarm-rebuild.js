
(() => {
  /* ===== SETTINGS ===== */
  const NAMES  = ["Japhy", "Koi", "Fiyuk", "Kujap", "Jap", "Kuy", "Pompeio", "Japeee"];
  const COLORS = ["#FF7A1A", "#FF9A50", "#FFB347", "#FF5E1A", "#FFC285", "#E8611A", "#FFD7A8", "#FF8C3A"];
  const START_AGENTS = 10, MAX_AGENTS = 16;
  const SPEED = 1; // 2 = twice as fast, 0.5 = slower
 
    const SELECTOR = [
    // navbar
    ".navbar .logo", ".navbar nav a", ".nav-contact",
    // hero
    ".eyebrow", ".hero h1", ".hero-description", ".hero-buttons a", ".hero-photo", ".hero-footer span",
    // section titles
    ".section-label", ".content-section h2", ".content-section > p:not(.section-label)",
    // about: each paragraph, each category title, each skill tag
    ".about-text p", ".skill-group h3", ".skill-group .tags span",
    // education
    ".timeline-item",
    // projects
    "#project-container > *", ".github-link",
    // contact + footer
    ".contact-email", ".contact-socials a", ".site-footer span"
  ].join(",");

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* ===== STYLES ===== */
  const style = document.createElement("style");
  style.textContent = `
    .sr-hidden{visibility:hidden}
    .sr-layer{position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden}
    .sr-cursor{position:absolute;left:0;top:0;will-change:transform}
    .sr-cursor svg{display:block;filter:drop-shadow(0 1px 3px rgba(0,0,0,.7))}
    .sr-tag{position:absolute;left:14px;top:18px;padding:2px 7px;border-radius:4px;
      font:600 11px/1.4 Inter,sans-serif;color:#090909;white-space:nowrap}
    .sr-box{position:absolute;border:1px dashed var(--c);background:rgba(255,122,26,.06);transition:opacity .35s}
    .sr-badge{position:absolute;right:-1px;bottom:-21px;padding:3px 5px;border-radius:3px;
      font:600 10px/1 Inter,sans-serif;background:var(--c);color:#090909;white-space:nowrap}
    .sr-btn{position:fixed;right:20px;bottom:20px;z-index:10000;padding:9px 14px;border-radius:4px;
      border:1px solid #FF7A1A;background:#090909;color:#F2F2F2;font:600 12px Inter,sans-serif;cursor:pointer}
    .sr-btn:hover{background:#FF7A1A;color:#090909}`;
  document.head.appendChild(style);

  const layer = document.createElement("div");
  layer.className = "sr-layer";
  document.body.appendChild(layer);

  /* ===== CURSOR AGENT ===== */
  class Agent {
    constructor(i) {
      this.i = i; this.color = COLORS[i % COLORS.length];
      this.x = innerWidth / 2 + (Math.random() - 0.5) * 300; this.y = -40;
      this.vx = 0; this.vy = 0; this.task = null;
      this.el = document.createElement("div");
      this.el.className = "sr-cursor";
      this.el.innerHTML =
        `<svg width="18" height="20" viewBox="0 0 18 20"><path d="M1 1l6 17 2.5-7L17 8.5z"
          fill="${this.color}" stroke="#090909" stroke-width="1.2" stroke-linejoin="round"/></svg>
         <span class="sr-tag" style="background:${this.color}">${NAMES[i % NAMES.length]}</span>`;
      layer.appendChild(this.el);
    }
    seek(tx, ty, k = 0.1) {
      this.vx = (this.vx + (tx - this.x) * k) * 0.72;
      this.vy = (this.vy + (ty - this.y) * k) * 0.72;
      this.x += this.vx; this.y += this.vy;
      return Math.hypot(tx - this.x, ty - this.y);
    }
    render() { this.el.style.transform = `translate(${this.x}px,${this.y}px)`; }
  }

  /* ===== STATE ===== */
  let agents = [], queue = [], total = 0, done = 0, mouse = null;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const onScreen = r => r.bottom > 0 && r.top < innerHeight && r.width > 0;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting && e.target.classList.contains("sr-hidden") && !queue.includes(e.target)
          && !agents.some(a => a.task && a.task.el === e.target)) queue.push(e.target);
    });
  }, { threshold: 0.1 });

  function start() {
    const els = [...document.querySelectorAll(SELECTOR)];
    total = els.length; done = 0; queue = [];
    agents.forEach(a => { if (a.task) finish(a, false); });
    els.forEach(el => { el.classList.add("sr-hidden"); el.style.clipPath = ""; observer.unobserve(el); observer.observe(el); });
    while (agents.length < START_AGENTS) agents.push(new Agent(agents.length));
  }

  function skip() {
    agents.forEach(a => { if (a.task) finish(a, true); });
    document.querySelectorAll(".sr-hidden").forEach(el => el.classList.remove("sr-hidden"));
    queue = []; done = total;
  }

  function take(a) {
    const i = queue.findIndex(el => onScreen(el.getBoundingClientRect()));
    if (i < 0) return;
    const el = queue.splice(i, 1)[0];
    const box = document.createElement("div");
    box.className = "sr-box"; box.style.setProperty("--c", a.color);
    box.innerHTML = `<span class="sr-badge"></span>`;
    a.task = { el, box, phase: "fly", t0: 0 };
  }

  function finish(a, reveal) {
    const { el, box } = a.task;
    el.style.clipPath = "";
    if (reveal) el.classList.remove("sr-hidden");
    box.style.opacity = 0; setTimeout(() => box.remove(), 400);
    a.task = null; done++;
  }

  /* ===== MAIN LOOP ===== */
  function frame(now) {
    // more cursors join when there's a backlog (e.g. fast scrolling)
    if (queue.length > agents.length * 2 && agents.length < MAX_AGENTS) agents.push(new Agent(agents.length));

    agents.forEach((a, i) => {
      if (!a.task) take(a);
      const t = a.task;

      if (!t) { // idle: orbit the mouse, or hover near the top of the screen
        const cx = mouse ? mouse.x : innerWidth / 2, cy = mouse ? mouse.y : innerHeight * 0.3;
        const ang = now * 0.0008 + i * (Math.PI * 2 / agents.length), r = mouse ? 55 : 160;
        a.seek(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * 0.6, 0.03);
        return a.render();
      }

      const r = t.el.getBoundingClientRect();
      if (t.phase === "fly") {
        if (a.seek(r.left, r.top) < 4) { t.phase = "draw"; t.t0 = now; layer.appendChild(t.box); }
      } else if (t.phase === "draw") {
        const dur = (350 + Math.min(600, Math.sqrt(r.width * r.height) * 1.2)) / SPEED;
        const p = ease(Math.min(1, (now - t.t0) / dur)), w = r.width * p, h = r.height * p;
        Object.assign(t.box.style, { left: r.left + "px", top: r.top + "px", width: w + "px", height: h + "px" });
        t.box.firstChild.textContent = `${Math.round(w)} × ${Math.round(h)}`;
        a.x = r.left + w; a.y = r.top + h;
        if (p >= 1) { t.phase = "type"; t.t0 = now; t.el.style.clipPath = "inset(0 100% 0 0)"; t.el.classList.remove("sr-hidden"); }
      } else if (t.phase === "type") {
        Object.assign(t.box.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
        const dur = Math.max(250, Math.min(1400, t.el.textContent.trim().length * 22)) / SPEED;
        const p = Math.min(1, (now - t.t0) / dur);
        t.el.style.clipPath = `inset(0 ${100 - p * 100}% 0 0)`;
        a.seek(r.left + r.width * p, r.top + r.height / 2, 0.35);
        if (p >= 1) finish(a, true);
      }
      a.render();
    });
    requestAnimationFrame(frame);
  }

  /* ===== CONTROLS ===== */
  addEventListener("pointermove", e => { mouse = { x: e.clientX, y: e.clientY }; });
  document.addEventListener("pointerleave", () => { mouse = null; });
  addEventListener("keydown", e => { if (e.key === "Escape") skip(); });

  const btn = document.createElement("button");
  btn.className = "sr-btn"; btn.type = "button"; btn.textContent = "↻ Rebuild";
  btn.addEventListener("click", () => { scrollTo({ top: 0, behavior: "instant" }); start(); });
  document.body.appendChild(btn);

  start();
  requestAnimationFrame(frame);
})();
