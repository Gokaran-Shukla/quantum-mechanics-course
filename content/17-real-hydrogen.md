---
title: "Real Hydrogen: Fine Structure, Stark and Zeeman"
part: Part IV · Approximations and Scattering
focus: ★★ Important
time: 5 h
summary: Perturbation theory meets precision experiment. Relativistic correction, spin–orbit coupling and Darwin term; Lamb shift; hyperfine structure and the 21 cm line; Zeeman effect from weak to strong fields; Stark effect; van der Waals forces; and clocks. Project - the Breit–Rabi diagram and an atomic clock.
tag: Each decimal place of the hydrogen spectrum revealed a new piece of physics.
first: 1,2,3
---

The Bohr levels are right to four digits. The next digits taught physicists about relativity, spin, nuclei and the vacuum.

:::start
plain: Look at a yellow street lamp through a good prism, and its line is double. Look closer and each half is made of several. The splittings are fingerprints of tiny magnets and of motion near the speed of light.
can: estimate each correction from powers of α
can: compute levels in any magnetic field
can: explain how an atomic clock works
words: fine structure, fine-structure constant, spin–orbit coupling, Darwin term, Lamb shift, hyperfine structure, Zeeman effect, Paschen–Back effect, Stark effect, van der Waals force, atomic clock
:::

## 17.1 Orders of magnitude

With $\alpha=\frac{1}{137}$ and $v/c\sim\alpha$:

| Effect | Size | $n=2$ in frequency |
|---|---|---|
| Bohr energy | $\alpha^2mc^2$ | $10^{15}$ Hz |
| Fine structure | $\alpha^4mc^2$ | 11 GHz |
| Lamb shift | $\alpha^5mc^2$ | 1.06 GHz |
| Hyperfine | $\frac{m_e}{m_p}\alpha^4mc^2$ | 1.42 GHz ($n=1$) |

## 17.2 Fine structure

Three terms of the same order: $-\frac{p^4}{8m^3c^2}$ (relativistic mass), $\frac{1}{2m^2c^2}\frac1r\frac{\dd V}{\dd r}\mathbf L\cdot\mathbf S$ (spin–orbit, already with Thomas's factor ½), and the Darwin term $\propto\delta(\mathbf r)$ for s states. Their sum depends only on $n$ and $j$:

$$E_{nj}=-\frac{Z^2\text{Ry}}{n^2}\left[1+\frac{Z^2\alpha^2}{n^2}\left(\frac{n}{j+\frac12}-\frac34\right)\right].$$

So $2s_{1/2}$ and $2p_{1/2}$ coincide, and $2p_{3/2}$ lies 10.97 GHz higher. In 1947 Lamb found $2s_{1/2}$ 1.06 GHz above $2p_{1/2}$: the vacuum field shakes the electron. Quantum electrodynamics was built to explain it.

:::exercise Fine structure adds up
In units of $\alpha^4mc^2$ for $Z=1$ write the three terms for level $(n,l,j)$ with $\expval{r^{-3}}$ etc.: `rel(n,l)` $=-\frac{1}{2n^4}\left(\frac{n}{l+\frac12}-\frac34\right)$, `so(n,l,j)` $=\frac{j(j+1)-l(l+1)-\frac34}{4n^3l(l+\frac12)(l+1)}$ (0 for $l=0$), `darwin(n,l)` $=\frac{1}{2n^3}$ for $l=0$. Write `total(n,l,j)`.

```python starter
def total(n, l, j):
    return -1 / (2 * n**4) * (n / (l + 0.5) - 0.75)
```

```python solution
def total(n, l, j):
    rel = -1 / (2 * n**4) * (n / (l + 0.5) - 0.75)
    so = (j * (j + 1) - l * (l + 1) - 0.75) / (4 * n**3 * l * (l + 0.5) * (l + 1)) if l else 0.0
    return rel + so + (1 / (2 * n**3) if l == 0 else 0.0)
```

```python tests
f = lambda n, j: -1 / (2 * n**4) * (n / (j + 0.5) - 0.75)
for n, l, j in ((1, 0, 0.5), (2, 0, 0.5), (2, 1, 0.5), (2, 1, 1.5), (3, 2, 1.5)):
    check_close(total(n, l, j), f(n, j), f"n = {n}, l = {l}, j = {j}: depends on n and j only", tol=1e-12)
d = (total(2, 1, 1.5) - total(2, 1, 0.5)) * 0.0072973526**4 * 510998.95 / 4.135667e-15 / 1e9
check_close(d, 10.95, "2p splitting in GHz", tol=0.02)
```

**Line by line.**

- Three different-looking terms conspire. The Dirac equation gives the sum at once (module 34).
:::

:::quiz single
Which two levels of hydrogen coincide in Dirac's theory but not in nature?
- [ ] 1s₁/₂ and 2s₁/₂
- [ ] 2p₁/₂ and 2p₃/₂
- [x] 2s₁/₂ and 2p₁/₂
- [ ] 3d₅/₂ and 3p₁/₂
> Their difference is the Lamb shift.
:::

## 17.3 Hyperfine structure

The proton's moment acts on the electron's: $H=\mathcal A\,\mathbf I\cdot\mathbf S/\hbar^2$, for s states from the contact term $\propto|\psi(0)|^2$. Triplet and singlet differ by $\mathcal A=h\cdot1420.4$ MHz, wavelength **21 cm**. Radio astronomers map the hydrogen of galaxies with it. The second is defined by the same effect in caesium: 9 192 631 770 Hz.

:::widget zeeman
:::

## 17.4 In a magnetic field

$H_Z=\mu_BB(L_z+2S_z)/\hbar$.

- **Weak** (against spin–orbit): $E=g_J\mu_BBm_J$, Landé factor of module 15.
- **Strong** (Paschen–Back): $E=\mu_BB(m_l+2m_s)$.
- Between: diagonalise. For hyperfine levels of $S=\frac12$ the answer is the Breit–Rabi formula. Some lines have zero slope at certain fields: clock transitions, insensitive to noise.

:::quiz single
The field of a magnetar is $10^{11}$ T. How does $\mu_BB$ compare with 13.6 eV?
- [ ] Negligible
- [ ] It's undefined
- [ ] Equal
- [x] Far larger: about 6 MeV, so atoms become thin needles along the field
> $5.8\times10^{-5}\times10^{11}=5.8\times10^6$ eV. Perturbation theory in $B$ must be replaced by one in the Coulomb force.
:::

## 17.5 In an electric field

Hydrogen's $n=2$ level has degenerate states of opposite parity, so the shift is **linear**: $0,0,\pm3eFa_0$. Other atoms: quadratic, $-\frac12\alpha F^2$.

Two neutral atoms induce dipoles in each other. Second-order perturbation theory in the dipole–dipole interaction gives $-\frac{C_6}{R^6}$: **van der Waals** attraction, for two hydrogen atoms $C_6=6.499$ Ha $a_0^6$. It's how geckos hold on and how layers of 2D materials stick.

:::exercise Linear Stark effect
In the basis $2s,2p_0,2p_{+1},2p_{-1}$ only $\bra{2s}z\ket{2p_0}=-3a_0$ matters. Compute this element with `qm.hydrogen_R` (angular factor $\frac1{\sqrt3}$) in `zelement()` and return the four shifts for $eFa_0=\epsilon$ in `stark(eps)`.

```python starter
import numpy as np, qm

def zelement():
    return 0.0

def stark(eps):
    return np.zeros(4)
```

```python solution
import numpy as np, qm

def zelement():
    r = np.linspace(0, 60, 20001)
    return np.sum(qm.hydrogen_R(2, 0, r) * qm.hydrogen_R(2, 1, r) * r**3) * (r[1] - r[0]) / np.sqrt(3)

def stark(eps):
    V = np.zeros((4, 4)); V[0, 1] = V[1, 0] = zelement() * eps
    return np.linalg.eigvalsh(V)
```

```python tests
check_close(abs(zelement()), 3.0, "|<2s|z|2p0>| = 3 a0", tol=1e-4)
check_close(stark(0.01), [-0.03, 0, 0, 0.03], "two states shift, two don't", tol=1e-5)
```

**Line by line.**

- The sign of the element depends on phase conventions. The shifts don't.
:::

:::quiz multi
Which of these come from the finite speed of light?
- [x] The golden colour of gold
- [x] Spin–orbit coupling
- [x] The yellow doublet of sodium
- [ ] The linear Stark effect
> In gold inner electrons are fast; relativity shifts the 6s and 5d levels and moves the absorption edge into the blue.
:::

:::quiz single
The van der Waals energy between two neutral atoms at double the distance is
- [x] 64 times smaller
- [ ] the same
- [ ] 8 times smaller
- [ ] 2 times smaller
> It falls as 1/R⁶.
:::

## This module on one page

- Fine structure $\alpha^4mc^2$, depends on $n,j$.
- Lamb shift: vacuum fluctuations. Hyperfine: nuclear moment, 21 cm.
- Zeeman: $g_J\mu_BBm_J$ → $\mu_BB(m_l+2m_s)$.
- Stark: linear for hydrogen $n\ge2$, else quadratic.
- van der Waals: $-C_6/R^6$.

| Common mistake | Better |
|---|---|
| Quantising with $m_l,m_s$ in weak fields | $j,m_j$ |
| Forgetting Thomas's ½ | It halves the spin–orbit term |

## Challenge questions

**1.** Why does the 21 cm line live for 11 million years?

:::answer
It's a magnetic dipole transition at a very low frequency. The rate goes as $\omega^3$ and with $\mu_B$ instead of $ea_0$. Only the enormous amount of hydrogen in a galaxy makes it visible.
:::

**2.** Estimate $C_6$ with one effective excitation energy $\Delta$.

:::answer
London: $C_6=\frac32\frac{\alpha_1\alpha_2\Delta_1\Delta_2}{\Delta_1+\Delta_2}$. For hydrogen $\alpha=4.5$, $\Delta\approx0.43$ Ha gives $\frac34\cdot4.5^2\cdot0.43=6.5$.
:::

## Plan your project: Breit–Rabi and a clock

Diagonalise hyperfine plus Zeeman terms for hydrogen and rubidium-87, find the "magic" field where a transition is insensitive to first order, and estimate the shift of the clock transition from 1 nT of noise with and without this trick. Do the fine structure of $n=2$ from weak to strong field.

**Plan before you code.** Matrices $\mathcal A\,\mathbf I\cdot\mathbf S+g_S\mu_BBS_z-g_I\mu_NBI_z$ with `qm.spin`.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
import qm

muB, muN = 13996.245, 7.6226                                  # MHz per tesla
def levels(A, I, gI, B, gS=2.00232):
    S, K = qm.spin(0.5), qm.spin(I); n = len(K[0])
    H = A * sum(np.kron(s, k) for s, k in zip(S, K)) + gS * muB * B * np.kron(S[2], np.eye(n)) - gI * muN * B * np.kron(np.eye(2), K[2])
    e, v = np.linalg.eigh(H)
    return e
def breit_rabi(A, I, gI, B, m, sign, gS=2.00232):
    D = A * (I + 0.5); x = (gS * muB + gI * muN) * B / D
    return -D / 2 / (2 * I + 1) - gI * muN * B * m + sign * D / 2 * np.sqrt(max(0, 1 + 4 * m * x / (2 * I + 1) + x * x))

A, I, gI = 1420.4058, 0.5, 5.5857
print("hydrogen ground state (MHz)\n   B (mT)    matrix                                        Breit-Rabi formula for m = 0")
for B in (0, 10, 50.7, 200):
    e = levels(A, I, gI, B / 1e3)
    print(f"   {B:6.1f}   {np.round(e, 1)}    {breit_rabi(A, I, gI, B/1e3, 0, -1):9.1f} {breit_rabi(A, I, gI, B/1e3, 0, 1):9.1f}")

A, I, gI = 3417.3413, 1.5, 1.8342                              # rubidium-87
nu = lambda B, m1, m2: breit_rabi(A, I, gI, B, m2, 1) - breit_rabi(A, I, gI, B, m1, -1)
print(f"\nrubidium-87 clock line at B = 0: {nu(0, 0, 0):.4f} MHz")
h = 1e-9
for name, m1, m2, B in (("(1,0)-(2,0) at 0.1 mT", 0, 0, 1e-4), ("(1,-1)-(2,-1) at 0.1 mT", -1, -1, 1e-4), ("(1,-1)-(2,1) at 0.1 mT", -1, 1, 1e-4), ("(1,-1)-(2,1) at 0.323 mT", -1, 1, 3.23e-4)):
    print(f"   {name:26s} shift for 1 nT of field noise: {abs(nu(B+h, m1, m2)-nu(B, m1, m2))*1e6:10.6f} Hz")
b = np.linspace(1e-5, 1e-3, 100001); f = np.array([nu(x, -1, 1) for x in b[::50]])
print(f"   magic field: {b[::50][np.argmin(f)]*1e3:.3f} mT")

print("\nhydrogen n = 2, p states: spin-orbit splitting 10.95 GHz, slopes dE/dB in units of mu_B")
L, S = qm.spin(1), qm.spin(0.5); xi = 10.95 / 1.5
def p2(B): return np.linalg.eigvalsh(xi * sum(np.kron(l, s) for l, s in zip(L, S)) + 13.996 * B * (np.kron(L[2], np.eye(2)) + 2 * np.kron(np.eye(3), S[2])))
for B in (0.01, 0.5, 30): print(f"   B = {B:5.2f} T  ", np.round((p2(B + 1e-4) - p2(B - 1e-4)) / 2e-4 / 13.996, 2))
```

The program prints:

```text
hydrogen ground state (MHz)
   B (mT)    matrix                                        Breit-Rabi formula for m = 0
      0.0   [-1065.3   355.1   355.1   355.1]      -1065.3     355.1
     10.0   [-1079.    215.2   368.8   495. ]      -1079.0     368.8
     50.7   [-1360.4  -354.3   650.2  1064.5]      -1360.4     650.2
    200.0   [-3250.3 -2443.1  2540.1  3153.3]      -3250.3    2540.1

rubidium-87 clock line at B = 0: 6834.6826 MHz
   (1,0)-(2,0) at 0.1 mT      shift for 1 nT of field noise:   0.011503 Hz
   (1,-1)-(2,-1) at 0.1 mT    shift for 1 nT of field noise:  14.010841 Hz
   (1,-1)-(2,1) at 0.1 mT     shift for 1 nT of field noise:   0.019336 Hz
   (1,-1)-(2,1) at 0.323 mT   shift for 1 nT of field noise:   0.000097 Hz
   magic field: 0.324 mT

hydrogen n = 2, p states: spin-orbit splitting 10.95 GHz, slopes dE/dB in units of mu_B
   B =  0.01 T   [-0.34  0.33 -2.   -0.66  0.67  2.  ]
   B =  0.50 T   [-0.65 -2.    0.14 -0.35  0.86  2.  ]
   B = 30.00 T   [-2. -1.  0. -0.  1.  2.]
```

**Line by line.**

- The full matrix and the closed formula agree. At zero field the triplet and singlet lie $\frac{\mathcal A}4$ above and $\frac{3\mathcal A}4$ below the centre.
- An ordinary Zeeman line moves by many hertz for 1 nT. The $0$–$0$ transition is much better.
- At 0.323 mT the line $(1,-1)$–$(2,1)$ has a minimum: its slope is zero. Atom-chip experiments use this "magic field".
- In weak fields the slopes are the Landé values $\pm\frac13$ for $p_{1/2}$ and $\pm\frac23,\pm2$ for $p_{3/2}$. In strong fields they become whole numbers $m_l+2m_s$.
:::

**Going further.** Add the quadratic (diamagnetic) term and see where perturbation theory fails for Rydberg states.

## The research frontier

The size of the proton was corrected by 4 % after measurements in muonic hydrogen (2010). Comparing optical clocks tests whether $\alpha$ changes with time: less than $10^{-18}$ per year.

**Read next.** Module 18: when nothing is small.

## Sixteen books, one chapter

:::merge
all: Relativity, spins and external fields split hydrogen's levels in a calculable pattern.
griffiths 7:17.2,17.3,17.4 | derives all fine-structure terms and both Zeeman limits.
sakurai 5:17.2,17.4,17.5 | treats hydrogen-like atoms and van der Waals forces.
mahan 6:17.2,17.5 | concentrates on spin–orbit coupling, Stark effect and van der Waals forces.
shankar 17:17.2,17.5 | adds fine structure to the general theory.
cohen 12:17.1,17.2,17.3,17.4 | is a whole chapter on this one application.
landau 10:17.2; 6:17.5 | sees it as part of the general atom.
weinberg 5:17.4,17.5 | gives Zeeman and Stark effects briefly and exactly.
feynman 12:17.3,17.4 | derives the 21 cm line and its field dependence by hand.
gottfried 5:17.1,17.2,17.3 | goes to the precision frontier.
bransden 12:17.4,17.5 | has a chapter on external fields.
differ: Units (Gaussian, SI, atomic) change the look of every formula here.
:::

**Further reading on this topic**

:::books
cohen | Chapter XII | Every step
feynman | Chapter 12 | Hyperfine splitting made simple
:::
