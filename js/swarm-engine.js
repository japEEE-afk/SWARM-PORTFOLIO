/* Swarm Rebuild — drop-in particle text animation
   Usage:  SwarmRebuild(document.getElementById("swarm"), { words: ["YOUR NAME", "MAKER"] });
   The canvas fills whatever element it sits in, so give that element a height. */
function SwarmRebuild(canvas, opts = {}) {
  const o = Object.assign({
    words: ["YOUR NAME"],
    font: "sans-serif",     // e.g. '"Bricolage Grotesque", sans-serif'
    bg: "#000000",          // must match your section background
    hue: 26,                // 26 = orange; try 200 for blue, 0 for red
    hold: 4200,             // ms each word stays built
    swarm: 1400,            // ms the swarm flies between words
    trail: 0.25             // lower = longer trails
  }, opts);

  if (!canvas || !canvas.getContext) {
    console.error("SwarmRebuild: canvas not found. Check the id, and make sure this script runs AFTER the <canvas> in your HTML.");
    return;
  }
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W, H, P = [], wi = 0, mode = "build", t0 = 0, mx = -999, my = -999;

  // accept any color format ("#000", "black", "rgb(...)") for the trail fade
  const tmp = document.createElement("canvas").getContext("2d");
  tmp.fillStyle = o.bg; tmp.fillRect(0, 0, 1, 1);
  const [cr, cg, cb] = tmp.getImageData(0, 0, 1, 1).data;
  const fade = `rgba(${cr},${cg},${cb},${o.trail})`;

  function targets(text) {
    const off = document.createElement("canvas"), g = off.getContext("2d");
    off.width = W; off.height = H;
    let fs = H * 0.32;
    g.font = `800 ${fs}px ${o.font}`;
    const textW = g.measureText(text).width;
    if (textW > W * 0.9) { fs *= (W * 0.9) / textW; g.font = `800 ${fs}px ${o.font}`; }
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text, W / 2, H / 2);
    const d = g.getImageData(0, 0, W, H).data, pts = [], step = W < 600 ? 4 : 5;
    for (let y = 0; y < H; y += step)
      for (let x = 0; x < W; x += step)
        if (d[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
    return pts.sort(() => Math.random() - 0.5);
  }

  function build(text) {
    const pts = targets(text);
    while (P.length < pts.length) P.push({ x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0 });
    P.length = pts.length;
    P.forEach((p, i) => { p.tx = pts[i][0]; p.ty = pts[i][1]; });
  }

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) {
      console.warn("SwarmRebuild: canvas had zero size, so it was set to full screen. Give its container a height to control this.");
      canvas.style.display = "block"; canvas.style.width = "100%"; canvas.style.height = "100vh";
      W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
    }
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build(o.words[Math.max(wi, 0)]);
    if (reduce) {
      ctx.fillStyle = o.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = `hsl(${o.hue},100%,55%)`;
      P.forEach(p => ctx.fillRect(p.tx, p.ty, 2, 2));
    }
  }

  function scatter() { mode = "swarm"; t0 = performance.now(); }

  function frame(now) {
    ctx.fillStyle = fade; ctx.fillRect(0, 0, W, H);
    const el = now - t0;
    if (mode === "build" && el > o.hold && o.words.length > 1) scatter();
    else if (mode === "swarm" && el > o.swarm) {
      wi = (wi + 1) % o.words.length; build(o.words[wi]); mode = "build"; t0 = now;
    }
    const spin = now * 0.0012;
    for (const p of P) {
      let ax, ay;
      if (mode === "swarm") {
        const a = Math.atan2(p.y - H / 2, p.x - W / 2) + 0.9;
        const r = Math.min(W, H) * (0.25 + 0.1 * Math.sin(spin + p.tx));
        ax = (W / 2 + Math.cos(a) * r - p.x) * 0.01 + (Math.random() - 0.5) * 0.8;
        ay = (H / 2 + Math.sin(a) * r - p.y) * 0.01 + (Math.random() - 0.5) * 0.8;
      } else {
        ax = (p.tx - p.x) * 0.014; ay = (p.ty - p.y) * 0.014;
      }
      const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 8000) { const f = 60 / (d2 + 40); ax += dx * f; ay += dy * f; }
      p.vx = (p.vx + ax) * 0.86; p.vy = (p.vy + ay) * 0.86;
      p.x += p.vx; p.y += p.vy;
      const sp = Math.min(1, Math.hypot(p.vx, p.vy) / 6);
      ctx.fillStyle = `hsl(${o.hue + sp * 12},100%,${52 + sp * 22}%)`;
      ctx.fillRect(p.x, p.y, 2, 2);
    }
    requestAnimationFrame(frame);
  }

  // listen on the window, because the canvas sits behind the page with pointer-events: none
  addEventListener("pointermove", e => {
    const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
  });
  document.addEventListener("pointerleave", () => { mx = my = -999; });
  addEventListener("resize", size);

  document.fonts.ready.then(() => {
    size();
    if (!reduce) { t0 = performance.now(); requestAnimationFrame(frame); }
  });

  return {
    scatter,
    // swarm away, then rebuild into the new word(s)
    setWords(w) {
      if (w.join() === o.words.join()) return;
      o.words = w; wi = -1;
      if (reduce) { wi = 0; size(); } else scatter();
    }
  };
}