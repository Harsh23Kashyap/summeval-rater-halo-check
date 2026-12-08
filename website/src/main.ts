import "./base.css";
import "./style.css";
import { loadData, type StudyData } from "./data";
import { readPrefs, writePrefs } from "./prefs";
import { downloadJson } from "./export";
import { Playback, reducedMotion } from "./playback";

interface Tau { a: string; b: string; tau: number | null }
interface Article {
  id: string; models: string[]; ratings: Record<string, number[]>;
  same_trait: Tau[]; same_expert: Tau[]; mean_same_trait: number | null; mean_same_expert: number | null; gap: number | null;
}
interface Interval { key: string; label: string; value: number; ci95: [number, number]; claim: string }
type Data = StudyData & { articles: Article[]; intervals: Interval[]; source_sha256: string };

const PREFS_KEY = "evaluating-evaluation-metrics-sheet";
const status = document.querySelector<HTMLElement>("#status")!;
const errorBox = document.querySelector<HTMLElement>("#error")!;
const app = document.querySelector<HTMLElement>("#app")!;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const f2 = (x: number | null) => (x === null ? "undefined" : (x < 0 ? "-" : "") + Math.abs(x).toFixed(2));
const shortId = (id: string) => { const [src, , hash] = id.split("-"); return `${src === "dm" ? "Daily Mail" : "CNN"} ${hash.slice(0, 8)}`; };
const TRAIT = { coherence: "Coherence", relevance: "Relevance" } as const;
const PEN = ["dot", "ring", "square"];

function penSvg(kind: string, size = 12): string {
  const h = size / 2;
  if (kind === "dot") return `<circle cx="${h}" cy="${h}" r="${h - 2}" class="pen-fill"/>`;
  if (kind === "ring") return `<circle cx="${h}" cy="${h}" r="${h - 2.5}" class="pen-line"/>`;
  return `<rect x="2.5" y="2.5" width="${size - 5}" height="${size - 5}" class="pen-line"/>`;
}
const penIcon = (e: number) => `<svg class="pen" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">${penSvg(PEN[e - 1])}</svg>`;
const colName = (c: string) => { const [t, e] = c.split("."); return `${penIcon(Number(e))}Expert ${e} ${TRAIT[t as keyof typeof TRAIT]}`; };

function render(data: Data): void {
  const claim = (id: string) => data.claims.find((c) => c.id === id)!;
  const v = (id: string, i: number) => claim(id).display_values[i];
  const ids = data.articles.map((a) => a.id);
  const prefs = readPrefs(PREFS_KEY, { article: ids[0], compare: "" });
  let current = ids.includes(prefs.article) ? prefs.article : ids[0];
  let compare = ids.includes(prefs.compare) ? prefs.compare : "";
  const saved = data.articles[0];

  app.innerHTML = `
  <header class="hero">
    <div class="hero-text">
      <p class="kicker">A within-article test of one EMNLP paper</p>
      <h1>Inside one article, does an expert's Coherence score carry their Relevance score along?</h1>
      <h2 class="h-small">What the paper showed across ${v("C9", 0)} systems</h2>
      <p>Xiao, Zhang, Lai and Liao read SummEval's expert ratings as a multitrait, multimethod table: traits such as Coherence and Relevance are the things measured, and each expert is a method. Comparing system averages, two experts rating the same trait agreed more than one expert rating two traits, so the traits held apart.</p>
      <h2 class="h-small">What we found within single articles (${v("C1", 0)} articles, ${v("C1", 2)} models)</h2>
      <p class="finding">The delta was <strong class="fig">${v("C1", 3)}</strong>, ${v("C1", 7)} interval <span class="fig">${v("C1", 4)}</span> to <span class="fig">${v("C1", 5)}</span> over ${v("C1", 6)} article-bootstrap draws on ${v("C1", 1)} rated summaries. That sits inside plus or minus ${v("C2", 0)}, a tie by the rule we sealed before running: within an article, an expert's own Coherence and Relevance scores agree about as well as two experts agree on one trait.</p>
      <h2 class="h-small">Control: the paper's system-level view on the same ${v("C1", 0)} articles</h2>
      <p>Delta <span class="fig">${v("C5", 0)}</span>, interval <span class="fig">${v("C5", 1)}</span> to <span class="fig">${v("C5", 2)}</span>. With ${v("C1", 2)} systems the interval is about ${v("C6", 0)} times wider and includes ${v("C2", 1)}.</p>
      <div class="saved">
        <p class="saved-title">Saved example: article ${esc(shortId(saved.id))}</p>
        <p>Its own gap, cross-expert same-trait tau minus same-expert Coherence with Relevance tau, is <span class="fig">${f2(saved.gap)}</span>.</p>
        <a class="action" href="#sheet">Open its rating sheet</a>
      </div>
    </div>
    <figure class="chart-wrap" aria-labelledby="chart-cap">
      ${chartSvg(data.intervals, v)}
      <figcaption id="chart-cap">Three ${v("C1", 7)} intervals on one axis. The shaded band is the tie margin of plus or minus ${v("C2", 0)}; a halo would put the first interval wholly below ${v("C2", 1)}.</figcaption>
    </figure>
  </header>

  <section aria-labelledby="paper-h">
    <h2 id="paper-h">The paper: expert ratings of ${v("C9", 0)} systems, compared at the system level</h2>
    <p>The paper asks whether an evaluation score measures what it claims to. It borrows the multitrait, multimethod check from measurement theory: if Coherence is a real, separate trait, different raters' Coherence scores should agree with each other more than one rater's Coherence agrees with the same rater's Relevance. Its Table 1 reports Kendall's tau between system averages and coefficient alpha on the diagonal.</p>
    <h3>Replaying Table 1 on the authors' released ${v("C9", 0)}-model ratings</h3>
    <p>Coefficient alpha matched ${v("C9", 1)} of ${v("C9", 2)} diagonal cells within ${v("C9", 3)}. For the tau cells our setup gave different numbers: ${v("C9", 4)} of ${v("C9", 5)} matched within ${v("C9", 3)}, mean absolute difference ${v("C9", 6)}, largest ${v("C9", 7)}. We did not find the code that produced the printed taus, so this reads as a difference in some step of the setup we could not see, not as an error in the paper.</p>
    <h3>Ordering check on the public ${v("C10", 0)}-model SummEval file</h3>
    <p>The paper's ordering held: mean cross-expert same-trait tau for Coherence and Relevance <span class="fig">${v("C10", 1)}</span> against <span class="fig">${v("C10", 2)}</span> for one expert's Coherence with Relevance. The public file has ${v("C12", 0)} models, not ${v("C12", 1)}; system M${v("C12", 2)}_dynamicmix in the released set is absent from it.</p>
    <details><summary>Method in plain terms</summary>
      <p>Each of three experts scored every summary from 1 to 5 on four traits. The paper averages each column over articles, then ranks the systems by each column and asks how similar two rankings are (Kendall's tau). Our reimplementation is written from the paper's definitions; the authors' repository carries no license, so none of its code is used here.</p>
    </details>
  </section>

  <section aria-labelledby="ext-h">
    <h2 id="ext-h">Our extension: the same comparison inside each article (${v("C1", 0)} articles, ${v("C1", 2)} models)</h2>
    <p>System averages hide how one person rates one article. We moved the comparison inside the article: for each article, rank its ${v("C1", 2)} summaries by each expert's score, compute tau for every pair of columns, then average each pair over articles. The delta is the mean cross-expert same-trait tau for Coherence and Relevance minus the mean same-expert Coherence with Relevance tau. A halo, one impression bleeding into both scores, would make the delta negative.</p>
    <p>Result: delta <span class="fig">${v("C1", 3)}</span>, interval <span class="fig">${v("C1", 4)}</span> to <span class="fig">${v("C1", 5)}</span>, half-width <span class="fig">${v("C3", 0)}</span> against a sealed precision floor of <span class="fig">${v("C3", 1)}</span>. Tie, and the halo prediction was not met. ${v("C11", 0)} of ${v("C11", 1)} per-article taus were undefined because a rating column was constant inside the article; they were skipped.</p>
    <h3>Mechanism check: all ${v("C4", 0)} trait pairs, within articles</h3>
    <p>Same-expert cross-trait taus beat different-expert cross-trait taus by <span class="fig">${v("C4", 1)}</span> (interval <span class="fig">${v("C4", 2)}</span> to <span class="fig">${v("C4", 3)}</span>). That points to a small shared-rater effect spread over every trait, not one confined to Coherence and Relevance.</p>
    <h3>Control: system-level delta on the same ${v("C1", 0)} articles</h3>
    <p>Delta <span class="fig">${v("C5", 0)}</span> (interval <span class="fig">${v("C5", 1)}</span> to <span class="fig">${v("C5", 2)}</span>), method gap <span class="fig">${v("C5", 3)}</span>. Bootstrapping over only ${v("C1", 2)} systems leaves this view unable to tell a halo from separated traits on this cohort.</p>
  </section>

  <section id="sheet" aria-labelledby="sheet-h" class="sheet-section">
    <h2 id="sheet-h">Rating sheet: one article, ${v("C1", 2)} models, three experts</h2>
    <p>Pick an article from the evaluation cohort, read each expert's marks, compare with a second article and export the sheet. The export carries the data hash and claim ids, and <code>website/tools/check_export.py</code> recomputes every tau from the exported ratings. Only scores are shown; no summary or article text appears, so nothing needed redacting.</p>
    <div class="controls">
      <label>Article <select id="pick">${ids.map((id) => `<option value="${id}">${esc(shortId(id))}</option>`).join("")}</select></label>
      <label>Compare with <select id="cmp"><option value="">No second article</option>${ids.map((id) => `<option value="${id}">${esc(shortId(id))}</option>`).join("")}</select></label>
      <button id="play" type="button">Play through the cohort</button>
      <button id="export" type="button" class="primary">Export this sheet</button>
    </div>
    <p id="playstate" class="muted" aria-live="polite">Playback paused</p>
    <p class="legend" aria-label="Legend">${[1, 2, 3].map((e) => `<span>${penIcon(e)}Expert ${e}</span>`).join("")}</p>
    <div id="sheets" class="sheets"></div>
    <details><summary>How the rating sheet works</summary>
      <p>Each row is one system's summary of the chosen article. In each panel the rule runs from score 1 on the left to score 5 on the right, and each expert leaves one mark. When the three marks land together, the experts agree on that summary. The tau list gives Kendall's tau-b across the ${v("C1", 2)} systems for the nine column pairs behind the delta. This article's gap averages within one article only; the cohort delta above averages each pair over all ${v("C1", 0)} articles first, so the two are not the same number.</p>
    </details>
  </section>

  <section aria-labelledby="checks-h">
    <h2 id="checks-h">Checks on the within-article result</h2>
    <p>A validator written from the protocol and the raw ratings, without importing our analysis code, passed ${v("C7", 0)} of ${v("C7", 1)} checks, matched point values to ${v("C7", 2)} and intervals within ${v("C7", 3)}, and rejected ${v("C7", 4)} of ${v("C7", 5)} planted corruptions. A clean rerun in a new directory with the same locked environment matched ${v("C8", 0)} of ${v("C8", 1)} compared fields exactly.</p>
  </section>

  <section aria-labelledby="more-h">
    <h2 id="more-h">Limits, evidence and sources</h2>
    <details><summary>Limits and unrun work</summary>
      <ul>
        <li>One dataset, CNN and Daily Mail summaries, with three experts. The result may not carry over to other tasks or rater pools.</li>
        <li>A tie means equivalence within the ${v("C2", 0)} margin we chose; smaller differences are not ruled out.</li>
        <li>${esc(claim("C13").text)}</li>
        <li>No literature search for earlier within-article versions of this comparison was done, so novelty is unchecked.</li>
      </ul>
    </details>
    <details><summary>Evidence: every claim on this page</summary>
      <ol class="claims">${data.claims.map((c) => `<li><span class="cid">${c.id}</span> ${esc(c.text)}</li>`).join("")}</ol>
      <p class="muted">Data file hash <code class="hash">${data.data_sha256}</code>, SummEval ratings hash <code class="hash">${data.source_sha256}</code>.</p>
    </details>
    <details><summary>Sources and licenses</summary>
      <ul>
        <li>Xiao, Zhang, Lai and Liao, "Evaluating Evaluation Metrics: A Framework for Analyzing NLG Evaluation Metrics using Measurement Theory", EMNLP 2023. The paper's code repository has no license; it was read, not copied.</li>
        <li>SummEval expert annotations, Fabbri et al. 2021, MIT license.</li>
        <li>Design pass guided by Unslop, Damir Sokolovsky, CC BY 4.0.</li>
      </ul>
    </details>
  </section>`;

  const pick = app.querySelector<HTMLSelectElement>("#pick")!;
  const cmp = app.querySelector<HTMLSelectElement>("#cmp")!;
  const play = app.querySelector<HTMLButtonElement>("#play")!;
  const playstate = app.querySelector<HTMLElement>("#playstate")!;
  const sheets = app.querySelector<HTMLElement>("#sheets")!;
  pick.value = current;
  cmp.value = compare;

  const draw = () => {
    const list = [current, compare].filter(Boolean).map((id) => data.articles.find((a) => a.id === id)!);
    sheets.innerHTML = list.map((a, i) => sheetHtml(a, i === 0 ? "Chosen article" : "Compared article")).join("");
    writePrefs(PREFS_KEY, { article: current, compare });
  };
  pick.addEventListener("change", () => { current = pick.value; draw(); });
  cmp.addEventListener("change", () => { compare = cmp.value; draw(); });

  const pb = new Playback(ids.length, 900, (i) => { current = ids[i]; pick.value = current; draw(); }, (s) => {
    playstate.textContent = s === "playing" ? "Playing through the cohort" : s === "done" ? "Playback finished at the last article" : "Playback paused";
    play.textContent = s === "playing" ? "Pause" : s === "done" ? "Replay from the first article" : "Play through the cohort";
  });
  let playing = false;
  if (reducedMotion.matches) play.hidden = true;
  play.addEventListener("click", () => {
    if (playing) { pb.pause(); playing = false; return; }
    if (play.textContent?.startsWith("Replay")) pb.jump(0);
    else pb.jump(ids.indexOf(current));
    playing = true;
    pb.play();
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) playing = false; });

  app.querySelector("#export")!.addEventListener("click", () => {
    const chosen = [current, compare].filter(Boolean).map((id) => data.articles.find((a) => a.id === id)!);
    downloadJson(`rating-sheet-${current.split("-").pop()!.slice(0, 8)}.json`, { articles: chosen }, data, ["C1", "C4", "C11"]);
  });
  draw();
}

function sheetHtml(a: Article, title: string): string {
  const W = 132, pad = 10, rowH = 24, top = 22;
  const xs = (s: number) => pad + ((s - 1) / 4) * (W - 2 * pad);
  const panel = (trait: "coherence" | "relevance", ox: number) => {
    let g = `<text x="${ox + W / 2}" y="14" class="ax-label" text-anchor="middle">${TRAIT[trait]}</text>`;
    a.models.forEach((_, r) => {
      const y = top + r * rowH + rowH / 2;
      g += `<line x1="${ox + pad}" x2="${ox + W - pad}" y1="${y}" y2="${y}" class="rule"/>`;
      [1, 2, 3].forEach((e, k) => {
        const s = a.ratings[`${trait}.${e}`][r];
        const x = ox + xs(s) + (k - 1) * 4;
        g += `<g transform="translate(${x - 6} ${y - 6})">${penSvg(PEN[e - 1])}</g>`;
      });
    });
    return g;
  };
  const labelW = 44, H = top + a.models.length * rowH + 8;
  const rows = a.models.map((m, r) => `<text x="${labelW - 6}" y="${top + r * rowH + rowH / 2 + 4}" class="ax-label" text-anchor="end">${m}</text>`).join("");
  const table = `<table class="ratings"><caption>Ratings for ${esc(shortId(a.id))}</caption><thead><tr><th scope="col">System</th>${["coherence", "relevance"].flatMap((t) => [1, 2, 3].map((e) => `<th scope="col">E${e} ${TRAIT[t as keyof typeof TRAIT].slice(0, 3)}</th>`)).join("")}</tr></thead><tbody>${a.models.map((m, r) => `<tr><th scope="row">${m}</th>${["coherence", "relevance"].flatMap((t) => [1, 2, 3].map((e) => `<td>${a.ratings[`${t}.${e}`][r]}</td>`)).join("")}</tr>`).join("")}</tbody></table>`;
  const tauRow = (t: Tau) => `<li><span class="pair">${colName(t.a)} with ${colName(t.b)}</span><span class="fig">${f2(t.tau)}</span></li>`;
  return `<article class="sheet">
    <h3>${title}: ${esc(shortId(a.id))}</h3>
    <div class="sheet-body">
      <div class="grid-wrap" role="region" aria-label="Pen marks for ${esc(shortId(a.id))}" tabindex="0">
        <svg class="marks" viewBox="0 0 ${labelW + 2 * W + 16} ${H}" style="width:${((labelW + 2 * W + 16) / 13).toFixed(2)}em" role="img" aria-label="Pen marks: three experts' 1 to 5 scores for Coherence and Relevance across ${a.models.length} systems; the same values are in the table below">${rows}<g>${panel("coherence", labelW)}</g><g>${panel("relevance", labelW + W + 16)}</g></svg>
      </div>
      <div class="taus">
        <p class="tau-head">Cross-expert, same trait <span class="fig">mean ${f2(a.mean_same_trait)}</span></p>
        <ul>${a.same_trait.map(tauRow).join("")}</ul>
        <p class="tau-head">Same expert, Coherence with Relevance <span class="fig">mean ${f2(a.mean_same_expert)}</span></p>
        <ul>${a.same_expert.map(tauRow).join("")}</ul>
        <p class="gap">This article's gap <span class="fig">${f2(a.gap)}</span></p>
      </div>
    </div>
    <details><summary>Ratings as a table</summary><div class="scroll-region" role="region" aria-label="Ratings table for ${esc(shortId(a.id))}" tabindex="0">${table}</div></details>
  </article>`;
}

function chartSvg(intervals: Interval[], v: (id: string, i: number) => string): string {
  const lo = -0.1, hi = 0.35;
  const pct = (t: number) => (((t - lo) / (hi - lo)) * 100).toFixed(2) + "%";
  const labels: Record<string, [string, string, string]> = {
    primary: [v("C1", 3), v("C1", 4), v("C1", 5)],
    mechanism: [v("C4", 1), v("C4", 2), v("C4", 3)],
    control: [v("C5", 0), v("C5", 1), v("C5", 2)],
  };
  const rows = intervals.map((iv, k) => {
    const [pt, a, b] = labels[iv.key];
    return `<li class="iv${k === 0 ? " iv-main" : ""}">
      <p class="iv-label">${esc(iv.label)}</p>
      <div class="track" aria-hidden="true">
        <span class="band" style="left:${pct(-0.05)};width:calc(${pct(0.05)} - ${pct(-0.05)})"></span>
        <span class="zero" style="left:${pct(0)}"></span>
        <span class="ci" style="left:${pct(iv.ci95[0])};width:calc(${pct(iv.ci95[1])} - ${pct(iv.ci95[0])})"></span>
        <span class="pt" style="left:${pct(iv.value)}"></span>
      </div>
      <p class="iv-val"><span class="fig">${pt}</span> <span class="muted">(${a} to ${b})</span></p>
    </li>`;
  }).join("");
  return `<ol class="chart" aria-label="Interval chart">${rows}</ol>
    <p class="axis-note muted" aria-hidden="true"><span>Shaded: tie band ±${v("C2", 0)}</span><span>Vertical line: ${v("C2", 1)}</span></p>`;
}

async function start(): Promise<void> {
  status.setAttribute("aria-busy", "true");
  status.textContent = "Loading saved results";
  errorBox.hidden = true;
  try {
    const data = (await loadData()) as Data;
    if (!Array.isArray(data.articles) || !Array.isArray(data.intervals)) throw new Error("unexpected data shape");
    render(data);
    app.hidden = false;
    app.setAttribute("data-ready", "");
    status.setAttribute("aria-busy", "false");
    status.textContent = "Saved results loaded";
  } catch {
    status.setAttribute("aria-busy", "false");
    status.textContent = "";
    errorBox.hidden = false;
  }
}

document.querySelector("#retry")!.addEventListener("click", () => void start());
void start();
