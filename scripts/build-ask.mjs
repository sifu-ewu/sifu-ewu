// Builds assets/ask.svg: a terminal showing the latest questions the Ask-me bot answered.
// The bot calls buildAskSvg() after each answer; run  node scripts/build-ask.mjs  to rebuild by hand.
import { readFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { TERM, PROMPT, REDUCED_MOTION, clamp, segLen, termLine, terminalSvg, writeAsset } from "./svg-kit.mjs";

export const ANSWERS_FILE = new URL("../bot/answers.json", import.meta.url);
export const SHOWN = 3;

export const readAnswers = () => (existsSync(ANSWERS_FILE) ? JSON.parse(readFileSync(ANSWERS_FILE, "utf8")) : []);

export function buildAskSvg(answers = readAnswers()) {
  const { BAR, PAD_X, LINE_H, FONT, CHAR_W } = TERM;
  const W = 860, PAD_TOP = 26, PAD_BOTTOM = 20, COLS = Math.floor((W - PAD_X * 2) / CHAR_W) - 2;
  const date = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

  // Build the lines first, then lay them out.
  const lines = [[...PROMPT, ["ask --recent", "text"]]];
  const recent = answers.slice(0, SHOWN);
  if (!recent.length) lines.push([["→ ", "user"], ["No questions yet. Open an issue and be the first to ask.", "muted"]]);
  recent.forEach((item, i) => {
    if (i) lines.push([]);
    clamp(item.question, COLS - 2, 2).forEach((l, j) => lines.push([[j ? "  " : "? ", "accent"], [l, "bold"]]));
    clamp(item.answer, COLS - 2, 3).forEach((l, j) => lines.push([[j ? "  " : "→ ", "user"], [l, "text"]]));
    lines.push([["  ", "muted"], [`answered ${date(item.at)} · #${item.issue}`, "muted"]]);
  });
  lines.push([]);
  lines.push([...PROMPT]);

  const H = BAR + PAD_TOP + lines.length * LINE_H + PAD_BOTTOM;
  const yOf = (i) => BAR + PAD_TOP + i * LINE_H + LINE_H * 0.65;
  const last = lines.length - 1;
  const body = lines.map((segs, i) => (segs.length ? termLine(PAD_X, yOf(i), segs) : "")).join("\n")
    + `\n<rect class="cur blink" x="${PAD_X + segLen(PROMPT) * CHAR_W}" y="${yOf(last) - FONT + 2}" width="${CHAR_W}" height="${FONT + 3}"/>`;

  const desc = recent.length
    ? recent.map((a) => `Question: ${a.question} Answer: ${a.answer}`).join(" ")
    : "No questions answered yet.";
  return terminalSvg({
    width: W,
    height: H,
    title: "Latest questions answered by Sifat's Ask-me-anything bot",
    desc,
    windowTitle: "sifat@dev: ~/ask",
    css: `.blink{animation:blink 1.1s steps(1) infinite}@keyframes blink{50%{opacity:0}}${REDUCED_MOTION}`,
    body,
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeAsset("ask.svg", buildAskSvg());
  console.log(`wrote assets/ask.svg (${Math.min(readAnswers().length, SHOWN)} answers shown)`);
}
