// Builds assets/terminal.svg, the animated terminal banner at the top of the README.
// Edit LINES below, then run:  node scripts/build-banner.mjs
import { PALETTE, TERM, PROMPT, REDUCED_MOTION, len, sec, segLen, termLine, terminalSvg, writeAsset } from "./svg-kit.mjs";

// A line is either a command typed at the prompt ({ cmd }) or output ({ out: [[text, colour], ...] }).
// This is the only place the career history appears on the profile, so keep it free of anything shown elsewhere.
const LINES = [
  { cmd: "git log --oneline --author=sifat" },
  { out: [["a3f9c21 ", "hash"], ["(HEAD) ", "type"], ["Created by Cocoon", "accent"], [" · RAG, tool calling, MongoDB queries 30% faster", "text"]] },
  { out: [["7d2e8b4 ", "hash"], ["IELTS Bangladesh", "accent"], [" · LLM essay scoring, 99.9% uptime for 1,000+ users", "text"]] },
  { out: [["5c1a0f9 ", "hash"], ["East West University", "accent"], [" · Operating Systems lab TA, 60+ students a term", "text"]] },
  { cmd: "", idle: true },
];

const { BAR, PAD_X, LINE_H, FONT, CHAR_W } = TERM;
const W = 860, PAD_TOP = 26, PAD_BOTTOM = 20;
const H = BAR + PAD_TOP + LINES.length * LINE_H + PAD_BOTTOM;

const promptW = segLen(PROMPT) * CHAR_W;
const css = [];
const body = [];
let t = 0.4;

LINES.forEach((line, i) => {
  const y = BAR + PAD_TOP + i * LINE_H + LINE_H * 0.65;
  const parts = [termLine(PAD_X, y, line.out ?? [...PROMPT, [line.cmd, "text"]])];
  css.push(`.l${i}{animation:show .01s ${sec(t)} forwards}`);

  if (line.cmd !== undefined) {
    const x = PAD_X + promptW, cy = y - FONT + 2, n = len(line.cmd), cmdW = n * CHAR_W;
    if (line.idle) {
      parts.push(`<rect class="cur blink" x="${x}" y="${cy}" width="${CHAR_W}" height="${FONT + 3}"/>`);
      css.push(`.blink{animation:blink 1.1s steps(1) ${sec(t)} infinite}`);
    } else {
      const dur = Math.max(0.35, n * 0.06);
      // A background-coloured cover slides right in steps to reveal the command, with the cursor on its left edge.
      parts.push(`<g class="type${i}"><rect x="${x}" y="${cy - 2}" width="${cmdW + CHAR_W}" height="${LINE_H}" fill="${PALETTE.bg}"/><rect class="cur c${i}" x="${x}" y="${cy}" width="${CHAR_W}" height="${FONT + 3}"/></g>`);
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

writeAsset("terminal.svg", terminalSvg({
  width: W,
  height: H,
  title: "Sifat Ullah Sharkar · Backend Software Engineer",
  desc: "Animated terminal showing Sifat Ullah Sharkar's career as a git log: Created by Cocoon (RAG, tool calling, MongoDB queries 30% faster), IELTS Bangladesh (LLM essay scoring, 99.9% uptime), East West University (Operating Systems lab TA).",
  css: `.l{opacity:0}
${css.join("\n")}
@keyframes show{to{opacity:1}}@keyframes hide{to{opacity:0}}@keyframes blink{50%{opacity:0}}
${REDUCED_MOTION}@media (prefers-reduced-motion:reduce){.l{opacity:1}g[class^=type]{display:none}}`,
  body: body.join("\n"),
}));
console.log(`wrote assets/terminal.svg (${W}x${H}, animation ${t.toFixed(1)}s)`);
