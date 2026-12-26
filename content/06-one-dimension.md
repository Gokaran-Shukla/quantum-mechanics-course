---
title: "One Dimension: Wells, Barriers, Tunnelling"
part: Part II · Waves and Motion
focus: ★★★ Core
time: 7 h
summary: The problems everyone must be able to solve. General rules for bound states; infinite and finite wells; the delta potential; reflection and transmission; tunnelling and its exponential law; resonances of a double barrier; transfer matrices for any profile; and quantum wells, microscopes and alpha decay as uses. Project - a solver for any one-dimensional potential, bound and scattering.
tag: Confinement makes levels. Thin walls leak. Both effects run modern electronics.
first: 1,2,3,4
---

One-dimensional problems aren't toys. Quantum wells in lasers, the tunnelling microscope and memory chips are one-dimensional to good accuracy.

:::start
plain: A guitar string fixed at both ends can only sound certain notes. An electron between two walls is the same: only certain energies fit. If a wall is thin, the note is heard next door.
can: find levels of wells of any shape
can: estimate tunnelling through a barrier
can: compute transmission with matrices
words: bound state, infinite well, finite well, delta potential, tunnelling, transmission coefficient, resonant tunnelling, transfer matrix, quantum well, scanning tunnelling microscope
:::

## 6.1 Rules of thumb

For $-\frac{\hbar^2}{2m}\psi''+V\psi=E\psi$:

- $\psi$ is continuous, and so is $\psi'$ unless $V$ is infinite.
- Where $E>V$ it oscillates, where $E<V$ it bends away from the axis and must decay.
- Bound levels in 1D aren't degenerate. The $n$-th excited state has $n$ **nodes**.
- For symmetric $V$ the states are even, odd, even, …
- In 1D *any* attractive well has at least one bound state.

:::quiz single
A bound state in one dimension has three nodes. Which level is it?
- [x] The fourth
- [ ] The third
- [ ] The second
- [ ] One can't tell
> The ground state has none, and each level adds one node.
:::

## 6.2 Wells

**Infinite well** of width $L$: $E_n=\frac{\hbar^2\pi^2n^2}{2mL^2}$, $u_n=\sqrt{\frac2L}\sin\frac{n\pi x}L$. For an electron $E_1=\frac{37.6\,\text{eV}}{(L/\text{Å})^2}$.

**Finite well** of depth $V_0$ and width $L$: match $\cos kx$ or $\sin kx$ inside to $\ee^{-\kappa x}$ outside:

$$k\tan\frac{kL}2=\kappa\ (\text{even}),\qquad-k\cot\frac{kL}2=\kappa\ (\text{odd}),\qquad k^2+\kappa^2=\frac{2mV_0}{\hbar^2}.$$

The number of levels is $1+\left\lfloor\frac{L\sqrt{2mV_0}}{\pi\hbar}\right\rfloor$.

**Delta well** $-\alpha\delta(x)$: exactly one state, $E=-\frac{m\alpha^2}{2\hbar^2}$, $\psi\propto\ee^{-m\alpha|x|/\hbar^2}$. At the delta $\psi'$ jumps by $-\frac{2m\alpha}{\hbar^2}\psi(0)$.

:::exercise Levels of a finite well
Write `levels(V0, L)` ($\hbar=m=1$) that returns all bound energies measured from the bottom. Hint: with $z=\frac{kL}2$, $z_0=\frac L2\sqrt{2V_0}$, level $n$ solves $z=\frac{n\pi}2-\arcsin\frac z{z_0}$ for $n=1,2,\dots$

```python starter
import numpy as np

def levels(V0, L):
    return np.array([np.pi**2 * n**2 / 2 / L**2 for n in range(1, 4)])
```

```python solution
import numpy as np

def levels(V0, L):
    z0 = L / 2 * np.sqrt(2 * V0); out = []
    for n in range(1, int(2 * z0 / np.pi) + 2):
        lo, hi = 0.0, z0
        for _ in range(80):
            z = (lo + hi) / 2
            lo, hi = (z, hi) if z < n * np.pi / 2 - np.arcsin(z / z0) else (lo, z)
        out.append(2 * lo**2 / L**2)
    return np.array(out)
```

```python tests
import numpy as np, qm
e = levels(10.0, 2.0)
check(len(e) == 3, "three bound states")
x = np.linspace(-8, 8, 641)
V = np.where(abs(x) < 1 - 1e-9, 0.0, 10.0); V[np.isclose(abs(x), 1)] = 5.0
check_close(qm.solve1d(V, x, 3)[0], e, "agrees with a numerical solution", tol=0.02)
check_close(levels(1e7, 2.0)[0], np.pi**2 / 8, "deep well: infinite well", tol=1e-2)
check(len(levels(1e-3, 1.0)) == 1, "a very shallow well still binds once")
```

**Line by line.**

- Both parities fit in one formula, because $\cot$ is a shifted $\tan$. The right side falls and the left side rises, so bisection can't fail.
:::

:::quiz single
The width of an infinite well is halved. The ground-state energy
- [ ] grows by a factor of 2
- [ ] stays
- [x] grows by a factor of 4
- [ ] falls to a half
> E ∝ 1/L². Small quantum dots emit bluer light for this reason.
:::

## 6.3 Tunnelling

A particle with $E<V_0$ meets a barrier of width $a$:

$$T=\left[1+\frac{V_0^2\sinh^2\kappa a}{4E(V_0-E)}\right]^{-1}\approx\frac{16E(V_0-E)}{V_0^2}\,\ee^{-2\kappa a},\qquad\kappa=\frac{\sqrt{2m(V_0-E)}}\hbar=0.512\,\text{Å}^{-1}\sqrt{(V_0-E)/\text{eV}} .$$

For a barrier of 4 eV the current falls tenfold for each 1.1 Å. That makes the **scanning tunnelling microscope** sensitive to single atoms.

:::widget barrier
:::

:::quiz single
Barrier height above $E$: 1 eV, width 10 Å. What changes the electron's tunnelling probability most?
- [ ] Turning the crystal around
- [ ] Doubling the prefactor
- [x] Halving the width
- [ ] Doubling its energy measured from the band bottom, at fixed barrier top distance
> $\ee^{-2\kappa a}=\ee^{-10.2}$. Half the width gives $\ee^{-5.1}$: 170 times more.
:::

## 6.4 Two barriers

Between two barriers sits a quasi-bound level. When the energy hits it, waves reflected at both barriers cancel and **T = 1**, although each barrier alone lets almost nothing pass. Width of the resonance: $\Gamma=\hbar/\tau$ with the time $\tau$ the electron stays inside. Resonant tunnelling diodes show a current that *falls* with voltage.

## 6.5 Transfer matrices

Cut any potential into flat pieces. In each, $\psi=A\ee^{\ii kx}+B\ee^{-\ii kx}$. Matching at an interface is a $2\times2$ matrix, and the whole structure a product. Better behaved numerically: carry $(\psi,\psi')$ through each piece,

$$\begin{pmatrix}\psi\\\psi'\end{pmatrix}_{x+d}=\begin{pmatrix}\cos kd&\frac{\sin kd}k\\-k\sin kd&\cos kd\end{pmatrix}\begin{pmatrix}\psi\\\psi'\end{pmatrix}_x ,\qquad k=\sqrt{2(E-V)}\ (\text{imaginary in barriers}).$$

:::exercise Transmission of any profile
Write `transmission(E, V, d)` for a list of flat pieces `V` of thickness `d` with $V=0$ outside. With the total matrix $M$ from left to right: $T=\frac{4}{\left(M_{11}+M_{22}\right)^2+\left(M_{12}k-\frac{M_{21}}k\right)^2}$.

```python starter
import numpy as np

def transmission(E, V, d):
    return 1.0
```

```python solution
import numpy as np

def transmission(E, V, d):
    M = np.eye(2, dtype=complex)
    for v in V:
        q = np.sqrt(2 * (E - v) + 0j) + 1e-14
        M = np.array([[np.cos(q * d), np.sin(q * d) / q], [-q * np.sin(q * d), np.cos(q * d)]]) @ M
    k = np.sqrt(2 * E); M = M.real
    return 4 / ((M[0, 0] + M[1, 1]) ** 2 + (M[0, 1] * k - M[1, 0] / k) ** 2)
```

```python tests
import numpy as np
E, V0, a = 0.5, 1.0, 2.0
kap = np.sqrt(2 * (V0 - E))
check_close(transmission(E, [V0] * 10, a / 10), 1 / (1 + V0**2 * np.sinh(kap * a) ** 2 / 4 / E / (V0 - E)), "one barrier: the formula", tol=1e-9)
Es = np.linspace(0.05, 0.9, 4001)
two = [1.0] * 4 + [0.0] * 10 + [1.0] * 4
T = [transmission(e, two, 0.5) for e in Es]
check(max(T) > 0.98, "two barriers: nearly perfect transmission at a resonance")
check(transmission(Es[int(np.argmax(T))], [1.0] * 4, 0.5) < 0.3, "where one barrier alone lets little pass")
```

**Line by line.**

- For real $V$ the matrix is real with determinant 1: conservation of current.
:::

:::quiz multi
Where is tunnelling at work?
- [x] Alpha decay of uranium
- [x] Flash memory
- [x] Fusion in the Sun
- [ ] A ball rolling over a hill with enough energy
> Protons in the Sun have only about 1 keV against a barrier of several hundred keV. Without tunnelling the Sun wouldn't shine.
:::

## This module on one page

- Match $\psi$ and $\psi'$. Count nodes.
- Infinite well: $E_n\propto n^2/L^2$.
- $T\sim\ee^{-2\kappa a}$, $\kappa=0.512\sqrt{\text{eV}}$ per Å.
- Double barrier: resonances with $T=1$.
- Transfer matrices solve any profile.

| Common mistake | Better |
|---|---|
| "The particle loses energy while tunnelling" | It comes out with the same energy |
| Classical intuition at a step down | A sudden drop also reflects |

## Challenge questions

**1.** Two equal wells far apart are brought closer. What happens to the levels?

:::answer
Each splits in two, even below odd, by $2A\propto\ee^{-\kappa d}$: the two-state problem of module 4. $N$ wells give $N$ levels: a band (module 28).
:::

**2.** How large is the reflection at a potential *drop* from 0 to $-V_0\gg E$?

:::answer
$R=\left(\frac{k-k'}{k+k'}\right)^2\to1$ for $k'\gg k$. A slow neutron is reflected by an attractive potential. If the drop is smooth on the scale of $\lambda$ there's no reflection.
:::

## Plan your project: a universal solver

Write a Numerov shooting solver that counts nodes, and use it for a finite well, a V-shaped potential, a double well and a Morse potential. Compare with exact values, and with matrix diagonalisation.

**Plan before you code.** Integrate from the left, count sign changes, bisect on $E$: too many nodes means the energy is too high.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
import qm

def nodes(E, V, h):
    """Numerov integration of psi'' = 2 (V - E) psi; returns the number of sign changes."""
    f = 1 - h * h / 6 * (V - E)                              # 1 - h^2/12 * 2 (V - E)
    a, b, n = 0.0, 1e-30, 0
    for i in range(1, len(V) - 1):
        c = ((12 - 10 * f[i]) * b - f[i - 1] * a) / f[i + 1]
        if c * b < 0: n += 1
        a, b = b, c
        if abs(b) > 1e200: a, b = a * 1e-200, b * 1e-200
    return n

def level(n, V, h, lo, hi):
    while hi - lo > 1e-9 * max(1, abs(hi)):
        m = (lo + hi) / 2
        lo, hi = (lo, m) if nodes(m, V, h) > n else (m, hi)
    return (lo + hi) / 2

def table(name, V, a, b, exact, lo, hi, N=2001):
    x = np.linspace(a, b, N); v = V(x); h = x[1] - x[0]
    sh = [level(n, v, h, lo, hi) for n in range(4)]
    y = np.linspace(a, b, 301)
    print(f"{name:22s} shooting  " + " ".join(f"{e:9.5f}" for e in sh))
    print(f"{'':22s} matrix    " + " ".join(f"{e:9.5f}" for e in qm.solve1d(V, y, 4)[0]))
    if exact is not None: print(f"{'':22s} exact     " + " ".join(f"{e:9.5f}" for e in exact))

ai, aip = [2.338107, 4.087949], [1.018793, 3.248198]           # zeros of the Airy function and of its derivative
table("oscillator", lambda x: x * x / 2, -7, 7, [0.5, 1.5, 2.5, 3.5], 0, 10)
table("|x|", abs, -12, 12, [z / 2 ** (1 / 3) for z in (aip[0], ai[0], aip[1], ai[1])], 0, 10)
D, al = 12.0, 1.0; w = al * np.sqrt(2 * D)
table("Morse, depth 12", lambda x: D * (1 - np.exp(-al * x)) ** 2, -1.6, 14, [w * (n + .5) - (w * (n + .5)) ** 2 / 4 / D for n in range(4)], 0, 12)
table("double well", lambda x: 0.5 * (x * x - 4) ** 2 / 4, -6, 6, None, 0, 10)
x = np.linspace(-6, 6, 301)
print("\ndouble well: splitting of the lowest pair against distance of the wells")
for a in (1.5, 2.0, 2.5):
    e = qm.solve1d(lambda x: (x * x - a * a) ** 2 / (8 * a * a) * 1.0, x, 2)[0]
    print(f"   wells at +-{a}:  E = {e[0]:.5f}, splitting = {e[1]-e[0]:.2e}")
```

The program prints:

```text
oscillator             shooting    0.50000   1.50000   2.50000   3.50000
                       matrix      0.50000   1.50000   2.50000   3.50000
                       exact       0.50000   1.50000   2.50000   3.50000
|x|                    shooting    0.80860   1.85576   2.57809   3.24461
                       matrix      0.80796   1.85576   2.57789   3.24461
                       exact       0.80862   1.85576   2.57810   3.24461
Morse, depth 12        shooting    2.32449   6.22347   9.12245  11.02143
                       matrix      2.32449   6.22347   9.12245  11.02143
                       exact       2.32449   6.22347   9.12245  11.02143
double well            shooting    0.90041   0.94825   2.18523   2.78668
                       matrix      0.90041   0.94825   2.18523   2.78668

double well: splitting of the lowest pair against distance of the wells
   wells at +-1.5:  E = 0.28997, splitting = 3.55e-01
   wells at +-2.0:  E = 0.35024, splitting = 1.73e-01
   wells at +-2.5:  E = 0.41981, splitting = 6.09e-02
```

**Line by line.**

- Numerov's formula has an error of order $h^6$ per step: a few hundred points give six digits.
- The bisection uses only the *number of nodes*, a whole number. It can't get lost, and it finds exactly the state you ask for.
- All potentials with known solutions are reproduced by both methods.
- In the double well the lowest two levels are close together. The splitting falls exponentially as the wells move apart. Compare ammonia in module 4.
:::

**Going further.** Use the solver for the measured potential of a real molecule.

## The research frontier

Resonant tunnelling through stacks of 2D materials conserves momentum and gives new spectroscopy. Tunnel junctions with magnetic layers store data in MRAM.

**Read next.** Module 7: the most important potential of all.

## Sixteen books, one chapter

:::merge
all: Matching waves at boundaries gives discrete levels in wells and exponential leakage through barriers.
griffiths 2:6.1,6.2,6.3 | solves infinite, finite and delta wells in full.
mahan 2:6.2,6.3 | adds linear and exponential potentials with exact solutions.
shankar 5:6.1,6.2,6.3 | includes a careful wave-packet treatment of scattering.
landau 3:6.1,6.3,6.4 | proves the general theorems and treats many exact cases.
ballentine 4:6.3; 10:6.1 | discusses tunnelling and how bound states appear.
messiah 3:6.1,6.2,6.3 | has a complete chapter with rigorous theorems.
merzbacher 6:6.2,6.3,6.4,6.5 | uses transfer matrices and derives S-matrix ideas from them.
zettili 4:6.2,6.3 | contains the largest collection of solved problems.
bransden 4:6.2,6.3,6.4 | includes periodic potentials.
differ: Barrier from 0 to a or −a/2 to a/2: phases differ, T doesn't.
:::

**Further reading on this topic**

:::books
merzbacher | Chapter 6 | Matrix methods
zettili | Chapter 4 | Practice
:::
