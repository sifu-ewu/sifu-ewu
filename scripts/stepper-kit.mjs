// Shared pieces for the auto-playing step-through diagrams (isometric map and flat work diagrams):
// icons, step timing, highlighted title, caption bar, travelling packets and the card frame.
// GitHub strips scripts from READMEs, so steps loop with CSS keyframes and SMIL instead of buttons.
import { MONO, SANS, PALETTE, len, esc, wrap, REDUCED_MOTION } from "./svg-kit.mjs";

export const f = (n) => +n.toFixed(1);

// 24x24 stroke icons.
export const ICONS = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  book: '<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  video: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 9l5 3-5 3z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>',
  blocks: '<rect x="1" y="8" width="8" height="8" rx="1.5"/><rect x="15" y="8" width="8" height="8" rx="1.5"/><path d="M9 12h6"/>',
  scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3.5"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20a15 15 0 0 1 0-20"/>',
  server: '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6 6h.01M6 18h.01"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>',
  layers: '<path d="M12 2L2 7l10 5 10-5z"/><path d="M2 12l10 5 10-5"/><path d="M2 17l10 5 10-5"/>',
  sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  branch: '<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="8" r="2.5"/><path d="M6 7.5v9M18 10.5c0 4-5 4.5-10.5 6.5"/>',
  cloud: '<path d="M17.5 19H8a5 5 0 1 1 1.1-9.9A6 6 0 0 1 20 11a4 4 0 0 1-2.5 8z"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
  review: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
};

// An icon centred on (x, y) at `size` px, or drawn through an affine matrix (for the isometric floor).
export const icon = (name, tone, { x, y, size = 18, matrix } = {}) => {
  const t = matrix ? `matrix(${matrix})` : `translate(${f(x - size / 2)} ${f(y - size / 2)}) scale(${+(size / 24).toFixed(3)})`;
  return `<g transform="${t}"><g${matrix ? ' transform="translate(-12 -12)"' : ""} fill="none" stroke="${tone}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</g></g>`;
};

// Step timing: step i is visible for the i-th slice of a looping cycle.
export function stepTiming(count, stepDur) {
  const cycle = +(count * stepDur).toFixed(2);
  const keyframes = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * 100, b = ((i + 1) / count) * 100;
    return i === 0
      ? `@keyframes k0{0%,${f(b - 0.4)}%{opacity:1}${f(b)}%,100%{opacity:0}}`
      : `@keyframes k${i}{0%,${f(a)}%{opacity:0}${f(a + 0.4)}%,${f(b - 0.4)}%{opacity:1}${f(b)}%,100%{opacity:0}}`;
  }).join("");
  const classes = Array.from({ length: count }, (_, i) => `.k${i}{opacity:0;animation:k${i} ${cycle}s linear infinite}`).join("");
  return { cycle, css: `${keyframes}\n${classes}` };
}

// A packet that travels path `d` during the first 75% of step i only.
export function packet(d, i, count, cycle) {
  const a = i / count, b = (i + 0.75) / count;
  return `<g><polygon points="0,-5 9,0 0,5 -9,0" class="packet"/><animateMotion dur="${cycle}s" repeatCount="indefinite" path="${d}" keyPoints="0;0;1;1" keyTimes="0;${a.toFixed(3)};${b.toFixed(3)};1" calcMode="linear"/></g>`;
}

// Title with the middle part highlighted, e.g. ["What I've ", "built", ""].
export function titleMark([pre, mark, post], { x0 = 28, y = 52, size = 19 } = {}) {
  const cw = size * 0.6;
  const xMark = x0 + len(pre) * cw, wMark = len(mark) * cw;
  return `<rect x="${f(xMark - 4)}" y="${y - 19}" width="${f(wMark + 8)}" height="26" rx="5" fill="${PALETTE.highlight}"/>
<text x="${x0}" y="${y}" class="title" textLength="${f(len(pre + mark + post) * cw)}" lengthAdjust="spacing" xml:space="preserve">${esc(pre)}<tspan fill="#1c1f26">${esc(mark)}</tspan>${esc(post)}</text>`;
}

export const CAP_H = 84;

// The caption bar: "Step i of n", progress dots, the step's caption and a per-step progress line.
export function captionBar(steps, { W, y }) {
  const dots = steps.map((_, j) => `<circle cx="${46 + j * 14}" cy="${y + 52}" r="3.5" class="dot"/>`).join("");
  const perStep = steps.map((s, i) => {
    const lines = wrap(s.text, 88);
    const top = y + CAP_H / 2 - ((lines.length - 1) * 21) / 2 + 5;
    return `<g class="k${i}">
<text x="44" y="${y + 36}" class="step">Step ${i + 1} of ${steps.length}</text>
<circle cx="${46 + i * 14}" cy="${y + 52}" r="3.5" class="dot-on"/>
${lines.map((l, j) => `<text x="196" y="${f(top + j * 21)}" class="cap">${esc(l)}</text>`).join("")}
</g>`;
  }).join("\n");
  return `<rect x="24" y="${y}" width="${W - 48}" height="${CAP_H}" rx="12" class="capbox"/>
${dots}
${perStep}
<rect x="24" y="${y + CAP_H - 3}" width="${W - 48}" height="3" class="progress"/>`;
}

// The whole card: frame, dotted scene backdrop, title, caller's layers and the caption bar.
export function stepperSvg({ W, about, title, steps, stepDur, capY, css = "", layers }) {
  const H = capY + CAP_H + 24;
  const timing = stepTiming(steps.length, stepDur);
  const desc = steps.map((s, i) => `Step ${i + 1}: ${s.text}`).join(" ");
  const body = typeof layers === "function" ? layers(timing.cycle) : layers;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${f(H)}" viewBox="0 0 ${W} ${f(H)}" role="img" aria-labelledby="t d">
<title id="t">${esc(about)}</title>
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
.progress{fill:${PALETTE.highlight};transform-box:fill-box;transform-origin:left;animation:progress ${stepDur}s linear infinite}
@keyframes flow{to{stroke-dashoffset:-13}}@keyframes progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}
${css}${timing.css}
${REDUCED_MOTION}@media (prefers-reduced-motion:reduce){.k0{opacity:1}.progress{display:none}}
</style>
<defs><pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#2b313b"/></pattern></defs>
<rect x=".75" y=".75" width="${W - 1.5}" height="${f(H - 1.5)}" rx="16" fill="#1a1d24" stroke="#3a404b" stroke-width="1.5"/>
<rect x="12" y="76" width="${W - 24}" height="${f(capY - 90)}" rx="10" fill="url(#dots)"/>
${titleMark(title)}
${body}
${captionBar(steps, { W, y: capY })}
</svg>
`;
}
