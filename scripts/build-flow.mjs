// Builds assets/flow.svg: an isometric, auto-playing map of things Sifat has built.
// He sits at the hub; each step sends a packet out to one piece of his work, with a caption from his CV.
// GitHub strips scripts from READMEs, so the steps loop with CSS and SMIL instead of buttons.
// Edit NODES / STEPS below, then run:  node scripts/build-flow.mjs
import { MONO, SANS, PALETTE, len, esc, REDUCED_MOTION, writeAsset } from "./svg-kit.mjs";

const TITLE = ["What I've ", "built", ""]; // the middle part is highlighted
const ABOUT = "Map of work built by Sifat Ullah Sharkar: Prophit, an e-learning platform, a Bengali–English RAG system, a blockchain land registry, YOLO kidney stone detection and an IELTS Reading mock test";

// gx/gy are positions on the isometric floor grid. "me" is the hub; the rest go clockwise around it.
const NODES = {
  me: { gx: 0, gy: 0, label: "Sifat", icon: "user", tone: "#ffd166", labelBelow: true },
  ielts: { gx: -3.4, gy: 0, label: "IELTS mock test", icon: "book", tone: "#a0a8b4" },
  prophit: { gx: 0, gy: -3.4, label: "Prophit", icon: "trend", tone: "#8b9cff" },
  elearn: { gx: 3.4, gy: -3.4, label: "E-learning platform", icon: "video", tone: "#f5a35c" },
  rag: { gx: 3.4, gy: 0, label: "Bengali RAG", icon: "search", tone: "#c4a3ff" },
  land: { gx: 0, gy: 3.4, label: "Land registry", icon: "blocks", tone: "#63c987" },
  yolo: { gx: -3.4, gy: 3.4, label: "YOLO detection", icon: "scan", tone: "#f87171" },
};
const EDGES = ["ielts", "prophit", "elearn", "rag", "land", "yolo"].map((id) => ["me", id]);

// Each step lights up its routes (a packet travels each one) and shows a caption.
const STEPS = [
  { routes: [["me", "prophit"]], text: "Prophit streams Polymarket odds over WebSockets, flags probability moves of 10%+, and sends email and SMS alerts." },
  { routes: [["me", "elearn"]], text: "An e-learning platform with subscription billing (bKash, Nagad, bank transfer), progress tracking over 226+ video lessons and single-device sessions." },
  { routes: [["me", "rag"]], text: "A Bengali–English RAG system that answers questions over PDFs, with OCR fallback, ChromaDB vector search and chat memory." },
  { routes: [["me", "land"]], text: "A land registry on Ethereum where Solidity contracts keep records tamper-proof. My B.Sc. thesis, published in Land Use Policy (2024)." },
  { routes: [["me", "yolo"]], text: "Kidney stone detection with a YOLO model trained on medical images. Hyperparameter tuning raised precision by 15%." },
  { routes: [["me", "ielts"]], text: "An IELTS Reading mock test in React and TypeScript: a 60-minute timer, 40 questions and automatic band scoring." },
];

const ICONS = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  book: '<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  video: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 9l5 3-5 3z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>',
  blocks: '<rect x="1" y="8" width="8" height="8" rx="1.5"/><rect x="15" y="8" width="8" height="8" rx="1.5"/><path d="M9 12h6"/>',
  scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3.5"/>',
};

const W = 860, UNIT = 52, TILE = 1.6, DEPTH = 12, STEP_DUR = 4.2;
const COS = Math.cos(Math.PI / 6), SIN = 0.5;
const CYCLE = +(STEPS.length * STEP_DUR).toFixed(2);
const f = (n) => +n.toFixed(1);

// Isometric projection of a floor point (before centring).
const iso = (gx, gy) => [(gx - gy) * COS * UNIT, (gx + gy) * SIN * UNIT];

// Centre the scene horizontally and place it under the title.
const xs = Object.values(NODES).map((n) => iso(n.gx, n.gy)[0]);
const ys = Object.values(NODES).map((n) => iso(n.gx, n.gy)[1]);
const halfW = TILE * COS * UNIT, halfH = TILE * SIN * UNIT;
const OX = (W - (Math.max(...xs) - Math.min(...xs))) / 2 - Math.min(...xs);
const OY = 118 + halfH - Math.min(...ys);
const SCENE_BOTTOM = OY + Math.max(...ys) + halfH + DEPTH;
const at = (id) => { const [x, y] = iso(NODES[id].gx, NODES[id].gy); return [OX + x, OY + y - DEPTH]; }; // top-face centre

const CAP_Y = SCENE_BOTTOM + 26, CAP_H = 84, H = CAP_Y + CAP_H + 24;

// Opacity keyframes that show something only during step i, on a loop.
const keyframes = STEPS.map((_, i) => {
  const a = (i / STEPS.length) * 100, b = ((i + 1) / STEPS.length) * 100;
  return i === 0
    ? `@keyframes k0{0%,${f(b - 0.4)}%{opacity:1}${f(b)}%,100%{opacity:0}}`
    : `@keyframes k${i}{0%,${f(a)}%{opacity:0}${f(a + 0.4)}%,${f(b - 0.4)}%{opacity:1}${f(b)}%,100%{opacity:0}}`;
}).join("");
const stepClass = STEPS.map((_, i) => `.k${i}{opacity:0;animation:k${i} ${CYCLE}s linear infinite}`).join("");

function tile(id) {
  const { tone, icon } = NODES[id];
  const [cx, cy] = at(id);
  const N = [cx, cy - halfH], E = [cx + halfW, cy], S = [cx, cy + halfH], Wp = [cx - halfW, cy];
  const down = ([x, y]) => [x, y + DEPTH];
  const poly = (pts) => pts.map((p) => p.map(f).join(",")).join(" ");
  const k = (UNIT * TILE * 0.42) / 24; // icon covers ~42% of the tile
  const m = [COS * k, SIN * k, -COS * k, SIN * k, cx, cy].map((v) => +v.toFixed(3)).join(" ");
  return `<g class="tile">
<polygon points="${poly([Wp, S, down(S), down(Wp)])}" fill="${tone}" fill-opacity=".28" stroke="${tone}" stroke-opacity=".5"/>
<polygon points="${poly([S, E, down(E), down(S)])}" fill="${tone}" fill-opacity=".16" stroke="${tone}" stroke-opacity=".5"/>
<polygon points="${poly([N, E, S, Wp])}" fill="#1c2029"/>
<polygon points="${poly([N, E, S, Wp])}" fill="${tone}" fill-opacity=".14" stroke="${tone}" stroke-width="1.4"/>
<g transform="matrix(${m})"><g transform="translate(-12 -12)" fill="none" stroke="${tone}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon]}</g></g>
</g>`;
}

function label(id) {
  const [cx, cy] = at(id);
  const text = NODES[id].label, w = len(text) * 7.4 + 20, y = NODES[id].labelBelow ? cy + halfH + DEPTH + 8 : cy - halfH - 30;
  return `<g class="label"><rect x="${f(cx - w / 2)}" y="${f(y)}" width="${f(w)}" height="22" rx="11"/><text x="${f(cx)}" y="${f(y + 15)}" text-anchor="middle">${esc(text)}</text></g>`;
}

const pathOf = (ids) => ids.map((id, j) => `${j ? "L" : "M"}${at(id).map(f).join(" ")}`).join(" ");

// Each step's routes light up under the tiles, so the tiles stay on top of the lines.
const stepRoutes = (step, i) => `<g class="k${i}">${step.routes.map((ids) => `<path d="${pathOf(ids)}" class="lit"/>`).join("")}</g>`;

// Above the tiles: the active tiles' outline glow, and a packet that travels each route during that step only.
function stepLayer(step, i) {
  const a = i / STEPS.length, b = (i + 0.75) / STEPS.length; // packet travels in the first 75% of the step
  const routes = step.routes.map((ids) => `<g><polygon points="0,-5 9,0 0,5 -9,0" class="packet"/><animateMotion dur="${CYCLE}s" repeatCount="indefinite" path="${pathOf(ids)}" keyPoints="0;0;1;1" keyTimes="0;${a.toFixed(3)};${b.toFixed(3)};1" calcMode="linear"/></g>`);
  const glow = [...new Set(step.routes.flat())].map((id) => {
    const [cx, cy] = at(id);
    const pts = [[cx, cy - halfH - 3], [cx + halfW + 5, cy], [cx, cy + halfH + 3], [cx - halfW - 5, cy]];
    return `<polygon points="${pts.map((p) => p.map(f).join(",")).join(" ")}" class="glow"/>`;
  });
  return `<g class="k${i}">${glow.join("")}${routes.join("")}</g>`;
}

// Wrap a caption into lines that fit the caption box.
function wrap(text, max = 88) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const cur = lines[lines.length - 1];
    if (len(cur) + len(word) + 1 > max && cur) lines.push(word);
    else lines[lines.length - 1] = cur ? `${cur} ${word}` : word;
  }
  return lines;
}

function captions() {
  const dots = STEPS.map((_, j) => `<circle cx="${46 + j * 14}" cy="${CAP_Y + 52}" r="3.5" class="dot"/>`).join("");
  const perStep = STEPS.map((s, i) => {
    const lines = wrap(s.text);
    const top = CAP_Y + CAP_H / 2 - ((lines.length - 1) * 21) / 2 + 5;
    return `<g class="k${i}">
<text x="44" y="${CAP_Y + 36}" class="step">Step ${i + 1} of ${STEPS.length}</text>
<circle cx="${46 + i * 14}" cy="${CAP_Y + 52}" r="3.5" class="dot-on"/>
${lines.map((l, j) => `<text x="196" y="${f(top + j * 21)}" class="cap">${esc(l)}</text>`).join("")}
</g>`;
  }).join("\n");
  return `<rect x="24" y="${CAP_Y}" width="${W - 48}" height="${CAP_H}" rx="12" class="capbox"/>
${dots}
${perStep}
<rect x="24" y="${CAP_Y + CAP_H - 3}" width="${W - 48}" height="3" class="progress"/>`;
}

function title() {
  const size = 19, cw = size * 0.6, x0 = 28, y = 52;
  const [pre, mark, post] = TITLE;
  const xMark = x0 + len(pre) * cw, wMark = len(mark) * cw;
  return `<rect x="${f(xMark - 4)}" y="${y - 19}" width="${f(wMark + 8)}" height="26" rx="5" fill="${PALETTE.highlight}"/>
<text x="${x0}" y="${y}" class="title" textLength="${f(len(TITLE.join("")) * cw)}" lengthAdjust="spacing" xml:space="preserve">${esc(pre)}<tspan fill="#1c1f26">${esc(mark)}</tspan>${esc(post)}</text>`;
}

const order = Object.keys(NODES).sort((p, q) => (NODES[p].gx + NODES[p].gy) - (NODES[q].gx + NODES[q].gy));
const desc = STEPS.map((s, i) => `Step ${i + 1}: ${s.text}`).join(" ");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${f(H)}" viewBox="0 0 ${W} ${f(H)}" role="img" aria-labelledby="t d">
<title id="t">${esc(ABOUT)}</title>
<desc id="d">${esc(desc)}</desc>
<style>
text{font-family:${MONO}}
.title{font-size:19px;font-weight:700;fill:${PALETTE.text}}
.label rect{fill:#1f232b;stroke:#3a404b}.label text{font-size:12px;font-weight:600;fill:#c9d1d9}
.edge{fill:none;stroke:#4b5260;stroke-width:1.6}
.lit{fill:none;stroke:${PALETTE.highlight};stroke-width:2.2;stroke-dasharray:6 7;animation:flow .7s linear infinite}
.packet{fill:#7ee787;stroke:#0d1117;stroke-width:1}
.glow{fill:none;stroke:${PALETTE.highlight};stroke-width:1.5;stroke-opacity:.8}
.capbox{fill:#12151a;stroke:#262b33}.step{font-size:12px;fill:${PALETTE.muted}}
.cap{font:14.5px ${SANS};fill:${PALETTE.text}}
.dot{fill:#3d4450}.dot-on{fill:${PALETTE.text}}
.progress{fill:${PALETTE.highlight};transform-box:fill-box;transform-origin:left;animation:progress ${STEP_DUR}s linear infinite}
@keyframes flow{to{stroke-dashoffset:-13}}@keyframes progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}
${keyframes}
${stepClass}
${REDUCED_MOTION}@media (prefers-reduced-motion:reduce){.k0{opacity:1}.progress{display:none}}
</style>
<defs><pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#2b313b"/></pattern></defs>
<rect x=".75" y=".75" width="${W - 1.5}" height="${f(H - 1.5)}" rx="16" fill="#1a1d24" stroke="#3a404b" stroke-width="1.5"/>
<rect x="12" y="76" width="${W - 24}" height="${f(CAP_Y - 90)}" rx="10" fill="url(#dots)"/>
${title()}
${EDGES.map((e) => `<path d="${pathOf(e)}" class="edge"/>`).join("\n")}
${STEPS.map(stepRoutes).join("\n")}
${order.map(tile).join("\n")}
${STEPS.map(stepLayer).join("\n")}
${order.map(label).join("\n")}
${captions()}
</svg>
`;

writeAsset("flow.svg", svg);
console.log(`wrote assets/flow.svg (${W}x${f(H)}, ${STEPS.length} steps, ${CYCLE}s loop)`);
