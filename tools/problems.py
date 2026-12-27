"""Reads content/problems/NN.txt (see the format below) and tests it.

    @ title | level 1-3 | book chapter, book chapter, ...
    statement (Markdown), one or more lines
    ? hint
    = number | what the number is | relative tolerance        (optional: the reader can check an answer)
    > equation :: explanation                                 (one line of the solution)
    ~ python with asserts through near(a, b, tol)             (not shown; run by tools/check_problems.py)
"""
from __future__ import annotations
from pathlib import Path


def load(folder: Path) -> dict[int, list[dict]]:
    out: dict[int, list[dict]] = {}
    for f in sorted(folder.glob("[0-9][0-9].txt")):
        num, cur = int(f.stem), None
        out[num] = []
        for ln, raw in enumerate(f.read_text().splitlines(), 1):
            k, v = raw[:2], raw[2:].strip()
            if k == "@ ":
                t, lev, books = [x.strip() for x in v.split("|")]
                cur = {"title": t, "level": int(lev), "books": [tuple(b.split()) for b in books.split(",") if b.strip()], "text": [],
                       "hint": "", "num": None, "steps": [], "check": "", "id": f"p{num}-{len(out[num]) + 1}", "no": f"{num}.{len(out[num]) + 1}"}
                out[num].append(cur)
            elif k == "? ":
                cur["hint"] = v
            elif k == "= ":
                a, rest = v.split("|", 1)
                lab, tol = [x.strip() for x in rest.rsplit("|", 1)]
                cur["num"] = (float(a), lab, float(tol))
            elif k == "> ":
                a, sep, b = (" " + v).partition(" :: ")
                if v.startswith(":: "):
                    a, b = "", v[3:]
                cur["steps"].append((a.strip(), b.strip()))
            elif k == "~ ":
                cur["check"] += v + "\n"
            elif raw.strip():
                if cur is None or cur["steps"]:
                    raise SyntaxError(f"{f.name}:{ln}: unexpected line: {raw[:60]}")
                cur["text"].append(raw)
        for p in out[num]:
            if not p["steps"] or not p["text"]:
                raise SyntaxError(f"{f.name}: {p['no']} is incomplete")
    return out
