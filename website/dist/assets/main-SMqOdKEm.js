(function(){const a=document.createElement("link").relList;if(a&&a.supports&&a.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const i of s)if(i.type==="childList")for(const l of i.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&n(l)}).observe(document,{childList:!0,subtree:!0});function e(s){const i={};return s.integrity&&(i.integrity=s.integrity),s.referrerPolicy&&(i.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?i.credentials="include":s.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function n(s){if(s.ep)return;s.ep=!0;const i=e(s);fetch(s.href,i)}})();async function N(){const t=await fetch(new URL("data.json",document.baseURI),{cache:"no-store"});if(!t.ok)throw new Error(`HTTP ${t.status}`);const a=await t.json();if(a.schema!==1||!Array.isArray(a.claims))throw new Error("unexpected data shape");return a}function I(t,a){try{const e=localStorage.getItem(t);if(!e)return a;const n=JSON.parse(e);return typeof n=="object"&&n!==null?{...a,...n}:a}catch{return a}}function q(t,a){try{localStorage.setItem(t,JSON.stringify(a))}catch{}}function H(t,a,e,n){const s={schema:1,package_version:e.package_version,data_sha256:e.data_sha256,claim_ids:n,exported_at:new Date().toISOString(),...a},i=new Blob([JSON.stringify(s,null,1)],{type:"application/json"}),l=document.createElement("a");l.href=URL.createObjectURL(i),l.download=t,l.click(),URL.revokeObjectURL(l.href)}const T=window.matchMedia("(prefers-reduced-motion: reduce)");class D{constructor(a,e,n,s){this.steps=a,this.intervalMs=e,this.onStep=n,this.onState=s,document.addEventListener("visibilitychange",()=>{document.hidden&&this.pause()})}steps;intervalMs;onStep;onState;timer;step=0;play(){if(T.matches){this.jump(this.steps-1);return}this.timer===void 0&&(this.onState("playing"),this.timer=window.setInterval(()=>{if(this.step>=this.steps-1){this.stop("done");return}this.jump(this.step+1)},this.intervalMs))}pause(){this.timer!==void 0&&this.stop("paused")}reset(){this.stop("paused"),this.jump(0)}jump(a){this.step=Math.max(0,Math.min(a,this.steps-1)),this.onStep(this.step)}stop(a){window.clearInterval(this.timer),this.timer=void 0,this.onState(a)}}const E="evaluating-evaluation-metrics-sheet",C=document.querySelector("#status"),L=document.querySelector("#error"),f=document.querySelector("#app"),m=t=>t.replace(/[&<>"]/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[a]),b=t=>t===null?"undefined":(t<0?"-":"")+Math.abs(t).toFixed(2),v=t=>{const[a,,e]=t.split("-");return`${a==="dm"?"Daily Mail":"CNN"} ${e.slice(0,8)}`},S={coherence:"Coherence",relevance:"Relevance"},j=["dot","ring","square"];function M(t,a=12){const e=a/2;return t==="dot"?`<circle cx="${e}" cy="${e}" r="${e-2}" class="pen-fill"/>`:t==="ring"?`<circle cx="${e}" cy="${e}" r="${e-2.5}" class="pen-line"/>`:`<rect x="2.5" y="2.5" width="${a-5}" height="${a-5}" class="pen-line"/>`}const P=t=>`<svg class="pen" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">${M(j[t-1])}</svg>`,R=t=>{const[a,e]=t.split(".");return`${P(Number(e))}Expert ${e} ${S[a]}`};function B(t){const a=r=>t.claims.find(p=>p.id===r),e=(r,p)=>a(r).display_values[p],n=t.articles.map(r=>r.id),s=I(E,{article:n[0],compare:""});let i=n.includes(s.article)?s.article:n[0],l=n.includes(s.compare)?s.compare:"";const h=t.articles[0];f.innerHTML=`
  <header class="hero">
    <div class="hero-text">
      <p class="kicker">A within-article test of one EMNLP paper</p>
      <h1>Inside one article, does an expert's Coherence score carry their Relevance score along?</h1>
      <h2 class="h-small">What the paper showed across ${e("C9",0)} systems</h2>
      <p>Xiao, Zhang, Lai and Liao read SummEval's expert ratings as a multitrait, multimethod table: traits such as Coherence and Relevance are the things measured, and each expert is a method. Comparing system averages, two experts rating the same trait agreed more than one expert rating two traits, so the traits held apart.</p>
      <h2 class="h-small">What we found within single articles (${e("C1",0)} articles, ${e("C1",2)} models)</h2>
      <p class="finding">The delta was <strong class="fig">${e("C1",3)}</strong>, ${e("C1",7)} interval <span class="fig">${e("C1",4)}</span> to <span class="fig">${e("C1",5)}</span> over ${e("C1",6)} article-bootstrap draws on ${e("C1",1)} rated summaries. That sits inside plus or minus ${e("C2",0)}, a tie by the rule we sealed before running: within an article, an expert's own Coherence and Relevance scores agree about as well as two experts agree on one trait.</p>
      <h2 class="h-small">Control: the paper's system-level view on the same ${e("C1",0)} articles</h2>
      <p>Delta <span class="fig">${e("C5",0)}</span>, interval <span class="fig">${e("C5",1)}</span> to <span class="fig">${e("C5",2)}</span>. With ${e("C1",2)} systems the interval is about ${e("C6",0)} times wider and includes ${e("C2",1)}.</p>
      <div class="saved">
        <p class="saved-title">Saved example: article ${m(v(h.id))}</p>
        <p>Its own gap, cross-expert same-trait tau minus same-expert Coherence with Relevance tau, is <span class="fig">${b(h.gap)}</span>.</p>
        <a class="action" href="#sheet">Open its rating sheet</a>
      </div>
    </div>
    <figure class="chart-wrap" aria-labelledby="chart-cap">
      ${U(t.intervals,e)}
      <figcaption id="chart-cap">Three ${e("C1",7)} intervals on one axis. The shaded band is the tie margin of plus or minus ${e("C2",0)}; a halo would put the first interval wholly below ${e("C2",1)}.</figcaption>
    </figure>
  </header>

  <section aria-labelledby="paper-h">
    <h2 id="paper-h">The paper: expert ratings of ${e("C9",0)} systems, compared at the system level</h2>
    <p>The paper asks whether an evaluation score measures what it claims to. It borrows the multitrait, multimethod check from measurement theory: if Coherence is a real, separate trait, different raters' Coherence scores should agree with each other more than one rater's Coherence agrees with the same rater's Relevance. Its Table 1 reports Kendall's tau between system averages and coefficient alpha on the diagonal.</p>
    <h3>Replaying Table 1 on the authors' released ${e("C9",0)}-model ratings</h3>
    <p>Coefficient alpha matched ${e("C9",1)} of ${e("C9",2)} diagonal cells within ${e("C9",3)}. For the tau cells our setup gave different numbers: ${e("C9",4)} of ${e("C9",5)} matched within ${e("C9",3)}, mean absolute difference ${e("C9",6)}, largest ${e("C9",7)}. We did not find the code that produced the printed taus, so this reads as a difference in some step of the setup we could not see, not as an error in the paper.</p>
    <h3>Ordering check on the public ${e("C10",0)}-model SummEval file</h3>
    <p>The paper's ordering held: mean cross-expert same-trait tau for Coherence and Relevance <span class="fig">${e("C10",1)}</span> against <span class="fig">${e("C10",2)}</span> for one expert's Coherence with Relevance. The public file has ${e("C12",0)} models, not ${e("C12",1)}; system M${e("C12",2)}_dynamicmix in the released set is absent from it.</p>
    <details><summary>Method in plain terms</summary>
      <p>Each of three experts scored every summary from 1 to 5 on four traits. The paper averages each column over articles, then ranks the systems by each column and asks how similar two rankings are (Kendall's tau). Our reimplementation is written from the paper's definitions; the authors' repository carries no license, so none of its code is used here.</p>
    </details>
  </section>

  <section aria-labelledby="ext-h">
    <h2 id="ext-h">Our extension: the same comparison inside each article (${e("C1",0)} articles, ${e("C1",2)} models)</h2>
    <p>System averages hide how one person rates one article. We moved the comparison inside the article: for each article, rank its ${e("C1",2)} summaries by each expert's score, compute tau for every pair of columns, then average each pair over articles. The delta is the mean cross-expert same-trait tau for Coherence and Relevance minus the mean same-expert Coherence with Relevance tau. A halo, one impression bleeding into both scores, would make the delta negative.</p>
    <p>Result: delta <span class="fig">${e("C1",3)}</span>, interval <span class="fig">${e("C1",4)}</span> to <span class="fig">${e("C1",5)}</span>, half-width <span class="fig">${e("C3",0)}</span> against a sealed precision floor of <span class="fig">${e("C3",1)}</span>. Tie, and the halo prediction was not met. ${e("C11",0)} of ${e("C11",1)} per-article taus were undefined because a rating column was constant inside the article; they were skipped.</p>
    <h3>Mechanism check: all ${e("C4",0)} trait pairs, within articles</h3>
    <p>Same-expert cross-trait taus beat different-expert cross-trait taus by <span class="fig">${e("C4",1)}</span> (interval <span class="fig">${e("C4",2)}</span> to <span class="fig">${e("C4",3)}</span>). That points to a small shared-rater effect spread over every trait, not one confined to Coherence and Relevance.</p>
    <h3>Control: system-level delta on the same ${e("C1",0)} articles</h3>
    <p>Delta <span class="fig">${e("C5",0)}</span> (interval <span class="fig">${e("C5",1)}</span> to <span class="fig">${e("C5",2)}</span>), method gap <span class="fig">${e("C5",3)}</span>. Bootstrapping over only ${e("C1",2)} systems leaves this view unable to tell a halo from separated traits on this cohort.</p>
  </section>

  <section id="sheet" aria-labelledby="sheet-h" class="sheet-section">
    <h2 id="sheet-h">Rating sheet: one article, ${e("C1",2)} models, three experts</h2>
    <p>Pick an article from the evaluation cohort, read each expert's marks, compare with a second article and export the sheet. The export carries the data hash and claim ids, and <code>website/tools/check_export.py</code> recomputes every tau from the exported ratings. Only scores are shown; no summary or article text appears, so nothing needed redacting.</p>
    <div class="controls">
      <label>Article <select id="pick">${n.map(r=>`<option value="${r}">${m(v(r))}</option>`).join("")}</select></label>
      <label>Compare with <select id="cmp"><option value="">No second article</option>${n.map(r=>`<option value="${r}">${m(v(r))}</option>`).join("")}</select></label>
      <button id="play" type="button">Play through the cohort</button>
      <button id="export" type="button" class="primary">Export this sheet</button>
    </div>
    <p id="playstate" class="muted" aria-live="polite">Playback paused</p>
    <p class="legend" aria-label="Legend">${[1,2,3].map(r=>`<span>${P(r)}Expert ${r}</span>`).join("")}</p>
    <div id="sheets" class="sheets"></div>
    <details><summary>How the rating sheet works</summary>
      <p>Each row is one system's summary of the chosen article. In each panel the rule runs from score 1 on the left to score 5 on the right, and each expert leaves one mark. When the three marks land together, the experts agree on that summary. The tau list gives Kendall's tau-b across the ${e("C1",2)} systems for the nine column pairs behind the delta. This article's gap averages within one article only; the cohort delta above averages each pair over all ${e("C1",0)} articles first, so the two are not the same number.</p>
    </details>
  </section>

  <section aria-labelledby="checks-h">
    <h2 id="checks-h">Checks on the within-article result</h2>
    <p>A validator written from the protocol and the raw ratings, without importing our analysis code, passed ${e("C7",0)} of ${e("C7",1)} checks, matched point values to ${e("C7",2)} and intervals within ${e("C7",3)}, and rejected ${e("C7",4)} of ${e("C7",5)} planted corruptions. A clean rerun in a new directory with the same locked environment matched ${e("C8",0)} of ${e("C8",1)} compared fields exactly.</p>
  </section>

  <section aria-labelledby="more-h">
    <h2 id="more-h">Limits, evidence and sources</h2>
    <details><summary>Limits and unrun work</summary>
      <ul>
        <li>One dataset, CNN and Daily Mail summaries, with three experts. The result may not carry over to other tasks or rater pools.</li>
        <li>A tie means equivalence within the ${e("C2",0)} margin we chose; smaller differences are not ruled out.</li>
        <li>${m(a("C13").text)}</li>
        <li>No literature search for earlier within-article versions of this comparison was done, so novelty is unchecked.</li>
      </ul>
    </details>
    <details><summary>Evidence: every claim on this page</summary>
      <ol class="claims">${t.claims.map(r=>`<li><span class="cid">${r.id}</span> ${m(r.text)}</li>`).join("")}</ol>
      <p class="muted">Data file hash <code class="hash">${t.data_sha256}</code>, SummEval ratings hash <code class="hash">${t.source_sha256}</code>.</p>
    </details>
    <details><summary>Sources and licenses</summary>
      <ul>
        <li>Xiao, Zhang, Lai and Liao, "Evaluating Evaluation Metrics: A Framework for Analyzing NLG Evaluation Metrics using Measurement Theory", EMNLP 2023. The paper's code repository has no license; it was read, not copied.</li>
        <li>SummEval expert annotations, Fabbri et al. 2021, MIT license.</li>
        <li>Design pass guided by Unslop, Damir Sokolovsky, CC BY 4.0.</li>
      </ul>
    </details>
  </section>`;const $=f.querySelector("#pick"),y=f.querySelector("#cmp"),g=f.querySelector("#play"),w=f.querySelector("#playstate"),x=f.querySelector("#sheets");$.value=i,y.value=l;const o=()=>{const r=[i,l].filter(Boolean).map(p=>t.articles.find(u=>u.id===p));x.innerHTML=r.map((p,u)=>F(p,u===0?"Chosen article":"Compared article")).join(""),q(E,{article:i,compare:l})};$.addEventListener("change",()=>{i=$.value,o()}),y.addEventListener("change",()=>{l=y.value,o()});const c=new D(n.length,900,r=>{i=n[r],$.value=i,o()},r=>{w.textContent=r==="playing"?"Playing through the cohort":r==="done"?"Playback finished at the last article":"Playback paused",g.textContent=r==="playing"?"Pause":r==="done"?"Replay from the first article":"Play through the cohort"});let d=!1;T.matches&&(g.hidden=!0),g.addEventListener("click",()=>{if(d){c.pause(),d=!1;return}g.textContent?.startsWith("Replay")?c.jump(0):c.jump(n.indexOf(i)),d=!0,c.play()}),document.addEventListener("visibilitychange",()=>{document.hidden&&(d=!1)}),f.querySelector("#export").addEventListener("click",()=>{const r=[i,l].filter(Boolean).map(p=>t.articles.find(u=>u.id===p));H(`rating-sheet-${i.split("-").pop().slice(0,8)}.json`,{articles:r},t,["C1","C4","C11"])}),o()}function F(t,a){const l=o=>10+(o-1)/4*112,h=(o,c)=>{let d=`<text x="${c+66}" y="14" class="ax-label" text-anchor="middle">${S[o]}</text>`;return t.models.forEach((r,p)=>{const u=22+p*24+12;d+=`<line x1="${c+10}" x2="${c+132-10}" y1="${u}" y2="${u}" class="rule"/>`,[1,2,3].forEach((k,W)=>{const O=t.ratings[`${o}.${k}`][p],_=c+l(O)+(W-1)*4;d+=`<g transform="translate(${_-6} ${u-6})">${M(j[k-1])}</g>`})}),d},y=22+t.models.length*24+8,g=t.models.map((o,c)=>`<text x="38" y="${22+c*24+24/2+4}" class="ax-label" text-anchor="end">${o}</text>`).join(""),w=`<table class="ratings"><caption>Ratings for ${m(v(t.id))}</caption><thead><tr><th scope="col">System</th>${["coherence","relevance"].flatMap(o=>[1,2,3].map(c=>`<th scope="col">E${c} ${S[o].slice(0,3)}</th>`)).join("")}</tr></thead><tbody>${t.models.map((o,c)=>`<tr><th scope="row">${o}</th>${["coherence","relevance"].flatMap(d=>[1,2,3].map(r=>`<td>${t.ratings[`${d}.${r}`][c]}</td>`)).join("")}</tr>`).join("")}</tbody></table>`,x=o=>`<li><span class="pair">${R(o.a)} with ${R(o.b)}</span><span class="fig">${b(o.tau)}</span></li>`;return`<article class="sheet">
    <h3>${a}: ${m(v(t.id))}</h3>
    <div class="sheet-body">
      <div class="grid-wrap" role="region" aria-label="Pen marks for ${m(v(t.id))}" tabindex="0">
        <svg class="marks" viewBox="0 0 324 ${y}" style="width:${(324/13).toFixed(2)}em" role="img" aria-label="Pen marks: three experts' 1 to 5 scores for Coherence and Relevance across ${t.models.length} systems; the same values are in the table below">${g}<g>${h("coherence",44)}</g><g>${h("relevance",192)}</g></svg>
      </div>
      <div class="taus">
        <p class="tau-head">Cross-expert, same trait <span class="fig">mean ${b(t.mean_same_trait)}</span></p>
        <ul>${t.same_trait.map(x).join("")}</ul>
        <p class="tau-head">Same expert, Coherence with Relevance <span class="fig">mean ${b(t.mean_same_expert)}</span></p>
        <ul>${t.same_expert.map(x).join("")}</ul>
        <p class="gap">This article's gap <span class="fig">${b(t.gap)}</span></p>
      </div>
    </div>
    <details><summary>Ratings as a table</summary><div class="scroll-region" role="region" aria-label="Ratings table for ${m(v(t.id))}" tabindex="0">${w}</div></details>
  </article>`}function U(t,a){const s=h=>((h- -.1)/.44999999999999996*100).toFixed(2)+"%",i={primary:[a("C1",3),a("C1",4),a("C1",5)],mechanism:[a("C4",1),a("C4",2),a("C4",3)],control:[a("C5",0),a("C5",1),a("C5",2)]};return`<ol class="chart" aria-label="Interval chart">${t.map((h,$)=>{const[y,g,w]=i[h.key];return`<li class="iv${$===0?" iv-main":""}">
      <p class="iv-label">${m(h.label)}</p>
      <div class="track" aria-hidden="true">
        <span class="band" style="left:${s(-.05)};width:calc(${s(.05)} - ${s(-.05)})"></span>
        <span class="zero" style="left:${s(0)}"></span>
        <span class="ci" style="left:${s(h.ci95[0])};width:calc(${s(h.ci95[1])} - ${s(h.ci95[0])})"></span>
        <span class="pt" style="left:${s(h.value)}"></span>
      </div>
      <p class="iv-val"><span class="fig">${y}</span> <span class="muted">(${g} to ${w})</span></p>
    </li>`}).join("")}</ol>
    <p class="axis-note muted" aria-hidden="true"><span>Shaded: tie band ±${a("C2",0)}</span><span>Vertical line: ${a("C2",1)}</span></p>`}async function A(){C.setAttribute("aria-busy","true"),C.textContent="Loading saved results",L.hidden=!0;try{const t=await N();if(!Array.isArray(t.articles)||!Array.isArray(t.intervals))throw new Error("unexpected data shape");B(t),f.hidden=!1,f.setAttribute("data-ready",""),C.setAttribute("aria-busy","false"),C.textContent="Saved results loaded"}catch{C.setAttribute("aria-busy","false"),C.textContent="",L.hidden=!1}}document.querySelector("#retry").addEventListener("click",()=>{A()});A();
