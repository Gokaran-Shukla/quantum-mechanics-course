---
title: "Relativistic Quantum Mechanics"
part: Part VII · Modern Topics
focus: ★★ Important
time: 6 h
summary: Quantum mechanics meets relativity. Klein–Gordon and its troubles; Dirac's equation; spin, g = 2 and antimatter for free; free solutions and helicity; the non-relativistic limit; hydrogen exactly; Klein tunnelling; why fields are needed. Project - Dirac levels of hydrogen, zitterbewegung and Klein's paradox.
tag: Dirac asked for an equation linear in time. He got spin, magnetism and antimatter as gifts.
first: 1,2,3
---

Schrödinger's equation treats time and space differently. For heavy atoms, graphene and particle physics that isn't good enough.

:::start
plain: Dirac looked for the square root of an equation, as −1 needed a new kind of number. The root needed four components instead of one. Two turned out to be the spin. The other two were a mystery until the positron was found.
can: write and solve the free Dirac equation
can: derive g = 2 and fine structure
can: explain Klein tunnelling
words: Klein–Gordon equation, Dirac equation, gamma matrices, spinor, antiparticle, helicity, Klein paradox, zitterbewegung, Compton wavelength, Weyl equation
:::

## 34.1 Klein–Gordon

$E^2=p^2c^2+m^2c^4$ with $E\to\ii\hbar\partial_t$:

$$\left[\frac1{c^2}\partial_t^2-\nabla^2+\left(\frac{mc}\hbar\right)^2\right]\phi=0 .$$

It has solutions with $E<0$, and its conserved density $\frac{\ii\hbar}{2mc^2}(\phi^*\partial_t\phi-\phi\,\partial_t\phi^*)$ can be negative, so it isn't a probability. Read as *charge* density it's fine: it describes spin-0 particles such as pions. Static solution: $\frac{\ee^{-mcr/\hbar}}r$, Yukawa's force with range $\frac\hbar{mc}$: 1.4 fm for the pion.

## 34.2 Dirac

Demand first order in time *and* space:

$$\boxed{\;\ii\hbar\,\partial_t\psi=\left(c\,\boldsymbol\alpha\cdot\mathbf p+\beta mc^2\right)\psi\;}$$

$H^2=p^2c^2+m^2c^4$ needs $\{\alpha_i,\alpha_j\}=2\delta_{ij}$, $\{\alpha_i,\beta\}=0$, $\beta^2=1$: matrices, at least $4\times4$:

$$\alpha_i=\begin{pmatrix}0&\sigma_i\\\sigma_i&0\end{pmatrix},\qquad\beta=\begin{pmatrix}1&0\\0&-1\end{pmatrix}.$$

ψ is a four-component **spinor**, $\psi^\dagger\psi$ a proper density. $\mathbf L$ isn't conserved, but $\mathbf L+\frac\hbar2\boldsymbol\Sigma$ is: spin ½ comes out.

:::exercise Dirac's algebra
Write `hamiltonian(p, m)` ($c=\hbar=1$) for a momentum vector, and `helicity(p)` $=\boldsymbol\Sigma\cdot\hat{\mathbf p}$.

```python starter
import numpy as np, qm

def hamiltonian(p, m):
    return np.eye(4) * m

def helicity(p):
    return np.eye(4)
```

```python solution
import numpy as np, qm

S = [qm.sx, qm.sy, qm.sz]

def hamiltonian(p, m):
    sp = sum(a * s for a, s in zip(p, S))
    return np.kron(qm.sx, sp) + m * np.kron(qm.sz, np.eye(2))

def helicity(p):
    return np.kron(np.eye(2), sum(a * s for a, s in zip(p, S))) / np.linalg.norm(p)
```

```python tests
import numpy as np
p, m = np.array([0.3, -1.1, 0.7]), 0.9
E = np.sqrt(p @ p + m * m)
H = hamiltonian(p, m)
check_close(np.linalg.eigvalsh(H), [-E, -E, E, E], "+-E, each twice")
check(np.allclose(H @ helicity(p), helicity(p) @ H), "helicity is conserved")
check(np.allclose(H @ H, E**2 * np.eye(4)), "H squared is p^2 + m^2")
```

**Line by line.**

- `np.kron(sx, sp)` puts $\boldsymbol\sigma\cdot\mathbf p$ into the off-diagonal blocks.
:::

:::quiz single
Why does the Dirac equation need matrices?
- [ ] Because of gravity
- [ ] To save space
- [x] Numbers can't satisfy the anticommutation rules
- [ ] For three dimensions of space
> α and β must square to 1 and anticommute.
:::

## 34.3 Negative energies

States come in pairs $\pm E$ with a gap $2mc^2$. Dirac: all negative states are filled; a hole in the sea is a particle with charge $+e$. Anderson found the **positron** in 1932. The better reading: a field theory in which particle number isn't fixed. Localising a particle within $\frac\hbar{mc}$ (Compton wavelength, 0.0039 Å) creates pairs, so a one-particle theory has limits.

:::widget dirac
:::

:::quiz single
In which material do electrons obey a Dirac equation without mass?
- [x] Graphene, with $c$ replaced by $v_F\approx c/300$
- [ ] Silicon
- [ ] Diamond
- [ ] Copper
> Module 29. The "spin" is the sublattice. In three dimensions Weyl semimetals such as TaAs do it.
:::

## 34.4 Slow electrons

For $E\approx mc^2$ the lower components are small, $\chi\approx\frac{\boldsymbol\sigma\cdot(\mathbf p-q\mathbf A)}{2mc}\varphi$. Eliminating them gives Pauli's equation with **g = 2**, and to the next order all fine-structure terms of module 17 with the right factors.

**Hydrogen exactly**:

$$E_{nj}=mc^2\left[1+\left(\frac{Z\alpha}{n-(j+\frac12)+\sqrt{(j+\frac12)^2-Z^2\alpha^2}}\right)^2\right]^{-1/2}.$$

$2s_{1/2}$ and $2p_{1/2}$ equal; the measured difference is the Lamb shift. For a point nucleus the formula fails at $Z=137$; with a real nucleus the level reaches $-mc^2$ at $Z\approx173$ and the vacuum should emit positrons.

:::exercise Expand Dirac's formula
Write `dirac(n, j, Z)` returning $E-mc^2$ in eV ($mc^2=510\,998.95$ eV, $\alpha=\frac1{137.035999}$).

```python starter
def dirac(n, j, Z=1):
    return -13.6057 * Z**2 / n**2
```

```python solution
import numpy as np

def dirac(n, j, Z=1):
    a = Z / 137.035999
    x = a / (n - (j + 0.5) + np.sqrt((j + 0.5) ** 2 - a * a))
    return 510998.95 * (1 / np.sqrt(1 + x * x) - 1)
```

```python tests
import numpy as np
check_close(dirac(1, 0.5), -13.60587, "hydrogen (infinite nuclear mass)", tol=2e-5)
check_close((dirac(2, 1.5) - dirac(2, 0.5)) / 4.135667e-9, 10950, "fine structure in MHz (about 10950)", tol=15)
check_close(dirac(1, 0.5, 92) / 1000, -132.28, "uranium: 132 keV instead of 115", tol=0.05)
```

**Line by line.**

- For small numbers subtracting 1 loses digits: 13.6 out of 511 000 is still fine in double precision.
:::

:::quiz single
The factor g = 2 of the electron
- [ ] follows from classical rotation
- [ ] is exact to all digits
- [ ] must be put in by hand
- [x] follows from the Dirac equation
> QED corrects it by about 0.1 %.
:::

## 34.5 Klein tunnelling

A particle meets a step $V>E+mc^2$. Inside, negative-energy states are available, and it goes *through*, better the higher the step. For massless particles in head-on incidence the transmission is 1 whatever the barrier: chirality forbids reflection. Seen in graphene (2009). That's why graphene makes poor transistors.

## 34.6 Beyond

Combining quantum mechanics and relativity forces fields: particles are created and destroyed, spin and statistics are linked, antiparticles must exist. Quantum electrodynamics corrects $g$: $\frac g2=1+\frac\alpha{2\pi}+\dots=1.00115965218$, agreeing with experiment to 12 digits.

:::quiz multi
Which statements are right?
- [ ] The Dirac equation explains the Lamb shift
- [x] Klein–Gordon's density can be read as charge density
- [x] The velocity operator $c\boldsymbol\alpha$ has eigenvalues ±c
- [x] $g=2$ follows from the Dirac equation with minimal coupling
> The last point is behind zitterbewegung: interference between positive- and negative-energy parts.
:::

## This module on one page

- Klein–Gordon: second order, spin 0.
- $H=c\boldsymbol\alpha\cdot\mathbf p+\beta mc^2$, $\{\alpha_i,\alpha_j\}=2\delta_{ij}$.
- $E=\pm\sqrt{p^2c^2+m^2c^4}$; holes are antiparticles.
- $g=2$, fine structure, exact hydrogen.
- Klein tunnelling.

| Common mistake | Better |
|---|---|
| Four components = space-time | Spin × particle/antiparticle |
| Negative solutions can be dropped | They're needed for completeness |

## Challenge questions

**1.** Why does relativity make gold yellow?

:::answer
$\frac vc\approx Z\alpha=0.58$ for inner s electrons. Their mass grows, orbits shrink, also the outer 6s, which sinks. The d electrons are better screened and rise. The gap 5d→6s falls from the ultraviolet to 2.4 eV: blue is absorbed.
:::

**2.** What does charge conjugation do?

:::answer
$\psi_c=\ii\gamma^2\psi^*$ solves the same equation with the opposite charge. A particle equal to its own antiparticle is a Majorana fermion; the search goes on for neutrinos and in superconductors.
:::

## Plan your project: three experiments with Dirac

(a) Solve the radial Dirac equation for hydrogen-like ions numerically and compare with the exact formula. (b) Propagate a 1D Dirac packet and find zitterbewegung. (c) Transmission through a barrier for different masses.

**Plan before you code.** (a) Shoot from the origin with $r^{\gamma}$ behaviour and from outside; match. (b) FFT: exact $2\times2$ exponential for each $k$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

c = 137.035999                                                 # atomic units
def mismatch(E, kap, Z):                                       # P' = -k/r P + (E + 2c^2 + Z/r)/c Q ;  Q' = k/r Q - (E + Z/r)/c P
    g = np.sqrt(kap**2 - (Z / c) ** 2); rm = 4.0 / Z * abs(E / (Z * Z)) ** -0.5 * 0.7
    def f(s, y): r = np.exp(s); return np.array([-kap * y[0] + (E * r + 2 * c * c * r + Z) / c * y[1], kap * y[1] - (E * r + Z) / c * y[0]])
    def run(s, y, e, n):
        h = (e - s) / n
        for _ in range(n):
            a = f(s, y); b = f(s + h / 2, y + h / 2 * a); d = f(s + h / 2, y + h / 2 * b); q = f(s + h, y + h * d)
            y = y + h / 6 * (a + 2 * b + 2 * d + q); s += h
        return y / np.hypot(*y)
    r0, lam = 1e-7 / Z, np.sqrt(-E * (2 + E / c / c)); rx = 32 / lam
    u = run(np.log(r0), np.array([1.0, c * (kap + g) / Z * 1.0 if abs(kap + g) > 1e-12 else 0.0]) * np.array([1.0, 1 / c / c * c]), np.log(rm), 1500)
    v = run(np.log(rx), np.array([1.0, -np.sqrt(-E / (2 * c * c + E))]), np.log(rm), 2500)
    return u[0] * v[1] - u[1] * v[0]
def exact(n, j, Z): a = Z / c; return c * c * (1 / np.sqrt(1 + (a / (n - j - .5 + np.sqrt((j + .5) ** 2 - a * a))) ** 2) - 1)
def solve(n, j, l, Z):
    kap = -(l + 1) if j > l else l; e = exact(n, j, Z); x0, x1 = 1.0005 * e, 0.9996 * e; f0, f1 = mismatch(x0, kap, Z), mismatch(x1, kap, Z)
    for _ in range(12):
        x0, x1, f0 = x1, x1 - f1 * (x1 - x0) / (f1 - f0), f1; f1 = mismatch(x1, kap, Z)
        if abs(x1 - x0) < 1e-10 * abs(x1): break
    return x1
print("ion     state     Schroedinger     Dirac, numerical    Dirac, exact   (Hartree)")
for Z, nm in ((1, "H"), (47, "Ag46+"), (92, "U91+")):
    for n, l, j, s in ((1, 0, .5, "1s1/2"), (2, 1, .5, "2p1/2"), (2, 1, 1.5, "2p3/2")): print(f"{nm:7s} {s}   {-Z*Z/2/n**2:12.5f}    {solve(n, j, l, Z):14.6f}    {exact(n, j, Z):14.6f}")

N = 4096; x = (np.arange(N) - N // 2) * 0.05; k = 2 * np.pi * np.fft.fftfreq(N, 0.05); m = 1.0     # hbar = c = 1, H = k sx + m sz
psi = np.exp(-x**2 / 4 / 4.0**2)[None] * np.array([[1.0], [1.0]]) / np.sqrt(2) * np.exp(0.0j * x)
psi = psi / np.sqrt(np.sum(abs(psi) ** 2)); ph = np.fft.fft(psi, axis=1); E = np.sqrt(k * k + m * m)
print("\nzitterbewegung: mean position of a packet at rest with both signs of energy\n   t     <x>      <velocity>")
for t in (0, 0.8, 1.57, 2.36, 3.14, 4.71, 6.28, 20):
    C, S = np.cos(E * t), np.sin(E * t) / E
    q = np.fft.ifft(np.array([C * ph[0] - 1j * S * (m * ph[0] + k * ph[1]), C * ph[1] - 1j * S * (k * ph[0] - m * ph[1])]), axis=1)
    print(f"  {t:5.2f}  {np.sum(abs(q)**2*x):+.4f}   {2*np.sum((q[0].conj()*q[1]).real):+.4f}")

def T(E, V, a, m):                                             # barrier of height V and width a, 1D Dirac
    s = lambda e: (np.sqrt(e * e - m * m + 0j), None)[0]
    k, q = s(E), s(E - V); r = (k / (E + m)) / (q / (E - V + m))
    return 1 / abs(np.cos(q * a) - 0.5j * (r + 1 / r) * np.sin(q * a)) ** 2
print("\ntransmission at E = 1.2 through a barrier of width 3\n   V       m = 0     m = 0.3    m = 1")
for V in (0.5, 1.2001, 1.8, 2.5, 4.0, 8.0): print(f"  {V:4.1f}    {T(1.2, V, 3, 1e-9):.4f}    {T(1.2, V, 3, 0.3):.4f}    {T(1.2, V, 3, 1.0):.4f}")
```

The program prints:

```text
ion     state     Schroedinger     Dirac, numerical    Dirac, exact   (Hartree)
H       1s1/2       -0.50000         -0.500007         -0.500007
H       2p1/2       -0.12500         -0.125002         -0.125002
H       2p3/2       -0.12500         -0.125000         -0.125000
Ag46+   1s1/2    -1104.50000      -1139.044766      -1139.044766
Ag46+   2p1/2     -276.12500       -286.953612       -286.953613
Ag46+   2p3/2     -276.12500       -278.185486       -278.185486
U91+    1s1/2    -4232.00000      -4861.197905      -4861.197905
U91+    2p1/2    -1058.00000      -1257.395851      -1257.395852
U91+    2p3/2    -1058.00000      -1089.611416      -1089.611416

zitterbewegung: mean position of a packet at rest with both signs of energy
   t     <x>      <velocity>
   0.00  +0.0000   +1.0000
   0.80  +0.5004   -0.0256
   1.57  +0.0129   -0.9693
   2.36  -0.4526   +0.0572
   3.14  +0.0680   +0.9969
   4.71  +0.0390   -0.9632
   6.28  +0.1353   +0.9879
  20.00  +0.5447   -0.7539

transmission at E = 1.2 through a barrier of width 3
   V       m = 0     m = 0.3    m = 1
   0.5    1.0000    0.9640    0.0484
   1.2    1.0000    0.4708    0.0030
   1.8    1.0000    0.5556    0.0029
   2.5    1.0000    0.9123    0.1172
   4.0    1.0000    0.9039    0.1583
   8.0    1.0000    0.9155    0.2481
```

**Line by line.**

- On a logarithmic grid the two coupled equations are solved from both ends. The Wronskian-like product vanishes at an eigenvalue.
- For uranium the 1s level is 15 % deeper than Schrödinger's value: relativity isn't a small correction there.
- A packet containing both signs of energy trembles with frequency $2mc^2/\hbar$ and an amplitude of half a Compton wavelength $\hbar/mc$, on top of a slow drift. With positive energies only, there's no trembling. It was simulated with a trapped ion in 2010.
- Massless particles pass every barrier. Heavy ones ($m=1$) are stopped by medium barriers, but get through when $V>E+m$: Klein's paradox.
:::

**Going further.** Do the 2D case at an angle and reproduce graphene's angular transmission.

## The research frontier

The muon's $g-2$ is measured to 0.13 parts per million and compared with lattice calculations. Topological insulators have surface states that obey Dirac's equation with real spin.

**Read next.** Module 35: open systems.

## Sixteen books, one chapter

:::merge
all: An equation linear in momentum needs four components, and yields spin, g = 2 and antiparticles.
sakurai 8:34.1,34.2,34.3,34.4 | covers Klein–Gordon, Dirac, central potentials.
mahan 11:34.2,34.4,34.5 | goes through free particles, spin–orbit terms, Klein paradox and Coulomb levels.
shankar 20:34.2,34.4 | derives fine structure from Dirac.
dirac 11:34.2,34.3,34.4; 12:34.6 | is the inventor's own account, ending with electrodynamics.
messiah 20:34.1,34.2,34.4 | includes covariance in full.
merzbacher 24:34.2,34.3,34.4 | works with the quantised field from the start.
zettili 12:34.1,34.2; 13:34.6 | the third edition added both equations and their Lagrangians.
gottfried 13:34.2,34.4,34.6 | uses two-component spinors.
bransden 15:34.1,34.2,34.3 | is a clear first course.
differ: Metric (+−−−) or (−+++), and names of matrices.
:::

**Further reading on this topic**

:::books
sakurai | Chapter 8 | A modern summary
dirac | Chapter XI | The original
:::
