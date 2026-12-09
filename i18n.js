/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대조표": "01 — Table",
"02 — 판정": "02 — Verdict",
"03 — 문장": "03 — Sentences",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 규칙": "06 — Rules",
"10행 · 8열": "10 rows · 8 columns",
"75–90점": "75–90",
"75점 미만": "below 75",
"90점 미만": "below 90",
"90점 이상": "90 and above",
"AI 답변 근거 대조": "AI answer grounding check",
"AI 답변 근거 대조표": "AI answer evidence table",
"AI 답변의 문장마다 인용, 근거 원문, 어휘 지지, 수치·날짜, 고유명사, 핵심어, 근거 최신성, 추적 정보를 여덟 신호로 대조하고 근거가 약한 문장을 짚는 정적 페이지입니다. 대조표를 저장하거나 어디로 보내지 않습니다.": "A static page that checks every sentence of an AI answer on citation, source text, lexical support, numbers and dates, proper names, key terms, freshness and traceability in eight signals, and points to the sentences with weak evidence. The table is neither stored nor sent anywhere.",
"AI 답변의 문장마다 인용, 근거 원문, 어휘 지지, 수치·날짜, 고유명사, 핵심어, 근거 최신성, 추적 정보를 여덟 신호로 대조합니다. 원문에 없는 숫자, 바뀐 기관명, 근거가 오래된 문장, 인용 없이 단정한 문장을 행 번호로 짚고, 고칠 순서를 남깁니다. 대조표는 저장되지도 전송되지도 않습니다.": "For every sentence of an AI answer, Groundcheck compares eight signals — citation, source text, lexical support, numbers and dates, proper names, key terms, freshness, and traceability. Numbers absent from the source, changed institution names, stale evidence and claims made without a citation are written with row numbers, in an order to fix. The table is neither stored nor sent.",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"Groundcheck 홈": "Groundcheck home",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Changgi Song · MIT License · no personal data processed (no server)",
"· 외부 CDN 0 · 정적 페이지": "· external CDN 0 · static page",
"가장 낮은 행": "Lowest row",
"각주 번호가 붙어 있어도 그 원문이 문장을 뒷받침하지 않으면 근거가 아닙니다. 이 도구는 문장과 근거 원문을 문자 2-gram으로 견주어 지지 정도를 보고, 원문에 없는 수치·날짜·기관명·핵심어를 따로 셉니다. 인용 표시와 근거 원문은 다른 신호입니다.": "A footnote number does not make evidence: if the passage does not support the sentence, it is not evidence. This tool compares the sentence and the source text by character bigrams for the degree of support, and separately counts numbers, dates, institution names and key terms absent from the source. Citation and source text are different signals.",
"고유명사": "Proper names",
"규칙": "Rules",
"근거": "Source",
"근거 대조표 넣기로 바로 가기": "Skip to the evidence table input",
"근거 원문": "Source text",
"근거 있음": "sourced",
"근거 충실도 점수": "Grounding score",
"낮음": "Low",
"내 대조표 넣기": "Try my own table",
"높음": "High",
"답변과 근거를 나란히 넣으세요": "Put the answer and its evidence side by side",
"답변의 숫자는 원문에 같은 값이 있어야 하고, 기관명은 원문의 표기와 같아야 합니다. 320명과 230명, 27일과 20일처럼 한 글자 차이는 문장의 뜻을 바꿉니다. 근거가 365일을 넘게 오래되면 다시 확인할 신호로 셉니다.": "A number in the answer must appear with the same value in the source, and an institution name must match the source's spelling. A one-digit difference — 320 and 230, the 27th and the 20th — changes what the sentence says. Evidence older than 365 days is counted as a signal to re-check.",
"대조표": "Table",
"대조표 파일 고르기": "Choose a table file",
"대조표는 남지 않는다": "The table leaves nothing behind",
"대조하기": "Check",
"막대 하나가 답변 문장 하나이고, 길이는 그 행의 점수입니다. 점수가 낮은 문장부터 근거를 고치면 답변 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "One bar is one sentence and its length is that row's score. Fixing the lowest-scoring sentences first raises the whole answer fastest. Rows below 90 are marked.",
"만든 사람": "Made by",
"머리글 예 — 주장ID, 답변문장, 인용, 근거원문, 근거출처, 근거일자, 답변일, 한계표시. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — claim ID, sentence, citation, source text, source ID, source date, answer date, hedge. Slightly different column names are recognised, and missing columns are skipped.",
"머리글 한 줄과 답변 문장마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 인용에는 [1]·S1처럼 적고, 근거원문에는 그 문장이 기댄 원문을 그대로, 근거출처·근거일자에는 자료 ID와 날짜를 적습니다. 날짜는 2026-11-20처럼 적어 주세요. 대조표는 브라우저 안에서만 읽습니다.": "One header line and one line per sentence is enough. Commas and tabs both work, and a table copied from a spreadsheet can be pasted in. For citation write [1] or S1; for source text paste the passage the sentence rests on as it stands; for source ID and source date give the document ID and the date. Write dates as 2026-11-20. The table is read inside the browser only.",
"무엇을 근거로 했나": "grounded in",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장": "Sentence",
"문장 목록": "Sentences",
"문장 복사": "Copy sentences",
"문장 수": "Sentences",
"문장마다 그 숫자가 나온 조건(문장 수, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 답변의 참·거짓을 판정하지 않고, 사람이 다시 볼 문장과 근거를 정리할 뿐입니다.": "Each sentence carries the conditions behind its number: the number of sentences, and the rule applied with its basis. This report does not judge the answer true or false; it sets out the sentences and evidence a person should look at again.",
"문제 유형 필터": "Issue type filter",
"바닥글 링크": "Footer links",
"바로 대조하기": "Try the sample",
"발견한 것": "What was found",
"버전": "Version",
"보고서": "Report",
"보통": "Medium",
"붙여넣은 대조표는 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한빛기록원)의 가상 답변이며, 실제 자료나 인물과 관계가 없습니다.": "A pasted table is read inside the browser only, and nothing is stored when the check ends. Reports and CSV files are created only when the user downloads them. Every sample is a fictional answer of a fictional institution (Hanbit Archives) and has no relation to any real document or person.",
"비우기": "Clear",
"사용 안내": "Guide",
"수치": "Numbers",
"수치·날짜": "Numbers & dates",
"숫자에 조건을 붙여": "Put conditions on the numbers",
"심각도 필터": "Severity filter",
"심포지엄 날짜": "Symposium date",
"어느 문장부터 다시 볼까": "Which sentence to look at first",
"없음": "none",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"예산 규모": "Budget size",
"이 답변은": "What is this answer",
"이 답변은 근거를 갖췄나": "Is this answer grounded",
"이 도구는 글자를 대조합니다. 원문의 뜻을 비틀었는지, 두 근거가 서로 모순인지, 원문 자체가 틀렸는지는 판정하지 못합니다. 반대로 조사를 바꾸거나 말을 바꿔 쓴 정당한 요약은 약하게 볼 수 있습니다. 낮은 점수는 “틀렸다”가 아니라 “사람이 다시 보라”는 뜻입니다. 이 페이지는 사실 판정이나 법률 자문이 아닙니다.": "This tool compares characters. It cannot judge whether the meaning was twisted, whether two sources contradict each other, or whether the source itself is wrong. A fair paraphrase that changes particles or wording may look weak. A low score means “a person should look again”, not “wrong”. This page is not a fact check or legal advice.",
"이 도구는 브라우저에서 문장을 대조합니다. JavaScript를 켜 주세요.": "This tool compares sentences in your browser. Please turn on JavaScript.",
"이번에 고칠 세 가지": "Three things to fix now",
"인쇄 · PDF": "Print · PDF",
"인용": "Citation",
"인용 있음": "cited",
"인용 표시": "Citation",
"인용·근거·수치": "Citation · source · numbers",
"인용이 있다고 근거가 있는 것은 아니다": "A citation is not evidence",
"전송": "sent",
"전체": "All",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(원문의 뜻을 비틀었는지, 근거 사이가 모순인지, 원문 자체가 틀렸는지)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, it always states what this tool cannot see: whether the meaning was twisted, whether the sources conflict with each other, and whether the source itself is wrong.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대조표를 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, paste the same table again and record how the score and the number of flagged rows moved.",
"주요 섹션": "Main sections",
"지적": "findings",
"지적 12건": "12 findings",
"참석 인원": "Attendance",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Judging rules",
"판정 신호": "decision signals",
"표본 · 한빛기록원 2026년 답변": "Sample · Hanbit Archives, 2026 answer",
"표본 — 근거를 갖춘 답변": "Sample — an answer with its evidence",
"표본 — 손볼 곳이 많은 답변": "Sample — an answer with much to fix",
"표본 근거 대조표 판정 요약": "Sample evidence table verdict summary",
"표본 문장": "sample sentences",
"할 일": "To do",
"행 평균": "Row average",
"행별 점수": "Score by row",
"확인 목록": "Check list",
"환각은 대개 숫자와 이름에서 드러난다": "Hallucination usually shows in numbers and names"
};
  var RULES = [];
  var TITLE_EN = "Groundcheck — what is this answer grounded in";
  var META_EN = {"og:locale": "en_US", "og:title": "What is this answer grounded in", "og:description": "Citation, source text, lexical support, numbers, proper names, key terms, freshness and traceability in eight signals. The table is never sent.", "twitter:title": "Groundcheck — what is this answer grounded in", "twitter:description": "Numbers, names and dates absent from the source, caught sentence by sentence. In the browser only.", "description": "Check an AI answer sentence by sentence against its cited sources on citation, source text, lexical support, numbers and dates, proper names, key terms, freshness and traceability, and see which sentences need another look. The table never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
