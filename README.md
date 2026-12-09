# Groundcheck — 이 답변은 무엇을 근거로 했나

AI 답변의 **문장마다 근거를 대조**하고, 원문에 없는 수치·이름·날짜를 행 번호로 짚는 정적 페이지입니다. 서버도 전송도 없습니다.

- 라이브: <https://changgi.github.io/groundcheck/> · 영문 <https://changgi.github.io/groundcheck/?lang=en>
- MIT License · 외부 CDN·폰트·요청 0

## 무엇을 판정하나

| 신호 | 배점 | 보는 것 |
|---|---|---|
| 인용 표시 | 14 | 문장에 [1]·S1 같은 인용이 있는지, 불명확하지 않은지 |
| 근거 원문 | 14 | 그 문장이 기댄 원문이 붙어 있는지 |
| 어휘 지지 | 14 | 문장과 원문의 문자 2-gram 겹침(Sørensen–Dice) |
| 수치·날짜 | 18 | 문장의 숫자·날짜가 원문에 같은 값으로 있는지 |
| 고유명사 | 12 | 기관·고유명사의 표기가 원문과 같은지 |
| 핵심어 | 12 | 원문에 없는 핵심어가 문장에 섞였는지 |
| 근거 최신성 | 10 | 근거가 답변일보다 365일 넘게 오래됐는지 |
| 추적 정보 | 6 | 근거출처 ID·근거일자·주장ID가 있는지 |

점수는 여덟 신호의 합(100점)입니다. 표본은 가상 기관(한빛기록원)의 가상 답변입니다.

- 손볼 답변: **71.0 C** — 10문장, 지적 12건(높음 4·보통 5·낮음 3), 가장 낮은 문장 78.0
- 갖춘 답변: **100.0 A+** — 10문장, 지적 0건

## 근거

- 「인공지능 발전과 신뢰 기반 조성 등에 관한 기본법」 **제31조**(인공지능 투명성 확보 의무), **제34조제1항제2호**(고영향 AI의 최종결과·주요 기준·학습데이터 개요 설명 방안)
- **NIST AI Risk Management Framework 1.0** — MEASURE: 타당성·신뢰성·추적 가능성
- **ISO/IEC 42001:2023** — AI 시스템의 검증·확인과 문서화된 정보
- **ISO 15489-1:2016** — 기록의 신뢰성(Reliability: 내용이 거래의 완전하고 정확한 표현)

## 쓰는 법

1. 머리글 한 줄과 답변 문장마다 한 줄을 붙여넣습니다(쉼표·탭, 엑셀 복사 모두).
2. 열: `주장ID, 답변문장, 인용, 근거원문, 근거출처, 근거일자, 답변일, 한계표시`
   - 인용은 `[1]`·`S1`, 날짜는 `2026-11-20`, 근거출처는 `S1` 같은 자료 ID.
3. `대조하기`를 누르면 점수·여덟 신호·지적 목록·행별 점수·할 일·보고서가 나옵니다.
4. Markdown·CSV로 내려받거나 인쇄(PDF)할 수 있습니다.

## 무엇을 보지 못하나

글자를 대조합니다. 원문의 뜻을 비틀었는지, 두 근거가 서로 모순인지, 원문 자체가 틀렸는지는 판정하지 못합니다. 조사를 바꾸거나 말을 바꿔 쓴 정당한 요약은 약하게 볼 수 있습니다. 낮은 점수는 “틀렸다”가 아니라 “사람이 다시 보라”는 뜻입니다. 이 페이지는 사실 판정이나 법률 자문이 아닙니다.

## 개발

```bash
python3 scripts/build_dict.py        # data/i18n-ko-en.json
python3 scripts/build_i18n.py data/i18n-ko-en.json i18n.js scripts/i18n.template.js
python3 scripts/make_og.py           # 아이콘 · og.png
python3 scripts/check_dict.py        # KO/EN 사전 커버리지
NODE_OPTIONS="--require ./scripts/local-dns.cjs" npx vitest run --pool=forks
python3 scripts/e2e_check.py         # 화면 실조작
python3 harness/check.py --with-e2e  # H1~H7
```

`index.html` · `assets/groundcheck.js`(엔진) · `assets/app.js`(화면) · `data/samples.js` · `harness/check.py` · `tests/` · `scripts/`.
