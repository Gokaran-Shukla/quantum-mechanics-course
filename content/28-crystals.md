---
title: "Crystals, Bloch's Theorem, Bands"
part: Part VI · Solids
focus: ★★★ Core
time: 6 h
summary: Order makes bands. Lattices and cells; the reciprocal lattice and diffraction; Bloch's theorem; nearly free electrons and gaps; counting states, metals and insulators; Kronig–Penney; effective mass. Project - band structure of a real potential in one, two and three dimensions.
tag: In a perfect crystal waves aren't scattered. They become Bloch waves with a new energy law.
first: 1,2,3,4
---

The paradox of module 27, that electrons pass thousands of ions freely, dissolved in 1928 when Felix Bloch solved the Schrödinger equation in a periodic potential.

:::start
plain: Walk on stepping stones at regular distances. If your stride fits, you walk on for ever. With certain strides you keep stepping back. Those strides are forbidden: a gap. Irregular stones make you stumble: that's resistance.
can: work with reciprocal lattices
can: use Bloch's theorem
can: tell metals from insulators by counting
words: Bravais lattice, unit cell, reciprocal lattice, Brillouin zone, Bragg diffraction, structure factor, Bloch theorem, band gap, energy band, effective mass, Kronig–Penney model
:::

## 28.1 Lattices

A **Bravais lattice** is all points $\mathbf R=n_1\mathbf a_1+n_2\mathbf a_2+n_3\mathbf a_3$. There are 14 types in three dimensions. A crystal is lattice + basis: diamond is fcc with two atoms, graphene a triangular lattice with two atoms. The Wigner–Seitz cell is the region closer to one lattice point than to all others.

**Reciprocal lattice**: vectors $\mathbf G$ with $\ee^{\ii\mathbf G\cdot\mathbf R}=1$, $\mathbf b_1=2\pi\frac{\mathbf a_2\times\mathbf a_3}{\mathbf a_1\cdot(\mathbf a_2\times\mathbf a_3)}$ etc. Its Wigner–Seitz cell is the first **Brillouin zone**. fcc ↔ bcc.

**Diffraction** (von Laue): $\mathbf k'-\mathbf k=\mathbf G$, equivalent to Bragg's $2d\sin\theta=n\lambda$. Intensity ∝ $|S_{\mathbf G}|^2$, $S_{\mathbf G}=\sum_jf_j\ee^{\ii\mathbf G\cdot\mathbf d_j}$: the basis can extinguish peaks. This is the Born approximation of module 20.

:::exercise Which peaks?
Write `peaks(kind)` returning the first five values of $h^2+k^2+l^2$ seen for `"sc"`, `"bcc"`, `"fcc"`, `"diamond"` (cubic cell, equal atoms).

```python starter
import numpy as np

def peaks(kind):
    return [1, 2, 3, 4, 5]
```

```python solution
import numpy as np

def peaks(kind):
    fcc = [(0, 0, 0), (0, .5, .5), (.5, 0, .5), (.5, .5, 0)]
    basis = {"sc": [(0, 0, 0)], "bcc": [(0, 0, 0), (.5, .5, .5)], "fcc": fcc,
             "diamond": fcc + [(a + .25, b + .25, c + .25) for a, b, c in fcc]}[kind]
    seen = set()
    for h in range(7):
        for k in range(h + 1):
            for l in range(k + 1):
                if h and abs(sum(np.exp(2j * np.pi * (h * x + k * y + l * z)) for x, y, z in basis)) > 1e-9: seen.add(h * h + k * k + l * l)
    return sorted(seen)[:5]
```

```python tests
check(peaks("bcc") == [2, 4, 6, 8, 10], "bcc: h+k+l even")
check(peaks("fcc") == [3, 4, 8, 11, 12], "fcc: all even or all odd")
check(peaks("diamond") == [3, 8, 11, 16, 19], "diamond: some more are missing")
```

**Line by line.**

- An X-ray technician recognises the lattice from this list of numbers alone.
:::

## 28.2 Bloch's theorem

If $V(\mathbf r+\mathbf R)=V(\mathbf r)$, translations commute with $H$ and with each other, so

$$\boxed{\psi_{n\mathbf k}(\mathbf r)=\ee^{\ii\mathbf k\cdot\mathbf r}u_{n\mathbf k}(\mathbf r),\quad u(\mathbf r+\mathbf R)=u(\mathbf r)}$$

A plane wave times a periodic function. $\mathbf k$ is a label, defined up to $\mathbf G$: *crystal momentum*. Energies form **bands** $E_n(\mathbf k)$. A Bloch electron has a constant mean velocity $\mathbf v=\frac1\hbar\nabla_{\mathbf k}E$ for ever: no resistance in a perfect crystal.

:::widget kronig
:::

:::quiz single
Where does electrical resistance come from?
- [ ] Bloch's theorem
- [ ] Collisions with the regular lattice of ions
- [ ] The band gap
- [x] Deviations from periodicity: impurities, vibrations, and other electrons
> A perfect, cold crystal scatters nothing. Very pure metals at 4 K have mean free paths of centimetres.
:::

## 28.3 Weak potential: gaps

Expand in plane waves: $\left[\frac{\hbar^2(\mathbf k-\mathbf G)^2}{2m}-E\right]c_{\mathbf G}+\sum_{\mathbf G'}V_{\mathbf G'-\mathbf G}c_{\mathbf G'}=0$. A weak $V$ matters only where two plane waves have equal energy: on Bragg planes $|\mathbf k|=|\mathbf k-\mathbf G|$. There, degenerate perturbation theory (module 16):

$$E=\epsilon\pm|V_{\mathbf G}|,\qquad\text{gap}=2|V_{\mathbf G}| .$$

The two standing waves at the zone boundary put their density on the ions or between them: that's the energy difference.

:::exercise Central equation
Write `bands(V1, k, n)`: the lowest `n` energies for $V(x)=2V_1\cos\frac{2\pi x}a$ with $a=1$, $\hbar=m=1$, using plane waves $G=2\pi j$, $|j|\le7$.

```python starter
import numpy as np

def bands(V1, k, n=3):
    j = np.arange(-7, 8)
    return np.sort((k + 2 * np.pi * j) ** 2 / 2)[:n]
```

```python solution
import numpy as np

def bands(V1, k, n=3):
    j = np.arange(-7, 8)
    H = np.diag((k + 2 * np.pi * j) ** 2 / 2) + V1 * (np.eye(15, k=1) + np.eye(15, k=-1))
    return np.linalg.eigvalsh(H)[:n]
```

```python tests
import numpy as np
b = bands(0.5, np.pi)
check_close(b[1] - b[0], 1.0, "first gap = 2 |V1|", tol=0.01)
b = bands(0.5, 0.0)
check(0 < b[2] - b[1] < 0.05, "second gap: only in second order")
check_close(bands(0.5, 0.7), bands(0.5, 0.7 - 2 * np.pi), "k and k + G are the same state", tol=1e-3)
```

**Line by line.**

- $2V_1\cos\frac{2\pi x}{a}$ couples plane waves whose $G$ differ by one step.
:::

:::quiz single
The gap at the zone boundary for a weak potential is given by
- [ ] the Fermi energy
- [x] twice the Fourier component of the potential
- [ ] the temperature
- [ ] the average potential
> Degenerate perturbation theory with two plane waves.
:::

## 28.4 Counting

Each band holds exactly two electrons per primitive cell. So:

- odd number of electrons per cell → metal (if interactions don't interfere),
- even number → insulator if there's a gap everywhere, semimetal if bands overlap.

Diamond: 8 per cell, four full bands, gap 5.5 eV. Magnesium has 2, but its bands overlap: a metal. Nickel oxide has a partly filled band and yet insulates: a **Mott insulator** (module 26).

:::quiz single
A band can hold, per primitive cell,
- [ ] 8 electrons
- [x] 2 electrons
- [ ] 1 electron
- [ ] as many as fit
> One state per cell and spin.
:::

## 28.5 Effective mass

Near a band edge $E\approx E_0+\frac{\hbar^2k^2}{2m^*}$, $\frac1{m^*}=\frac1{\hbar^2}\frac{\dd^2E}{\dd k^2}$. From $\mathbf k\cdot\mathbf p$ perturbation theory $\frac{m}{m^*}\approx1+\frac{2p^2}{mE_g}$: small gaps give light electrons. GaAs 0.067, InSb 0.014. At the top of a band $m^*<0$: describe the empty state as a positive **hole**.

:::quiz multi
Which statements are right?
- [x] A full band carries no current
- [x] $\hbar\mathbf k$ isn't the electron's momentum in a crystal
- [x] The gap at a Bragg plane is $2|V_{\mathbf G}|$ to lowest order
- [ ] An even number of electrons per cell always gives an insulator
> See magnesium.
:::

## This module on one page

- Lattice + basis; $\ee^{\ii\mathbf G\cdot\mathbf R}=1$; Laue $\Delta\mathbf k=\mathbf G$.
- $\psi=\ee^{\ii\mathbf k\cdot\mathbf r}u_{\mathbf k}$, bands $E_n(\mathbf k)$, $\mathbf v=\nabla E/\hbar$.
- Gap $2|V_{\mathbf G}|$; two electrons per cell and band.
- $1/m^*=E''/\hbar^2$.

| Common mistake | Better |
|---|---|
| Confusing lattice points with atoms | Lattice + basis |
| Bands need strong potentials | Any periodic potential opens gaps in 1D |

## Challenge questions

**1.** Why does graphene count as a crystal with two atoms per cell, although all atoms are equal?

:::answer
The neighbours of the two kinds point in opposite directions. No translation maps one onto the other. This basis is the origin of the Dirac points (module 29).
:::

**2.** Can a 1D crystal with weak potential and one electron per atom lower its energy by distorting?

:::answer
Yes. Pairing the atoms doubles the cell and opens a gap at $k_F$. The gain $\sim\Delta^2\ln\frac{E_F}\Delta$ beats the elastic cost $\Delta^2$: Peierls transition, seen in polyacetylene.
:::

## Plan your project: a band-structure program

Plane-wave program: a Kronig–Penney chain compared with its exact condition, a square lattice with its Fermi surface at different fillings, and silicon's bands with the empirical pseudopotential of Cohen and Bergstresser (1966).

**Plan before you code.** Silicon: $V_{\mathbf G}=V^S(|\mathbf G|^2)\cos(\mathbf G\cdot\boldsymbol\tau)$, $\boldsymbol\tau=\frac a8(1,1,1)$, with $V_3^S=-0.21$, $V_8^S=0.04$, $V_{11}^S=0.08$ Ry, $a=5.43$ Å.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

# 1. Kronig-Penney: delta combs V = P sum delta(x - n), exact condition cos k = cos q + (P/q) sin q, E = q^2/2
P, J = 3.0, np.arange(-60, 61)
def pw(k): return np.linalg.eigvalsh(np.diag((k + 2 * np.pi * J) ** 2 / 2) + P)[:3]
def exact(k):
    q = np.linspace(1e-3, 10, 200001); g = np.cos(q) + P / q * np.sin(q) - np.cos(k); i = np.nonzero(g[1:] * g[:-1] < 0)[0]
    return (q[i] - g[i] * (q[i + 1] - q[i]) / (g[i + 1] - g[i]))[:3] ** 2 / 2
print("Kronig-Penney, lowest three bands (121 plane waves / exact)")
for k in (0.5, 1.5, 3.0): print(f"   k = {k}:  {np.round(pw(k), 3)}   {np.round(exact(k), 3)}")

# 2. square lattice, weak potential
g = [(a, b) for a in range(-3, 4) for b in range(-3, 4)]
def sq(kx, ky, V=0.10):
    H = np.diag([((kx + a) ** 2 + (ky + b) ** 2) / 2 for a, b in g]).astype(float)
    for i, p in enumerate(g):
        for j, q in enumerate(g):
            if abs(p[0] - q[0]) + abs(p[1] - q[1]) == 1: H[i, j] = -V / 4
    return np.linalg.eigvalsh(H)
n = 24; ks = (np.arange(n) + 0.5) / n - 0.5
E = np.array([[sq(a, b)[:3] for b in ks] for a in ks])                    # k in units of 2 pi / a
s = np.sort(E.ravel())
for fill in (1, 2):
    mu = s[fill * n * n // 2 - 1 : fill * n * n // 2 + 1].mean()
    print(f"\nsquare lattice, {fill} electron(s) per cell: '#' first band occupied, '+' also second band")
    for b in range(0, n, 2): print("   " + "".join("+" if E[a, b, 1] < mu else "#" if E[a, b, 0] < mu else "." for a in range(n)))

# 3. silicon with three numbers
a0, Ry = 5.43 / 0.529177, 13.6057
G = [np.array([h, k, l]) for h in range(-5, 6) for k in range(-5, 6) for l in range(-5, 6) if h % 2 == k % 2 == l % 2 and h * h + k * k + l * l <= 27]
VS = {3: -0.21, 8: 0.04, 11: 0.08}
V = np.array([[VS.get(int(d @ d), 0.0) * np.cos(np.pi / 4 * d.sum()) for q in G for d in [p - q]] for p in G])
def si(k): return np.linalg.eigvalsh(np.diag([((np.array(k) + q) @ (np.array(k) + q)) * (2 * np.pi / a0) ** 2 for q in G]) + V)[:8] * Ry
top = si((0, 0, 0))[3]
print("\nsilicon from three form factors (eV, from the valence band top), basis of", len(G), "plane waves")
for name, k in (("Gamma", (0, 0, 0)), ("X", (1, 0, 0)), ("L", (.5, .5, .5))): print(f"   {name:6s}", np.round(si(k) - top, 2))
path = np.linspace(0, 1, 101); c = np.array([si((x, 0, 0))[4] for x in path]) - top; i = int(np.argmin(c))
print(f"   indirect gap {c[i]:.2f} eV at k = {path[i]:.2f} X (measured 1.17 eV at 0.85 X); direct gap at Gamma {si((0,0,0))[4]-top:.2f} eV (3.4 eV)")
```

The program prints:

```text
Kronig-Penney, lowest three bands (121 plane waves / exact)
   k = 0.5:  [ 2.07  18.468 26.642]   [ 2.064 18.464 26.623]
   k = 1.5:  [ 2.93  14.002 33.148]   [ 2.925 13.991 33.135]
   k = 3.0:  [ 4.902  9.526 44.133]   [ 4.902  9.51  44.131]

square lattice, 1 electron(s) per cell: '#' first band occupied, '+' also second band
   ........................
   ..........###...........
   ......############......
   ....################....
   ...##################...
   ..###################...
   ..####################..
   ...##################...
   ....################....
   .....##############.....
   ........########........
   ........................

square lattice, 2 electron(s) per cell: '#' first band occupied, '+' also second band
   ...######++++++######...
   .######################.
   ########################
   ########################
   ########################
   +######################+
   +######################+
   +######################+
   ########################
   ########################
   ########################
   ..####################..

silicon from three form factors (eV, from the valence band top), basis of 169 plane waves
   Gamma  [-12.61  -0.    -0.     0.     3.42   3.42   3.42   3.89]
   X      [-8.33 -8.33 -3.   -3.    0.95  0.95 12.15 12.15]
   L      [-10.24  -7.37  -1.25  -1.25   1.88   3.98   3.98   7.98]
   indirect gap 0.82 eV at k = 0.85 X (measured 1.17 eV at 0.85 X); direct gap at Gamma 3.42 eV (3.4 eV)
```

**Line by line.**

- The delta comb has the same Fourier component $P$ for all $G$, so it's added to every element. Convergence is slow because of the sharp potential, yet two to three digits are right.
- In the square lattice one electron per cell fills half of the first zone: a metal. Two electrons per cell would fit one band, but the potential is too weak: electrons spill into the second band and leave holes in the corners.
- For silicon only three numbers enter, fitted in 1966 to optical data. They give the whole band structure, including an *indirect* gap near $0.85$ X. That's why silicon is a poor light emitter.
:::

**Going further.** Do germanium, GaAs (add antisymmetric form factors) and find their lowest conduction-band minima.

## The research frontier

Topological band theory classifies all crystals by symmetry; about a quarter of known materials turn out to be topological. Twisting two layers makes artificial lattices of 100 Å.

**Read next.** Module 29: bands from atoms.

## Sixteen books, one chapter

:::merge
all: Translation symmetry gives Bloch waves, bands, gaps at Bragg planes, and a counting rule for metals and insulators.
ashcroft 4:28.1; 5:28.1; 6:28.1; 7:28.1; 8:28.2,28.4; 9:28.3 | is the foundation of this module: lattices, X rays, symmetry, two proofs of Bloch's theorem, weak potentials.
griffiths 5:28.2,28.4 | gives Bloch's theorem and the delta comb in a few pages.
feynman 13:28.2,28.5 | derives bands from hopping amplitudes, with effective mass and trapping.
ballentine 5:28.1,28.2 | proves Bloch's theorem and links diffraction with momentum.
weinberg 5:28.3 | treats band structure as perturbation theory.
bransden 16:28.2,28.4 | includes periodic potentials among applications.
sakurai 4:28.2 | uses lattice translation as a discrete symmetry.
differ: G defined with or without 2π. Crystallographers leave it out.
:::

**Further reading on this topic**

:::books
ashcroft | Chapters 4 to 9 | The standard
feynman | Chapter 13 | Intuition
:::
