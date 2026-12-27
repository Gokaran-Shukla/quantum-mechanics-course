# Quantum Mechanics Mastery

A complete, free, interactive course on quantum mechanics, from the double slit to solids, light, relativity and quantum information.

**Open the course: https://gokaran-shukla.github.io/quantum-mechanics-course/**

- **38 modules in 7 parts**: foundations, waves and motion, symmetry and spin, approximations and scattering, many particles, solids, modern topics
- **The Quantum Atlas**: every solvable problem and every method on one page, each with its formula, range of validity and a line of code
- **Built on sixteen standard books** (Griffiths, Sakurai, Mahan, Ashcroft–Mermin, Shankar, Cohen-Tannoudji, Landau–Lifshitz, Ballentine, Weinberg, Feynman, Dirac, Messiah, Merzbacher, Zettili, Gottfried–Yan, Bransden–Joachain). All 279 chapters are mapped to lessons, and every module compares what the books say
- 152 quizzes, 76 auto-graded Python exercises, 38 interactive simulations
- After every module a project with a complete program, its real output and a line-by-line explanation: wave packets, path-integral Monte Carlo, alpha decay, helium with Hylleraas functions, phase shifts, Hofstadter's butterfly, a self-consistent atom, H₂ from scratch, silicon's bands, graphene phonons, quantum jumps, Dirac levels of uranium, a Bell test, Lanczos and more, checked against exact or measured values
- For beginners: plain-words openings, a glossary in the page, a first-reading mode and one-page summaries

Python runs in your browser. Nothing to install.

## Problems with hidden solutions

326 problems, covering every chapter of Griffiths, Sakurai and Landau–Lifshitz, each on its own **Problems** tab. You can check your number, take a hint, and uncover the solution one line at a time. Every problem is marked with the chapters of the standard books that treat the same physics, and can be listed by book: all the chapters of Griffiths, Sakurai and Landau and Lifshitz are covered. The problems are written for this course; the texts of the books' own problems aren't reproduced. 158 of them have a numerical check of the result: `python3 tools/check_problems.py`.

## The course library

[`assets/qm.py`](assets/qm.py) contains short functions for levels of any 1D potential, wave packets, spin matrices, Clebsch–Gordan coefficients, hydrogen functions and partial traces. It needs only NumPy.

## Build and test

```bash
cd tools && npm ci && cd ..       # KaTeX for the formulas
pip install markdown pygments numpy scipy
python3 tools/build.py            # writes docs/
python3 tools/check.py            # runs every program and exercise
```

How to write modules: [`tools/AUTHORING.md`](tools/AUTHORING.md).

## About the books

Text, programs and exercises are original. The map to the books is based on their published tables of contents. Nothing is copied from them, and they remain worth reading.

## Author and licence

Gokaran Shukla · [ORCID 0000-0001-9332-3332](https://orcid.org/0000-0001-9332-3332) · gokaran.shukla@gmail.com

Text and figures: CC BY 4.0. Code: MIT.
