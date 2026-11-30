// Builds assets/flow.svg: an isometric, auto-playing map of things Sifat has built.
// He sits at the hub; each step sends a packet out to one piece of his work, with a caption from his CV.
// Edit NODES / STEPS below, then run:  node scripts/build-flow.mjs
import { len, esc, writeAsset } from "./svg-kit.mjs";
import { f, icon, packet, stepperSvg } from "./stepper-kit.mjs";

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

const W = 860, UNIT = 52, TILE = 1.6, DEPTH = 12, STEP_DUR = 4.2;
const COS = Math.cos(Math.PI / 6), SIN = 0.5;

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

function tile(id) {
  const { tone } = NODES[id];
  const [cx, cy] = at(id);
  const N = [cx, cy - halfH], E = [cx + halfW, cy], S = [cx, cy + halfH], Wp = [cx - halfW, cy];
  const down = ([x, y]) => [x, y + DEPTH];
  const poly = (pts) => pts.map((p) => p.map(f).join(",")).join(" ");
  const k = (UNIT * TILE * 0.42) / 24; // icon covers ~42% of the tile
  const matrix = [COS * k, SIN * k, -COS * k, SIN * k, cx, cy].map((v) => +v.toFixed(3)).join(" ");
  return `<g class="tile">
<polygon points="${poly([Wp, S, down(S), down(Wp)])}" fill="${tone}" fill-opacity=".28" stroke="${tone}" stroke-opacity=".5"/>
<polygon points="${poly([S, E, down(E), down(S)])}" fill="${tone}" fill-opacity=".16" stroke="${tone}" stroke-opacity=".5"/>
<polygon points="${poly([N, E, S, Wp])}" fill="#1c2029"/>
<polygon points="${poly([N, E, S, Wp])}" fill="${tone}" fill-opacity=".14" stroke="${tone}" stroke-width="1.4"/>
${icon(NODES[id].icon, tone, { matrix })}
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

// Above the tiles: the active tiles' outline glow, and a packet on each route.
function stepLayer(step, i, cycle) {
  const glow = [...new Set(step.routes.flat())].map((id) => {
    const [cx, cy] = at(id);
    const pts = [[cx, cy - halfH - 3], [cx + halfW + 5, cy], [cx, cy + halfH + 3], [cx - halfW - 5, cy]];
    return `<polygon points="${pts.map((p) => p.map(f).join(",")).join(" ")}" class="glow"/>`;
  });
  return `<g class="k${i}">${glow.join("")}${step.routes.map((ids) => packet(pathOf(ids), i, STEPS.length, cycle)).join("")}</g>`;
}

const order = Object.keys(NODES).sort((p, q) => (NODES[p].gx + NODES[p].gy) - (NODES[q].gx + NODES[q].gy));

writeAsset("flow.svg", stepperSvg({
  W, about: ABOUT, title: TITLE, steps: STEPS, stepDur: STEP_DUR, capY: SCENE_BOTTOM + 26,
  layers: (cycle) => [
    EDGES.map((e) => `<path d="${pathOf(e)}" class="edge"/>`).join("\n"),
    STEPS.map(stepRoutes).join("\n"),
    order.map(tile).join("\n"),
    STEPS.map((s, i) => stepLayer(s, i, cycle)).join("\n"),
    order.map(label).join("\n"),
  ].join("\n"),
}));
console.log(`wrote assets/flow.svg (${STEPS.length} steps)`);
