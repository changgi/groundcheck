#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Groundcheck 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (246, 243, 234)
CARD = (255, 253, 247)
INK = (27, 33, 26)
INK2 = (43, 51, 42)
MUT = (76, 84, 72)
FAINT = (95, 90, 74)
RULE = (216, 210, 194)
NAVY = (35, 75, 57)
SIGNAL = (138, 100, 16)
GREEN = (28, 92, 70)
TRACK = (228, 223, 210)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Groundcheck">\n'
    '<rect width="64" height="64" rx="13" fill="#234b39"/>\n'
    '<path d="M15 19h24M15 27h18M15 35h12" stroke="#f3efe2" stroke-width="3" stroke-linecap="round"/>\n'
    '<circle cx="39" cy="39" r="9" fill="#234b39" stroke="#e3c778" stroke-width="3"/>\n'
    '<path d="M45.5 45.5l6 6" stroke="#e3c778" stroke-width="3" stroke-linecap="round"/>\n'
    '<path d="M35 39l3 3 6-6" stroke="#e3c778" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>\n'
    '</svg>\n'
)


def mark(d, s, cx, cy, stroke, width):
    """문장 줄 셋과 돋보기 — s 배율, (cx, cy) 중심."""
    for dy, ln in ((-11, 22), (-4, 16), (3, 10)):
        d.line([cx - 15 * s, cy + dy * s, cx - 15 * s + ln * s, cy + dy * s], fill=stroke, width=max(1, int(width)))
    d.ellipse([cx + 2 * s, cy + 1 * s, cx + 15 * s, cy + 14 * s], outline=stroke, width=max(1, int(width)))
    d.line([cx + 13 * s, cy + 12 * s, cx + 18 * s, cy + 17 * s], fill=stroke, width=max(1, int(width)))


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        w = max(1, int(3 * s))
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        mark(d, s, 32 * s, 31 * s, (243, 239, 226), w)
        d.line([35 * s, 37 * s, 38 * s, 40 * s], fill=(227, 199, 120), width=w)
        d.line([38 * s, 40 * s, 44 * s, 33 * s], fill=(227, 199, 120), width=w)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 223), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 223), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    mark(d, 1.8, 91, 80, (243, 239, 226), 3)
    d.line([95, 91, 98, 94], fill=(227, 199, 120), width=3)
    d.line([98, 94, 104, 87], fill=(227, 199, 120), width=3)
    d.text((136, 50), "Groundcheck", font=serif_b(40), fill=INK)
    d.text((138, 106), "AI 답변 근거 대조 · answer grounding", font=sans(17), fill=MUT)

    d.text((64, 168), "이 답변은", font=serif_b(52), fill=INK)
    d.text((64, 234), "무엇을 근거로 했나", font=serif_b(52), fill=INK)
    d.text((64, 330), "인용·원문·수치·고유명사·핵심어를", font=sans(22), fill=INK2)
    d.text((64, 366), "여덟 신호로 대조하고, 다시 볼 문장을 짚습니다.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 128, 1142, 512], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 152), "표본 · 한빛기록원 2026년", font=sans_b(19), fill=INK)
    d.rounded_rectangle([770, 188, 846, 266], radius=12, fill=(251, 243, 220), outline=SIGNAL, width=2)
    d.text((794, 206), "C", font=serif_b(40), fill=SIGNAL)
    d.text((866, 196), "71.0", font=serif_b(50), fill=NAVY)
    d.text((1004, 224), "/ 100", font=mono(21), fill=FAINT)

    bars = [(1, 0.93, "mid"), (2, 0.93, "mid"), (3, 0.85, "mid"), (4, 0.87, "mid"),
            (5, 0.78, "bad"), (6, 0.84, "mid"), (7, 0.91, "mid"), (8, 0.83, "mid"),
            (9, 0.90, "ok"), (10, 0.88, "mid")]
    y = 300
    for num, ratio, kind in bars:
        d.text((770, y - 1), f"{num:02d}", font=mono(13), fill=MUT)
        L, R = 806, 1108
        d.rounded_rectangle([L, y, R, y + 8], radius=4, fill=TRACK)
        col = SIGNAL if kind == "bad" else GREEN
        d.rounded_rectangle([L, y, L + int((R - L) * min(1, ratio)), y + 8], radius=4, fill=col)
        y += 17
    d.text((770, 486), "인용 7/10 · 근거 9/10 · 지적 12건", font=sans(15), fill=MUT)
    d.text((64, 536), "changgi.github.io/groundcheck · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
