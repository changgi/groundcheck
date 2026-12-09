import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseDate, dayDiff, citeKind, dice, supportKind,
  numbersIn, missingNumbers, namesIn, missingNames, contentTokens, missingKeywords,
  rowVerdict, gradeOf, toCsv, AXES, VERSION, RULE_DATE, FRESH_DAYS,
} from "../assets/groundcheck.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const TODAY = "2026-12-09T12:00:00Z";
const run = (t) => analyze(t, { today: TODAY });

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"한빛기록원은 심포지엄을 열었다, 2026",[1],S1', ",")).toEqual(["한빛기록원은 심포지엄을 열었다, 2026", "[1]", "S1"]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("답변문장\t주장ID\n심포지엄을 열었다\tC-01");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].id).toBe("C-01");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("  ").error).toBe("empty");
  });
  it("열 이름이 조금 달라도 찾는다", () => {
    const t = parseTable("문장ID,문장,각주,출처문장,자료ID,출처일자,작성일,표현\nC-01,심포지엄을 열었다,[1],심포지엄을 개최했다,S1,2026-11-21,2026-12-09,단정");
    expect(t.rows[0].id).toBe("C-01");
    expect(t.rows[0].claim).toBe("심포지엄을 열었다");
    expect(t.rows[0].citeRaw).toBe("[1]");
    expect(t.rows[0].source).toBe("심포지엄을 개최했다");
  });
});

describe("문자열 대조", () => {
  it("같은 문장은 1.0", () => {
    expect(dice("심포지엄은 성남에서 열렸다", "심포지엄은 성남에서 열렸다")).toBe(1);
  });
  it("다른 문장은 낮다", () => {
    expect(dice("서울기록원이 학술대회를 후원했다", "심포지엄은 성남에서 열렸다")).toBeLessThan(0.28);
  });
  it("지지 정도를 가른다", () => {
    expect(supportKind(0.8)).toBe("strong");
    expect(supportKind(0.4)).toBe("partial");
    expect(supportKind(0.1)).toBe("weak");
  });
  it("수치를 뽑아 원문과 견준다", () => {
    expect(numbersIn("2026년 11월 27일 320명")).toEqual(["2026", "11", "27", "320"]);
    expect(missingNumbers("참석자는 320명이다", "참석자는 230명이다")).toEqual(["320"]);
    expect(missingNumbers("예산은 30억 원이다", "예산은 30억 원이다")).toEqual([]);
  });
  it("기관명을 뽑아 원문과 견준다", () => {
    expect(namesIn("한빛기록원과 한빛대학교")).toEqual(["한빛기록원", "한빛대학교"]);
    expect(missingNames("국립한빛대학교가 주최했다", "한빛대학교가 주최했다")).toEqual(["국립한빛대학교"]);
  });
  it("핵심어를 뽑고 조사·동사를 건너뛴다", () => {
    const toks = contentTokens("한빛기록원은 심포지엄을 열었다");
    expect(toks).toContain("심포지엄");
    expect(toks).not.toContain("열었다");
    expect(toks).not.toContain("한빛기록원");
    expect(missingKeywords("서울기록원이 학술대회를 후원했다", "심포지엄은 성남에서 열렸다")).toContain("학술대회");
  });
  it("인용 표시를 읽는다", () => {
    expect(citeKind("[1]")).toBe("present");
    expect(citeKind("없음")).toBe("missing");
    expect(citeKind("모름")).toBe("unknown");
  });
  it("날짜를 읽는다", () => {
    expect(parseDate("2026-11-30").toISOString().slice(0, 10)).toBe("2026-11-30");
    expect(parseDate("2026년 11월 30일").toISOString().slice(0, 10)).toBe("2026-11-30");
    expect(parseDate("없음")).toBeNull();
    expect(dayDiff(parseDate("2026-11-30"), parseDate("2026-12-09"))).toBe(9);
  });
});

describe("표본 판정", () => {
  it("손볼 답변은 71.0 C", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.score).toBe(71);
    expect(r.grade).toBe("C");
    expect(r.rows).toHaveLength(10);
    expect(r.findings).toHaveLength(12);
  });
  it("지적을 심각도로 가른다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.stats.highCount).toBe(4);
    expect(r.stats.medCount).toBe(5);
    expect(r.stats.lowCount).toBe(3);
  });
  it("요약 수치", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.stats.cited).toBe(7);
    expect(r.stats.sourced).toBe(9);
    expect(r.stats.strong).toBe(7);
    expect(r.stats.numberIssues).toBe(5);
    expect(r.stats.stale).toBe(2);
  });
  it("가장 낮은 행은 78.0", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.stats.worst.score).toBe(78);
    expect(r.stats.avgRow).toBe(87.2);
  });
  it("축 점수 합이 총점", () => {
    const r = run(SAMPLE_BAD_KO);
    const sum = Object.values(r.axes).reduce((a, b) => a + b, 0);
    expect(Math.round(sum * 10) / 10).toBe(r.score);
  });
  it("갖춘 답변은 100.0 A+", () => {
    const r = run(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings).toHaveLength(0);
    expect(r.band).toBe("ready");
  });
  it("영문 표본도 같은 점수", () => {
    expect(run(SAMPLE_BAD_EN).score).toBe(71);
    expect(run(SAMPLE_CLEAN_EN).score).toBe(100);
  });
  it("축은 여덟이고 100점", () => {
    expect(AXES).toHaveLength(8);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
    expect(FRESH_DAYS).toBe(365);
  });
});

describe("핵심 판정", () => {
  const head = "주장ID,답변문장,인용,근거원문,근거출처,근거일자,답변일,한계표시";
  const one = (line) => run(head + "\n" + line);
  it("원문에 없는 숫자를 잡는다", () => {
    const r = one("C-1,참석자는 320명이다.,[1],참석자는 230명이다.,S1,2026-11-21,2026-12-09,단정");
    expect(r.findings.some((f) => f.code === "number_missing")).toBe(true);
  });
  it("인용이 없으면 cite_missing", () => {
    const r = one("C-1,참석자는 230명이다.,없음,참석자는 230명이다.,S1,2026-11-21,2026-12-09,단정");
    expect(r.findings.some((f) => f.code === "cite_missing")).toBe(true);
  });
  it("근거가 오래되면 source_old", () => {
    const r = one("C-1,참석자는 230명이다.,[1],참석자는 230명이다.,S1,2025-01-01,2026-12-09,단정");
    expect(r.findings.some((f) => f.code === "source_old")).toBe(true);
  });
  it("갖춘 한 행은 지적이 없다", () => {
    const r = one("C-1,참석자는 230명이다.,[1],참석자는 230명이다.,S1,2026-11-21,2026-12-09,단정");
    expect(r.findings).toHaveLength(0);
    expect(r.score).toBe(100);
  });
});

describe("행 판정", () => {
  const base = {
    claim: "참석자는 230명이다.", citeRaw: "[1]", source: "참석자는 230명이다.",
    srcidRaw: "S1", srcdateRaw: "2026-11-21", answdateRaw: "2026-12-09", limitRaw: "단정",
  };
  it("갖춘 행은 ok", () => {
    expect(rowVerdict(base)).toBe("ok");
  });
  it("근거가 없으면 nosource", () => {
    expect(rowVerdict({ ...base, source: "" })).toBe("nosource");
  });
  it("인용이 없으면 nocite", () => {
    expect(rowVerdict({ ...base, citeRaw: "없음" })).toBe("nocite");
  });
  it("수치가 다르면 number", () => {
    expect(rowVerdict({ ...base, claim: "참석자는 320명이다." })).toBe("number");
  });
  it("문장이 비면 noclaim", () => {
    expect(rowVerdict({ ...base, claim: "" })).toBe("noclaim");
  });
});

describe("등급·내보내기", () => {
  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(94.9)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
  });
  it("CSV로 내보낸다", () => {
    const out = toCsv(run(SAMPLE_BAD_KO), "ko");
    const lines = out.trim().split("\n");
    expect(lines).toHaveLength(11);
    expect(lines[0].split(",")[0]).toBe("행");
    expect(lines[1]).toContain("한빛기록원");
  });
  it("영문 CSV 머리글", () => {
    expect(toCsv(run(SAMPLE_BAD_EN), "en").split("\n")[0]).toContain("Claim");
  });
  it("버전과 규칙일을 남긴다", () => {
    expect(VERSION).toBe("1.0.0");
    expect(RULE_DATE).toBe("2026-12-09");
  });
});
