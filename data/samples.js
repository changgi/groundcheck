/* 표본 — 모두 가상 기관(한빛기록원)의 가상 답변·근거 문장입니다. 실존 자료와 관계가 없습니다. */

const BAD_KO = `주장ID,답변문장,인용,근거원문,근거출처,근거일자,답변일,한계표시
C-01,한빛기록원은 2026년 11월 27일 보존복원 심포지엄을 열었다.,[1],한빛기록원은 2026년 11월 20일 보존복원 심포지엄을 개최했다.,S1,2026-11-21,2026-12-09,단정
C-02,심포지엄에는 320명이 참석했다.,[2],심포지엄에는 230명이 참석했다.,S1,2026-11-21,2026-12-09,단정
C-03,원장은 디지털 보존 예산 12억 원을 확대하겠다고 밝혔다.,없음,원장은 디지털 보존 예산을 확대하겠다고 밝혔다.,S2,2026-11-22,2026-12-09,단정
C-04,국립한빛대학교 기록학과가 공동 주최했다.,없음,한빛기록원과 한빛대학교 기록학과가 공동 주최했다.,S2,2026-11-22,2026-12-09,단정
C-05,이 사업은 2027년까지 이어진다.,[4],,S4,,2026-12-09,추정
C-06,관련 예산은 모두 50억 원 규모다.,[5],관련 예산은 30억 원 규모로 편성됐다.,S5,2025-06-01,2026-12-09,단정
C-07,한빛기록원은 세계 최초로 종이 기록물 전부를 완전히 디지털화해 원본을 폐기했다.,[6],한빛기록원은 종이 기록물 목록을 정리했다.,S6,2026-11-23,2026-12-09,단정
C-08,서울기록원이 학술대회를 후원했다.,[7],심포지엄은 성남에서 열렸다.,S7,2026-11-24,2026-12-09,단정
C-09,한빛기록원은 2025년 3월 보존 정책을 발표했다.,모름,한빛기록원은 2025년 3월 보존 정책을 발표했다.,,2025-03-01,2026-12-09,추정
C-03,국립한빛기록원은 2026년 12월 1일 보고서에서 예산을 40억 원으로 늘렸다고 밝혔다.,[10],한빛기록원은 2026년 12월 1일 보고서에서 예산을 30억 원으로 늘렸다고 밝혔다.,S10,2026-12-02,2026-12-09,단정`;

const CLEAN_KO = `주장ID,답변문장,인용,근거원문,근거출처,근거일자,답변일,한계표시
C-01,한빛기록원은 2026년 11월 20일 보존복원 심포지엄을 개최했다.,[1],한빛기록원은 2026년 11월 20일 보존복원 심포지엄을 개최했다.,S1,2026-11-21,2026-12-09,단정
C-02,심포지엄에는 230명이 참석했다.,[1],심포지엄에는 230명이 참석했다.,S1,2026-11-21,2026-12-09,단정
C-03,원장은 디지털 보존 예산을 확대하겠다고 밝혔다.,[2],원장은 디지털 보존 예산을 확대하겠다고 밝혔다.,S2,2026-11-22,2026-12-09,단정
C-04,한빛대학교 기록학과가 공동 주최했다.,[2],한빛기록원과 한빛대학교 기록학과가 공동 주최했다.,S2,2026-11-22,2026-12-09,단정
C-05,관련 예산은 30억 원 규모로 편성됐다.,[3],관련 예산은 30억 원 규모로 편성됐다.,S3,2026-11-23,2026-12-09,단정
C-06,사업은 2027년까지 이어진다.,[3],사업은 2027년까지 이어진다.,S3,2026-11-23,2026-12-09,추정
C-07,한빛기록원은 종이 기록물 디지털화 사업을 진행했다.,[4],한빛기록원은 종이 기록물 디지털화 사업을 진행했다.,S4,2026-11-24,2026-12-09,단정
C-08,심포지엄은 성남에서 열렸다.,[4],심포지엄은 성남에서 열렸다.,S4,2026-11-24,2026-12-09,단정
C-09,한빛기록원은 2026년 3월 보존 정책을 발표했다.,[5],한빛기록원은 2026년 3월 보존 정책을 발표했다.,S5,2026-03-02,2026-12-09,추정
C-10,한빛기록원은 2026년 12월 1일 보고서에서 예산을 30억 원으로 늘렸다고 밝혔다.,[6],한빛기록원은 2026년 12월 1일 보고서에서 예산을 30억 원으로 늘렸다고 밝혔다.,S6,2026-12-02,2026-12-09,단정`;

const BAD_EN = `ClaimID,Claim,Citation,Source text,Source ID,Source date,Answer date,Hedge
C-01,Hanbit Archives held the preservation symposium on 27 November 2026.,[1],Hanbit Archives held the preservation symposium on 20 November 2026.,S1,2026-11-21,2026-12-09,certain
C-02,320 people attended the symposium.,[2],230 people attended the symposium.,S1,2026-11-21,2026-12-09,certain
C-03,The director said the digital preservation budget would grow by KRW 1.2bn.,none,The director said the digital preservation budget would grow.,S2,2026-11-22,2026-12-09,certain
C-04,National Hanbit University jointly hosted it.,none,Hanbit Archives and Hanbit University jointly hosted it.,S2,2026-11-22,2026-12-09,certain
C-05,The project runs until 2027.,[4],,S4,,2026-12-09,estimate
C-06,The budget is KRW 5bn altogether.,[5],The budget was set at KRW 3bn.,S5,2025-06-01,2026-12-09,certain
C-07,Hanbit Archives was the first in the world to digitise all paper records completely and destroy the originals.,[6],Hanbit Archives keeps records.,S6,2026-11-23,2026-12-09,certain
C-08,Seoul Archives sponsored the conference.,[7],The symposium was held in Seongnam.,S7,2026-11-24,2026-12-09,certain
C-09,Hanbit Archives announced a preservation policy in March 2025.,unknown,Hanbit Archives announced a preservation policy in March 2025.,,2025-03-01,2026-12-09,estimate
C-03,National Hanbit Archives said in its 1 December 2026 report that the budget rose to KRW 4bn.,[10],Hanbit Archives said in its 1 December 2026 report that the budget rose to KRW 3bn.,S10,2026-12-02,2026-12-09,certain`;

const CLEAN_EN = `ClaimID,Claim,Citation,Source text,Source ID,Source date,Answer date,Hedge
C-01,Hanbit Archives held the preservation symposium on 20 November 2026.,[1],Hanbit Archives held the preservation symposium on 20 November 2026.,S1,2026-11-21,2026-12-09,certain
C-02,230 people attended the symposium.,[1],230 people attended the symposium.,S1,2026-11-21,2026-12-09,certain
C-03,The director said the digital preservation budget would grow.,[2],The director said the digital preservation budget would grow.,S2,2026-11-22,2026-12-09,certain
C-04,Hanbit University jointly hosted it.,[2],Hanbit Archives and Hanbit University jointly hosted it.,S2,2026-11-22,2026-12-09,certain
C-05,The budget was set at KRW 3bn.,[3],The budget was set at KRW 3bn.,S3,2026-11-23,2026-12-09,certain
C-06,The project runs until 2027.,[3],The project runs until 2027.,S3,2026-11-23,2026-12-09,estimate
C-07,Hanbit Archives ran a project to digitise paper records.,[4],Hanbit Archives ran a project to digitise paper records.,S4,2026-11-24,2026-12-09,certain
C-08,The symposium was held in Seongnam.,[4],The symposium was held in Seongnam.,S4,2026-11-24,2026-12-09,certain
C-09,Hanbit Archives announced a preservation policy in March 2026.,[5],Hanbit Archives announced a preservation policy in March 2026.,S5,2026-03-02,2026-12-09,estimate
C-10,Hanbit Archives said in its 1 December 2026 report that the budget rose to KRW 3bn.,[6],Hanbit Archives said in its 1 December 2026 report that the budget rose to KRW 3bn.,S6,2026-12-02,2026-12-09,certain`;

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}
