#!/usr/bin/env python3
"""Static-site builder for the Quantum Mechanics Mastery course.

Reads content/NN-slug.md and produces a self-contained website in docs/ (GitHub Pages).

Custom syntax on top of Markdown
--------------------------------
Math        $...$ inline and $$...$$ display (KaTeX, rendered at build time; macros in tools/katex_render.js)
Code fences
    ```python          runnable Python (Pyodide in the browser, NumPy + the course library qm.py)
    ```python norun    display only
    ```text / bash …   display only
Blocks
    :::quiz single|multi       - [ ] wrong / - [x] right / > explanation
    :::answer [summary]        collapsible full solution
    :::note|warn|deep|tip [title]
    :::exercise Title          prompt, ```python starter, ```python solution, ```python tests, then the walkthrough
    :::widget name [args]      a topic widget from assets/widgets.js
    :::figure [caption]        raw SVG/HTML figure
    :::start | :::hint | :::merge | :::books   beginner card, hint, ten-book comparison, further reading
"""
from __future__ import annotations

import hashlib
import html
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from problems import load as load_problems  # noqa: E402

import markdown
from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import TextLexer, get_lexer_by_name

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
ASSETS = ROOT / "assets"
OUT = ROOT / "docs"
TOOLS = ROOT / "tools"
NODE = shutil.which("node") or "/opt/node22/bin/node"


def _asset_version() -> str:
    h = hashlib.sha1()
    for f in sorted(list(ASSETS.glob("*")) + list(CONTENT.glob("*.md")) + list(CONTENT.glob("*.json")) + [Path(__file__)]):
        if f.is_file():
            h.update(f.read_bytes())
    return h.hexdigest()[:10]


ASSET_VER = _asset_version()
SITE_TITLE = "Quantum Mechanics Mastery"
SITE_TAGLINE = ("Learn quantum mechanics from the first experiment to atoms, solids, light and quantum information, "
                "with sixteen standard books merged into one path and every idea computed in running code")
MD_EXT = ["tables", "sane_lists", "attr_list", "md_in_html"]
esc = html.escape
BOOKS: dict = json.loads((CONTENT / "_books.json").read_text())
CHAPTERS: dict = json.loads((CONTENT / "_tenbooks.json").read_text())   # book -> [[chapter, title], ...]
SHORT = {k: b["short"] for k, b in BOOKS.items() if k in CHAPTERS}


def load_map() -> dict:
    """Collect the chapter map from the :::merge blocks: "key 4:8.1,8.2; 5:11.1 | what it adds".
    Every chapter of every book must be mapped to at least one section, or the build stops."""
    found: dict = {k: {c[0]: [] for c in chs} for k, chs in CHAPTERS.items()}
    for f in sorted(CONTENT.glob("[0-9][0-9]-*.md")):
        for block in re.findall(r"^:::merge\n(.*?)^:::$", f.read_text(), re.S | re.M):
            for l in block.splitlines():
                if "|" not in l or l.startswith(("all:", "differ:")):
                    continue
                key, _, refs = l.split("|", 1)[0].strip().partition(" ")
                for part in refs.split(";"):
                    ch, _, secs = part.strip().partition(":")
                    if key not in found or ch not in found[key]:
                        raise SystemExit(f"BUILD ERROR: {f.stem}: unknown book chapter {key} {ch}")
                    found[key][ch] += [x.strip() for x in secs.split(",") if x.strip()]
    if len(sys.argv) < 2:
        missing = [f"{k} {c}" for k, d in found.items() for c, v in d.items() if not v]
        if missing:
            raise SystemExit("BUILD ERROR: chapters mapped to no section: " + ", ".join(missing))
    return {k: [[c, t, " ".join(found[k][c])] for c, t in chs if found[k][c]] for k, chs in CHAPTERS.items()}


TEN: dict = load_map()
READING: list = []          # (module id, book key, where, why), filled while rendering


def load_glossary() -> list[dict]:
    """content/_glossary.md: one entry per line, "term, alias, alias :: definition"."""
    out = []
    for line in (CONTENT / "_glossary.md").read_text().splitlines():
        if " :: " not in line or line.startswith("#"):
            continue
        names, d = line.split(" :: ", 1)
        names = [n.strip() for n in names.split(",") if n.strip()]
        out.append({"id": re.sub(r"[^a-z0-9]+", "-", names[0].lower()).strip("-"), "names": names, "def": d.strip()})
    return out


GLOSSARY = load_glossary()
GLOSS_BY_NAME = {n.lower(): g for g in GLOSSARY for n in g["names"]}
ALL_EXERCISES: list = []


def parse_frontmatter(text: str) -> tuple[dict, str]:
    meta: dict = {}
    if text.startswith("---"):
        _, fm, body = text.split("---", 2)
        for line in fm.strip().splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                v = v.strip()
                if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
                    v = v[1:-1]
                meta[k.strip()] = v
        return meta, body
    return meta, text


def slugify(s: str) -> str:
    s = re.sub(r"<[^>]+>", "", s)
    s = re.sub(r"[^\w\s.-]", "", s).strip().lower()
    return re.sub(r"[\s.]+", "-", s)


def kv_args(s: str) -> dict:
    return {k: v for k, v in re.findall(r"(\w+)=(\S+)", s)}


# --------------------------------------------------------------------------- math (KaTeX at build time)
def feyn_svg(lines: list[str], where: str) -> str:
    """Feynman diagrams from a small language. One element per line, coordinates in units of 40 pixels:
    g x1 y1 x2 y2 [bend] [label]   fermion line with an arrow      G  the same, drawn double (dressed)
    w x1 y1 x2 y2 [bend] [label]   wavy interaction line           W  the same, drawn double (screened)
    p x1 y1 x2 y2 [bend] [label]   phonon (dash-dot)               d  dashed line (impurity average)
    o x y [r] [label]   blob       . x y   vertex dot              x x y   impurity cross      t x y text"""
    import math
    U, out, xs, ys = 40, [], [], []
    def path(x1, y1, x2, y2, bend, n=60):
        mx, my, dx, dy = (x1 + x2) / 2, (y1 + y2) / 2, x2 - x1, y2 - y1
        L = math.hypot(dx, dy) or 1
        if abs(dx) + abs(dy) < 1e-9:                               # a loop above (bend > 0) or below the point
            r = abs(bend) or 0.6
            s = -1 if bend >= 0 else 1
            return [(x1 + r * math.sin(2 * math.pi * k / n), y1 + s * r * (1 - math.cos(2 * math.pi * k / n))) for k in range(n + 1)]
        cx, cy = mx + 2 * bend * dy / L, my - 2 * bend * dx / L
        return [((1-u)**2*x1 + 2*u*(1-u)*cx + u*u*x2, (1-u)**2*y1 + 2*u*(1-u)*cy + u*u*y2) for u in (k / n for k in range(n + 1))]
    def poly(P, extra=""):
        xs.extend(p[0] for p in P); ys.extend(p[1] for p in P)
        return f'<polyline points="{" ".join(f"{a*U:.1f},{b*U:.1f}" for a, b in P)}" fill="none" stroke="currentColor" stroke-width="2" {extra}/>'
    def shift(P, d):
        Q = []
        for k in range(len(P)):
            a, b = P[max(0, k - 1)], P[min(len(P) - 1, k + 1)]
            L = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
            Q.append((P[k][0] - d * (b[1] - a[1]) / L, P[k][1] + d * (b[0] - a[0]) / L))
        return Q
    def wave(P, amp=0.085):
        s, S = 0.0, [0.0]
        for a, b in zip(P, P[1:]):
            s += math.hypot(b[0] - a[0], b[1] - a[1]); S.append(s)
        m = max(3, round(s / 0.24)); fine = []
        N = 14 * m
        for k in range(N + 1):
            q = s * k / N
            i = max(0, min(len(S) - 2, next((j for j, v in enumerate(S) if v > q), len(S)) - 1))
            f = (q - S[i]) / ((S[i + 1] - S[i]) or 1)
            a, b = P[i], P[i + 1]; L = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
            z = amp * math.sin(2 * math.pi * m * k / N)
            fine.append((a[0] + f * (b[0] - a[0]) - z * (b[1] - a[1]) / L, a[1] + f * (b[1] - a[1]) + z * (b[0] - a[0]) / L))
        return fine
    text = lambda x, y, s: f'<text x="{x*U:.1f}" y="{y*U+5:.1f}" text-anchor="middle" font-size="15" fill="currentColor" font-style="italic">{esc(s)}</text>'
    for l in lines:
        if not l.strip():
            continue
        c, *a = l.split()
        if c in "gGwWpd":
            x1, y1, x2, y2 = map(float, a[:4]); rest = a[4:]
            bend = float(rest.pop(0)) if rest and re.match(r"^-?[\d.]+$", rest[0]) else 0.0
            P = path(x1, y1, x2, y2, bend)
            if c in "gG":
                out += [poly(P)] if c == "g" else [poly(shift(P, 0.045)), poly(shift(P, -0.045))]
                i = len(P) // 2; (ax, ay), (bx, by) = P[i - 2], P[i + 2]
                an, (mx, my) = math.degrees(math.atan2(by - ay, bx - ax)), P[i]
                out.append(f'<path d="M7,0 L-6,-5.5 L-6,5.5 Z" fill="currentColor" transform="translate({mx*U:.1f},{my*U:.1f}) rotate({an:.1f})"/>')
            elif c in "wW":
                out += [poly(wave(P))] if c == "w" else [poly(wave(shift(P, 0.06))), poly(wave(shift(P, -0.06)))]
            else:
                out.append(poly(P, 'stroke-dasharray="' + ("9 4 2 4" if c == "p" else "6 5") + '"'))
            if rest:
                i = len(P) // 2; (ax, ay), (bx, by) = P[i - 2], P[i + 2]; L = math.hypot(bx - ax, by - ay) or 1
                s = 1 if bend >= 0 else -1
                X, Y = P[i][0] + s * 0.42 * (by - ay) / L, P[i][1] - s * 0.42 * (bx - ax) / L
                out.append(text(X, Y, " ".join(rest))); xs.append(X); ys += [Y - .3, Y + .2]
        elif c == "o":
            x, y = float(a[0]), float(a[1]); r = float(a[2]) if len(a) > 2 else 0.45
            out.append(f'<circle cx="{x*U:.1f}" cy="{y*U:.1f}" r="{r*U:.1f}" fill="var(--card)" stroke="currentColor" stroke-width="2"/>')
            xs += [x - r, x + r]; ys += [y - r, y + r]
            if len(a) > 3:
                out.append(text(x, y, " ".join(a[3:])))
        elif c == ".":
            out.append(f'<circle cx="{float(a[0])*U:.1f}" cy="{float(a[1])*U:.1f}" r="4" fill="currentColor"/>')
        elif c == "x":
            x, y = float(a[0]) * U, float(a[1]) * U
            out.append(f'<path d="M{x-6:.1f},{y-6:.1f} L{x+6:.1f},{y+6:.1f} M{x-6:.1f},{y+6:.1f} L{x+6:.1f},{y-6:.1f}" stroke="currentColor" stroke-width="2.4"/>')
            xs.append(float(a[0])); ys.append(float(a[1]) - .15)
        elif c == "t":
            x, y = float(a[0]), float(a[1]); s = " ".join(a[2:])
            out.append(text(x, y, s)); w = 0.11 * len(s); xs += [x - w, x + w]; ys += [y - .2, y + .25]
        else:
            raise SyntaxError(f"{where}: unknown diagram element: {l}")
    x0, x1, y0, y1 = min(xs) - .3, max(xs) + .3, min(ys) - .3, max(ys) + .3
    return (f'<svg viewBox="{x0*U:.0f} {y0*U:.0f} {(x1-x0)*U:.0f} {(y1-y0)*U:.0f}" width="{(x1-x0)*U:.0f}" style="max-width:100%;height:auto" '
            f'xmlns="http://www.w3.org/2000/svg" role="img">{"".join(out)}</svg>')


class Math:
    CACHE_FILE = TOOLS / ".katex-cache.json"

    def __init__(self):
        try:
            self.cache = json.loads(self.CACHE_FILE.read_text())
        except Exception:
            self.cache = {}
        self.items: list[tuple[str, bool]] = []

    def key(self, i: int) -> str:
        return f"MATHX{i:06d}X"

    def extract(self, text: str) -> str:
        """Replace $$…$$ and $…$ outside code fences with placeholders."""
        parts = re.split(r"(^```.*?^```[ \t]*$)", text, flags=re.M | re.S)
        out = []
        for k, part in enumerate(parts):
            if k % 2:
                out.append(part)
                continue
            # inline code spans keep their dollars
            segs = re.split(r"(`[^`\n]+`)", part)
            for j, seg in enumerate(segs):
                if j % 2:
                    out.append(seg)
                    continue
                seg = re.sub(r"\$\$(.+?)\$\$", lambda m: self._add(m.group(1), True), seg, flags=re.S)
                seg = re.sub(r"(?<![\\$\w])\$(?!\s)([^$\n]+?)(?<![\s\\])\$(?![\w$])", lambda m: self._add(m.group(1), False), seg)
                out.append(seg.replace("\\$", "$"))
        return "".join(out)

    def _add(self, tex: str, display: bool) -> str:
        self.items.append((tex.strip(), display))
        k = self.key(len(self.items) - 1)
        return f"\n\n{k}\n\n" if display else k

    def render_all(self) -> dict:
        todo = [(t, d) for t, d in set(self.items) if f"{int(d)}{t}" not in self.cache]
        if todo:
            res = subprocess.run([NODE, str(TOOLS / "katex_render.js")], input=json.dumps([{"t": t, "d": d} for t, d in todo]),
                                 capture_output=True, text=True, check=True)
            for (t, d), h in zip(todo, json.loads(res.stdout)):
                if isinstance(h, dict):
                    raise SyntaxError(f"KaTeX error in ${t}$: {h['err']}")
                self.cache[f"{int(d)}{t}"] = h
            self.CACHE_FILE.write_text(json.dumps(self.cache))
        return {self.key(i): self.cache[f"{int(d)}{t}"] for i, (t, d) in enumerate(self.items)}


MATH = Math()


def fill_math(s: str, table: dict) -> str:
    s = re.sub(r"<p>(MATHX\d{6}X)</p>", lambda m: f'<div class="math-display">{table[m.group(1)]}</div>', s)
    return re.sub(r"MATHX\d{6}X", lambda m: table[m.group(0)], s)


def md_inline(s: str) -> str:
    out = markdown.markdown(s, extensions=MD_EXT)
    if out.startswith("<p>") and out.endswith("</p>") and out.count("<p>") == 1:
        out = out[3:-4]
    return out


# --------------------------------------------------------------------------- renderer
class Renderer:
    def __init__(self, module_id: str):
        self.module_id = module_id
        self.placeholders: dict[str, str] = {}
        self.quiz_count = 0
        self.code_count = 0
        self.quizzes: list[dict] = []
        self.exercises: list[str] = []
        self.n_widgets = 0
        self.current_concept = ""

    def ph(self, html_str: str) -> str:
        key = f"PHX{len(self.placeholders):05d}X"
        self.placeholders[key] = html_str
        return f"\n\n{key}\n\n"

    def render(self, body: str) -> str:
        text = self.process(MATH.extract(body).splitlines())
        out = markdown.markdown(text, extensions=MD_EXT)
        for _ in range(8):
            changed = False
            for k, v in self.placeholders.items():
                if k in out:
                    out = out.replace(f"<p>{k}</p>", v).replace(k, v)
                    changed = True
            if not changed:
                break
        return out

    def process(self, lines: list[str]) -> str:
        out: list[str] = []
        i = 0
        while i < len(lines):
            line = lines[i]
            m = re.match(r"^##\s+(.*)$", line)
            if m:
                self.current_concept = m.group(1).strip()
            fm = re.match(r"^```(\w+)?\s*(\w+)?\s*$", line)
            if fm:
                lang, mode = fm.group(1) or "text", fm.group(2) or ""
                j = i + 1
                code_lines = []
                while j < len(lines) and not lines[j].startswith("```"):
                    code_lines.append(lines[j])
                    j += 1
                i = j + 1
                out.append(self.ph(self.code_block("\n".join(code_lines), lang, mode)))
                continue
            bm = re.match(r"^:::(\w+)\s*(.*)$", line)
            if bm:
                kind, arg = bm.group(1), bm.group(2).strip()
                depth, j, inner, in_code = 1, i + 1, [], False
                while j < len(lines):
                    l2 = lines[j]
                    if l2.startswith("```"):
                        in_code = not in_code
                    elif not in_code:
                        if re.match(r"^:::\w+", l2):
                            depth += 1
                        elif l2.strip() == ":::":
                            depth -= 1
                            if depth == 0:
                                break
                    inner.append(l2)
                    j += 1
                if depth != 0:
                    raise SyntaxError(f"{self.module_id}: unclosed :::{kind} at line {i + 1}")
                out.append(self.ph(self.block(kind, arg, inner)))
                i = j + 1
                continue
            out.append(line)
            i += 1
        return "\n".join(out)

    def sub_render(self, lines: list[str]) -> str:
        return markdown.markdown(self.process(lines), extensions=MD_EXT)

    def code_block(self, code: str, lang: str, mode: str) -> str:
        self.code_count += 1
        lex = {"python": "python", "text": "text", "bash": "bash", "qasm": "text", "json": "json", "c": "c", "cpp": "cpp", "julia": "julia"}.get(lang, lang)
        try:
            lexer = get_lexer_by_name(lex)
        except Exception:
            lexer = TextLexer()
        hl = highlight(code, lexer, HtmlFormatter(nowrap=True)).replace('<span class="err">', "<span>")
        body = "".join(f'<span class="ln">{l}\n</span>' for l in hl.rstrip("\n").split("\n"))
        runnable = lang == "python" and mode in ("", "error")
        label = {"python": "Python", "text": "Output", "bash": "Shell", "qasm": "OpenQASM 2.0", "json": "JSON", "c": "C", "cpp": "C++"}.get(lang, lang)
        if lang == "python" and mode == "norun":
            label += " · display only" if "qiskit" not in code and "cirq" not in code and "pennylane" not in code else " · run it on your own computer"
        if mode == "error":
            label += " · raises an error on purpose"
        return (f'<div class="code{" runnable" if runnable else ""}" data-lang="{lang}" data-mode="{mode}">'
                f'<div class="code-head"><span class="code-label">{label}</span><span class="code-actions"></span></div>'
                f'<pre><code>{body}</code></pre><textarea class="raw" hidden>{esc(code)}</textarea></div>')

    def block(self, kind: str, arg: str, inner: list[str]) -> str:
        if kind == "quiz":
            return self.quiz(arg or "single", inner)
        if kind == "exercise":
            return self.exercise(arg, inner)
        if kind == "answer":
            summary = esc(arg) if arg else "Show the full answer (line by line)"
            return (f'<details class="answer"><summary>{summary}</summary>'
                    f'<div class="answer-body">{self.sub_render(inner)}</div></details>')
        if kind in ("note", "warn", "deep", "tip"):
            titles = {"note": "Note", "warn": "Watch out", "deep": "Going deeper", "tip": "Pro tip"}
            return (f'<aside class="callout {kind}"><div class="callout-title">{md_inline(arg) if arg else titles[kind]}</div>'
                    f'{self.sub_render(inner)}</aside>')
        if kind == "start":
            return self.start_card(inner)
        if kind == "books":
            return self.books(inner)
        if kind == "merge":
            return self.merge(inner)
        if kind == "hint":
            return (f'<details class="hintbox"><summary>Need a hint?</summary>'
                    f'<div>{self.sub_render(inner)}</div></details>')
        if kind == "figure":
            return f'<figure class="diagram custom"><div class="svgbox">{chr(10).join(inner)}</div>' + (
                f"<figcaption>{md_inline(arg)}</figcaption>" if arg else "") + "</figure>"
        if kind == "feyn":
            return f'<figure class="diagram feyn"><div class="svgbox">{feyn_svg(inner, self.module_id)}</div>' + (
                f"<figcaption>{md_inline(arg)}</figcaption>" if arg else "") + "</figure>"
        if kind == "widget":
            self.n_widgets += 1
            parts = arg.split(None, 1)
            return (f'<div class="widget" data-widget="{esc(parts[0])}" data-args="{esc(parts[1] if len(parts) > 1 else "")}">'
                    f'<div class="widget-loading muted">Loading interactive widget…</div></div>')
        raise SyntaxError(f"{self.module_id}: unknown block :::{kind}")

    def start_card(self, lines: list[str]) -> str:
        plain, can, words = [], [], []
        for l in lines:
            k, _, v = l.partition(":")
            if k == "plain":
                plain.append(v.strip())
            elif k == "can":
                can.append(v.strip())
            elif k == "words":
                words += [w.strip() for w in v.split(",") if w.strip()]
            elif l.strip():
                raise SyntaxError(f"{self.module_id}: bad :::start line: {l[:60]}")
        for w in words:
            if w.lower() not in GLOSS_BY_NAME:
                raise SyntaxError(f"{self.module_id}: :::start word not in the glossary: {w}")
        chips = "".join(f'<button type="button" class="gl chip" data-g="{GLOSS_BY_NAME[w.lower()]["id"]}">{esc(w)}</button>' for w in words)
        return ('<div class="startcard"><div class="sc-h">In plain words</div>' + "".join(f"<p>{md_inline(x)}</p>" for x in plain)
                + '<div class="sc-h">When you finish, you can</div><ul>' + "".join(f"<li>{md_inline(x)}</li>" for x in can) + "</ul>"
                + f'<div class="sc-h">Words you will meet <span class="sc-tip">tap one for its meaning</span></div><div class="chips">{chips}</div></div>')

    def merge(self, lines: list[str]) -> str:
        num = str(int(self.module_id[:2]))
        here: dict = {}
        for key, chs in TEN.items():
            for n, title, refs in chs:
                secs = [r for r in refs.split() if r.split(".")[0] == num]
                if secs:
                    here.setdefault(key, []).append((n, title, secs))
        common = differ = ""
        rows, seen = [], []
        for l in lines:
            if l.startswith("all:"):
                common = l[4:].strip()
            elif l.startswith("differ:"):
                differ = l[7:].strip()
            elif l.strip():
                key, adds = [x.strip() for x in l.split("|", 1)]
                key = key.split()[0]
                if key not in here:
                    raise SyntaxError(f"{self.module_id}: :::merge names {key}, but _tenbooks.json has no chapter of it here")
                seen.append(key)
                chips = " ".join(f'<span class="chap" title="{esc(t)}">{"" if n.isalpha() else "Ch. "}{"App. " if n.isalpha() else ""}{n} <span class="muted">→ {", ".join(s)}</span></span>'
                                 for n, t, s in here[key])
                rows.append(f'<li><a href="../book-map.html#ten-{key}"><b>{esc(SHORT[key])}</b></a> {md_inline(adds)}<div class="chaps">{chips}</div></li>')
        missing = set(here) - set(seen)
        if missing or not common or not differ:
            raise SyntaxError(f"{self.module_id}: :::merge incomplete (missing books: {sorted(missing)})")
        return (f'<div class="mergebox"><div class="sc-h">{"What they agree on" if len(rows) > 1 else "The main idea"}</div><p>{md_inline(common)}</p>'
                f'<div class="sc-h">{"What each book adds" if len(rows) > 1 else "What the book adds"}</div><ul class="mergelist">{"".join(rows)}</ul>'
                f'<div class="sc-h">{"Where they differ" if len(rows) > 1 else "Good to know"}</div><p>{md_inline(differ)}</p>'
                f'<p class="small muted">"Ch. 3 → 5.1" means: topics of Chapter 3 of that book are taught in section 5.1 here.</p></div>')

    def books(self, lines: list[str]) -> str:
        items = []
        for l in lines:
            if not l.strip():
                continue
            key, where, why = [x.strip() for x in l.split("|")]
            if key not in BOOKS:
                raise SyntaxError(f"{self.module_id}: unknown book {key}")
            b = BOOKS[key]
            READING.append((self.module_id, key, where, why))
            free = '<span class="pill free">free online</span>' if b.get("free") else ""
            items.append(f'<li><a href="../bookshelf.html#{key}"><b>{esc(b["title"])}</b></a> <span class="muted">{esc(b["by"])}</span> {free}'
                         f'<div>{md_inline(where)}. {md_inline(why)}</div></li>')
        return f'<ul class="booklist">{"".join(items)}</ul>'

    def _fenced(self, lines, pattern):
        parts, rest, i = {}, [], 0
        order = []
        while i < len(lines):
            m = re.match(pattern, lines[i])
            if m:
                j = i + 1
                body = []
                while not lines[j].startswith("```"):
                    body.append(lines[j])
                    j += 1
                parts[m.group(m.lastindex)] = body
                order.append(m.group(m.lastindex))
                i = j + 1
                continue
            rest.append((order[-1] if order else None, lines[i]))
            i += 1
        return parts, rest

    def exercise(self, title: str, lines: list[str]) -> str:
        eid = f"{self.module_id}-ex{len(self.exercises) + 1}"
        self.exercises.append(eid)
        parts, rest = self._fenced(lines, r"^```python\s+(starter|solution|tests)\s*$")
        for need in ("starter", "solution", "tests"):
            if need not in parts:
                raise SyntaxError(f"{eid}: exercise missing ```python {need} block")
        prompt = [l for k, l in rest if k is None]
        walk = [l for k, l in rest if k is not None]
        ALL_EXERCISES.append({"id": eid, "title": title, "solution": "\n".join(parts["solution"]),
                              "starter": "\n".join(parts["starter"]), "tests": "\n".join(parts["tests"])})
        checks = [re.sub(r"^\s*check\w*\(", "", l).strip() for l in parts["tests"] if re.match(r"^\s*check\w*\(", l)]
        labels = []
        for l in parts["tests"]:
            m = re.search(r"check\w*\(.*,\s*[\"'](.+?)[\"']\s*(,\s*[^)]*)?\)\s*$", l)
            if m:
                labels.append(m.group(1))
        check_label = "The check your code must pass" if len(labels) == 1 else f"The {len(labels)} checks your code must pass"
        sol = self.code_block("\n".join(parts["solution"]), "python", "norun")
        walk_html = self.sub_render(walk) if any(l.strip() for l in walk) else ""
        return (f'<div class="exercise" data-eid="{eid}">'
                f'<div class="ex-head"><span class="ex-tag">Exercise · auto-graded</span>'
                f'<span class="ex-title">{md_inline(title)}</span><span class="ex-status">not solved yet</span></div>'
                f'<div class="ex-prompt">{self.sub_render(prompt)}</div>'
                f'<textarea class="ex-starter" hidden>{esc(chr(10).join(parts["starter"]))}</textarea>'
                f'<textarea class="ex-tests" hidden>{esc(chr(10).join(parts["tests"]))}</textarea>'
                f'<div class="ex-editor-wrap"></div>'
                f'<div class="ex-actions"><button class="btn ex-run">▶ Run tests</button>'
                f'<button class="btn ghost ex-reset">↺ Reset</button>'
                f'<span class="hint">Ctrl+Enter runs the tests · Python with NumPy and <code>qm</code> runs in your browser · your code is saved in this browser</span></div>'
                f'<div class="ex-results" hidden></div>'
                f'<details class="answer"><summary>{check_label}</summary>'
                f'<div class="answer-body"><ul>{"".join(f"<li>{esc(x)}</li>" for x in labels)}</ul>'
                f'{self.code_block(chr(10).join(parts["tests"]), "python", "norun")}</div></details>'
                f'<details class="answer"><summary>Solution with line-by-line explanation (try first!)</summary>'
                f'<div class="answer-body">{sol}{walk_html}</div></details></div>')

    def quiz(self, qtype: str, lines: list[str]) -> str:
        if qtype not in ("single", "multi"):
            raise SyntaxError(f"{self.module_id}: quiz type must be single|multi")
        self.quiz_count += 1
        qid = f"{self.module_id}-q{self.quiz_count}"
        q_lines, opts, expl, in_code = [], [], [], False
        for l in lines:
            if l.startswith("```"):
                in_code = not in_code
            m = re.match(r"^- \[([ xX])\]\s+(.*)$", l) if not in_code else None
            if m:
                opts.append((m.group(1).lower() == "x", m.group(2)))
            elif not in_code and l.startswith(">"):
                expl.append(l[1:].lstrip())
            elif opts and not in_code and l.strip() == "":
                continue
            elif not opts:
                q_lines.append(l)
            else:
                expl.append(l)
        n_correct = sum(c for c, _ in opts)
        if len(opts) < 2:
            raise SyntaxError(f"{qid}: needs >=2 options")
        if qtype == "single" and n_correct != 1:
            raise SyntaxError(f"{qid}: single quiz must have exactly one [x] (has {n_correct})")
        if qtype == "multi" and n_correct < 1:
            raise SyntaxError(f"{qid}: multi quiz needs >=1 [x]")
        if not expl:
            raise SyntaxError(f"{qid}: every quiz needs an explanation (> lines)")
        q_html = self.sub_render(q_lines)
        e_html = self.sub_render(expl)
        inp = "radio" if qtype == "single" else "checkbox"
        badge = "Single answer" if qtype == "single" else "Multiple answers — select all that apply"
        opt_html = "".join(f'<label class="opt" data-correct="{int(c)}"><input type="{inp}" name="{qid}">'
                           f'<span class="opt-text">{md_inline(t)}</span></label>' for c, t in opts)
        self.quizzes.append({"id": qid, "type": qtype, "concept": self.current_concept, "q": q_html,
                             "options": [md_inline(t) for _, t in opts],
                             "correct": [k for k, (c, _) in enumerate(opts) if c], "explain": e_html})
        return (f'<div class="quiz" data-qid="{qid}" data-type="{qtype}">'
                f'<div class="quiz-head"><span class="quiz-tag">Quiz</span><span class="quiz-badge {qtype}">{badge}</span></div>'
                f'<div class="quiz-q">{q_html}</div><div class="opts">{opt_html}</div>'
                f'<div class="quiz-actions"><button class="btn check">Check answer</button>'
                f'<button class="btn ghost retry" hidden>Try again</button><span class="verdict" aria-live="polite"></span></div>'
                f'<div class="explain" hidden>{e_html}</div></div>')


# --------------------------------------------------------------------------- page shell
LOGO = "Σ"


def ten_foot(depth: str) -> str:
    """The core books, named at the foot of every page."""
    links = "".join(f'<li><a href="{depth}book-map.html#ten-{k}">{esc(BOOKS[k]["title"])}</a> <span class="muted">{esc(BOOKS[k]["by"])}</span></li>' for k in TEN)
    return f'<footer class="tenfoot"><p><b>The sixteen books behind this course</b></p><ol>{links}</ol></footer>'


def ten_home() -> str:
    cards = "".join(f'<a class="tencard" href="book-map.html#ten-{k}"><b>{esc(BOOKS[k]["title"])}</b><span class="muted small">{esc(BOOKS[k]["by"])} · {esc(BOOKS[k]["ed"])}</span>'
                    f'<span class="small">{len(TEN[k])} chapters{" and appendices" if any(not c[0].isdigit() for c in TEN[k]) else ""} mapped to this course</span></a>' for k in TEN)
    return (f'<h2 class="section-title">Built on sixteen books</h2><p>Each module merges what these books teach about its topic, and ends with a comparison: '
            f'what they agree on, what each adds, and where they differ. <a href="book-map.html">See every chapter mapped</a>.</p><div class="tencards">{cards}</div>')


def page(title: str, body: str, nav: str, depth: str = "", extra_head: str = "", page_id: str = "") -> str:
    v = ASSET_VER
    foot = "" if page_id in ("home", "tenbooks") else ten_foot(depth)
    return f"""<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)} · {SITE_TITLE}</title>
<meta name="description" content="{SITE_TAGLINE}">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%231f5fa8'/><text x='50' y='68' text-anchor='middle' fill='white' font-family='serif' font-weight='bold' font-size='54'>ψ</text></svg>">
<script>try{{var t=localStorage.getItem('qmech-theme');if(t)document.documentElement.dataset.theme=t;else if(matchMedia('(prefers-color-scheme: dark)').matches)document.documentElement.dataset.theme='dark';}}catch(e){{}}</script>
<link rel="stylesheet" href="{depth}assets/katex/katex.min.css?v={v}">
<link rel="stylesheet" href="{depth}assets/style.css?v={v}">
<link rel="stylesheet" href="{depth}assets/pygments.css?v={v}">
{extra_head}
</head>
<body data-page="{page_id}" data-root="{depth}">
<div class="progress-bar" id="readbar"></div>
<header class="topbar">
  <button class="icon-btn" id="menu-btn" aria-label="Open navigation">☰</button>
  <a class="brand" href="{depth}index.html"><span class="logo">ψ</span> <span>{SITE_TITLE}</span></a>
  <div class="search-wrap">
    <input id="search" type="search" placeholder="Search the course…  ( / )" autocomplete="off" aria-label="Search">
    <div id="search-results" class="search-results" hidden></div>
  </div>
  <nav class="top-links">
    <a href="{depth}problems.html">Problems</a>
    <a href="{depth}atlas.html">Quantum Atlas</a>
    <a href="{depth}book-map.html">Book Map</a>
    <a href="{depth}glossary.html">Glossary</a>
    <a href="{depth}lab.html">Quantum Lab</a>
    <a href="{depth}arena.html">Practice Arena</a>
    <a href="{depth}progress.html">Progress</a>
  </nav>
  <button class="icon-btn" id="theme-btn" aria-label="Toggle dark mode">◐</button>
</header>
<div class="layout">
  <aside class="sidebar" id="sidebar">{nav}</aside>
  <main class="content" id="main">{body}{foot}</main>
</div>
<div id="toast" class="toast" hidden></div>
<div id="glpop" class="glpop" role="tooltip" hidden></div>
<script src="{depth}assets/glossary.js?v={v}" defer></script>
<script src="{depth}assets/search-index.js?v={v}" defer></script>
<script src="{depth}assets/widgets.js?v={v}" defer></script>
<script src="{depth}assets/app.js?v={v}" defer></script>
<script src="{depth}assets/problems.js?v={v}" defer></script>
</body>
</html>"""


def lesson_tabs(mid: str, n: int, on_problems: bool) -> str:
    if not n:
        return ""
    a, b = (f'<a href="../modules/{mid}.html">Lesson</a>', f'<span aria-current="page">Problems ({n})</span>') if on_problems else (
        '<span aria-current="page">Lesson</span>', f'<a href="../problems/{mid}.html">Problems ({n})</a>')
    return f'<nav class="lesson-tabs" aria-label="Lesson or problems">{a}{b}</nav>'


# --------------------------------------------------------------------------- problems with hidden solutions
STARS = {1: "★", 2: "★★", 3: "★★★"}
LEVEL = {1: "warm-up", 2: "standard", 3: "hard"}


def problem_cards(probs: list[dict]) -> str:
    """One card per problem: statement, answer check, and the tabs Problem / Hint / Solution."""
    md = Renderer("problems").render
    out = []
    for p in probs:
        chips = "".join(f'<a class="chip" href="../problems.html#{k}-{c}">{esc(SHORT[k])} {c}</a>' for k, c in p["books"])
        check = ""
        if p["num"]:
            v, lab, tol = p["num"]
            check = (f'<form class="pr-check" data-v="{v!r}" data-tol="{max(tol, 0.005)}"><label>Check your number: <b>{esc(lab)}</b> '
                     f'<input type="text" inputmode="text" autocomplete="off" placeholder="for example 1.6e-9" aria-label="Your answer"></label>'
                     f'<button class="btn ghost">Check</button><span class="pr-res" aria-live="polite"></span></form>')
        steps = []
        for i, (eq, why) in enumerate(p["steps"], 1):
            eqh = f'<div class="st-eq">{md(eq)}</div>' if eq else ""
            whh = f'<div class="st-why">{md(why)}</div>' if why else ""
            steps.append(f'<li class="st" data-i="{i}"><span class="st-n">{i}</span><div>{eqh}{whh}</div></li>')
        hint = f'<button type="button" role="tab" data-t="hint" aria-selected="false">Hint</button>' if p["hint"] else ""
        out.append(f"""<section class="prob" id="{p['id']}" data-level="{p['level']}">
<div class="pr-head"><span class="pr-no">{p['no']}</span><h2>{esc(p['title'])}</h2><span class="pill" title="{LEVEL[p['level']]}">{STARS[p['level']]}</span></div>
<div class="pr-tabs" role="tablist"><button type="button" role="tab" data-t="text" aria-selected="true">Problem</button>{hint}<button type="button" role="tab" data-t="sol" aria-selected="false">Solution</button></div>
<div class="pr-pane" data-t="text">{md(chr(10).join(p['text']))}{check}</div>
{f'<div class="pr-pane" data-t="hint" hidden>{md(p["hint"])}</div>' if p["hint"] else ""}
<div class="pr-pane" data-t="sol" hidden><p class="pr-guard">Try it yourself first. Then uncover one line at a time, and stop as soon as you can go on alone.</p>
<ol class="steps">{"".join(steps)}</ol><div class="pr-btns"><button type="button" class="btn" data-a="next">Next line</button><button type="button" class="btn ghost" data-a="all">Show all {len(steps)} lines</button></div></div>
<div class="pr-foot"><label><input type="checkbox" class="pr-done"> I solved it</label><span class="chips" title="Book chapters with the same physics">{chips}</span></div>
</section>""")
    return "".join(out)


def sidebar(modules: list[dict], active: str, depth: str) -> str:
    items, last = [], None
    for m in modules:
        if m["part"] != last:
            items.append(f'<li class="side-part">{esc(m["part"])}</li>')
            last = m["part"]
        cls = "active" if m["id"] == active else ""
        items.append(f'<li class="{cls}"><a href="{depth}modules/{m["id"]}.html" data-mod="{m["id"]}">'
                     f'<span class="mnum">{m["num"]}</span><span class="mtitle">{esc(m["title"])}</span>'
                     f'<span class="mprog" data-mod="{m["id"]}"></span></a></li>')
    return (f'<div class="side-head">Course modules</div><ol class="modlist">{"".join(items)}</ol>'
            f'<div class="side-foot"><a href="{depth}problems.html">Problems</a> · <a href="{depth}index.html#plan">Study plan</a> · '
            f'<a href="{depth}cheatsheet.html">Cheat sheet</a> · <a href="{depth}lab.html">Lab</a> · '
            f'<a href="{depth}glossary.html">Glossary</a> · <a href="{depth}bookshelf.html">Bookshelf</a> · <a href="{depth}book-map.html">Book map</a> · <a href="{depth}atlas.html">Quantum atlas</a></div>')


def card_html(m: dict) -> str:
    focus = f'<span class="pill focus">{esc(m["focus"])}</span>' if m["focus"] else ""
    return (f'<a class="card" href="modules/{m["id"]}.html" data-mod="{m["id"]}">'
            f'<div class="card-top"><span class="cnum">{m["num"]:02d}</span>{focus}</div>'
            f'<h3>{esc(m["title"])}</h3><p>{esc(m["tag"] or m["summary_short"])}</p>'
            f'<div class="card-foot"><span>{len(m["quizzes"])} quizzes · {len(m["exercises"])} exercises · {m["time"]}</span>'
            f'<span class="ring" data-mod="{m["id"]}"></span></div></a>')


def text_of(h: str) -> str:
    t = re.sub(r'<span class="katex-mathml">.*?</span>(?=<span class="katex-html")', " ", h, flags=re.S)
    t = re.sub(r"<(script|style|textarea|svg)[^>]*>.*?</\1>", " ", t, flags=re.S)
    t = re.sub(r'<a class="anchor"[^>]*>#</a>', "", t)
    t = re.sub(r"<[^>]+>", " ", t)
    return re.sub(r"\s+", " ", html.unescape(t)).strip()


LAB_BODY = r"""
<h1>Quantum Lab</h1>
<p class="lede">Send wave packets at a barrier, choose a method for your problem, and write your own programs with NumPy
and the course library <code>qm</code>.</p>
<div class="widget" data-widget="packet" data-args=""></div>
<div class="widget" data-widget="chooser" data-args=""></div>
<h2>Python lab</h2>
<p>Write any Python: NumPy and the course library <code>qm</code> (<a href="assets/qm.py">source</a>) are available, as are SciPy and
Matplotlib (loaded on first use). Your code is saved in this browser. <kbd>Ctrl</kbd>+<kbd>Enter</kbd> runs it.</p>
CODEBLOCK
"""

LAB_PY = '''import numpy as np
import qm

# energy levels of any one-dimensional potential (hbar = m = 1): change V and run again
V = lambda x: 0.5 * x**2 + 0.1 * x**4
x = np.linspace(-6, 6, 101)
E, psi = qm.solve1d(V, x)
for n, e in enumerate(E):
    print(f"E_{n} = {e:.6f}")'''


GL_SKIP = {"a", "button", "code", "pre", "textarea", "script", "style", "svg", "h1", "h2", "h3", "h4", "summary", "label", "figure", "th"}
GL_SKIP_CLASS = re.compile(r'class="[^"]*\b(?:katex|quiz|startcard|widget|memviz|code|booklist|mergebox|ex-head|ex-actions)\b')
GL_RE = re.compile(r"(?<![\w-])(" + "|".join(re.escape(n) for n in sorted(GLOSS_BY_NAME, key=len, reverse=True)) + r")(?![\w-])", re.I)
VOID = {"br", "img", "input", "hr", "meta", "link", "source", "wbr", "path", "rect", "line", "circle"}


def add_tooltips(h: str) -> str:
    """Make the first use of each glossary term in a module's prose tappable."""
    seen: set = set()
    out, stack, skip = [], [], 0
    for tok in re.split(r"(<!--.*?-->|<[^>]+>)", h, flags=re.S):
        if tok.startswith("<"):
            m = re.match(r"<(/?)([a-zA-Z][\w-]*)", tok)
            if m and m.group(2).lower() not in VOID and not tok.endswith("/>"):
                t = m.group(2).lower()
                if m.group(1):
                    while stack:
                        t2, sk = stack.pop()
                        skip -= sk
                        if t2 == t:
                            break
                else:
                    sk = int(t in GL_SKIP or bool(GL_SKIP_CLASS.search(tok)))
                    stack.append((t, sk)); skip += sk
            out.append(tok)
            continue
        if skip or not tok.strip():
            out.append(tok)
            continue

        def sub(m):
            g = GLOSS_BY_NAME[m.group(1).lower()]
            acronyms = [n for n in g["names"] if n.isupper() or n in ("NaN", "SoA")]
            if any(n.lower() == m.group(1).lower() for n in acronyms) and m.group(1) not in acronyms:
                return m.group(0)          # "of" is not the overflow flag OF
            if g["id"] in seen:
                return m.group(0)
            seen.add(g["id"])
            return f'<button type="button" class="gl" data-g="{g["id"]}">{m.group(0)}</button>'
        out.append(GL_RE.sub(sub, tok))
    return "".join(out)


def reading_minutes(sec: str) -> int:
    """Rough reading time: prose at 180 words a minute, plus time for each quiz, exercise and program."""
    prose = re.sub(r'<div class="(?:quiz|exercise)".*?(?=<h2|<p>|<div class="(?:quiz|exercise)"|$)', " ", sec, flags=re.S)
    words = len(text_of(prose).split())
    return max(1, round(words / 180 + 1.0 * sec.count('<div class="quiz"') + 12 * sec.count('<div class="exercise"')
                        + 1.5 * sec.count('class="code runnable"') + 2 * sec.count('class="memviz"')))


def build() -> None:
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "modules").mkdir(parents=True)
    shutil.copytree(ASSETS, OUT / "assets", ignore=shutil.ignore_patterns("__pycache__"))
    kd = TOOLS / "node_modules" / "katex" / "dist"
    (OUT / "assets" / "katex" / "fonts").mkdir(parents=True)
    shutil.copy(kd / "katex.min.css", OUT / "assets" / "katex" / "katex.min.css")
    for f in (kd / "fonts").glob("*.woff2"):
        shutil.copy(f, OUT / "assets" / "katex" / "fonts" / f.name)
    (OUT / "assets" / "pygments.css").write_text(
        HtmlFormatter(style="friendly").get_style_defs(":root[data-theme=light] .code pre")
        + "\n" + HtmlFormatter(style="monokai").get_style_defs(":root[data-theme=dark] .code pre"))
    (OUT / ".nojekyll").write_text("")

    modules = []
    for f in sorted(CONTENT.glob("[0-9][0-9]-*.md")):
        meta, body = parse_frontmatter(f.read_text())
        summ = meta.get("summary", "")
        modules.append({"id": f.stem, "num": int(f.stem[:2]), "title": meta.get("title", f.stem), "summary": summ,
                        "summary_short": summ.split(" Project - ")[0], "focus": meta.get("focus", ""),
                        "part": meta.get("part", ""), "time": meta.get("time", ""), "body": body,
                        "tag": meta.get("tag", ""), "first": {int(x) for x in re.findall(r"\d+", meta.get("first", ""))}})

    rendered = []
    for m in modules:
        r = Renderer(m["id"])
        rendered.append((m, r, add_tooltips(r.render(m["body"]))))
    plan = CONTENT / "_plan.md"
    plan_r = Renderer("plan")
    plan_html = plan_r.render(plan.read_text()) if plan.exists() else ""
    cs = CONTENT / "_cheatsheet.md"
    cs_html = Renderer("cheatsheet").render(cs.read_text()) if cs.exists() else ""
    problems = load_problems(CONTENT / "problems")
    prob_html = {m["id"]: problem_cards(problems.get(m["num"], [])) for m in modules}
    table = MATH.render_all()

    search_docs, quizbank, manifest = [], [], []
    total_quiz = total_w = 0
    for idx, (m, r, content_html) in enumerate(rendered):
        content_html = fill_math(content_html, table)
        toc = []

        def add_anchor(match):
            level, inner = match.group(1), match.group(2)
            sid = slugify(text_of(inner))
            if level == "2":
                toc.append((sid, inner))
            return f'<h{level} id="{sid}"><a class="anchor" href="#{sid}">#</a>{inner}</h{level}>'

        content_html = re.sub(r"<h([23])>(.*?)</h\1>", add_anchor, content_html)
        toc_info, parts_html = {}, []
        for sec in re.split(r'(?=<h2 id=")', content_html):
            hm = re.match(r'<h2 id="([^"]+)">.*?</a>(.*?)</h2>', sec, re.S)
            sid, stitle = (hm.group(1), text_of(hm.group(2))) if hm else ("", m["title"])
            search_docs.append({"m": m["id"], "mt": f'{m["num"]:02d}. {m["title"]}', "s": sid, "t": stitle, "x": text_of(sec)[:2500]})
            if not hm:
                parts_html.append(sec)
                continue
            nm = re.match(rf"{m['num']}\.(\d+)\b", stitle)
            second = bool(nm and m["first"] and int(nm.group(1)) not in m["first"])
            mins = reading_minutes(sec)
            toc_info[sid] = (mins, second)
            meta_line = (f'<div class="sec-meta">about {mins} min' + (' · <span class="second">second reading</span>' if second else "") + "</div>")
            sec = re.sub(r"(</h2>)", lambda _: "</h2>" + meta_line, sec, count=1)
            parts_html.append(f'<section class="msec" data-second="{int(second)}">{sec}</section>')
        content_html = "".join(parts_html)
        for q in r.quizzes:
            q["module"], q["moduleTitle"] = m["id"], m["title"]
            q["q"], q["explain"] = fill_math(q["q"], table), fill_math(q["explain"], table)
            q["options"] = [fill_math(o, table) for o in q["options"]]
        quizbank.extend(r.quizzes)
        total_quiz += r.quiz_count
        total_w += r.n_widgets
        manifest.append({"id": m["id"], "num": m["num"], "title": m["title"], "summary": m["summary"], "summary_short": m["summary_short"], "tag": m["tag"],
                         "focus": m["focus"], "time": m["time"], "part": m["part"],
                         "quizzes": [q["id"] for q in r.quizzes], "exercises": r.exercises,
                         "concepts": [{"id": s, "title": text_of(t)} for s, t in toc]})
        prev_m = modules[idx - 1] if idx > 0 else None
        next_m = modules[idx + 1] if idx + 1 < len(modules) else None
        pn = '<nav class="prevnext">'
        pn += (f'<a class="prev" href="{prev_m["id"]}.html">← {prev_m["num"]:02d}. {esc(prev_m["title"])}</a>' if prev_m else "<span></span>")
        pn += (f'<a class="next" href="{next_m["id"]}.html">{next_m["num"]:02d}. {esc(next_m["title"])} →</a>'
               if next_m else '<a class="next" href="../progress.html">See your progress →</a>')
        pn += "</nav>"
        toc_html = "".join(f'<li class="{"t2" if toc_info[s][1] else ""}"><a href="#{s}">{t}</a>'
                           f' <span class="muted small">{toc_info[s][0]} min</span></li>' for s, t in toc)
        lede = (f'<p class="lede">{esc(m["tag"])}</p><details class="covers"><summary>Everything this module covers</summary><p>{esc(m["summary"])}</p></details>'
                if m["tag"] else f'<p class="lede">{esc(m["summary"])}</p>')
        pathbar = ('<div class="pathbar" role="group" aria-label="How much to show"><button type="button" data-path="all">Everything</button>'
                   '<button type="button" data-path="first">First reading only</button></div>'
                   '<p class="small muted">New to quantum mechanics? Choose <b>First reading only</b>: the more advanced sections fold away until you want them.</p>'
                   if any(v[1] for v in toc_info.values()) else "")
        focus = f'<span class="pill focus">{esc(m["focus"])}</span>' if m["focus"] else ""
        tm = f'<span class="pill">⏱ {esc(m["time"])}</span>' if m["time"] else ""
        body = f"""
<article class="module" data-module="{m['id']}">
  <div class="module-hero">
    <div class="kicker">Module {m['num']:02d} {focus}{tm}<span class="pill">{r.quiz_count} quizzes</span><span class="pill">{len(r.exercises)} exercises</span><span class="pill">{r.n_widgets} interactive</span></div>
    <h1>{esc(m['title'])}</h1>
    {lede}
    <div class="mod-score" data-mod="{m['id']}"></div>
    {lesson_tabs(m["id"], len(problems.get(m["num"], [])), False)}
  </div>
  <details class="toc"><summary>In this module: {len(toc)} sections</summary>{pathbar}<ul class="toclist">{toc_html}</ul></details>
  {content_html}
  <div class="module-done"><button class="btn" id="mark-done" data-mod="{m['id']}">Mark module as completed ✓</button></div>
  {pn}
</article>"""
        (OUT / "modules" / f"{m['id']}.html").write_text(page(m["title"], body, sidebar(modules, m["id"], "../"), "../", page_id="module"))

    (OUT / "assets" / "search-index.js").write_text(
        "window.CM_SEARCH=" + json.dumps(search_docs, ensure_ascii=False) + ";\n"
        "window.CM_MANIFEST=" + json.dumps(manifest, ensure_ascii=False) + ";\n")
    (OUT / "assets" / "glossary.js").write_text("window.CM_GLOSS=" + json.dumps(
        {g["id"]: [g["names"][0], md_inline(g["def"])] for g in GLOSSARY}, ensure_ascii=False) + ";\n")
    (OUT / "assets" / "quizbank.js").write_text("window.CM_QUIZBANK=" + json.dumps(quizbank, ensure_ascii=False) + ";\n")

    nav = sidebar(modules, "", "")
    cards, last_part = [], None
    for m in manifest:
        if m["part"] and m["part"] != last_part:
            cards.append(f'<h3 class="part-title">{esc(m["part"])}</h3>')
            last_part = m["part"]
        cards.append(card_html(m))
    n_ex = sum(len(m["exercises"]) for m in manifest)
    index_body = f"""
<section class="hero">
  <h1>Quantum Mechanics Mastery</h1>
  <p class="lede">{SITE_TAGLINE}. {len(modules)} modules, {total_quiz} quizzes, {n_ex} auto-graded Python exercises, {sum(map(len, problems.values()))} problems with hidden solutions,
  {total_w} interactive simulations, and a project with a complete line-by-line solution after every module.</p>
  <div class="hero-cta">
    <a class="btn big" id="continue-btn" href="modules/{modules[0]['id'] if modules else ''}.html">Start the course →</a>
    <a class="btn ghost big" href="problems.html">Solve problems</a>
    <a class="btn ghost big" href="atlas.html">Open the Quantum Atlas</a>
  </div>
  <div class="hero-stats" id="hero-stats"></div>
</section>
<div class="widget" data-widget="packet" data-args=""></div>
<section class="features">
  <div><b>ψ From zero to research</b><span>Starts with an experiment and plain words. Ends with bands, photons, the Dirac equation and Bell tests.</span></div>
  <div><b>📚 Sixteen books, one path</b><span>Griffiths, Sakurai, Mahan, Ashcroft and Mermin, Shankar, Cohen-Tannoudji, Landau, Ballentine, Weinberg, Feynman, Dirac, Messiah, Merzbacher, Zettili, Gottfried and Yan, Bransden and Joachain, chapter by chapter.</span></div>
  <div><b>✏️ Idea, formula, number</b><span>Every formula is used at once in a short program you can change and run in the page.</span></div>
  <div><b>🔬 A project per module</b><span>Solve hydrogen, scatter a packet, compute helium, a band structure, the hyperfine line, a Bell test and more.</span></div>
</section>
{ten_home()}
<h2 class="section-title">The modules</h2>
<div class="cards">{"".join(cards)}</div>
<section id="plan" class="plan">{fill_math(plan_html, table)}</section>
"""
    (OUT / "index.html").write_text(page("Home", index_body, nav, "", page_id="home"))

    lab = LAB_BODY.replace("CODEBLOCK", Renderer("lab").code_block(LAB_PY, "python", ""))
    (OUT / "lab.html").write_text(page("Quantum Lab", lab, nav, "", page_id="lab"))
    arena = """
<h1>Practice Arena</h1>
<p class="lede">Random questions drawn from the whole course. Choose modules and the number of questions.
Wrong answers go into your <b>review deck</b>.</p>
<div class="arena-setup" id="arena-setup"></div>
<div id="arena"></div>
"""
    (OUT / "arena.html").write_text(page("Practice Arena", arena, nav, "", extra_head=f'<script src="assets/quizbank.js?v={ASSET_VER}" defer></script>', page_id="arena"))
    prog = """
<h1>Your progress</h1>
<p class="lede">Your progress is stored only in this browser. Export it to move to another device.</p>
<div id="progress-dash"></div>
<div class="prog-actions">
  <button class="btn" id="export-prog">Export progress</button>
  <label class="btn ghost">Import progress<input type="file" id="import-prog" accept=".json" hidden></label>
  <button class="btn danger" id="reset-prog">Reset everything</button>
</div>
"""
    (OUT / "progress.html").write_text(page("Progress", prog, nav, "", page_id="progress"))
    if cs_html:
        (OUT / "cheatsheet.html").write_text(page("Cheat sheet", '<article class="module">' + fill_math(cs_html, table) + "</article>", nav, "", page_id="cheatsheet"))

    gl = "".join(f'<div class="gl-row" id="{g["id"]}" data-t="{esc(" ".join(g["names"]).lower())}"><dt>{esc(g["names"][0])}'
                 + (f' <span class="muted small">also: {esc(", ".join(g["names"][1:]))}</span>' if len(g["names"]) > 1 else "")
                 + f'</dt><dd>{md_inline(g["def"])}</dd></div>' for g in sorted(GLOSSARY, key=lambda g: g["names"][0].lower()))
    (OUT / "glossary.html").write_text(page("Glossary", f"""
<h1>Glossary</h1>
<p class="lede">{len(GLOSSARY)} words, each explained in a sentence or two. In the modules, tap any word with a dotted underline to see its meaning without leaving the page.</p>
<input id="gl-filter" class="gl-filter" type="search" placeholder="Filter the words" aria-label="Filter the glossary">
<dl class="glossary">{gl}</dl>""", nav, "", page_id="glossary"))
    mt = {m["id"]: m for m in manifest}
    shelf = []
    for key, b in BOOKS.items():
        rows = "".join(f'<li><a href="modules/{mid}.html">Module {mt[mid]["num"]}: {esc(mt[mid]["title"])}</a>. {md_inline(where)}</li>'
                       for mid, k, where, _ in READING if k == key)
        link = f' · <a href="{esc(b["url"])}" rel="noopener">{"read it free" if b.get("free") else "book page"}</a>' if b.get("url") else ""
        shelf.append(f'<section class="shelfbook" id="{key}"><h3>{esc(b["title"])}</h3>'
                     f'<p class="muted">{esc(b["by"])}, {esc(b["ed"])}{link}</p><p><b>Best for:</b> {md_inline(b["best"])}</p>'
                     + (f'<details><summary>Where it fits in this course</summary><ul>{rows}</ul></details>' if rows else "")
                     + (f'<p><a href="book-map.html#ten-{key}">One of the sixteen core books: see every chapter mapped to this course</a></p>' if key in TEN else "") + "</section>")
    sec_title = {}
    for m in manifest:
        for c in m["concepts"]:
            mm = re.match(r"(\d+\.\d+)\s+(.*)", html.unescape(c["title"]))
            if mm:
                sec_title[mm.group(1)] = (m["id"], c["id"], mm.group(2))
    fb, nch = [], 0
    for key, chs in TEN.items():
        trs = []
        for n, title, refs in chs:
            nch += 1
            links = []
            for r in refs.split():
                if r not in sec_title:
                    raise SyntaxError(f"_tenbooks.json: {key} chapter {n}: section {r} doesn't exist")
                mid, sid, st_ = sec_title[r]
                links.append(f'<a href="modules/{mid}.html#{sid}">{r} {esc(st_)}</a>')
            nm = title if n.isalpha() else f"{n}. {title}"
            trs.append(f'<details class="fbch"><summary><b>{esc(nm)}</b> <span class="muted small">{len(links)} section{"s" if len(links) != 1 else ""}</span></summary>'
                       f'<ul>{"".join(f"<li>{x}</li>" for x in links)}</ul></details>')
        b = BOOKS[key]
        fb.append(f'<section class="shelfbook" id="ten-{key}"><h2>{esc(b["title"])}</h2><p class="muted">{esc(b["by"])}, {esc(b["ed"])}</p>'
                  f'<p>{md_inline(b["best"])}</p>{"".join(trs)}</section>')
    fb_md = Renderer("tenbooks").render((CONTENT / "_tenbooks.md").read_text().replace("{chapters}", str(nch)).replace("{modules}", str(len(modules))))
    (OUT / "book-map.html").write_text(page("Book Map", f'<h1>Sixteen books, one course</h1>{fb_md}{"".join(fb)}', nav, "", page_id="tenbooks"))
    at = Renderer("atlas")
    at_html = add_tooltips(at.render((CONTENT / "_atlas.md").read_text()))
    def seclink(m):
        mid, sid, st_ = sec_title[m.group(1)]
        return f'<a href="modules/{mid}.html#{sid}">{m.group(1)} {esc(st_)}</a>'
    at_html = re.sub(r"\[\[(\d+\.\d+)\]\]", seclink, at_html)
    (OUT / "atlas.html").write_text(page("Quantum Atlas", f'<article class="module"><h1>The Quantum Atlas</h1>{fill_math(at_html, MATH.render_all())}</article>', nav, "", page_id="atlas"))
    shelf_md = Renderer("bookshelf").render((CONTENT / "_bookshelf.md").read_text())
    (OUT / "bookshelf.html").write_text(page("Bookshelf", f'<h1>Bookshelf</h1>{shelf_md}<h2>The books</h2>{"".join(shelf)}', nav, "", page_id="bookshelf"))
    (OUT / "problems").mkdir()
    for i, m in enumerate(modules):
        ps = problems.get(m["num"], [])
        nx = modules[i + 1] if i + 1 < len(modules) else None
        pv = modules[i - 1] if i else None
        body = (f'<div class="module-hero"><div class="kicker">Problems for module {m["num"]:02d}</div><h1>{esc(m["title"])}</h1>'
                f'<p class="lede">{len(ps)} problems. Solve them on paper, check your number, and open the solution only afterwards.</p>'
                f'{lesson_tabs(m["id"], len(ps), True)}</div>{fill_math(prob_html[m["id"]], table)}'
                '<nav class="prevnext">' + (f'<a class="prev" href="{pv["id"]}.html">← {pv["num"]:02d}. {esc(pv["title"])}</a>' if pv else "<span></span>")
                + (f'<a class="next" href="{nx["id"]}.html">{nx["num"]:02d}. {esc(nx["title"])} →</a>' if nx else '<a class="next" href="../problems.html">All problems →</a>') + "</nav>")
        (OUT / "problems" / f"{m['id']}.html").write_text(page(f"Problems: {m['title']}", body, sidebar(modules, m["id"], "../"), "../", page_id="problems"))
    allp = [(m, p) for m in modules for p in problems.get(m["num"], [])]
    link = lambda m, p: (f'<a class="pr-link" data-p="{p["id"]}" data-level="{p["level"]}" href="problems/{m["id"]}.html#{p["id"]}"><b>{p["no"]}</b> {esc(p["title"])} '
                         f'<span class="muted">{STARS[p["level"]]}</span></a>')
    by_topic = "".join(f'<h3>{m["num"]:02d}. {esc(m["title"])}</h3><div class="pr-list">{"".join(link(mm, p) for mm, p in allp if mm is m)}</div>' for m in modules if problems.get(m["num"]))
    by_book = []
    for key, chs in TEN.items():
        rows = []
        for n, title, _ in chs:
            hit = [(m, p) for m, p in allp if (key, n) in p["books"]]
            if hit:
                rows.append(f'<h4 id="{key}-{n}">Chapter {n}: {esc(title)}</h4><div class="pr-list">{"".join(link(m, p) for m, p in hit)}</div>')
        cnt = sum(1 for m, p in allp if any(k == key for k, _ in p["books"]))
        by_book.append(f'<details class="pr-book" id="pb-{key}"><summary><b>{esc(BOOKS[key]["title"])}</b> <span class="muted">{esc(BOOKS[key]["by"])} · {cnt} problems</span></summary>{"".join(rows)}</details>')
    pbody = f"""<h1>Problems</h1>
<p class="lede">{len(allp)} problems with full solutions, line by line. The solution stays hidden in its own tab until you open it, and you can uncover it one line at a time.</p>
<p>Every problem is written for this course, and marked with the chapters of the standard books that treat the same physics. <b>Every chapter of Griffiths, Sakurai and Landau–Lifshitz is covered</b>: choose <i>By book</i> to see them chapter by chapter. So you can prepare for the problems in Griffiths, Sakurai or Landau, or use these instead. The texts of the books' own problems aren't reproduced here.</p>
<div class="pr-status" id="pr-status"></div>
<nav class="lesson-tabs" id="pr-view" role="tablist"><button type="button" data-v="topic" aria-selected="true">By topic</button><button type="button" data-v="book" aria-selected="false">By book</button></nav>
<div class="pr-filter"><label>Level <select id="pr-level"><option value="">all</option><option value="1">★ warm-up</option><option value="2">★★ standard</option><option value="3">★★★ hard</option></select></label>
<label><input type="checkbox" id="pr-open"> only unsolved</label> <button type="button" class="btn ghost" id="pr-random">Give me one at random</button></div>
<div id="pr-topic">{by_topic}</div><div id="pr-book" hidden>{"".join(by_book)}</div>"""
    (OUT / "problems.html").write_text(page("Problems", pbody, nav, "", page_id="problem-index"))

    st = """<!DOCTYPE html><html><head><meta charset="utf-8"><title>Self-test</title><meta name="robots" content="noindex"></head>
<body data-root="" data-page="selftest"><h1>Exercise self-test</h1><p>Grades every exercise's solution (must pass) and starter (must fail) in the browser's Python. ?only=01 restricts to a module.</p>
<pre id="out"></pre><script src="assets/app.js?v=""" + ASSET_VER + """"></script><script>
const EX = """ + json.dumps(ALL_EXERCISES).replace("</", "<\\/") + """;
window.addEventListener("load", async () => {
  const out = document.getElementById("out"), log = (s) => { out.textContent += s + "\\n"; };
  const only = new URLSearchParams(location.search).get("only");
  const pass = (r) => !r.error && r.results && r.results.length && r.results.every((x) => x.ok);
  let good = 0, bad = 0;
  for (const e of EX) {
    if (only && !e.id.startsWith(only)) continue;
    try {
      const s = await window.PyRun.run(e.solution, e.tests);
      const t = await window.PyRun.run(e.starter, e.tests);
      const sOk = pass(s), tOk = !pass(t);
      if (sOk && tOk) { good++; log("PASS " + e.id); }
      else { bad++; log("FAIL " + e.id + " solution " + (sOk ? "ok" : "BAD: " + (s.error || JSON.stringify((s.results || []).filter((x) => !x.ok))).slice(0, 400)) + " | starter " + (tOk ? "ok" : "BAD (passes)")); }
    } catch (err) { bad++; log("ERROR " + e.id + ": " + err.message); }
  }
  log("DONE " + good + " passed, " + bad + " failed");
});
</script></body></html>"""
    (OUT / "selftest.html").write_text(st)
    (TOOLS / "exercises.json").write_text(json.dumps({"exercises": ALL_EXERCISES}, indent=1))
    print(f"built {len(modules)} modules, {total_quiz} quizzes ({sum(1 for q in quizbank if q['type'] == 'multi')} multi-answer), "
          f"{n_ex} exercises, {total_w} interactive widgets, {len(MATH.items)} formulas → {OUT}")


if __name__ == "__main__":
    try:
        build()
    except SyntaxError as e:
        print("BUILD ERROR:", e, file=sys.stderr)
        sys.exit(1)
