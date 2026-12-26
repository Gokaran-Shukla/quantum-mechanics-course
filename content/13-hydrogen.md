---
title: "Central Potentials and Hydrogen"
part: Part III · Symmetry and Spin
focus: ★★★ Core
time: 6 h
summary: The atom that taught physics everything. Reduction to one radial equation; spherical wells and the isotropic oscillator; hydrogen levels, orbitals and averages; why s, p and d differ in other atoms; the hidden symmetry; hydrogen-like systems from positronium to excitons; quantum dots. Project - a radial solver for atoms.
tag: Separate the angles, solve one radial equation, and you have hydrogen.
first: 1,2,3,4
---

A force that depends only on distance conserves angular momentum. The three-dimensional problem collapses to one dimension.

:::start
plain: A planet's orbit is described by its distance and its angle, and the angle part follows from the constant swing. The atom works in the same way. Only the distance needs calculating, and it's a one-dimensional problem you already know.
can: reduce any central problem to a radial equation
can: use hydrogen formulas for many systems
can: explain the shells of real atoms
words: central potential, radial equation, principal quantum number, Bohr radius, Rydberg energy, reduced mass, orbital, quantum defect, exciton, positronium
:::

## 13.1 The radial equation

$\psi=\frac{u(r)}rY_{lm}$ gives a one-dimensional equation on $r>0$:

$$-\frac{\hbar^2}{2\mu}u''+\left[V(r)+\frac{\hbar^2l(l+1)}{2\mu r^2}\right]u=Eu,\qquad u(0)=0,\quad\int_0^\infty|u|^2\dd r=1 .$$

$\mu$ is the reduced mass. $E$ doesn't depend on $m$. $u\sim r^{l+1}$ at the origin.

In 3D a well binds only if it's strong enough: a spherical well needs $V_0R^2>\frac{\pi^2\hbar^2}{8\mu}$. Unlike in 1D and 2D.

:::quiz single
How many radial nodes has the 4d function?
- [ ] 0
- [x] 1
- [ ] 3
- [ ] 2
> n − l − 1 = 4 − 2 − 1.
:::

## 13.2 Hydrogen

With $V=-\frac{Ze^2}{4\pi\varepsilon_0r}$:

$$\boxed{E_n=-\frac{Z^2\,\text{Ry}}{n^2}},\quad\text{Ry}=\frac{\mu e^4}{2(4\pi\varepsilon_0)^2\hbar^2}=13.606\text{ eV},\quad n=1,2,\dots,\ l=0\dots n-1 .$$

Degeneracy $n^2$ (times 2 for spin). The ground state is $\psi=\frac{1}{\sqrt{\pi a_0^3}}\ee^{-r/a_0}$. Radial functions have $n-l-1$ nodes.

| Average | Value (units $a_0/Z$) |
|---|---|
| $\expval r$ | $\frac12[3n^2-l(l+1)]$ |
| $\expval{1/r}$ | $\frac1{n^2}$ |
| $\expval{1/r^2}$ | $\frac{1}{n^3(l+\frac12)}$ |
| $\expval{1/r^3}$ | $\frac{1}{n^3l(l+\frac12)(l+1)}$ |
| $\lvert\psi(0)\rvert^2$ | $\frac{1}{\pi n^3}\delta_{l0}$ |

Virial theorem: $\expval T=-E$, $\expval V=2E$.

:::widget hydrogen
:::

:::exercise Averages
Use `qm.hydrogen_R(n, l, r)` to write `mean(n, l, k)` $=\expval{r^k}$ by integration.

```python starter
import numpy as np, qm

def mean(n, l, k):
    return float(n) ** (2 * k)
```

```python solution
import numpy as np, qm

def mean(n, l, k):
    r = np.linspace(1e-6, 12 * n * n + 30, 60001)
    return np.sum(qm.hydrogen_R(n, l, r) ** 2 * r ** (2 + k)) * (r[1] - r[0])
```

```python tests
check_close(mean(1, 0, 1), 1.5, "1s: <r> = 1.5 a0", tol=1e-3)
check_close(mean(3, 2, 1), 10.5, "3d is smaller than ...", tol=1e-3)
check_close(mean(3, 0, 1), 13.5, "... 3s", tol=1e-3)
check_close(mean(4, 1, -1), 1 / 16, "<1/r> depends on n only", tol=1e-5)
check_close(mean(2, 1, -3), 1 / 24, "<1/r^3>, needed for fine structure", tol=1e-4)
```

**Line by line.**

- The factor $r^2$ comes from the volume element. Forgetting it is the most common error with radial functions.
:::

:::quiz single
Where is the electron of the hydrogen ground state most likely to be found?
- [x] The density per volume is highest at the nucleus; the density per *distance* is highest at $a_0$
- [ ] On a circular orbit
- [ ] At $r=a_0$ as a point in space, and nowhere near the proton
- [ ] At $1.5a_0$
> $|\psi|^2$ peaks at $r=0$; $4\pi r^2|\psi|^2$ peaks at $a_0$. Two different questions.
:::

:::quiz single
What is the binding energy of the last electron of He⁺?
- [ ] 24.6 eV
- [x] 54.4 eV
- [ ] 13.6 eV
- [ ] 27.2 eV
> Z² × 13.6 eV with Z = 2. (24.6 eV is for neutral helium.)
:::

## 13.3 Why so degenerate?

Levels with different $l$ coincide. For a pure $1/r$ force the **Runge–Lenz vector** $\mathbf A=\frac{1}{2m}(\mathbf p\times\mathbf L-\mathbf L\times\mathbf p)-\frac{Ze^2}{4\pi\varepsilon_0}\hat{\mathbf r}$ is conserved. Classically: the ellipse doesn't precess. Together with $\mathbf L$ it forms SO(4). Pauli found the levels from this algebra in 1926, before Schrödinger.

Any change of the potential lifts it. In sodium an s electron dives into the core and feels more charge: $E_{nl}=-\frac{\text{Ry}}{(n-\delta_l)^2}$ with **quantum defects** $\delta_s=1.35$, $\delta_p=0.86$, $\delta_d=0.01$. That explains the order of filling of shells (module 24).

## 13.4 Hydrogen everywhere

Energies scale as $\frac{\mu Z^2}{\varepsilon^2}$, lengths as $\frac{\varepsilon}{\mu Z}$.

| System | Change | Binding | Size |
|---|---|---|---|
| Positronium | $\mu=\frac12$ | 6.8 eV | 1.06 Å |
| Muonic hydrogen | $\mu=186$ | 2.53 keV | 0.0028 Å |
| Donor in GaAs | $m=0.067$, $\varepsilon=12.9$ | 5.5 meV | 100 Å |
| Exciton in GaAs | $\mu=0.057$ | 4.7 meV | 120 Å |
| Rydberg atom $n=50$ | | 5.4 meV | 0.13 μm |

:::exercise Scaling
Write `system(mu, eps, Z, n)` returning binding energy in meV and orbit size $\frac{\varepsilon n^2}{\mu Z}a_0$ in Å.

```python starter
def system(mu, eps=1.0, Z=1, n=1):
    return 13605.7, 0.529
```

```python solution
def system(mu, eps=1.0, Z=1, n=1):
    return 13605.7 * mu * Z**2 / eps**2 / n**2, 0.529177 * eps * n**2 / mu / Z
```

```python tests
check_close(system(0.067, 12.9)[0], 5.48, "donor in GaAs: 5.5 meV", tol=0.02)
check_close(system(0.067, 12.9)[1], 101.9, "spread over 100 angstrom", tol=0.2)
check_close(system(0.5)[0], 6802.8, "positronium: 6.8 eV", tol=0.2)
check_close(system(1.0, n=50)[1], 1322.9, "Rydberg atom: 0.13 micrometre", tol=0.2)
```

**Line by line.**

- The donor orbit covers about $10^5$ atoms. That's why a dielectric constant makes sense there.
:::

## 13.5 Other solvable cases

**Spherical box** of radius $R$: $E=\frac{\hbar^2z_{nl}^2}{2\mu R^2}$ with zeros of spherical Bessel functions ($z=\pi$ for 1s, 4.493 for 1p, 5.763 for 1d). Semiconductor nanocrystals follow it: small dots glow blue, large ones red (Nobel Prize 2023).

**Isotropic oscillator**: $E=\hbar\omega(2n_r+l+\frac32)$, the start of the nuclear shell model (module 37).

:::quiz multi
Which statements about hydrogen are right?
- [x] For given $n$, larger $l$ means a more circular orbit
- [ ] 2s and 2p have equal energy in every atom
- [x] $\expval{1/r}$ depends on $n$ only
- [x] Only s states have a density at the nucleus (non-relativistically)
> The equality of 2s and 2p needs a pure $1/r$ potential. In lithium they differ by 1.85 eV.
:::

## This module on one page

- $u=rR$: 1D equation with $\frac{\hbar^2l(l+1)}{2\mu r^2}$.
- $E_n=-\frac{Z^2\text{Ry}}{n^2}$, degeneracy $n^2$, $n-l-1$ radial nodes.
- Scaling $\mu Z^2/\varepsilon^2$ and $\varepsilon/\mu Z$.
- Core penetration: $s<p<d$ in energy.
- In 3D shallow wells don't bind.

| Common mistake | Better |
|---|---|
| Normalising $R$ without $r^2$ | $\int R^2r^2\dd r=1$ |
| "Orbitals are orbits" | They're standing waves |

## Challenge questions

**1.** Derive the ground state energy from uncertainty alone.

:::answer
Minimise $\frac{\hbar^2}{2mr^2}-\frac{e^2}{r}$ (Gaussian units): $r=\frac{\hbar^2}{me^2}$, $E=-\frac{me^4}{2\hbar^2}$. Exactly right, by luck in the factor.
:::

**2.** How does deuterium's spectrum differ from hydrogen's?

:::answer
The reduced mass is larger by $2.7\times10^{-4}$, so lines shift by 0.18 nm for Hα. Urey discovered deuterium in this way in 1931.
:::

## Plan your project: radial solver

Solve the radial equation on a logarithmic grid with Numerov-type shooting or matrices for hydrogen, a spherical box, the oscillator, and a sodium-like screened potential. Extract quantum defects and compare with measured ones.

**Plan before you code.** Use $r=\ee^s$, $u=\ee^{s/2}y$: $y''=\left[\frac14+l(l+1)+2r^2(V-E)\right]y$. Count nodes and bisect, as in module 6.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

h = 0.002; s = h * np.arange(-5750, 3001); r = np.exp(s)            # r = 1 is a grid point

def count(E, l, V):
    g = 0.25 + l * (l + 1) + 2 * r * r * (V - E)
    f = 1 - h * h / 12 * g
    far = np.nonzero((V + l * (l + 1) / 2 / r**2 - E) * r * r > 0)[0]
    a, b, n = r[0] ** (l + 0.5), r[1] ** (l + 0.5), 0
    f = f.tolist(); N = len(r)
    for i in range(1, N - 1):
        c = ((12 - 10 * f[i]) * b - f[i - 1] * a) / f[i + 1]
        if (c < 0) != (b < 0): n += 1
        a, b = b, c
        if abs(b) > 1e150 or (i + 2 < N and V[i + 2] > 1e6): break   # deep in the forbidden region, or at a hard wall
    return n

def level(k, l, V, lo, hi, tol=1e-9):                          # k = number of radial nodes
    while hi - lo > tol:
        m = (lo + hi) / 2
        lo, hi = (lo, m) if count(m, l, V) > k else (m, hi)
    return (lo + hi) / 2

print("hydrogen (Hartree)      computed      -1/(2n^2)")
for n, l in ((1, 0), (2, 0), (2, 1), (3, 2)): print(f"   n = {n}, l = {l}        {level(n-l-1, l, -1/r, -2, 0):.7f}    {-0.5/n**2:.7f}")
osc = r * r / 2
print("isotropic oscillator: ", [round(level(k, l, osc, 0, 9, 1e-7), 5) for k, l in ((0, 0), (0, 1), (0, 2), (1, 0))], " exact 1.5, 2.5, 3.5, 3.5")
box = np.where(r < 1.0001, 0.0, 1e7)
print("box of radius 1, sqrt(2E):", [round(float(np.sqrt(2 * level(k, l, box, 0, 60, 1e-6))), 3) for k, l in ((0, 0), (0, 1), (0, 2), (1, 0))], " exact 3.142, 4.493, 5.763, 6.283")
hulth = lambda g: -g * np.where(r < 1, 1.0, 0.0)
for g in (1.1, 1.3): print(f"well of radius 1, depth {g}: bound states below 0: {count(-1e-6, 0, hulth(g))}   (limit pi^2/8 = 1.234)")

def sodium(d): return -(1 + 10 * np.exp(-r / d[0]) * (1 + d[1] * r)) / r   # nucleus 11, ten core electrons
V = sodium((0.2683, 1.0)); Vb = lambda d: -(1 + 10 * np.exp(-d * r)) / r
lo, hi = 1.0, 3.5                                               # fit one number to the 3s energy, -5.139 eV
for _ in range(25):
    m = (lo + hi) / 2
    lo, hi = (m, hi) if level(2, 0, Vb(m), -3, 0, 1e-6) < -5.139 / 27.2114 else (lo, m)
print(f"\nsodium: screening exp(-{m:.3f} r) fitted to the 3s level")
print("  state   energy (eV)   quantum defect   measured defect")
for (n, l), ex in zip(((3, 0), (4, 0), (3, 1), (4, 1), (3, 2)), (1.37, 1.36, 0.88, 0.87, 0.01)):
    e = level(n - l - 1, l, Vb(m), -3, -1e-3, 1e-8)
    print(f"   {n}{'spd'[l]}      {e*27.2114:7.3f}        {n-1/np.sqrt(-2*e):6.3f}           {ex:.2f}")
```

The program prints:

```text
hydrogen (Hartree)      computed      -1/(2n^2)
   n = 1, l = 0        -0.5000000    -0.5000000
   n = 2, l = 0        -0.1250000    -0.1250000
   n = 2, l = 1        -0.1250000    -0.1250000
   n = 3, l = 2        -0.0555556    -0.0555556
isotropic oscillator:  [1.5, 2.5, 3.5, 3.5]  exact 1.5, 2.5, 3.5, 3.5
box of radius 1, sqrt(2E): [3.142, 4.493, 5.763, 6.283]  exact 3.142, 4.493, 5.763, 6.283
well of radius 1, depth 1.1: bound states below 0: 0   (limit pi^2/8 = 1.234)
well of radius 1, depth 1.3: bound states below 0: 1   (limit pi^2/8 = 1.234)

sodium: screening exp(-2.364 r) fitted to the 3s level
  state   energy (eV)   quantum defect   measured defect
   3s       -5.139         1.373           1.37
   4s       -1.955         1.362           1.36
   3p       -3.067         0.894           0.88
   4p       -1.400         0.882           0.87
   3d       -1.516         0.004           0.01
```

**Line by line.**

- The logarithmic grid puts as many points near the nucleus as far out.
- Counting nodes finds each state, as in one dimension. Hydrogen, oscillator and box come out to five digits or better.
- A well that is too shallow has no bound state at all: a typical feature of three dimensions.
- For sodium one number was fitted to one level. The model then gives the right pattern: s electrons with a large defect, p with less, d nearly hydrogenic. All defects come out within about 0.02 of the measured ones, although a real core isn't a simple exponential.
:::

**Going further.** Add the density of the core self-consistently: that's the Hartree method of module 24.

## The research frontier

Lasers measure 1S–2S in hydrogen to 15 digits, and the same line in antihydrogen. Rydberg atoms with $n\approx60$ block their neighbours and make quantum gates.

**Read next.** Module 14: spin.

## Sixteen books, one chapter

:::merge
all: Angular momentum separates off, and the Coulomb problem has levels −Ry/n² with extra degeneracy.
griffiths 4:13.1,13.2 | solves hydrogen by power series with every step shown.
mahan 5:13.1,13.2,13.5 | covers two and three dimensions, with alkali atoms and confluent functions.
shankar 13:13.1,13.2,13.3 | discusses the degeneracy and multi-electron consequences.
cohen 7:13.1,13.2,13.4 | adds excitons, muonic atoms and hydrogen-like systems in complements.
landau 5:13.1,13.2,13.5 | treats spherical waves and falling to the centre.
weinberg 2:13.1,13.2; 4:13.3 | derives the levels a second time from the Runge–Lenz vector.
feynman 19:13.1,13.2 | goes on to the periodic table.
dirac 6:13.2 | solves hydrogen with operators.
messiah 9:13.1; 11:13.2 | includes parabolic coordinates and the continuum.
merzbacher 12:13.1,13.2 | includes the threshold and scattering states.
zettili 6:13.1,13.2,13.5 | works out box, oscillator and hydrogen.
gottfried 5:13.2,13.3 | uses hydrogen for precision physics.
bransden 7:13.1,13.2,13.5 | is complete and clear.
differ: R(r) or u(r)=rR(r), and normalisation of Laguerre polynomials: check before copying formulas.
:::

**Further reading on this topic**

:::books
griffiths | Chapter 4 | The standard derivation
weinberg | Section on the Runge–Lenz vector | The hidden symmetry
:::
