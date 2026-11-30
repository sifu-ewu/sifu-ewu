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

export function writeAsset(name, svg) {
  mkdirSync(new URL("../assets/", import.meta.url), { recursive: true });
  writeFileSync(new URL(`../assets/${name}`, import.meta.url), svg);
}
