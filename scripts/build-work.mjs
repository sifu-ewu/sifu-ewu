// Builds assets/work-*.svg: one flat, auto-playing system diagram per job, showing what Sifat built there.
// Every node, number and caption comes from his CV. Edit WORK below, then run:  node scripts/build-work.mjs
import { len, esc, writeAsset } from "./svg-kit.mjs";
import { f, icon, packet, stepperSvg } from "./stepper-kit.mjs";

const TONES = { grey: "#a0a8b4", blue: "#8b9cff", pink: "#f07cb4", green: "#63c987", red: "#f87171", purple: "#c4a3ff", orange: "#f5a35c", yellow: "#dcc95c" };

// Nodes sit at (x, y) centres. Steps light up routes (chains of node ids), glow those nodes,
// and can show a metric pill next to one node.
const WORK = [
  {
    file: "work-cocoon.svg",
    title: ["Inside my work at ", "Created by Cocoon", ""],
    about: "What Sifat Ullah Sharkar built at Created by Cocoon: a Node.js and Express backend for a product catalogue platform, MongoDB schema and index design, Sanity CMS and GraphQL content, LLM features with tool calling and RAG, and Docker deployments through GitHub Actions",
    nodes: {
      shopper: { x: 95, y: 230, label: "Shopper", icon: "user", tone: TONES.grey },
      web: { x: 290, y: 230, label: "Next.js storefront", icon: "monitor", tone: TONES.pink },
      api: { x: 500, y: 230, label: "Express API", icon: "server", tone: TONES.blue },
      mongo: { x: 725, y: 140, label: "MongoDB", icon: "database", tone: TONES.green },
      cms: { x: 725, y: 230, label: "Sanity CMS", icon: "layers", tone: TONES.red },
      llm: { x: 725, y: 320, label: "LLM features", icon: "sparkles", tone: TONES.purple },
      ci: { x: 270, y: 400, label: "GitHub Actions", icon: "branch", tone: TONES.orange },
      deploy: { x: 500, y: 400, label: "Railway · Vercel", icon: "cloud", tone: TONES.yellow },
    },
    edges: [["shopper", "web"], ["web", "api"], ["api", "mongo"], ["api", "cms"], ["api", "llm"], ["ci", "deploy"], ["deploy", "api"]],
    steps: [
      { routes: [["shopper", "web", "api"]], pill: ["api", "search · accounts · quotes", "above"], text: "Shoppers search the product catalogue, manage their accounts and request quotes on a Next.js storefront. Every call lands on the Node.js and Express backend I built." },
      { routes: [["api", "mongo"]], pill: ["mongo", "queries 30% faster", "above"], text: "Products live in MongoDB. I designed the schemas and indexing strategies, which made queries 30% faster." },
      { routes: [["api", "cms"]], pill: ["cms", "API responses 25% faster", "below"], text: "Content is modelled in Sanity CMS and served over GraphQL. Across 3+ projects, this cut API response times by 25%." },
      { routes: [["api", "llm"]], pill: ["llm", "tool calling · RAG", "below"], text: "In client products, I integrated LLM APIs with tool calling and retrieval-augmented generation (RAG)." },
      { routes: [["ci", "deploy", "api"]], pill: ["deploy", "Docker", "below"], text: "Services run in Docker containers, and the GitHub Actions pipelines I set up deploy them to Railway and Vercel." },
    ],
  },
  {
    file: "work-ieltsbd.svg",
    title: ["Inside my work at ", "IELTS Bangladesh", ""],
    about: "What Sifat Ullah Sharkar built at IELTS Bangladesh: an LLM-based essay evaluation service for the computer-delivered mock test, and an e-learning platform with bKash, Nagad and bank-transfer billing, progress tracking and single-device sessions, run at 99.9% uptime for 1,000+ users",
    nodes: {
      student: { x: 95, y: 270, label: "Student", icon: "user", tone: TONES.grey },
      mock: { x: 290, y: 150, label: "Mock test", icon: "monitor", tone: TONES.pink },
      scorer: { x: 495, y: 150, label: "Essay scorer", icon: "file", tone: TONES.blue },
      llm: { x: 725, y: 110, label: "LLM API", icon: "sparkles", tone: TONES.purple },
      review: { x: 725, y: 190, label: "Instructor review", icon: "review", tone: TONES.green },
      elearn: { x: 300, y: 380, label: "E-learning platform", icon: "video", tone: TONES.orange },
      billing: { x: 725, y: 310, label: "Billing", icon: "card", tone: TONES.yellow },
      progress: { x: 725, y: 380, label: "Lesson progress", icon: "chart", tone: TONES.green },
      sessions: { x: 725, y: 450, label: "Device sessions", icon: "lock", tone: TONES.red },
    },
    edges: [["student", "mock"], ["student", "elearn"], ["mock", "scorer"], ["scorer", "llm"], ["scorer", "review"], ["elearn", "billing"], ["elearn", "progress"], ["elearn", "sessions"]],
    steps: [
      { routes: [["student", "mock", "scorer"]], pill: ["mock", "computer-delivered", "above"], text: "Students sit a computer-delivered IELTS mock test, and their essays go to the evaluation service I built." },
      { routes: [["scorer", "llm"]], pill: ["llm", "band score + feedback", "above"], text: "The service sends each essay to an LLM and gets back a band score with written feedback." },
      { routes: [["scorer", "review"]], text: "Scores and feedback are returned for instructors to review." },
      { routes: [["student", "elearn", "billing"]], pill: ["billing", "bKash · Nagad · bank transfer", "above"], text: "On the e-learning platform, students subscribe through the billing I co-developed: bKash, Nagad or bank transfer." },
      { routes: [["elearn", "progress"], ["elearn", "sessions"]], pill: ["progress", "226+ video lessons", "above"], text: "Progress is tracked across 226+ video lessons, and single-device session control keeps each account on one device." },
      { routes: [["student", "elearn"], ["student", "mock"]], pill: ["elearn", "99.9% uptime · 1,000+ users", "below"], text: "I kept the platforms at 99.9% uptime for 1,000+ users and refactored 15,000+ lines of legacy PHP across 3 platforms while they stayed in production." },
    ],
  },
];

const W = 860, NODE_H = 42, STEP_DUR = 4.2;

function build({ file, title, about, nodes, edges, steps }) {
  const width = (id) => 38 + len(nodes[id].label) * 8.4 + 18;
  const box = (id) => { const n = nodes[id], w = width(id); return { l: n.x - w / 2, r: n.x + w / 2, t: n.y - NODE_H / 2, b: n.y + NODE_H / 2, ...n, w }; };

  // Orthogonal connector between two nodes: straight when aligned, otherwise an elbow through the gap.
  function link(a, b) {
    const A = box(a), B = box(b);
    if (Math.abs(A.x - B.x) < 1) return A.y < B.y ? [[A.x, A.b], [B.x, B.t]] : [[A.x, A.t], [B.x, B.b]];
    const [from, to] = A.x < B.x ? [A.r, B.l] : [A.l, B.r];
    if (Math.abs(A.y - B.y) < 1) return [[from, A.y], [to, B.y]];
    // The vertical trunk sits just after the source box, so all branches leaving one box share it.
    const mid = from + Math.sign(to - from) * Math.min(32, Math.abs(to - from) / 2);
    return [[from, A.y], [mid, A.y], [mid, B.y], [to, B.y]];
  }
  const d = (ids) => ids.slice(1).flatMap((id, j) => link(ids[j], id).slice(j ? 1 : 0))
    .map(([x, y], j) => `${j ? "L" : "M"}${f(x)} ${f(y)}`).join(" ");

  const node = (id) => {
    const B = box(id);
    return `<g><rect x="${f(B.l)}" y="${f(B.t)}" width="${f(B.w)}" height="${NODE_H}" rx="9" fill="#1c2029"/>
<rect x="${f(B.l)}" y="${f(B.t)}" width="${f(B.w)}" height="${NODE_H}" rx="9" fill="${B.tone}" fill-opacity=".14" stroke="${B.tone}" stroke-width="1.3"/>
${icon(B.icon, B.tone, { x: B.l + 22, y: B.y, size: 18 })}
<text x="${f(B.l + 40)}" y="${f(B.y + 5)}" class="node">${esc(B.label)}</text></g>`;
  };

  const pill = (spec) => {
    if (!spec) return "";
    const [id, text, side] = spec;
    const B = box(id), w = len(text) * 7.4 + 34, y = side === "below" ? B.b + 8 : B.t - 32;
    const x = Math.min(Math.max(B.x - w / 2, 16), W - 16 - w);
    return `<g class="label"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="24" rx="12"/><circle cx="${f(x + 14)}" cy="${f(y + 12)}" r="3.5" fill="#7ee787"/><text x="${f(x + 24)}" y="${f(y + 16)}">${esc(text)}</text></g>`;
  };

  const glow = (id) => { const B = box(id); return `<rect x="${f(B.l - 4)}" y="${f(B.t - 4)}" width="${f(B.w + 8)}" height="${NODE_H + 8}" rx="12" class="glow"/>`; };
  const bottom = Math.max(...Object.keys(nodes).map((id) => box(id).b), ...steps.filter((s) => s.pill?.[2] === "below").map((s) => box(s.pill[0]).b + 32));

  const svg = stepperSvg({
    W, about, title, steps, stepDur: STEP_DUR, capY: bottom + 26,
    css: `.node{font-size:14px;font-weight:600;fill:#e6edf3}\n`,
    layers: (cycle) => [
      edges.map((e) => `<path d="${d(e)}" class="edge"/>`).join("\n"),
      steps.map((s, i) => `<g class="k${i}">${s.routes.map((r) => `<path d="${d(r)}" class="lit"/>`).join("")}</g>`).join("\n"),
      // Packets travel under the boxes, so they slip behind labels instead of crossing them.
      steps.map((s, i) => `<g class="k${i}">${s.routes.map((r) => packet(d(r), i, steps.length, cycle)).join("")}</g>`).join("\n"),
      Object.keys(nodes).map(node).join("\n"),
      steps.map((s, i) => `<g class="k${i}">${[...new Set(s.routes.flat())].map(glow).join("")}${pill(s.pill)}</g>`).join("\n"),
    ].join("\n"),
  });
  writeAsset(file, svg);
  console.log(`wrote assets/${file} (${steps.length} steps)`);
}

WORK.forEach(build);
