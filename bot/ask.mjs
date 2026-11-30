// Ask-me-anything search bot. No AI and no API keys: it searches Sifat's CV and project notes (bot/knowledge)
// with BM25 and replies by quoting the best-matching lines, word for word, with their sources.
//
// Runs in GitHub Actions:
//   - issue opened from the "Ask Sifat anything" form -> reply with quotes, close the issue
//   - Sifat adds the "show" label to an answered issue  -> feature it in the README terminal (assets/ask.svg)
// Strangers' questions only reach the profile once Sifat has chosen to show them.
//
// Local test without touching GitHub:
//   DRY_RUN=1 GITHUB_EVENT_PATH=bot/sample-event.json node bot/ask.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { loadChunks, bestLines } from "./retrieve.mjs";
import { ANSWERS_FILE, readAnswers, buildAskSvg } from "../scripts/build-ask.mjs";
import { writeAsset } from "../scripts/svg-kit.mjs";

const ASK = "ask", SHOW = "show";
const LINKEDIN = "https://www.linkedin.com/in/sifu-ewu";
const LIMITS = { questionChars: 400, perUserPerDay: 3, allPerDay: 50, kept: 20 };
const DRY_RUN = process.env.DRY_RUN === "1";
const REPO = process.env.GITHUB_REPOSITORY ?? "sifu-ewu/sifu-ewu";
const OWNER = REPO.split("/")[0];

// ---- GitHub REST, using the workflow's built-in token (logged instead of sent in a dry run) ----
async function github(path, { method = "GET", body } = {}) {
  if (DRY_RUN) {
    console.log(`[dry run] ${method} ${path}`, body ? `\n${body.body ?? JSON.stringify(body)}\n` : "");
    return method === "GET" ? [] : {};
  }
  const res = await fetch(`https://api.github.com/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "ask-me-anything-bot",
    },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`GitHub ${method} ${path} failed: ${res.status} ${await res.text()}`);
  return res.status === 204 ? {} : res.json();
}

const footer = `<sub>🔎 Answered automatically by Sifat's [search bot](https://github.com/${REPO}#readme). It ranks the sections of his CV and project notes with BM25 and quotes the best matches word for word. No AI is involved. For anything else, reach Sifat on [LinkedIn](${LINKEDIN}).</sub>`;

async function reply(issue, text, { close = true, reason = "completed" } = {}) {
  await github(`repos/${REPO}/issues/${issue}/comments`, { method: "POST", body: { body: `${text}\n\n${footer}` } });
  if (close) await github(`repos/${REPO}/issues/${issue}`, { method: "PATCH", body: { state: "closed", state_reason: reason } });
}

// Issue forms render each field as "### <label>\n\n<value>".
function questionFrom(issue) {
  const field = /###\s*Your question\s*\n([\s\S]*?)(?=\n###\s|$)/i.exec(issue.body ?? "")?.[1]?.trim();
  const text = field && field !== "_No response_" ? field : (issue.title ?? "").replace(/^question:?\s*/i, "");
  return text.replace(/\s+/g, " ").trim().slice(0, LIMITS.questionChars);
}

// Keeps one person (or a flood of people) from spamming the repo.
async function overLimit(issue) {
  if (issue.user.login === OWNER) return null;
  const since = new Date(Date.now() - 864e5).toISOString();
  const recent = (await github(`repos/${REPO}/issues?labels=${ASK}&state=all&since=${since}&per_page=100`))
    .filter((i) => i.number !== issue.number && i.created_at >= since);
  if (recent.filter((i) => i.user.login === issue.user.login).length >= LIMITS.perUserPerDay)
    return `Thanks for asking! The bot answers ${LIMITS.perUserPerDay} questions per person per day, so please try again tomorrow, or reach Sifat directly on [LinkedIn](${LINKEDIN}).`;
  if (recent.length >= LIMITS.allPerDay)
    return `The bot has reached its daily limit. Please try again tomorrow, or reach Sifat directly on [LinkedIn](${LINKEDIN}).`;
  return null;
}

const cite = (l) => (l.link ? `[${l.source}](${l.link})` : l.source);

// Reply to a new question with the best-matching lines, quoted exactly.
async function answerIssue(issue) {
  const question = questionFrom(issue);
  if (!question) return reply(issue.number, "It looks like the question was empty. Open a new issue from the form and type your question in the box.", { reason: "not_planned" });

  const limitMessage = await overLimit(issue);
  if (limitMessage) return reply(issue.number, limitMessage, { reason: "not_planned" });

  const lines = bestLines(question, loadChunks());
  if (!lines.length) {
    return reply(issue.number, `I couldn't find anything about that in Sifat's CV or project notes. Try asking about his experience, skills, projects or education, or reach him on [LinkedIn](${LINKEDIN}).`, { reason: "not_planned" });
  }
  const quotes = lines.map((l) => `> ${l.text}\n>\n> — ${cite(l)}`).join("\n\n");
  await reply(issue.number, `Here's what Sifat's CV and project notes say:\n\n${quotes}`);
}

// Sifat labelled an answered question "show": put it in the README terminal.
async function featureIssue(issue) {
  const question = questionFrom(issue);
  const lines = bestLines(question, loadChunks());
  if (!question || !lines.length) return console.log(`#${issue.number} has no answer to show; skipping.`);

  const entry = { issue: issue.number, question, answer: lines.slice(0, 2).map((l) => l.text).join(" "), at: new Date().toISOString() };
  const answers = [entry, ...readAnswers().filter((a) => a.issue !== issue.number)].slice(0, LIMITS.kept);
  if (DRY_RUN) {
    writeAsset("ask-dry-run.svg", buildAskSvg(answers));
    return console.log("[dry run] wrote assets/ask-dry-run.svg; bot/answers.json left unchanged.");
  }
  writeFileSync(ANSWERS_FILE, `${JSON.stringify(answers, null, 2)}\n`);
  writeAsset("ask.svg", buildAskSvg(answers));
  console.log(`Featured #${issue.number} in the README terminal.`);
}

const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
const { issue } = event;
const isAsk = issue?.labels?.some((l) => l.name === ASK) && issue.user?.type !== "Bot";

if (!isAsk) console.log("Not an ask issue; skipping.");
else if (event.action === "labeled") {
  // Only the profile owner can feature a question.
  if (event.label?.name === SHOW && event.sender?.login === OWNER) await featureIssue(issue);
  else console.log("Label isn't a 'show' from the owner; skipping.");
} else await answerIssue(issue);
