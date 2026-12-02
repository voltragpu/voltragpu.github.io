// Shared motion for the inner pages: living background, cursor glow, scroll progress, reveals, word-split headings,
// card tilt, and an optional sound toggle (off until the visitor turns it on).
(() => {
  const $ = (i) => document.getElementById(i);
  const RC = getComputedStyle(document.documentElement).getPropertyValue("--rc").trim() || "57,255,136";
  // living background
  const c = $("bgfx");
  if (c) {
    const g = c.getContext("2d"), D = Math.min(1.5, devicePixelRatio || 1); let W, H, mx = -1e4, my = -1e4, sy = 0;
    const size = () => { W = innerWidth; H = innerHeight; c.width = W * D; c.height = H * D; g.setTransform(D, 0, 0, D, 0, 0); }; size(); addEventListener("resize", size);
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; const gl = $("glowc"); if (gl) gl.style.transform = `translate(${mx}px,${my}px)`; }, { passive: true });
    addEventListener("scroll", () => { sy = scrollY; const h = document.documentElement.scrollHeight - innerHeight; if ($("prog")) $("prog").style.width = (h > 0 ? sy / h * 100 : 0) + "%"; if ($("nav")) $("nav").classList.toggle("on", sy > 40); }, { passive: true });
    const sparks = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), v: .00025 + Math.random() * .0007, r: .6 + Math.random() * 1.6, p: Math.random() * 6.28 }));
    (function f(now) {
      const t = now / 1000; g.clearRect(0, 0, W, H); const step = W < 700 ? 34 : 30, off = (sy * .25) % step;
      for (let y = -step; y < H + step; y += step) for (let x = 0; x < W + step; x += step) {
        const yy = y - off, w = Math.sin(x * .006 + t * .7) * Math.cos(yy * .008 - t * .5) + Math.sin((x + yy) * .003 - t * .4), d = Math.hypot(x - mx, yy - my), m = Math.max(0, 1 - d / 220);
        g.fillStyle = `rgba(${RC},${(.04 + Math.max(0, w) * .09 + m * .45).toFixed(3)})`; g.beginPath(); g.arc(x + Math.sin(t + yy * .02) * m * 6, yy, .8 + Math.max(0, w) * .9 + m * 2.2, 0, 6.283); g.fill();
      }
      for (const s of sparks) { s.y -= s.v; if (s.y < -.02) { s.y = 1.02; s.x = Math.random(); } const tw = (Math.sin(t * 2 + s.p) + 1) / 2; g.fillStyle = `rgba(${RC},${(.15 + tw * .5).toFixed(2)})`; g.beginPath(); g.arc(s.x * W + Math.sin(t * .6 + s.p) * 20, s.y * H, s.r, 0, 6.283); g.fill(); }
      requestAnimationFrame(f);
    })(performance.now());
  }
  // word-split headings
  document.querySelectorAll(".sh h2, .ph h1").forEach((h) => { let i = 0; const walk = (n) => { [...n.childNodes].forEach((ch) => { if (ch.nodeType === 3) { const fr = document.createDocumentFragment(); ch.textContent.split(/(\s+)/).forEach((w) => { if (!w.trim()) { fr.appendChild(document.createTextNode(w)); return; } const sp = document.createElement("span"); sp.className = "wd"; sp.style.transitionDelay = (i++ * 70) + "ms"; sp.textContent = w; fr.appendChild(sp); }); ch.replaceWith(fr); } else if (ch.nodeType === 1 && !ch.classList.contains("wd")) walk(ch); }); }; walk(h); });
  // glowing orbs behind marked sections
  document.querySelectorAll("[data-orb]").forEach((sec, i) => { const o = document.createElement("div"); o.className = "orb"; o.style.cssText = `width:${380 + i * 40}px;height:${380 + i * 40}px;top:${60 + i * 20}px;${i % 2 ? "right" : "left"}:-120px;background:radial-gradient(circle,rgba(var(--rc),.35),transparent 65%);animation-delay:-${i * 4}s`; sec.prepend(o); });
  // reveal on scroll
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
  window.FX = { reveal: (root = document) => root.querySelectorAll(".rv:not(.in),.sh:not(.in),.ph:not(.in)").forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + "ms"; io.observe(el); }),
    tilt: (root = document) => root.querySelectorAll(".pc,.spc,.st,.fitc,.costo,.gcard").forEach((el) => { if (el.classList.contains("tilt")) return; el.classList.add("tilt"); el.addEventListener("pointermove", (e) => { const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5; el.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-3px)`; }); el.addEventListener("pointerleave", () => el.style.transform = ""); }) };
  FX.reveal();
  // sound: off by default, remembered per browser
  let ac = null, on = false; try { on = localStorage.getItem("pg.sound") === "1"; } catch {}
  const blip = (f = 880, d = .05, v = .035) => { if (!on) return; try { ac = ac || new AudioContext(); const o = ac.createOscillator(), gn = ac.createGain(); o.type = "sine"; o.frequency.value = f; gn.gain.setValueAtTime(v, ac.currentTime); gn.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(gn).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch {} };
  const btn = $("snd"); const paint = () => { if (btn) { btn.textContent = on ? "sound on" : "sound off"; btn.classList.toggle("on", on); } }; paint();
  if (btn) btn.onclick = () => { on = !on; try { localStorage.setItem("pg.sound", on ? "1" : "0"); } catch {} paint(); blip(660, .08, .05); };
  document.addEventListener("pointerover", (e) => { const t = e.target.closest("a,button,.vr:not(.h),.mrow,.fg,.chips button"); if (t && !t.contains(e.relatedTarget)) blip(1200 + Math.random() * 300, .035, .02); });
  document.addEventListener("click", (e) => { if (e.target.closest("a,button")) blip(520, .07, .04); });
  window.FX.blip = blip;
})();
