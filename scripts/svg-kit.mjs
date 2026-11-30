// Shared pieces for the README's generated SVGs (terminal banner and flow diagram).
import { writeFileSync, mkdirSync } from "node:fs";

export const MONO = "'JetBrains Mono','Cascadia Code','SFMono-Regular',Consolas,Menlo,'DejaVu Sans Mono',monospace";
export const SANS = "'Segoe UI',-apple-system,BlinkMacSystemFont,Ubuntu,'Helvetica Neue',sans-serif";

// GitHub-dark palette used by both images.
export const PALETTE = {
  bg: "#0d1117", bar: "#161b22", border: "#30363d",
  text: "#e6edf3", bold: "#ffffff", muted: "#8b949e", accent: "#ffa657", highlight: "#ffd166",
  user: "#7ee787", host: "#79c0ff", path: "#d2a8ff", hash: "#e3b341", type: "#ff7b72", cursor: "#7ee787",
};

export const len = (s) => [...s].length;
export const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const sec = (t) => `${t.toFixed(2)}s`;

// Shows everything in its final/first state for people who turn animations off.
export const REDUCED_MOTION = "@media (prefers-reduced-motion:reduce){*{animation:none!important}}";

// Terminal geometry and shell prompt shared by every terminal-style image.
export const TERM = { BAR: 38, PAD_X: 28, LINE_H: 26, FONT: 15, CHAR_W: 9 };
export const PROMPT = [["sifat", "user"], ["@", "muted"], ["dev", "host"], [":", "muted"], ["~", "path"], ["$ ", "muted"]];

// A complete terminal-window SVG: title bar with traffic lights, dark body, palette classes.
// `css` and `body` are the caller's own styles and content.
export function terminalSvg({ width: W, height: H, title, desc, windowTitle = "sifat@dev: ~", css = "", body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="title desc">
<title id="title">${esc(title)}</title>
<desc id="desc">${esc(desc)}</desc>
<style>
text{font:${TERM.FONT}px ${MONO}}
${Object.entries(PALETTE).map(([k, v]) => `.${k}{fill:${v}}`).join("")}
.bold{font-weight:700}.cur{fill:${PALETTE.cursor}}.title{font:600 13px ${SANS};fill:${PALETTE.muted}}
${css}
</style>
<defs><clipPath id="win"><rect width="${W}" height="${H}" rx="12"/></clipPath></defs>
<g clip-path="url(#win)">
<rect width="${W}" height="${H}" class="bg"/>
<rect width="${W}" height="${TERM.BAR}" class="bar"/>
<line x1="0" y1="${TERM.BAR}" x2="${W}" y2="${TERM.BAR}" stroke="${PALETTE.border}"/>
<circle cx="22" cy="19" r="6" fill="#ff5f57"/><circle cx="42" cy="19" r="6" fill="#febc2e"/><circle cx="62" cy="19" r="6" fill="#28c840"/>
<text class="title" x="${W / 2}" y="24" text-anchor="middle">${esc(windowTitle)}</text>
${body}
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="none" stroke="${PALETTE.border}"/>
</svg>
`;
}

// Coloured monospace segments ([[text, paletteClass], ...]) as one <text> line, padded to an exact width.
export const segLen = (segs) => segs.reduce((n, [t]) => n + len(t), 0);
export const termLine = (x, y, segs, extra = "") =>
  `<text x="${x}" y="${y}" textLength="${segLen(segs) * TERM.CHAR_W}" lengthAdjust="spacing" xml:space="preserve"${extra}>${segs.map(([t, c]) => `<tspan class="${c}">${esc(t)}</tspan>`).join("")}</text>`;

export function writeAsset(name, svg) {
  mkdirSync(new URL("../assets/", import.meta.url), { recursive: true });
  writeFileSync(new URL(`../assets/${name}`, import.meta.url), svg);
}

// Word-wraps text into lines of at most `max` characters.
export function wrap(text, max) {
  const lines = [""];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const cur = lines[lines.length - 1];
    if (len(cur) + len(word) + 1 > max && cur) lines.push(word);
    else lines[lines.length - 1] = cur ? `${cur} ${word}` : word;
  }
  return lines;
}

// Like wrap, but keeps at most `maxLines`, ending the last kept line with "…" when text was cut.
export function clamp(text, max, maxLines) {
  const lines = wrap(text, max);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = `${[...kept[maxLines - 1]].slice(0, max - 1).join("").replace(/[\s,.;:]+$/, "")}…`;
  return kept;
}
