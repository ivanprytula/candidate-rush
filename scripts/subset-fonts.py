#!/usr/bin/env python3
"""Subset the self-hosted fonts to the glyphs the game actually uses.

The woff2 files in public/fonts/ are subsets, not full font families. If you
add content with new characters (accents, symbols, emoji), rerun this script
so those glyphs stay available instead of falling back to a system font.

Requirements:
    python3 -m venv .venv && .venv/bin/pip install fonttools brotli

Usage (from the project root):
    .venv/bin/python scripts/subset-fonts.py

Characters are collected from src/**/*.ts, src/**/*.css and index.html, plus
printable ASCII and a small safety margin of typographic characters.
"""

from __future__ import annotations

import argparse
import pathlib
import subprocess
import sys

SAFETY_CHARS = "…×→←↑↓•–—‘’“”éèêëüöäñç°±©®™✓★♥€£"


def collect_codepoints(root: pathlib.Path) -> list[int]:
    chars = {chr(c) for c in range(0x20, 0x7F)} | set(SAFETY_CHARS)
    sources = (
        list((root / "src").rglob("*.ts"))
        + list((root / "src").rglob("*.css"))
        + [root / "index.html"]
    )
    for path in sources:
        chars.update(path.read_text(encoding="utf-8"))
    return sorted({ord(c) for c in chars if ord(c) >= 0x20})


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", default=".", type=pathlib.Path)
    parser.add_argument("--font-dir", default="public/fonts", type=pathlib.Path)
    args = parser.parse_args()

    root = args.root.resolve()
    font_dir = (root / args.font_dir).resolve()
    codepoints = collect_codepoints(root)
    unicodes = ",".join(f"U+{cp:04X}" for cp in codepoints)
    print(f"{len(codepoints)} codepoints collected")

    for font in sorted(font_dir.glob("*.woff2")):
        before = font.stat().st_size
        subprocess.run(
            [
                sys.executable,
                "-m",
                "fontTools.subset",
                str(font),
                f"--output-file={font}",
                "--flavor=woff2",
                f"--unicodes={unicodes}",
                "--layout-features=*",
                "--ignore-missing-unicodes",
            ],
            check=True,
        )
        print(f"{font.name}: {before} -> {font.stat().st_size} bytes")

    print("Done. Rebuild with `npm run build`.")


if __name__ == "__main__":
    main()
