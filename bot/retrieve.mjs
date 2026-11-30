// The bot's search engine: splits the knowledge files into sections, ranks them with BM25,
// then picks the individual lines that best match the question. Plain code, no AI.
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

// Question filler ("has he worked with … in production?") carries no topic, so it never drives a match.
const STOP = new Set(("a an and any are as at be built build by can did do does done ever experience for from good has have he his how i in is it its " +
  "know knows me of on or production real sifat sifats sharkar ullah tell that the this to use used using was what when where which who " +
  "with work worked working you your").split(" "));
// Lower-case words minus stop words, with a light plural strip so "LLMs" matches "LLM".
const tokens = (s) =>
  (s.toLowerCase().normalize("NFKD").match(/[\p{L}\p{N}]+/gu) ?? [])
    .map((w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w))
    .filter((w) => !STOP.has(w));

// Inverse document frequency of each word across all chunks (rare words count for more).
function idfTable(chunks) {
  const df = new Map();
  for (const c of chunks) for (const w of new Set(tokens(`${c.id} ${c.text}`))) df.set(w, (df.get(w) ?? 0) + 1);
  return (w) => (df.has(w) ? Math.log(1 + (chunks.length - df.get(w) + 0.5) / (df.get(w) + 0.5)) : 0);
}

// Okapi BM25 over the chunks; returns the top `k` chunks that share at least one word with the query.
export function retrieve(query, chunks, k = 4, { k1 = 1.4, b = 0.75 } = {}) {
  const docs = chunks.map((c) => tokens(`${c.id} ${c.text}`));
  const avgLen = docs.reduce((n, d) => n + d.length, 0) / docs.length;
  const idf = idfTable(chunks);
  const q = [...new Set(tokens(query))];

  return chunks
    .map((chunk, i) => {
      const tf = new Map();
      for (const w of docs[i]) tf.set(w, (tf.get(w) ?? 0) + 1);
      const score = q.reduce((s, w) => {
        const f = tf.get(w) ?? 0;
        return f ? s + idf(w) * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * docs[i].length) / avgLen))) : s;
      }, 0);
      return { ...chunk, score };
    })
    .filter((c) => c.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, k);
}

// The lines worth quoting from the best-matching sections. Lines are picked greedily so that together they
// cover as many of the question's topics as possible ("MongoDB and Docker" gets a line for each), then by
// match strength. A matching section heading lifts all its lines; at most `perChunk` lines per section.
export function bestLines(query, chunks, { lines = 3, perChunk = 2, sections = 5 } = {}) {
  const idf = idfTable(chunks);
  const q = new Set(tokens(query));
  const terms = (text) => [...new Set(tokens(text))].filter((w) => q.has(w));
  const weight = (ws) => ws.reduce((s, w) => s + idf(w), 0);

  const candidates = retrieve(query, chunks, sections).flatMap((chunk) => {
    const [heading, ...body] = chunk.text.split("\n");
    // "Repo: <url>" style lines become the citation link rather than being quoted.
    const link = body.map((l) => /^(?:Repo|Notebook|Source):\s*(\S+)/.exec(l)?.[1]).find(Boolean);
    const boost = weight(terms(`${chunk.id} ${heading}`)) * 0.25;
    return body
      .filter((l) => !/^(?:Repo|Notebook|Source):/.test(l))
      .map((l) => l.replace(/^[-*]\s*/, "").trim())
      .filter((l) => l.length > 12)
      .map((text, order) => ({
        source: chunk.id, link, text, order, words: terms(text), score: weight(terms(text)) + boost,
        // Lines showing real work beat summary, skills-list and "Tech:" lines when they match equally well.
        evidence: !/› (?:Summary|Skills)$/.test(chunk.id) && !text.startsWith("Tech:"),
      }))
      .filter((l) => l.score > 0);
  });

  const picked = [], covered = new Set(), perSource = new Map();
  const gain = (l) => weight(l.words.filter((w) => !covered.has(w)));
  while (picked.length < lines) {
    const open = candidates.filter((l) => !picked.includes(l) && (perSource.get(l.source) ?? 0) < perChunk);
    if (!open.length) break;
    const next = open.sort((x, y) => gain(y) - gain(x) || y.evidence - x.evidence || y.score - x.score || x.order - y.order)[0];
    picked.push(next);
    next.words.forEach((w) => covered.add(w));
    perSource.set(next.source, (perSource.get(next.source) ?? 0) + 1);
  }
  return picked.map(({ words, evidence, ...l }) => l);
}
