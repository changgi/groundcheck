/*!
 * groundcheck.js — AI 답변의 근거 대조 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거의 출처는 다음이다.
 *  · 「인공지능 발전과 신뢰 기반 조성 등에 관한 기본법」 제31조(투명성) — 이용자가
 *    결과와 그 근거를 확인할 수 있어야 한다는 투명성 원칙, 제34조제1항제2호(고영향 AI의
 *    최종결과·주요 기준·학습데이터 개요 설명 방안).
 *  · NIST AI Risk Management Framework 1.0 — MEASURE: 타당성·신뢰성·추적 가능성.
 *  · ISO/IEC 42001:2023 — AI 시스템의 검증·확인과 문서화된 정보.
 *  · ISO 15489-1:2016 — 기록의 신뢰성(Reliability: 내용이 거래의 완전하고 정확한 표현).
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "cite", ko: "인용 표시", en: "Citation", max: 14 },
  { key: "source", ko: "근거 원문", en: "Source text", max: 14 },
  { key: "support", ko: "어휘 지지", en: "Lexical support", max: 14 },
  { key: "numbers", ko: "수치·날짜", en: "Numbers & dates", max: 18 },
  { key: "names", ko: "고유명사", en: "Proper names", max: 12 },
  { key: "keywords", ko: "핵심어", en: "Key terms", max: 12 },
  { key: "freshness", ko: "근거 최신성", en: "Freshness", max: 10 },
  { key: "trace", ko: "추적 정보", en: "Traceability", max: 6 },
];

/* 근거가 답변일보다 365일 넘게 오래되면 다시 확인한다. */
export const FRESH_DAYS = 365;

const NONE = /^(없음|없|무|해당\s*없음|해당없음|미해당|no|none|n|-|—|na|n\/a|not cited)$/i;
const UNCLEAR = /^(모름|불명|미상|확인\s*안\s*됨|unknown|unclear|tbd)$/i;

const COLS = {
  id: ["주장id", "주장 id", "문장id", "번호", "id", "claim id", "claimid"],
  claim: ["답변문장", "답변 문장", "주장", "문장", "답변", "claim", "sentence", "answer"],
  cite: ["인용", "각주", "출처표시", "인용표시", "citation", "cite", "ref"],
  source: ["근거원문", "근거 원문", "원문", "출처문장", "근거", "source", "source text", "evidence", "passage"],
  srcid: ["근거출처", "근거 출처", "출처id", "자료id", "source id", "sourceid", "doc id"],
  srcdate: ["근거일자", "근거 일자", "출처일자", "자료일자", "source date", "srcdate"],
  answdate: ["답변일", "답변 일자", "작성일", "answer date", "date"],
  limit: ["한계표시", "한계 표시", "추정표시", "표현", "hedge", "limit"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();

const STOP = new Set([
  "있다", "없다", "했다", "한다", "된다", "이다", "아니다", "또한", "그리고", "그러나",
  "하지만", "통해", "위해", "대한", "관련", "약", "등", "및", "것", "수", "때", "경우",
  "따라", "대해", "이번", "지난", "올해", "내년", "밝혔다", "설명했다", "말했다", "전했다",
  "the", "and", "for", "with", "that", "this", "was", "were", "has", "have", "from", "into",
  "says", "said", "will", "been", "are", "its", "their", "about", "over", "than",
  "is", "in", "by", "to", "all", "on", "at", "of", "as", "or", "not", "no", "more", "most",
  "total", "runs", "until", "it", "per", "had", "did", "does", "do", "but", "if", "so",
  "krw", "usd", "eur", "gdp",
]);

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = header.findIndex((h, i) => !used.has(i) && aliases.includes(low(h)));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.claim === undefined && map.id === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      claim: pick("claim"),
      citeRaw: pick("cite"),
      source: pick("source"),
      srcidRaw: pick("srcid"),
      srcdateRaw: pick("srcdate"),
      answdateRaw: pick("answdate"),
      limitRaw: pick("limit"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function citeKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s)) return "missing";
  if (UNCLEAR.test(s)) return "unknown";
  return "present";
}

export function parseDate(raw) {
  const s = norm(raw).replace(/\([^)]*\)/g, "").trim();
  if (!s || NONE.test(s) || UNCLEAR.test(s)) return null;
  let m = s.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})\.?$/);
  if (!m) m = s.match(/^(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일?$/);
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, 12));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function dayDiff(a, b) {
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

/* ── 문자열 대조 ─────────────────────────────────────── */
function bigrams(s) {
  const t = String(s || "").toLowerCase().replace(/[^0-9a-z\uac00-\ud7af]/g, "");
  const set = new Set();
  for (let i = 0; i < t.length - 1; i++) set.add(t.slice(i, i + 2));
  if (t.length === 1) set.add(t);
  return set;
}

/* Sørensen–Dice 계수 — 한국어 어순·조사에 비교적 강한 문자 2-gram 겹침. */
export function dice(a, b) {
  const A = bigrams(a);
  const B = bigrams(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return Math.round(((2 * inter) / (A.size + B.size)) * 1000) / 1000;
}

export function supportKind(score) {
  if (score >= 0.45) return "strong";
  if (score >= 0.28) return "partial";
  return "weak";
}

export function numbersIn(s) {
  const out = [];
  for (const m of String(s || "").matchAll(/\d+(?:[.,]\d+)*/g)) {
    const v = m[0].replace(/[.,]/g, "");
    if (v && !out.includes(v)) out.push(v);
  }
  return out;
}

export function missingNumbers(claim, source) {
  const src = new Set(numbersIn(source));
  return numbersIn(claim).filter((n) => !src.has(n));
}

const ORG_SUFFIX = "(?:기록원|대학교|대학|박물관|도서관|위원회|공단|공사|연구소|센터|협회|재단|법인|은행|병원|학교|청|부|처)";

export function namesIn(s) {
  const text = String(s || "");
  const out = [];
  for (const m of text.matchAll(new RegExp(`[가-힣]{2,}${ORG_SUFFIX}`, "g"))) {
    if (!out.includes(m[0])) out.push(m[0]);
  }
  for (const m of text.matchAll(/\b[A-Z][A-Za-z]{2,}\b/g)) {
    const w = m[0];
    if (/^(The|This|That|These|Those|Source|Note|According|AI|ISO|NIST|KRW|USD|EUR|GDP)$/.test(w)) continue;
    if (!out.includes(w)) out.push(w);
  }
  return out;
}

export function missingNames(claim, source) {
  return namesIn(claim).filter((n) => !String(source || "").includes(n));
}

const PARTICLE = /(은|는|이|가|을|를|에서|으로|로|와|과|의|도|만|부터|까지|라고|하고|이며|인|한|에)$/;
const VERBISH = /(했다|한다|된다|이다|었다|았다|겠다|니다|겠다고|되었다|졌다|냈다|왔다|갔다|열렸다|열었다|밝혔다|발표했다|진행했다|이어진다|모른다|ied|ed|ing)$/;
const ORGISH = /(기록원|대학교|대학|박물관|도서관|위원회|공단|공사|연구소|센터|협회|재단|법인|은행|병원|학교|청|부|처)$/;

export function contentTokens(s) {
  const out = [];
  for (const raw of String(s || "").split(/[^0-9A-Za-z\uac00-\ud7af]+/)) {
    if (!raw || /\d/.test(raw)) continue;
    const w = raw.replace(PARTICLE, "");
    if (w.length < 2 || STOP.has(w.toLowerCase()) || STOP.has(raw.toLowerCase())) continue;
    if (VERBISH.test(raw) || VERBISH.test(w)) continue;
    if (ORGISH.test(w)) continue;
    if (!out.includes(w)) out.push(w);
  }
  return out;
}

export function missingKeywords(claim, source) {
  const src = String(source || "");
  const names = namesIn(claim);
  return contentTokens(claim).filter((w) => {
    if (src.includes(w)) return false;
    return !names.some((n) => n.includes(w) || w.includes(n));
  });
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 95) return "ready";
  if (score >= 75) return "partial";
  return "poor";
}

export function analyze(text, opts = {}) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = (f.data[k] || 0) + v;
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  const today = opts.today ? new Date(opts.today) : new Date();
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), 12));

  for (const r of rows) {
    const cite = citeKind(r.citeRaw);
    const support = r.source ? dice(r.claim, r.source) : 0;
    const skind = supportKind(support);
    const missNums = missingNumbers(r.claim, r.source);
    const missNames = missingNames(r.claim, r.source);
    const missWords = missingKeywords(r.claim, r.source);
    const srcDate = parseDate(r.srcdateRaw);
    const ansDate = parseDate(r.answdateRaw) || todayUtc;
    const age = srcDate ? dayDiff(srcDate, ansDate) : null;

    /* 1 — 인용 표시 */
    if (!r.claim) {
      flag("cite", r.i);
      add("claim_missing", "high", r.i);
    } else if (cite === "missing") {
      flag("cite", r.i);
      add("cite_missing", "high", r.i);
    } else if (cite === "unknown") {
      flag("cite", r.i);
      add("cite_unclear", "low", r.i, { sample: r.citeRaw });
    }

    /* 2 — 근거 원문 */
    if (!r.source) {
      flag("source", r.i);
      add("source_missing", "high", r.i);
    }

    /* 3 — 어휘 지지 */
    if (r.source && r.claim) {
      if (skind === "weak") { flag("support", r.i); add("support_weak", "high", r.i, { sample: support }); }
      else if (skind === "partial") { flag("support", r.i); add("support_partial", "med", r.i, { sample: support }); }
    }

    /* 4 — 수치·날짜 */
    if (r.source && missNums.length) {
      flag("numbers", r.i);
      add("number_missing", "high", r.i, { sample: missNums.slice(0, 3).join(", ") });
    }

    /* 5 — 고유명사 */
    if (r.source && missNames.length) {
      flag("names", r.i);
      add("name_missing", "med", r.i, { sample: missNames.slice(0, 3).join(", ") });
    }

    /* 6 — 핵심어 */
    if (r.source && missWords.length) {
      flag("keywords", r.i);
      add("keyword_missing", "med", r.i, { sample: missWords.slice(0, 3).join(", ") });
    }

    /* 7 — 근거 최신성 */
    if (srcDate && age != null && age > FRESH_DAYS) {
      flag("freshness", r.i);
      add("source_old", "med", r.i, { days: age });
    }

    /* 8 — 추적 정보 */
    if (!r.srcidRaw) { flag("trace", r.i); add("srcid_missing", "low", r.i); }
    if (!r.srcdateRaw) { flag("trace", r.i); add("date_missing", "low", r.i); }
  }

  /* 식별자 */
  const ids = new Map();
  for (const r of rows) {
    if (!r.id) { flag("trace", r.i); add("id_missing", "low", r.i); }
    else {
      const key = low(r.id);
      if (!ids.has(key)) ids.set(key, []);
      ids.get(key).push(r.i);
    }
  }
  for (const [, list] of ids) {
    if (list.length > 1) for (const i of list) { flag("trace", i); add("id_dup", "med", i); }
  }

  const den = Math.max(1, rows.length);
  const axes = {};
  for (const a of AXES) {
    const ratio = Math.min(1, flags[a.key].size / den);
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    let lost = 0;
    const cite = citeKind(r.citeRaw);
    const support = r.source ? dice(r.claim, r.source) : 0;
    const skind = supportKind(support);
    const missNums = missingNumbers(r.claim, r.source);
    const missNames = missingNames(r.claim, r.source);
    const missWords = missingKeywords(r.claim, r.source);
    const srcDate = parseDate(r.srcdateRaw);
    const ansDate = parseDate(r.answdateRaw) || todayUtc;
    const age = srcDate ? dayDiff(srcDate, ansDate) : null;

    if (!r.claim) lost += 10;
    else if (cite !== "present") lost += cite === "unknown" ? 3 : 8;
    if (!r.source) lost += 10;
    if (r.source && r.claim) lost += skind === "weak" ? 9 : skind === "partial" ? 4 : 0;
    if (missNums.length) lost += Math.min(10, 5 + missNums.length * 2);
    if (missNames.length) lost += 5;
    if (missWords.length) lost += Math.min(5, 2 + missWords.length);
    if (age != null && age > FRESH_DAYS) lost += 5;
    if (!r.srcidRaw) lost += 2;
    if (!r.srcdateRaw) lost += 2;
    if (!r.id) lost += 1;
    rowScore.push({ i: r.i, title: r.claim ? r.claim.slice(0, 28) : (r.id || `#${r.i}`), score: Math.max(0, round1(100 - lost)), lost: round1(lost) });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const stats = {
    rows: rows.length,
    cited: rows.filter((r) => citeKind(r.citeRaw) === "present").length,
    sourced: rows.filter((r) => r.source).length,
    strong: rows.filter((r) => r.source && supportKind(dice(r.claim, r.source)) === "strong").length,
    numberIssues: rows.filter((r) => r.source && missingNumbers(r.claim, r.source).length > 0).length,
    stale: rows.filter((r) => {
      const d = parseDate(r.srcdateRaw);
      const a = parseDate(r.answdateRaw) || todayUtc;
      return d && dayDiff(d, a) > FRESH_DAYS;
    }).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row) {
  if (!row.claim) return "noclaim";
  if (!row.source) return "nosource";
  if (citeKind(row.citeRaw) !== "present") return "nocite";
  if (missingNumbers(row.claim, row.source).length) return "number";
  if (missingNames(row.claim, row.source).length) return "name";
  if (supportKind(dice(row.claim, row.source)) !== "strong") return "weak";
  return "ok";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Claim", "Citation", "Source text", "Source ID", "Source date", "Answer date", "Hedge", "Row score"]
    : ["행", "답변문장", "인용", "근거원문", "근거출처", "근거일자", "답변일", "한계표시", "행 점수"];
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.claim, row.citeRaw, row.source, row.srcidRaw, row.srcdateRaw, row.answdateRaw, row.limitRaw, rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
