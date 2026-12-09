#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Groundcheck 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Groundcheck — what is this answer grounded in",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "What is this answer grounded in",
        "og:description": "Citation, source text, lexical support, numbers, proper names, key terms, freshness and traceability in eight signals. The table is never sent.",
        "twitter:title": "Groundcheck — what is this answer grounded in",
        "twitter:description": "Numbers, names and dates absent from the source, caught sentence by sentence. In the browser only.",
        "description": "Check an AI answer sentence by sentence against its cited sources on citation, source text, lexical support, numbers and dates, proper names, key terms, freshness and traceability, and see which sentences need another look. The table never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ──
    "Groundcheck 홈": "Groundcheck home",
    "AI 답변 근거 대조": "AI answer grounding check",
    "주요 섹션": "Main sections",
    "대조표": "Table",
    "판정": "Verdict",
    "문장 목록": "Sentences",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "근거 대조표 넣기로 바로 가기": "Skip to the evidence table input",
    # ── 히어로 ──
    "이 답변은": "What is this answer",
    "무엇을 근거로 했나": "grounded in",
    "AI 답변의 문장마다 인용, 근거 원문, 어휘 지지, 수치·날짜, 고유명사, 핵심어, 근거 최신성, 추적 정보를 여덟 신호로 대조합니다. 원문에 없는 숫자, 바뀐 기관명, 근거가 오래된 문장, 인용 없이 단정한 문장을 행 번호로 짚고, 고칠 순서를 남깁니다. 대조표는 저장되지도 전송되지도 않습니다.": "For every sentence of an AI answer, Groundcheck compares eight signals — citation, source text, lexical support, numbers and dates, proper names, key terms, freshness, and traceability. Numbers absent from the source, changed institution names, stale evidence and claims made without a citation are written with row numbers, in an order to fix. The table is neither stored nor sent.",
    "바로 대조하기": "Try the sample",
    "내 대조표 넣기": "Try my own table",
    "판정 규칙": "Verdict rules",
    "판정 신호": "decision signals",
    "표본 문장": "sample sentences",
    "지적": "findings",
    "지적 12건": "12 findings",
    "전송": "sent",
    "표본 · 한빛기록원 2026년 답변": "Sample · Hanbit Archives, 2026 answer",
    "표본 근거 대조표 판정 요약": "Sample evidence table verdict summary",
    "10행 · 8열": "10 rows · 8 columns",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "인용 표시": "Citation",
    "근거 원문": "Source text",
    "수치·날짜": "Numbers & dates",
    "고유명사": "Proper names",
    "문장": "Sentence",
    "인용": "Citation",
    "수치": "Numbers",
    "심포지엄 날짜": "Symposium date",
    "참석 인원": "Attendance",
    "예산 규모": "Budget size",
    "없음": "none",
    "인용 있음": "cited",
    "근거 있음": "sourced",
    # ── 01 대조표 ──
    "01 — 대조표": "01 — Table",
    "답변과 근거를 나란히 넣으세요": "Put the answer and its evidence side by side",
    "머리글 한 줄과 답변 문장마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 인용에는 [1]·S1처럼 적고, 근거원문에는 그 문장이 기댄 원문을 그대로, 근거출처·근거일자에는 자료 ID와 날짜를 적습니다. 날짜는 2026-11-20처럼 적어 주세요. 대조표는 브라우저 안에서만 읽습니다.": "One header line and one line per sentence is enough. Commas and tabs both work, and a table copied from a spreadsheet can be pasted in. For citation write [1] or S1; for source text paste the passage the sentence rests on as it stands; for source ID and source date give the document ID and the date. Write dates as 2026-11-20. The table is read inside the browser only.",
    "AI 답변 근거 대조표": "AI answer evidence table",
    "대조표 파일 고르기": "Choose a table file",
    "표본 — 손볼 곳이 많은 답변": "Sample — an answer with much to fix",
    "표본 — 근거를 갖춘 답변": "Sample — an answer with its evidence",
    "대조하기": "Check",
    "비우기": "Clear",
    "머리글 예 — 주장ID, 답변문장, 인용, 근거원문, 근거출처, 근거일자, 답변일, 한계표시. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — claim ID, sentence, citation, source text, source ID, source date, answer date, hedge. Slightly different column names are recognised, and missing columns are skipped.",
    # ── 02 판정 ──
    "02 — 판정": "02 — Verdict",
    "이 답변은 근거를 갖췄나": "Is this answer grounded",
    "점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(원문의 뜻을 비틀었는지, 근거 사이가 모순인지, 원문 자체가 틀렸는지)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, it always states what this tool cannot see: whether the meaning was twisted, whether the sources conflict with each other, and whether the source itself is wrong.",
    "근거 충실도 점수": "Grounding score",
    "여덟 신호": "Eight signals",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "발견한 것": "What was found",
    "심각도 필터": "Severity filter",
    "전체": "All",
    # ── 03 문장 ──
    "03 — 문장": "03 — Sentences",
    "어느 문장부터 다시 볼까": "Which sentence to look at first",
    "막대 하나가 답변 문장 하나이고, 길이는 그 행의 점수입니다. 점수가 낮은 문장부터 근거를 고치면 답변 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "One bar is one sentence and its length is that row's score. Fixing the lowest-scoring sentences first raises the whole answer fastest. Rows below 90 are marked.",
    "행별 점수": "Score by row",
    "90점 이상": "90 and above",
    "75–90점": "75–90",
    "75점 미만": "below 75",
    "문장 수": "Sentences",
    "행 평균": "Row average",
    "가장 낮은 행": "Lowest row",
    "90점 미만": "below 90",
    "인용·근거·수치": "Citation · source · numbers",
    "문제 유형 필터": "Issue type filter",
    "근거": "Source",
    # ── 04 할 일 ──
    "04 — 할 일": "04 — To do",
    "이번에 고칠 세 가지": "Three things to fix now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대조표를 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, paste the same table again and record how the score and the number of flagged rows moved.",
    "확인 목록": "Check list",
    # ── 05 보고서 ──
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Put conditions on the numbers",
    "문장마다 그 숫자가 나온 조건(문장 수, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 답변의 참·거짓을 판정하지 않고, 사람이 다시 볼 문장과 근거를 정리할 뿐입니다.": "Each sentence carries the conditions behind its number: the number of sentences, and the rule applied with its basis. This report does not judge the answer true or false; it sets out the sentences and evidence a person should look at again.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 규칙 ──
    "06 — 규칙": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "인용이 있다고 근거가 있는 것은 아니다": "A citation is not evidence",
    "각주 번호가 붙어 있어도 그 원문이 문장을 뒷받침하지 않으면 근거가 아닙니다. 이 도구는 문장과 근거 원문을 문자 2-gram으로 견주어 지지 정도를 보고, 원문에 없는 수치·날짜·기관명·핵심어를 따로 셉니다. 인용 표시와 근거 원문은 다른 신호입니다.": "A footnote number does not make evidence: if the passage does not support the sentence, it is not evidence. This tool compares the sentence and the source text by character bigrams for the degree of support, and separately counts numbers, dates, institution names and key terms absent from the source. Citation and source text are different signals.",
    "환각은 대개 숫자와 이름에서 드러난다": "Hallucination usually shows in numbers and names",
    "답변의 숫자는 원문에 같은 값이 있어야 하고, 기관명은 원문의 표기와 같아야 합니다. 320명과 230명, 27일과 20일처럼 한 글자 차이는 문장의 뜻을 바꿉니다. 근거가 365일을 넘게 오래되면 다시 확인할 신호로 셉니다.": "A number in the answer must appear with the same value in the source, and an institution name must match the source's spelling. A one-digit difference — 320 and 230, the 27th and the 20th — changes what the sentence says. Evidence older than 365 days is counted as a signal to re-check.",
    "대조표는 남지 않는다": "The table leaves nothing behind",
    "붙여넣은 대조표는 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한빛기록원)의 가상 답변이며, 실제 자료나 인물과 관계가 없습니다.": "A pasted table is read inside the browser only, and nothing is stored when the check ends. Reports and CSV files are created only when the user downloads them. Every sample is a fictional answer of a fictional institution (Hanbit Archives) and has no relation to any real document or person.",
    "이 도구는 글자를 대조합니다. 원문의 뜻을 비틀었는지, 두 근거가 서로 모순인지, 원문 자체가 틀렸는지는 판정하지 못합니다. 반대로 조사를 바꾸거나 말을 바꿔 쓴 정당한 요약은 약하게 볼 수 있습니다. 낮은 점수는 “틀렸다”가 아니라 “사람이 다시 보라”는 뜻입니다. 이 페이지는 사실 판정이나 법률 자문이 아닙니다.": "This tool compares characters. It cannot judge whether the meaning was twisted, whether two sources contradict each other, or whether the source itself is wrong. A fair paraphrase that changes particles or wording may look weak. A low score means “a person should look again”, not “wrong”. This page is not a fact check or legal advice.",
    # ── 바닥글 ──
    "AI 답변의 문장마다 인용, 근거 원문, 어휘 지지, 수치·날짜, 고유명사, 핵심어, 근거 최신성, 추적 정보를 여덟 신호로 대조하고 근거가 약한 문장을 짚는 정적 페이지입니다. 대조표를 저장하거나 어디로 보내지 않습니다.": "A static page that checks every sentence of an AI answer on citation, source text, lexical support, numbers and dates, proper names, key terms, freshness and traceability in eight signals, and points to the sentences with weak evidence. The table is neither stored nor sent anywhere.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "Guide",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Judging rules",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Changgi Song · MIT License · no personal data processed (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· external CDN 0 · static page",
    "이 도구는 브라우저에서 문장을 대조합니다. JavaScript를 켜 주세요.": "This tool compares sentences in your browser. Please turn on JavaScript.",
}


def main() -> int:
    path = ROOT / "data/i18n-ko-en.json"
    path.write_text(json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{path}: {len(DICT)} entries")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
