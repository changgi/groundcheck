/*!
 * app.js — Groundcheck 화면. 셈은 groundcheck.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import {
  analyze, toCsv, AXES, VERSION, RULE_DATE, FRESH_DAYS,
  citeKind, missingNumbers, rowVerdict,
} from "./groundcheck.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `문장 ${NF.format(s.stats.rows)}개 · 인용 ${NF.format(s.stats.cited)} · 근거 ${NF.format(s.stats.sourced)} · 원문 지지 ${NF.format(s.stats.strong)} · 수치 어긋남 ${NF.format(s.stats.numberIssues)} · 규칙 ${s.ruleDate}`,
    empty: "근거 대조표를 기다리는 중입니다.",
    noDoc: "대조할 근거표가 없습니다.",
    badHeader: "머리글에서 답변문장(또는 주장ID) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대조표에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 원문의 뜻과 근거 사이의 모순을 사람이 읽는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      claim_missing: { title: () => "답변 문장이 비어 있습니다", text: (d) => `${NF.format(d.n)}행에 문장이 없습니다. 문장마다 한 줄씩 적어 주세요.` },
      cite_missing: { title: () => "인용 표시가 없습니다", text: (d) => `${NF.format(d.n)}건에 인용이 없습니다. 어느 자료에 기댔는지 밝히지 않은 주장은 확인할 방법이 없습니다.` },
      cite_unclear: { title: () => "인용이 불명확합니다", text: (d) => `${NF.format(d.n)}건이 “${d.sample || "—"}”로만 적혀 있습니다. [1]·S1처럼 자료를 가리키는 값을 적어 주세요.` },
      source_missing: { title: () => "근거 원문이 없습니다", text: (d) => `${NF.format(d.n)}건에 근거 원문이 없습니다. 원문을 붙이지 않으면 문장이 맞는지 대조할 수 없습니다.` },
      support_weak: { title: () => "원문이 문장을 지지하지 않습니다", text: (d) => `${NF.format(d.n)}건은 문장과 원문의 겹침이 ${d.sample || "0"}에 그칩니다. 원문을 다시 고르거나 문장을 원문에 맞게 줄이세요.` },
      support_partial: { title: () => "원문의 지지가 부분적입니다", text: (d) => `${NF.format(d.n)}건은 겹침이 ${d.sample || "—"}입니다. 문장 일부는 원문에 없을 수 있으니 나머지 부분의 근거를 확인하세요.` },
      number_missing: { title: () => "원문에 없는 수치·날짜가 있습니다", text: (d) => `${NF.format(d.n)}건의 문장에 원문에 없는 값이 있습니다: ${d.sample || "—"}. 숫자·날짜는 원문과 같은 값이어야 합니다.` },
      name_missing: { title: () => "원문과 다른 고유명사가 있습니다", text: (d) => `${NF.format(d.n)}건에 원문에 없는 기관·고유명사가 있습니다: ${d.sample || "—"}. 표기를 원문과 맞추세요.` },
      keyword_missing: { title: () => "원문에 없는 핵심어가 있습니다", text: (d) => `${NF.format(d.n)}건의 문장에 원문에서 찾지 못한 말이 있습니다: ${d.sample || "—"}. 원문에 근거가 있는 말인지 확인하세요.` },
      source_old: { title: () => "근거가 오래되었습니다", text: (d) => `${NF.format(d.n)}건은 근거가 답변일보다 ${NF.format(d.days || 0)}일 앞섭니다. ${NF.format(FRESH_DAYS)}일을 넘으면 최신 자료로 다시 확인하세요.` },
      srcid_missing: { title: () => "근거출처 ID가 없습니다", text: (d) => `${NF.format(d.n)}건에 자료 ID가 없습니다. 같은 원문을 다시 찾으려면 출처 ID가 필요합니다.` },
      date_missing: { title: () => "근거일자가 없습니다", text: (d) => `${NF.format(d.n)}건에 근거일자가 없습니다. 언제의 자료인지 없으면 최신성도 확인할 수 없습니다.` },
      id_missing: { title: () => "주장ID가 없습니다", text: (d) => `${NF.format(d.n)}건에 주장ID가 없습니다. 지적과 문장을 맞추려면 ID가 필요합니다.` },
      id_dup: { title: () => "주장ID가 겹칩니다", text: (d) => `${NF.format(d.n)}건이 같은 ID를 씁니다. 문장마다 하나씩 부여하세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 원문의 뜻과 근거 사이의 모순을 사람이 읽는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      cite: "문장마다 어느 자료에 기댔는지 [1]·S1처럼 인용을 붙입니다.",
      source: "인용한 자료의 원문 문장을 그대로 붙여 문장과 나란히 둡니다.",
      support: "문장을 원문이 실제로 말하는 범위까지 줄이거나, 그 부분을 뒷받침하는 원문을 더 찾습니다.",
      numbers: "숫자·날짜를 원문과 같은 값으로 고치고, 원문에 없으면 문장에서 빼거나 새 근거를 찾습니다.",
      names: "기관명·고유명사의 표기를 원문과 같게 맞춥니다.",
      keywords: "원문에 없는 말은 근거를 더 찾거나 표현을 원문에 맞춥니다.",
      freshness: "오래된 근거는 최신 자료로 바꾸고, 바뀌지 않았는지 확인한 날짜를 남깁니다.",
      trace: "자료 ID·근거일자·답변일을 적어 같은 근거를 다시 찾을 수 있게 합니다.",
    },
    report: (r) => [
      `AI 답변 ${NF.format(r.stats.rows)}문장의 인용·근거 원문·어휘 지지·수치·고유명사·핵심어·근거 최신성·추적 정보를 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
      `인용이 있는 문장은 ${NF.format(r.stats.cited)}개, 근거 원문이 있는 문장은 ${NF.format(r.stats.sourced)}개, 원문의 지지가 충분한 문장은 ${NF.format(r.stats.strong)}개입니다. 원문에 없는 수치·날짜가 있는 문장은 ${NF.format(r.stats.numberIssues)}개, 근거가 ${NF.format(FRESH_DAYS)}일을 넘은 문장은 ${NF.format(r.stats.stale)}개입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 행 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 글자를 대조할 뿐 원문의 뜻을 비틀었는지, 두 근거가 모순인지, 원문 자체가 틀렸는지는 판정하지 못합니다. 기준은 「인공지능 발전과 신뢰 기반 조성 등에 관한 기본법」 제31조(투명성)·제34조제1항제2호(결과와 기준의 설명), NIST AI RMF 1.0(MEASURE — 타당성·신뢰성·추적 가능성), ISO/IEC 42001:2023의 검증·문서화, ISO 15489-1:2016의 신뢰성입니다. 이 페이지는 사실 판정이나 법률 자문이 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. 판정이 “인용 없음”이면 각주가 빠졌고, “수치”면 원문에 없는 값이 있습니다.` : "—"),
    band: {
      ready: "그대로 두어도 되는 답변 — 남은 것은 뜻과 모순 확인",
      partial: "손볼 문장이 있는 답변 — 점수가 낮은 문장부터",
      poor: "먼저 근거를 붙일 문장이 많은 답변 — 인용·원문·수치",
    },
    headers: { row: "행", claim: "문장", cite: "인용", source: "근거", numbers: "수치", verdict: "판정" },
    verdict: { ok: "확인", nocite: "인용 없음", nosource: "근거 없음", number: "수치", name: "이름", weak: "지지 약함", noclaim: "문장 없음" },
    cite: { present: "있음", missing: "없음", unknown: "불명" },
    source: { present: "있음", missing: "없음" },
    numbers: { ok: "일치", bad: (n) => `${n}개 불일치` },
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} sentences · cited ${NF.format(s.stats.cited)} · sourced ${NF.format(s.stats.sourced)} · well supported ${NF.format(s.stats.strong)} · number gaps ${NF.format(s.stats.numberIssues)} · rules ${s.ruleDate}`,
    empty: "Waiting for an evidence table.",
    noDoc: "No evidence table to check.",
    badHeader: "No claim (or claim ID) column was found in the header. Put the column names on the first line.",
    emptyTable: "The table has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is a person reading for meaning and for conflicts between sources.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      claim_missing: { title: () => "The claim is empty", text: (d) => `${NF.format(d.n)} rows carry no sentence. Put one sentence per row.` },
      cite_missing: { title: () => "No citation", text: (d) => `${NF.format(d.n)} claims have no citation. A claim that does not say what it rests on cannot be checked.` },
      cite_unclear: { title: () => "The citation is unclear", text: (d) => `${NF.format(d.n)} rows only say “${d.sample || "—"}”. Give a reference such as [1] or S1.` },
      source_missing: { title: () => "No source text", text: (d) => `${NF.format(d.n)} claims have no source text. Without the passage, the sentence cannot be checked.` },
      support_weak: { title: () => "The source does not support the sentence", text: (d) => `${NF.format(d.n)} claims overlap their source at only ${d.sample || "0"}. Choose a different passage or cut the sentence back to what it says.` },
      support_partial: { title: () => "The source supports only part of it", text: (d) => `${NF.format(d.n)} claims overlap at ${d.sample || "—"}. Part of the sentence may not be in the source; check the rest.` },
      number_missing: { title: () => "A number or date is not in the source", text: (d) => `${NF.format(d.n)} claims carry a value absent from the source: ${d.sample || "—"}. Numbers and dates must match the source.` },
      name_missing: { title: () => "A name differs from the source", text: (d) => `${NF.format(d.n)} claims carry an institution or proper name absent from the source: ${d.sample || "—"}. Match the spelling to the source.` },
      keyword_missing: { title: () => "A key term is not in the source", text: (d) => `${NF.format(d.n)} claims carry words not found in the source: ${d.sample || "—"}. Check whether the source actually says them.` },
      source_old: { title: () => "The source is old", text: (d) => `${NF.format(d.n)} claims rest on sources dated ${NF.format(d.days || 0)} days before the answer. Past ${NF.format(FRESH_DAYS)} days, check the latest source again.` },
      srcid_missing: { title: () => "No source ID", text: (d) => `${NF.format(d.n)} claims have no source ID. An ID is needed to find the same passage again.` },
      date_missing: { title: () => "No source date", text: (d) => `${NF.format(d.n)} claims give no source date. Without it, freshness cannot be checked.` },
      id_missing: { title: () => "No claim ID", text: (d) => `${NF.format(d.n)} claims have no ID. An ID is needed to line findings up with sentences.` },
      id_dup: { title: () => "Claim IDs overlap", text: (d) => `${NF.format(d.n)} claims share one ID. Give each its own.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is a person reading for meaning and for conflicts between sources.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      cite: "Attach a citation such as [1] or S1 to every sentence.",
      source: "Paste the passage the citation points to beside the sentence.",
      support: "Cut the sentence back to what the passage actually says, or find a passage that supports the rest.",
      numbers: "Correct numbers and dates to match the source, or drop them and find a source that carries them.",
      names: "Match the spelling of institutions and proper names to the source.",
      keywords: "Find evidence for words the source does not use, or bring the wording back to the source.",
      freshness: "Replace old sources with current ones and record the date you re-checked them.",
      trace: "Record the source ID, source date and answer date so the same evidence can be found again.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} sentences of an AI answer were judged on citation, source text, lexical support, numbers and dates, proper names, key terms, freshness and traceability against eight signals, rules ${r.ruleDate}.`,
      `${NF.format(r.stats.cited)} sentences are cited, ${NF.format(r.stats.sourced)} carry source text, and ${NF.format(r.stats.strong)} are well supported. ${NF.format(r.stats.numberIssues)} carry numbers or dates absent from the source, and ${NF.format(r.stats.stale)} rest on sources older than ${NF.format(FRESH_DAYS)} days.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool compares characters. It cannot judge whether the meaning was twisted, whether two sources conflict, or whether the source itself is wrong. The basis is Article 31 (transparency) and Article 34(1)2 (explaining results and criteria) of the Framework Act on the Development of Artificial Intelligence and the Establishment of a Foundation for Trust, NIST AI RMF 1.0 (MEASURE — validity, reliability, traceability), ISO/IEC 42001:2023 verification and documented information, and ISO 15489-1:2016 reliability. This page is not a fact check or legal advice.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “No citation” means the footnote is missing; “number” means a value absent from the source.` : "—"),
    band: {
      ready: "An answer fit to leave as it is — what remains is reading for meaning and conflict",
      partial: "Sentences to work on — start with the lowest score",
      poor: "Many sentences need evidence first — citation, source, numbers",
    },
    headers: { row: "Row", claim: "Sentence", cite: "Citation", source: "Source", numbers: "Numbers", verdict: "Verdict" },
    verdict: { ok: "ok", nocite: "no citation", nosource: "no source", number: "number", name: "name", weak: "weak support", noclaim: "no sentence" },
    cite: { present: "yes", missing: "none", unknown: "unclear" },
    source: { present: "yes", missing: "none" },
    numbers: { ok: "match", bad: (n) => `${n} mismatch` },
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows"]) $(id).textContent = "0";
  for (const id of ["#k-avg", "#k-worst", "#k-flagged"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-avg").textContent = d1(r.stats.avgRow);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? `${d1(worst.score)}` : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
  $("#k-flagged").textContent = NF.format(r.rowScore.filter((x) => x.score < 90).length);
}

function badFlags(row) {
  const cite = citeKind(row.citeRaw);
  const miss = row.source ? missingNumbers(row.claim, row.source) : [];
  return {
    cite: cite !== "present",
    source: !row.source,
    number: miss.length > 0,
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => {
    if (codeFilter === "all") return true;
    return Boolean(badFlags(row)[codeFilter]);
  });
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const flags = badFlags(row);
    const verdict = rowVerdict(row);
    const cite = citeKind(row.citeRaw);
    const miss = row.source ? missingNumbers(row.claim, row.source) : [];
    const claimText = row.claim ? (row.claim.length > 46 ? row.claim.slice(0, 46) + "…" : row.claim) : "—";
    const cells = [
      [`${row.i}. ${claimText}`, ""],
      [cite === "present" ? (row.citeRaw || "—") : t.cite[cite], flags.cite ? "bad" : ""],
      [row.source ? t.source.present : t.source.missing, flags.source ? "bad" : ""],
      [miss.length ? t.numbers.bad(miss.length) : t.numbers.ok, flags.number ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "ok" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Answer grounding — Groundcheck" : "AI 답변 근거 대조 — Groundcheck"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("groundcheck-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("groundcheck-table.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
