// Builds assets/flow.svg: an isometric, auto-playing walkthrough of how an LLM feature answers a question.
// GitHub strips scripts from READMEs, so the steps loop with CSS and SMIL instead of buttons.
// Edit NODES / STEPS below, then run:  node scripts/build-flow.mjs
import { MONO, SANS, PALETTE, len, esc, REDUCED_MOTION, writeAsset } from "./svg-kit.mjs";

const TITLE = ["Every answer is ", "grounded", " in real data"]; // the middle part is highlighted

// gx/gy are positions on the isometric floor grid.
const NODES = {
  client: { gx: 0, gy: 0, label: "Client app", icon: "monitor", tone: "#a0a8b4" },
  api: { gx: 3.4, gy: 0, label: "Node.js API", icon: "server", tone: "#8b9cff" },
  agent: { gx: 6.8, gy: 0, label: "LLM agent", icon: "sparkles", tone: "#f07cb4" },
  vector: { gx: 6.8, gy: -3.4, label: "Vector store", icon: "search", tone: "#f5a35c" },
  mongo: { gx: 10.2, gy: 0, label: "MongoDB", icon: "database", tone: "#63c987" },
  tools: { gx: 6.8, gy: 3.4, label: "External APIs", icon: "globe", tone: "#dcc95c" },
};
const EDGES = [["client", "api"], ["api", "agent"], ["agent", "vector"], ["agent", "mongo"], ["agent", "tools"]];

// Each step lights up its routes (a packet travels each one) and shows a caption.
const STEPS = [
  { routes: [["client", "api"]], text: "A user asks a question. The Node.js API checks auth and rate limits first." },
  { routes: [["api", "agent"]], text: "The API passes the question to the LLM agent, with the tools it is allowed to call." },
  { routes: [["agent", "vector"]], text: "The agent runs a vector search and pulls the most relevant chunks of knowledge (RAG)." },
  { routes: [["agent", "mongo"], ["agent", "tools"]], text: "When it needs live data, it calls tools: a MongoDB query or an external API." },
  { routes: [["agent", "api", "client"]], text: "The grounded answer streams back to the user, together with its sources." },
];

const ICONS = {
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  server: '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6 6h.01M6 18h.01"/>',
  sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20a15 15 0 0 1 0-20"/>',
};

const W = 860, UNIT = 54, TILE = 1.6, DEPTH = 12, STEP_DUR = 3.6;
const COS = Math.cos(Math.PI / 6), SIN = 0.5;
const CYCLE = STEPS.length * STEP_DUR;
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
  const text = NODES[id].label, w = len(text) * 7.4 + 20, y = cy - halfH - 30;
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
<title id="t">How an LLM feature answers a question: client, Node.js API, LLM agent, vector store, MongoDB and external APIs</title>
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
