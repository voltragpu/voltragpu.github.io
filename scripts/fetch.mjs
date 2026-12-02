// Builds the GPU market snapshot from the providers' public APIs (no keys).
// Vast.ai returns at most 64 offers per query, so we discover every GPU type with a few broad queries,
// then ask for each type on its own: well over a thousand live offers instead of 64.
import fs from "node:fs";
const out = process.argv[2] || "site/data/snapshot.json";
const gpuName = (s) => String(s || "").replace(/^NVIDIA[ _]/i, "").replace(/_/g, " ").replace(/\s+/g, " ").replace(/PCIE/g, "PCIe").replace(/(\d)Ada\b/, "$1 Ada").trim();
const getJ = async (u, init) => { for (let i = 0; i < 4; i++) { try { const r = await fetch(u, init); if (r.status === 429) { await new Promise((ok) => setTimeout(ok, 1500 * (i + 1))); continue; } if (!r.ok) throw new Error(u.split("/")[2] + " answered " + r.status); return await r.json(); } catch (e) { if (i === 3) throw e; await new Promise((ok) => setTimeout(ok, 800)); } } };

async function srcVast() {
  const base = { rentable: { eq: true }, verified: { eq: true }, type: "on-demand", limit: 64 };
  const q = (b) => getJ(`https://console.vast.ai/api/v0/bundles/?q=${encodeURIComponent(JSON.stringify({ ...base, ...b }))}`, { headers: { accept: "application/json" } }).then((j) => j.offers || []);
  const names = new Set();
  const broad = [["dph_total", "asc"], ["dph_total", "desc"], ["gpu_ram", "desc"], ["gpu_ram", "asc"], ["num_gpus", "desc"], ["dlperf", "desc"], ["reliability2", "desc"]].map((o) => q({ order: [o] }));
  const bands = [8, 12, 16, 24, 32, 40, 48, 80, 96, 141, 180].map((v) => q({ gpu_ram: { gte: v * 1000 - 500, lte: v * 1000 + 900 } }));
  for (const r of await Promise.all([...broad, ...bands])) for (const o of r) names.add(o.gpu_name);
  const all = new Map(); const list = [...names];
  for (let i = 0; i < list.length; i += 8) {
    const got = await Promise.all(list.slice(i, i + 8).map((n) => q({ gpu_name: { eq: n }, order: [["dph_total", "asc"]] }).catch(() => [])));
    for (const r of got) for (const o of r) all.set(o.id, o);
  }
  return [...all.values()].filter((o) => o.num_gpus > 0 && o.dph_total > 0 && o.verification !== "deverified").map((o) => ({
    gpu: gpuName(o.gpu_name), vram_gb: Math.round((o.gpu_ram || 0) / 102.4) / 10, gpus: o.num_gpus, provider: "Vast.ai", kind: "live offer",
    region: String(o.geolocation || "").replace(/^,\s*/, "") || null, price_gpu_hr: +(o.dph_total / o.num_gpus).toFixed(4), price_total_hr: +o.dph_total.toFixed(4),
    reliability: o.reliability2 != null ? +(o.reliability2 * 100).toFixed(1) : null, link: "https://cloud.vast.ai/create/" }));
}
async function srcRunpod() {
  const j = await getJ("https://api.runpod.io/graphql", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query: "{ gpuTypes { id displayName memoryInGb communityPrice securePrice } }" }) });
  const out = [];
  for (const g of j.data?.gpuTypes || []) for (const [k, p] of [["Community Cloud", g.communityPrice], ["Secure Cloud", g.securePrice]]) {
    if (!(p > 0) || p === 0.5) continue; // a flat $0.50 marks a tier that doesn't offer the GPU
    out.push({ gpu: gpuName(g.displayName), vram_gb: g.memoryInGb, gpus: 1, provider: "RunPod", kind: "catalog price", region: k, price_gpu_hr: p, price_total_hr: p, reliability: null, link: "https://www.runpod.io/console/deploy" });
  }
  return out;
}
async function srcAkash() {
  const j = await getJ("https://console-api.akash.network/v1/gpu-prices");
  return (j.models || []).filter((m) => m.price && m.price.med > 0).map((m) => ({
    gpu: m.model.toUpperCase().replace(/^RTX/, "RTX ").replace(/ADA$/, " Ada").replace(/TI$/, " Ti"), vram_gb: parseFloat(m.ram) || null, gpus: 1, provider: "Akash", kind: "network median",
    region: `Akash network (${m.availability?.available ?? "?"}/${m.availability?.total ?? "?"} free)`, price_gpu_hr: m.price.med, price_total_hr: m.price.med, reliability: null, link: "https://console.akash.network/" }));
}
const names = ["Vast.ai", "RunPod", "Akash"], res = await Promise.allSettled([srcVast(), srcRunpod(), srcAkash()]);
const sources = {}, rows = [];
res.forEach((r, i) => { if (r.status === "fulfilled") { sources[names[i]] = { ok: true, rows: r.value.length }; rows.push(...r.value); } else sources[names[i]] = { ok: false, error: String(r.reason?.message || r.reason) }; });
rows.sort((a, b) => a.price_gpu_hr - b.price_gpu_hr);
if (rows.length < 50) { console.error("too few offers read (" + rows.length + "), keeping the last snapshot", JSON.stringify(sources)); process.exit(1); }
fs.writeFileSync(out, JSON.stringify({ read_utc: new Date().toISOString(), sources, rows }));
console.log(JSON.stringify(sources), rows.length, "offers,", new Set(rows.map((r) => r.gpu)).size, "GPU models");
