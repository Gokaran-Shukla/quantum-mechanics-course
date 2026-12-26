# Authoring guide

Each module is `content/NN-slug.md` with front matter: `title`, `part`, `focus`, `time`, `summary` (text after " Project - " is dropped on the home page), `tag` (one plain sentence) and `first` (sections for a first reading).

Order in a module: introduction, `:::start` card, sections `## N.k Title`, `## This module on one page`, `## Challenge questions`, `## Plan your project: …` with one `:::answer` holding a program, its output and the walkthrough, `## The research frontier`, `## Sixteen books, one chapter`, further reading.

| Block | Syntax |
|---|---|
| Quiz | `:::quiz single` or `:::quiz multi`, options `- [x]` / `- [ ]`, explanation lines with `>` |
| Exercise | `:::exercise Title`, prompt, ```` ```python starter ````, `solution`, `tests`, then the walkthrough |
| Start card | `:::start` with `plain:`, `can:`, `words:` (every word must be in `_glossary.md`) |
| Widget | `:::widget name` (functions in `assets/widgets.js`) |
| Feynman diagram | `:::feyn caption`, see below |
| Book comparison | `:::merge` with `all:`, lines `key 4:8.1,8.2; 5:11.1 \| what it adds`, `differ:` |
| Further reading | `:::books` with `key \| where \| why` |
| Answer, note | `:::answer Title`, `:::note Title`, `:::warn`, `:::tip`, `:::deep` |

## Feynman diagrams

One element per line, coordinates in units of 40 px, y pointing down:

```text
g x1 y1 x2 y2 [bend] [label]   electron line with arrow       G  dressed electron (double)
w x1 y1 x2 y2 [bend]           interaction (wavy)             W  screened interaction
p x1 y1 x2 y2 [bend]           phonon (dash-dotted)           d  impurity line (dashed)
o x y [radius] [label]         blob     . x y  vertex     x x y  cross     t x y text
```

Equal start and end points with a bend give a loop.

The chapter map is collected from the `:::merge` blocks. The build stops if a chapter listed in `_tenbooks.json` is mapped to no section. The Quantum Atlas is `_atlas.md`. It links to sections with `[[N.k]]`.

Math is `$…$` and `$$…$$` (KaTeX at build time). Macros such as `\up`, `\dn`, `\ii`, `\ee`, `\Im`, `\ket` are in `tools/katex_render.js`.

Conventions: ħ = m = 1 in programs unless a unit is given; ħ is shown in formulas where it helps. Angular-momentum phases after Condon and Shortley.

```bash
python3 tools/build.py
python3 tools/check.py [module prefix ...]
```
