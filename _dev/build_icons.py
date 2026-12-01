#!/usr/bin/env python3
"""Turn the ASCII art in _dev/icons.txt into _data/icons.yml.

Each icon becomes one SVG path made of 1 x 1 squares (merged into
horizontal runs), which the site draws with `shape-rendering: crispEdges`
so the pixels stay sharp at any size.

Usage:  python3 _dev/build_icons.py [--sheet preview.html]
"""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "_dev" / "icons.txt"
OUT = ROOT / "_data" / "icons.yml"


def parse(text):
    icons, name, rows = {}, None, []

    def flush():
        if name is None:
            return
        if not rows:
            sys.exit(f"icon '{name}' has no rows")
        width = len(rows[0])
        for i, row in enumerate(rows):
            if len(row) != width:
                sys.exit(f"icon '{name}': row {i} is {len(row)} wide, expected {width}")
            if set(row) - {"#", "."}:
                sys.exit(f"icon '{name}': row {i} has characters other than '#' and '.'")
        if name in icons:
            sys.exit(f"icon '{name}' is defined twice")
        icons[name] = list(rows)

    for raw in text.splitlines():
        line = raw.strip()
        if line.startswith("=="):
            flush()
            name, rows = line[2:].strip(), []
        elif name is None or not line:
            continue  # header comments and blank lines
        else:
            rows.append(line)
    flush()
    return icons


def to_path(rows):
    parts = []
    for y, row in enumerate(rows):
        x = 0
        while x < len(row):
            if row[x] == "#":
                start = x
                while x < len(row) and row[x] == "#":
                    x += 1
                run = x - start
                parts.append(f"M{start} {y}h{run}v1h-{run}z")
            else:
                x += 1
    return "".join(parts)


def main():
    icons = parse(SRC.read_text(encoding="utf-8"))
    lines = [
        "# GENERATED FILE. Do not edit by hand.",
        "# Source: _dev/icons.txt   Rebuild: python3 _dev/build_icons.py",
    ]
    for name, rows in icons.items():
        lines += [
            f"{name}:",
            f"  w: {len(rows[0])}",
            f"  h: {len(rows)}",
            f'  d: "{to_path(rows)}"',
        ]
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"wrote {OUT.relative_to(ROOT)} ({len(icons)} icons)")

    if "--sheet" in sys.argv:
        sheet = Path(sys.argv[sys.argv.index("--sheet") + 1])
        cells = []
        for name, rows in icons.items():
            w, h = len(rows[0]), len(rows)
            svg = (
                f'<svg viewBox="0 0 {w} {h}" shape-rendering="crispEdges">'
                f'<path d="{to_path(rows)}"/></svg>'
            )
            cells.append(
                f'<div class="c"><div class="t">{svg}</div>'
                f'<div class="s">{svg}</div><div class="x">{svg}</div><code>{name}</code></div>'
            )
        sheet.write_text(
            "<!doctype html><meta charset=utf-8><style>"
            "body{background:#faf9f5;color:#141413;font:12px monospace;margin:24px;"
            "display:grid;grid-template-columns:repeat(7,1fr);gap:22px 14px}"
            ".c{display:flex;flex-direction:column;align-items:flex-start;gap:10px}"
            ".t{background:#c15f3c;padding:12px;line-height:0}.t svg{width:96px;height:96px;fill:#faf9f5}"
            ".s{line-height:0}.s svg{width:32px;height:32px;fill:#7b7a72}"
            ".x{line-height:0;background:#141413;padding:8px}.x svg{width:32px;height:32px;fill:#87867f}"
            "</style>" + "".join(cells),
            encoding="utf-8",
        )
        print(f"wrote preview sheet {sheet}")


if __name__ == "__main__":
    main()
