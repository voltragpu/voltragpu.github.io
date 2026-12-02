// Published memory bandwidth per GPU model, GB/s (vendor spec sheets). Used to estimate token speed:
// generating text is memory-bound, so tokens/s is at most bandwidth / bytes of weights read per token.
window.SPEC_BW = [
  [/RTX 5090/, 1792], [/RTX 5080/, 960], [/RTX 5070 Ti/, 896], [/RTX 5070(?! Ti)/, 672], [/RTX 5060 Ti/, 448], [/RTX 5060(?! Ti)/, 448],
  [/RTX 4090/, 1008], [/RTX 4080 ?(S|SUPER)/, 736], [/RTX 4080/, 717], [/RTX 4070S Ti|4070 Ti S/, 672], [/RTX 4070 Ti/, 504], [/RTX 4070(?! Ti| laptop)/, 504],
  [/RTX 4060 Ti/, 288], [/RTX 4060(?! Ti)/, 272],
  [/RTX 3090 Ti/, 1008], [/RTX 3090/, 936], [/RTX 3080 Ti/, 912], [/RTX 3080/, 760], [/RTX 3070 Ti/, 608], [/RTX 3070(?! laptop)/, 448], [/RTX 3060 Ti/, 448], [/RTX 3060(?! laptop| Ti)/, 360],
  [/RTX 2080 Ti/, 616], [/RTX 2070S/, 448], [/RTX 2060/, 336], [/GTX 1080 Ti/, 484], [/GTX ?1070/, 256], [/GTX 1660 S/, 336], [/GTX ?1660 Ti/, 288],
  [/RTX PRO 6000|PRO6000/, 1792], [/RTX PRO 5000/, 1344], [/RTX PRO 4500/, 896], [/RTX PRO 4000/, 672], [/^B300/, 8000], [/^GB200$/, 8000], [/RTX 6000 Ada/, 960], [/RTX 5000 Ada/, 576], [/RTX 4000 Ada/, 360], [/RTX 2000 Ada/, 224],
  [/RTX A6000/, 768], [/RTX A5000/, 768], [/RTX A4500/, 640], [/RTX A4000/, 448], [/RTX A2000/, 288],
  [/Q RTX 8000/, 672], [/Q RTX 6000/, 672], [/^A40$/, 696], [/^L40S$/, 864], [/^L40$/, 864], [/^L4$/, 300], [/T4/, 320],
  [/V100/, 900], [/P100/, 732], [/P40$/, 347], [/^P4$/, 192], [/RTX 3050/, 224], [/GTX 1650/, 128], [/Q RTX 4000/, 416], [/Q RTX 5000/, 448], [/Titan RTX/, 672], [/^RTX 2070$/, 448], [/GTX TITAN X/, 336], [/Quadro P4000/, 243],
  [/A100 SXM 40GB/, 1555], [/A100 SXM/, 2039], [/A100 PCIe/, 1935], [/^A100$/, 1935],
  [/H100 NVL/, 3900], [/H100 PCIe/, 2000], [/H100( SXM)?$/, 3350], [/H200/, 4800], [/^B200$/, 8000], [/^MI300X$/, 5300], [/^MI350X$/, 8000],
];
window.bwOf = (gpu) => { for (const [re, bw] of window.SPEC_BW) if (re.test(gpu)) return bw; return null; };
window.MODELS = [
  { id: "l8", name: "Llama 3.1 8B", params: 8, bytes: 0.5, tag: "int4" },
  { id: "l8f", name: "Llama 3.1 8B", params: 8, bytes: 2, tag: "fp16" },
  { id: "q32", name: "Qwen 2.5 32B", params: 32, bytes: 0.5, tag: "int4" },
  { id: "l70", name: "Llama 3.3 70B", params: 70, bytes: 0.5, tag: "int4" },
];
