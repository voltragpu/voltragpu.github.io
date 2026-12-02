// Shared by every page: brand, nav (one page per menu), footer, data loading and the GPU math.
window.G = (() => {
  const BRAND = "VOLTRA";
  const API = null; // the project's own GPU API once it is deployed; until then pages read data/snapshot.json
  const ROOT = document.documentElement.dataset.root || "./";
  const PAGES = [["market", "Market"], ["value", "Value"], ["speed", "Speed"], ["galaxy", "Galaxy"], ["fit", "Fit"], ["cost", "Cost"], ["bench", "Bench"], ["providers", "Providers"], ["faq", "FAQ"]];
  const $ = (i) => document.getElementById(i), esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (v) => "$" + (v < 1 ? v.toFixed(3) : v.toFixed(2));
  const est = (r, m) => { const bw = bwOf(r.gpu); if (!bw || !r.vram_gb) return null; const wGB = m.params * m.bytes, need = wGB * 1.2; if (r.vram_gb < need) return { fit: false, need }; const tps = bw / wGB; return { fit: true, need, tps, usdM: r.price_gpu_hr / (tps * 3600) * 1e6 }; };
  const gpuUrl = (name) => `${ROOT}gpu/?name=${encodeURIComponent(name)}`;
  const cur = document.body.dataset.page || "";
  // nav + mobile sheet
  const nav = document.createElement("nav"); nav.id = "nav";
  nav.innerHTML = `<div class="wrap"><a class="logo" href="${ROOT}"><i></i><span>${BRAND}</span></a>${PAGES.map(([s, n]) => `<a class="l${s === cur ? " here" : ""}" href="${ROOT}${s}/">${n}</a>`).join("")}<span class="sp"></span><button class="snd" id="snd" type="button">sound off</button><a class="btn p" href="${ROOT}market/">Find a GPU</a><button class="mnav" id="mnav" type="button" aria-label="Menu"><i></i><i></i><i></i></button></div><div class="msheet" id="msheet">${PAGES.map(([s, n]) => `<a href="${ROOT}${s}/"${s === cur ? ' class="here"' : ""}>${n}</a>`).join("")}</div>`;
  document.body.prepend(nav);
  const fx = document.createElement("div"); fx.innerHTML = `<canvas id="bgfx"></canvas><div class="glowc" id="glowc"></div><div class="prog" id="prog"></div>`; document.body.prepend(...fx.children);
  $("mnav").onclick = () => document.body.classList.toggle("mopen");
  const foot = document.createElement("footer");
  foot.innerHTML = `<div class="wrap"><span>${BRAND} · voltragpu.com · prices read from Vast.ai, RunPod and Akash · per GPU-hour, before storage and bandwidth</span><span id="foot"></span><span class="soc"><a href="https://x.com/voltragpu_" target="_blank" rel="noopener">X @voltragpu_</a> · <a href="https://github.com/voltragpu" target="_blank" rel="noopener">GitHub</a></span></div>`;
  document.body.appendChild(foot);
  // next-page link at the bottom of every inner page
  const i = PAGES.findIndex(([s]) => s === cur);
  if (i >= 0) { const [ns, nn] = PAGES[(i + 1) % PAGES.length]; const nx = document.createElement("section"); nx.className = "nextp"; nx.innerHTML = `<div class="wrap"><a href="${ROOT}${ns}/"><span class="k">NEXT</span><b>${nn} →</b></a></div>`; foot.before(nx); }
  let data = null;
  const load = async () => { if (data) return data; const j = await (await fetch(API ? API + "/v1/gpu?limit=1000" : ROOT + "data/snapshot.json")).json(); data = j; const at = (j.read_utc || "").replace("T", " ").slice(0, 16) + " UTC", ago = Math.max(0, Math.round((Date.now() - Date.parse(j.read_utc)) / 60000)); if ($("foot")) $("foot").textContent = "prices read " + at + (ago < 600 ? ` · ${ago} min ago · refreshed every 15 min` : ""); return j; };
  const count = (el, to, isMoney) => { const t1 = performance.now(), d = 1600; const step = (n) => { const k = Math.min(1, (n - t1) / d), e = 1 - Math.pow(1 - k, 3), v = to * e; el.textContent = isMoney ? money(v) : Math.round(v).toLocaleString("en-US"); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  return { BRAND, ROOT, PAGES, $, esc, money, est, gpuUrl, load, count };
})();
