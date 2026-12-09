/*!
 * attest.js — 전자기록 진본성 관리 대장의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거의 출처는 「전자문서 및 전자거래 기본법」 제5조(전자문서의 효력)와
 * 제6조(전자문서의 보관 — 내용을 열람할 수 있고, 작성자·수신자·발송·수신 시기를
 * 확인할 수 있어야 한다), 「전자서명법」 제3조(전자서명의 효력)다.
 * 장기보존의 진본성 요건은 ISO 15489-1:2016(authenticity·reliability·integrity·usability)을 따른다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "sign", ko: "전자서명", en: "Signature", max: 14 },
  { key: "verify", ko: "서명 검증", en: "Verification", max: 14 },
  { key: "hash", ko: "해시·무결성", en: "Hash", max: 14 },
  { key: "time", ko: "시점확인", en: "Timestamp", max: 10 },
  { key: "convert", ko: "변환·이관", en: "Conversion", max: 14 },
  { key: "store", ko: "보관 매체", en: "Storage", max: 12 },
  { key: "control", ko: "통제·기록", en: "Control & log", max: 12 },
  { key: "renew", ko: "재검증", en: "Re-verification", max: 10 },
];

/* 서명 검증은 1년을 넘기면 다시 한다 — 장기보존 검증 주기(연 1회)를 기본값으로 둔다. */
export const VERIFY_DAYS = 365;
/* 전자문서법 제6조 — 내용 열람과 작성자·수신자·발송·수신 시기 확인. */
export const KEEP_DUTY = "내용을 열람할 수 있고 작성자·수신자·발송·수신 시기를 확인할 수 있어야 한다";

const YES = /^(예|있음|있|사용|적용|남김|기록|유지|yes|y|true|on|present)$/i;
const NO = /^(아니오|아니요|없음|없|미적용|안\s*남김|no|n|false|off|none|absent)$/i;
const NONE = /^(없음|없|무|해당\s*없음|해당없음|미해당|no|none|n|-|—|not applicable|na|n\/a)$/i;
const UNCLEAR = /^(모름|불명|미상|확인\s*안\s*됨|unknown|unclear|tbd)$/i;

const COLS = {
  id: ["기록id", "기록 id", "등록번호", "문서번호", "관리번호", "번호", "id", "record id"],
  name: ["기록명", "문서명", "제목", "건명", "기록", "name", "title", "record"],
  signed: ["전자서명", "서명", "서명유형", "서명방식", "signature", "signed"],
  verified: ["검증일", "최근검증일", "서명검증일", "검증일자", "verified", "last verified"],
  hashalg: ["해시", "해시알고리즘", "알고리즘", "해시방식", "hash", "hash algorithm"],
  hashat: ["해시기록일", "해시일", "해시일자", "hash date"],
  timestamp: ["시점확인", "타임스탬프", "시점", "timestamp"],
  converted: ["변환", "변환이력", "변환방식", "변환일", "conversion", "converted"],
  media: ["보관매체", "매체", "보관", "보관방식", "media", "storage"],
  access: ["접근통제", "권한통제", "접근제어", "access", "access control"],
  changelog: ["변경이력", "이력", "감사이력", "change log", "audit trail"],
  nextverify: ["다음검증일", "재검증일", "차기검증일", "next verification", "next verify"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();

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
  if (map.name === undefined && map.id === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      name: pick("name"),
      signedRaw: pick("signed"),
      verifiedRaw: pick("verified"),
      hashRaw: pick("hashalg"),
      hashAtRaw: pick("hashat"),
      timeRaw: pick("timestamp"),
      convertRaw: pick("converted"),
      mediaRaw: pick("media"),
      accessRaw: pick("access"),
      logRaw: pick("changelog"),
      nextRaw: pick("nextverify"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 날짜 ─────────────────────────────────────────────── */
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

/* ── 값 해석 ─────────────────────────────────────────── */
export function signKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s)) return "missing";
  if (UNCLEAR.test(s)) return "unclear";
  return "present";
}

export function hashKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return "missing";
  if (/sha-?256|sha-?512|sha3|sm3/.test(s)) return "strong";
  if (/sha-?1\b|md5|md-5/.test(s)) return "weak";
  if (UNCLEAR.test(s)) return "unknown";
  return "unknown";
}

export function yesKind(raw) {
  const s = norm(raw);
  if (!s) return "missing";
  if (YES.test(s)) return "yes";
  if (NO.test(s)) return "no";
  if (UNCLEAR.test(s)) return "unknown";
  return "unknown";
}

export function convertKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s) || /^변환\s*없/.test(s)) return "none";
  if (/원본\s*(유지|보존|보관)/.test(s)) return "kept";
  if (/재서명|재해시|갱신|다시\s*서명|re-?sign/.test(s)) return "resigned";
  if (/변환\s*만|변환\s*후\s*서명\s*없|변환$|converted/.test(s)) return "converted";
  if (UNCLEAR.test(s)) return "unknown";
  return "unknown";
}

export function mediaKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s)) return "missing";
  if (/이중|분리|2\s*곳|두\s*곳|3-2-1|복제|dual|two/.test(s)) return "dual";
  if (/단일|한\s*곳|1\s*곳|single/.test(s)) return "single";
  if (UNCLEAR.test(s)) return "unknown";
  return "unknown";
}

export function verifyState(raw, todayUtc, days = VERIFY_DAYS) {
  const d = parseDate(raw);
  if (!d) return { state: /모름|불명|unknown/i.test(norm(raw)) ? "unknown" : "missing", days: null };
  const gap = dayDiff(d, todayUtc);
  if (gap < 0) return { state: "future", days: gap };
  if (gap > days) return { state: "stale", days: gap };
  return { state: "ok", days: gap };
}

export function renewState(raw, todayUtc) {
  const d = parseDate(raw);
  if (!d) return { state: /모름|불명|unknown/i.test(norm(raw)) ? "unknown" : "missing", days: null };
  const gap = dayDiff(d, todayUtc);
  if (gap > 0) return { state: "overdue", days: gap };
  return { state: "ok", days: gap };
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

  const verifyTable = [];
  const renewTable = [];

  for (const r of rows) {
    const sign = signKind(r.signedRaw);
    const hash = hashKind(r.hashRaw);
    const hashAt = parseDate(r.hashAtRaw);
    const time = yesKind(r.timeRaw);
    const convert = convertKind(r.convertRaw);
    const media = mediaKind(r.mediaRaw);
    const access = yesKind(r.accessRaw);
    const log = yesKind(r.logRaw);
    const v = verifyState(r.verifiedRaw, todayUtc);
    const renew = renewState(r.nextRaw, todayUtc);

    /* 1 — 전자서명 */
    if (sign === "missing") { flag("sign", r.i); add("sign_missing", "med", r.i); }
    else if (sign === "unclear") { flag("sign", r.i); add("sign_unclear", "low", r.i, { sample: r.signedRaw }); }

    /* 2 — 서명 검증 */
    if (v.state === "missing") { flag("verify", r.i); add("verify_missing", "high", r.i); }
    else if (v.state === "stale") { flag("verify", r.i); add("verify_stale", "high", r.i, { days: v.days }); }
    else if (v.state === "future") { flag("verify", r.i); add("verify_future", "med", r.i, { days: Math.abs(v.days) }); }
    else if (v.state === "unknown") { flag("verify", r.i); add("verify_unclear", "low", r.i, { sample: r.verifiedRaw }); }

    /* 3 — 해시·무결성 */
    if (hash === "missing") { flag("hash", r.i); add("hash_missing", "high", r.i); }
    else if (hash === "weak") { flag("hash", r.i); add("hash_weak", "high", r.i, { sample: r.hashRaw }); }
    else if (hash === "unknown") { flag("hash", r.i); add("hash_unclear", "low", r.i, { sample: r.hashRaw }); }
    if (!hashAt) { flag("hash", r.i); add("hash_date_missing", "med", r.i); }
    else if (v.state === "ok" || v.state === "stale") {
      const verified = parseDate(r.verifiedRaw);
      if (verified && dayDiff(verified, hashAt) > 1) {
        flag("hash", r.i);
        add("hash_after_verify", "low", r.i, { days: dayDiff(verified, hashAt) });
      }
    }

    /* 4 — 시점확인 */
    if (time === "no" || time === "missing") { flag("time", r.i); add("time_missing", "med", r.i); }
    else if (time === "unknown") { flag("time", r.i); add("time_unclear", "low", r.i, { sample: r.timeRaw }); }

    /* 5 — 변환·이관 */
    if (convert === "converted") { flag("convert", r.i); add("convert_lossy", "high", r.i, { sample: r.convertRaw }); }
    else if (convert === "unknown") { flag("convert", r.i); add("convert_unclear", "med", r.i, { sample: r.convertRaw }); }

    /* 6 — 보관 매체 */
    if (media === "missing") { flag("store", r.i); add("media_missing", "high", r.i); }
    else if (media === "single") { flag("store", r.i); add("media_single", "med", r.i, { sample: r.mediaRaw }); }
    else if (media === "unknown") { flag("store", r.i); add("media_unclear", "low", r.i, { sample: r.mediaRaw }); }

    /* 7 — 통제·기록 */
    if (access === "no" || access === "missing") { flag("control", r.i); add("access_missing", "high", r.i); }
    else if (access === "unknown") { flag("control", r.i); add("access_unclear", "low", r.i, { sample: r.accessRaw }); }
    if (log === "no" || log === "missing") { flag("control", r.i); add("changelog_missing", "med", r.i); }
    else if (log === "unknown") { flag("control", r.i); add("changelog_unclear", "low", r.i, { sample: r.logRaw }); }

    /* 8 — 재검증 */
    if (renew.state === "missing") { flag("renew", r.i); add("renew_missing", "med", r.i); }
    else if (renew.state === "overdue") { flag("renew", r.i); add("renew_overdue", "high", r.i, { days: renew.days }); }
    else if (renew.state === "unknown") { flag("renew", r.i); add("renew_unclear", "low", r.i, { sample: r.nextRaw }); }

    verifyTable.push({ i: r.i, state: v.state, gap: v.days, verified: parseDate(r.verifiedRaw) });
    renewTable.push({ i: r.i, state: renew.state, gap: renew.days, next: parseDate(r.nextRaw) });
  }

  /* 식별자 */
  const ids = new Map();
  for (const r of rows) {
    if (!r.id) { flag("sign", r.i); add("id_missing", "low", r.i); }
    else {
      const key = low(r.id);
      if (!ids.has(key)) ids.set(key, []);
      ids.get(key).push(r.i);
    }
    if (!r.name) { flag("sign", r.i); add("name_missing", "med", r.i); }
  }
  for (const [, list] of ids) {
    if (list.length > 1) for (const i of list) { flag("sign", i); add("id_dup", "med", i); }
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
    const sign = signKind(r.signedRaw);
    const hash = hashKind(r.hashRaw);
    const hashAt = parseDate(r.hashAtRaw);
    const time = yesKind(r.timeRaw);
    const convert = convertKind(r.convertRaw);
    const media = mediaKind(r.mediaRaw);
    const access = yesKind(r.accessRaw);
    const log = yesKind(r.logRaw);
    const v = verifyState(r.verifiedRaw, todayUtc);
    const renew = renewState(r.nextRaw, todayUtc);

    if (sign === "missing") lost += 6;
    else if (sign === "unclear") lost += 2;
    if (v.state === "missing") lost += 10;
    else if (v.state === "stale") lost += 10;
    else if (v.state === "future") lost += 4;
    else if (v.state === "unknown") lost += 2;
    if (hash === "missing") lost += 10;
    else if (hash === "weak") lost += 9;
    else if (hash === "unknown") lost += 2;
    if (!hashAt) lost += 5;
    if (time !== "yes") lost += time === "unknown" ? 2 : 6;
    if (convert === "converted") lost += 10;
    else if (convert === "unknown") lost += 5;
    if (media === "missing") lost += 9;
    else if (media === "single") lost += 5;
    else if (media === "unknown") lost += 2;
    if (access !== "yes") lost += access === "unknown" ? 2 : 7;
    if (log !== "yes") lost += log === "unknown" ? 2 : 5;
    if (renew.state === "missing") lost += 5;
    else if (renew.state === "overdue") lost += 7;
    else if (renew.state === "unknown") lost += 2;
    if (!r.id) lost += 2;
    if (!r.name) lost += 3;
    rowScore.push({ i: r.i, title: r.name || r.id || `#${r.i}`, score: Math.max(0, round1(100 - lost)), lost: round1(lost) });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const stats = {
    rows: rows.length,
    signed: rows.filter((r) => signKind(r.signedRaw) === "present").length,
    verifiedOk: verifyTable.filter((x) => x.state === "ok").length,
    weak: rows.filter((r) => hashKind(r.hashRaw) === "weak").length,
    stamped: rows.filter((r) => yesKind(r.timeRaw) === "yes").length,
    dual: rows.filter((r) => mediaKind(r.mediaRaw) === "dual").length,
    convertRisk: rows.filter((r) => convertKind(r.convertRaw) === "converted").length,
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
    rows, rowScore, verifyTable, renewTable, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row, opts = {}) {
  const today = opts.today ? new Date(opts.today) : new Date();
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), 12));
  const v = verifyState(row.verifiedRaw, todayUtc);
  const renew = renewState(row.nextRaw, todayUtc);
  if (verifyState(row.verifiedRaw, todayUtc).state === "missing" || hashKind(row.hashRaw) === "missing") return "unproven";
  if (v.state === "stale" || renew.state === "overdue") return "due";
  if (convertKind(row.convertRaw) === "converted") return "lossy";
  if (signKind(row.signedRaw) === "missing" || mediaKind(row.mediaRaw) !== "dual" || yesKind(row.accessRaw) !== "yes") return "weak";
  return "ok";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Record", "Signature", "Verified", "Hash", "Hash date", "Timestamp", "Conversion", "Media", "Access", "Change log", "Next verification", "Row score"]
    : ["행", "기록명", "전자서명", "검증일", "해시", "해시기록일", "시점확인", "변환", "보관매체", "접근통제", "변경이력", "다음검증일", "행 점수"];
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.name, row.signedRaw, row.verifiedRaw, row.hashRaw, row.hashAtRaw,
      row.timeRaw, row.convertRaw, row.mediaRaw, row.accessRaw, row.logRaw, row.nextRaw, rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
