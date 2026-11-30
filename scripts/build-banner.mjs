// Builds assets/terminal.svg, the animated terminal banner at the top of the README.
// Edit LINES below, then run:  node scripts/build-banner.mjs
import { writeFileSync, mkdirSync } from "node:fs";

// A line is either a command typed at the prompt ({ cmd }) or output ({ out: [[text, colour], ...] }).
const LINES = [
  { cmd: "whoami" },
  { out: [["Sifat Ullah Sharkar", "bold"], [" · Backend Software Engineer at ", "text"], ["Created by Cocoon", "accent"]] },
  { cmd: "cat stack.txt" },
  { out: [["backend  ", "muted"], ["Node.js · TypeScript · Express · MongoDB · GraphQL", "text"]] },
  { out: [["ai       ", "muted"], ["LLM APIs · AI agents · tool calling · MCP · RAG", "text"]] },
  { cmd: "git log --oneline --author=sifat" },
  { out: [["9f2c1ab ", "hash"], ["feat(ai): ", "type"], ["add RAG and tool calling to client products", "text"]] },
  { out: [["4e7d0b3 ", "hash"], ["perf(db): ", "type"], ["redesign MongoDB indexes, queries 30% faster", "text"]] },
  { out: [["c81a6e2 ", "hash"], ["feat(llm): ", "type"], ["ship an LLM essay-scoring service for IELTS mock tests", "text"]] },
  { cmd: "", idle: true },
];

const PROMPT = [["sifat", "user"], ["@", "muted"], ["dev", "host"], [":", "muted"], ["~", "path"], ["$ ", "muted"]];

const COLOURS = {
  bg: "#0d1117", bar: "#161b22", border: "#30363d",
  text: "#e6edf3", bold: "#ffffff", muted: "#8b949e", accent: "#ffa657",
  user: "#7ee787", host: "#79c0ff", path: "#d2a8ff", hash: "#e3b341", type: "#ff7b72", cursor: "#7ee787",
};

const W = 860, BAR = 38, PAD_X = 28, PAD_TOP = 26, PAD_BOTTOM = 20, LINE_H = 26, FONT = 15, CHAR_W = 9;
const H = BAR + PAD_TOP + LINES.length * LINE_H + PAD_BOTTOM;

const len = (s) => [...s].length;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const segLen = (segs) => segs.reduce((n, [t]) => n + len(t), 0);
const tspans = (segs) => segs.map(([t, c]) => `<tspan class="${c}">${esc(t)}</tspan>`).join("");
const sec = (t) => `${t.toFixed(2)}s`;

const promptW = segLen(PROMPT) * CHAR_W;
const css = [];
const body = [];
let t = 0.4;

LINES.forEach((line, i) => {
  const y = BAR + PAD_TOP + i * LINE_H + LINE_H * 0.65;
  const segs = line.out ?? [...PROMPT, [line.cmd, "text"]];
  const textW = segLen(segs) * CHAR_W;
  const parts = [`<text x="${PAD_X}" y="${y}" textLength="${textW}" lengthAdjust="spacing" xml:space="preserve">${tspans(segs)}</text>`];
  css.push(`.l${i}{animation:show .01s ${sec(t)} forwards}`);

  if (line.cmd !== undefined) {
    const x = PAD_X + promptW, cy = y - FONT + 2, n = len(line.cmd), cmdW = n * CHAR_W;
    if (line.idle) {
      parts.push(`<rect class="cur blink" x="${x}" y="${cy}" width="${CHAR_W}" height="${FONT + 3}"/>`);
      css.push(`.blink{animation:blink 1.1s steps(1) ${sec(t)} infinite}`);
    } else {
      const dur = Math.max(0.35, n * 0.06);
      // A background-coloured cover slides right in steps to reveal the command, with the cursor on its left edge.
      parts.push(`<g class="type${i}"><rect x="${x}" y="${cy - 2}" width="${cmdW + CHAR_W}" height="${LINE_H}" fill="${COLOURS.bg}"/><rect class="cur c${i}" x="${x}" y="${cy}" width="${CHAR_W}" height="${FONT + 3}"/></g>`);
      css.push(`.type${i}{animation:type${i} ${sec(dur)} steps(${n}) ${sec(t + 0.25)} forwards}`);
      css.push(`@keyframes type${i}{to{transform:translateX(${cmdW}px)}}`);
      t += 0.25 + dur + 0.35;
      css.push(`.c${i}{animation:hide .01s ${sec(t)} forwards}`);
    }
  } else {
    t += 0.12;
    if (LINES[i + 1]?.cmd !== undefined) t += 0.45;
  }
  body.push(`<g class="l l${i}">${parts.join("")}</g>`);
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="title desc">
<title id="title">Sifat Ullah Sharkar · Backend Software Engineer</title>
<desc id="desc">Animated terminal introducing Sifat Ullah Sharkar, a backend software engineer working with Node.js, TypeScript, MongoDB, LLM APIs, AI agents and RAG.</desc>
<style>
text{font:${FONT}px 'JetBrains Mono','Cascadia Code','SFMono-Regular',Consolas,Menlo,'DejaVu Sans Mono',monospace}
${Object.entries(COLOURS).map(([k, v]) => `.${k}{fill:${v}}`).join("")}
.bold{font-weight:700}.cur{fill:${COLOURS.cursor}}.title{font:600 13px 'Segoe UI',-apple-system,Ubuntu,sans-serif;fill:${COLOURS.muted}}
.l{opacity:0}
${css.join("\n")}
@keyframes show{to{opacity:1}}@keyframes hide{to{opacity:0}}@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.l{opacity:1}g[class^=type]{display:none}}
</style>
<defs><clipPath id="win"><rect width="${W}" height="${H}" rx="12"/></clipPath></defs>
<g clip-path="url(#win)">
<rect width="${W}" height="${H}" class="bg"/>
<rect width="${W}" height="${BAR}" class="bar"/>
<line x1="0" y1="${BAR}" x2="${W}" y2="${BAR}" stroke="${COLOURS.border}"/>
<circle cx="22" cy="19" r="6" fill="#ff5f57"/><circle cx="42" cy="19" r="6" fill="#febc2e"/><circle cx="62" cy="19" r="6" fill="#28c840"/>
<text class="title" x="${W / 2}" y="24" text-anchor="middle">sifat@dev: ~</text>
${body.join("\n")}
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="none" stroke="${COLOURS.border}"/>
</svg>
`;

const out = new URL("../assets/terminal.svg", import.meta.url);
mkdirSync(new URL("../assets/", import.meta.url), { recursive: true });
writeFileSync(out, svg);
console.log(`wrote assets/terminal.svg (${W}x${H}, animation ${t.toFixed(1)}s)`);
