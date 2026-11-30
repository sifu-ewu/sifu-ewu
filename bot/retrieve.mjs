// Retrieval half of the bot's RAG pipeline: split the knowledge files into sections, rank them with BM25.
import { readdirSync, readFileSync } from "node:fs";

const KNOWLEDGE_DIR = new URL("./knowledge/", import.meta.url);

// Every "## Heading" section of every knowledge file is one chunk, cited as "<File title> › <Heading>".
export function loadChunks() {
  const chunks = [];
  for (const file of readdirSync(KNOWLEDGE_DIR).filter((f) => f.endsWith(".md")).sort()) {
    const text = readFileSync(new URL(file, KNOWLEDGE_DIR), "utf8");
    const doc = /^# (.+)$/m.exec(text)?.[1] ?? file;
    for (const part of text.split(/^## /m).slice(1)) {
      const [heading, ...rest] = part.split("\n");
      chunks.push({ id: `${doc} › ${heading.trim()}`, text: `${heading.trim()}\n${rest.join("\n").trim()}` });
    }
  }
  return chunks;
}

const STOP = new Set("a an and are as at be by did do does for from has have he his how i in is it its of on or sifat sifats sharkar ullah that the this to was what when where which who with you your".split(" "));
// Lower-case words minus stop words, with a light plural strip so "LLMs" matches "LLM".
const tokens = (s) =>
  (s.toLowerCase().normalize("NFKD").match(/[\p{L}\p{N}]+/gu) ?? [])
    .map((w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w))
    .filter((w) => !STOP.has(w));

// Okapi BM25 over the chunks; returns the top `k` chunks that share at least one term with the query.
export function retrieve(query, chunks, k = 4, { k1 = 1.4, b = 0.75 } = {}) {
  const docs = chunks.map((c) => tokens(`${c.id} ${c.text}`));
  const avgLen = docs.reduce((n, d) => n + d.length, 0) / docs.length;
  const df = new Map();
  for (const d of docs) for (const w of new Set(d)) df.set(w, (df.get(w) ?? 0) + 1);
  const q = [...new Set(tokens(query))];

  return chunks
    .map((chunk, i) => {
      const tf = new Map();
      for (const w of docs[i]) tf.set(w, (tf.get(w) ?? 0) + 1);
      const score = q.reduce((s, w) => {
        const f = tf.get(w) ?? 0;
        if (!f) return s;
        const idf = Math.log(1 + (chunks.length - df.get(w) + 0.5) / (df.get(w) + 0.5));
        return s + idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * docs[i].length) / avgLen)));
      }, 0);
      return { ...chunk, score };
    })
    .filter((c) => c.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, k);
}
