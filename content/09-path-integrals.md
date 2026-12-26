---
title: "Path Integrals"
part: Part II · Waves and Motion
focus: ★★ Important
time: 6 h
summary: Feynman's third formulation. Time slicing; the sum over paths and the classical action; why classical paths dominate; exact results for quadratic actions; imaginary time, statistical mechanics and Monte Carlo; tunnelling as an instanton; and when to use which formulation. Project - ground states from random paths.
tag: A particle takes every path at once. Each contributes a phase, and near the classical path the phases agree.
first: 1,2,4
---

Schrödinger has waves, Heisenberg matrices, Feynman histories. All three give the same numbers. The third shows best how classical mechanics emerges, and carries over to field theory.

:::start
plain: To find the way from A to B, ask all possible routes to vote with a small arrow. Arrows of wild detours point in all directions and cancel. Arrows near the best route point the same way and win. So the straight path appears, though no one chose it.
can: write an amplitude as a sum over paths
can: explain why classical paths win
can: run a path-integral Monte Carlo program
words: path integral, action, stationary phase, time slicing, imaginary time, partition function, instanton, Metropolis algorithm
:::

## 9.1 Slicing

Cut $t$ into $N$ steps $\epsilon$ and insert $\int\dd x_j\ket{x_j}\bra{x_j}$ between them. For a short step

$$\bra{x_{j+1}}\ee^{-\ii H\epsilon/\hbar}\ket{x_j}\approx\sqrt{\frac{m}{2\pi\ii\hbar\epsilon}}\exp\frac\ii\hbar\epsilon\left[\frac m2\left(\frac{x_{j+1}-x_j}\epsilon\right)^2-V(x_j)\right].$$

The bracket is the Lagrangian. The product is the sum over all zigzag paths:

$$\boxed{\;K(x_b,t;x_a,0)=\int\mathcal D[x]\;\ee^{\ii S[x]/\hbar},\qquad S=\int_0^tL\,\dd t'\;}$$

Every path has the *same* weight and a different phase.

## 9.2 Classical limit

If $S\gg\hbar$, neighbouring paths have very different phases and cancel, except where $S$ is **stationary**: $\delta S=0$, Newton's law. Paths with $|S-S_{cl}|\lesssim\hbar$ contribute, a tube around the classical path.

:::widget pathsum
:::

For quadratic Lagrangians the result is *exact*: $K=F(t)\,\ee^{\ii S_{cl}/\hbar}$. For the oscillator

$$K=\sqrt{\frac{m\omega}{2\pi\ii\hbar\sin\omega t}}\exp\left\{\frac{\ii m\omega}{2\hbar\sin\omega t}\left[(x_a^2+x_b^2)\cos\omega t-2x_ax_b\right]\right\}.$$

:::exercise Slices converge
In *imaginary* time ($t=-\ii\tau$, $\hbar=m=1$) a slice is $\sqrt{\frac1{2\pi\epsilon}}\,\ee^{-(x-x')^2/2\epsilon-\epsilon[V(x)+V(x')]/2}$. Write `kernel(V, x, tau, N)` that multiplies $N$ slices as matrices on the grid (include the grid step), and compare with the oscillator formula at $\omega=1$.

```python starter
import numpy as np

def kernel(V, x, tau, N):
    h = x[1] - x[0]
    return np.exp(-(x[:, None] - x) ** 2 / 2 / tau) / np.sqrt(2 * np.pi * tau)
```

```python solution
import numpy as np

def kernel(V, x, tau, N):
    h, eps = x[1] - x[0], tau / N
    v = V(x)
    S = np.exp(-(x[:, None] - x) ** 2 / 2 / eps - eps * (v[:, None] + v) / 2) / np.sqrt(2 * np.pi * eps)
    return np.linalg.matrix_power(S * h, N) / h
```

```python tests
import numpy as np
x = np.linspace(-6, 6, 241); V = lambda x: x * x / 2
exact = lambda a, b, t: np.exp(-((a * a + b * b) * np.cosh(t) - 2 * a * b) / 2 / np.sinh(t)) / np.sqrt(2 * np.pi * np.sinh(t))
K = kernel(V, x, 2.0, 40)
check_close(K[120, 140], exact(0.0, 1.0, 2.0), "from 0 to 1 in time 2", tol=2e-4)
h = x[1] - x[0]
check_close(np.trace(K) * h, 1 / (2 * np.sinh(1.0)), "the trace is the partition function", tol=1e-3)
```

**Line by line.**

- Multiplying matrices *is* integrating over intermediate positions. The path integral is a matrix product.
:::

:::quiz single
Which condition makes the classical path dominate the sum over paths?
- [ ] The time is short
- [x] The action is large compared with ħ
- [ ] The particle is slow
- [ ] The potential vanishes
> Then neighbouring paths have very different phases and cancel, except near the stationary one.
:::

## 9.3 Imaginary time

With $t=-\ii\hbar\beta$ the phase becomes a weight, $\ee^{-S_E/\hbar}$, $S_E=\int(\frac m2\dot x^2+V)\dd\tau$, and

$$Z=\operatorname{Tr}\ee^{-\beta H}=\oint\mathcal D[x]\,\ee^{-S_E/\hbar}$$

over *closed* paths. A quantum particle at temperature $T$ is a classical ring polymer. For large $\beta$ only the ground state survives: $\expval{A}\to\bra0A\ket0$. Positive weights can be sampled by **Monte Carlo** (Metropolis): change one point, accept with probability $\min(1,\ee^{-\Delta S_E})$.

:::quiz single
Heavy particles at high temperature: what do their ring polymers look like?
- [ ] They tunnel often
- [ ] They're knotted
- [x] Shrunk to points, since the size is the thermal wavelength $\hbar/\sqrt{mk_BT}$
- [ ] Large and open
> The springs between beads get stiff. A point-like ring is a classical particle. Liquid hydrogen and helium need rings, lead doesn't.
:::

:::quiz single
A long imaginary time β projects onto
- [x] the ground state
- [ ] the highest state
- [ ] the classical path
- [ ] a random state
> Weights e^{−βE} suppress all higher levels.
:::

## 9.4 Tunnelling: instantons

In imaginary time the potential is turned upside down. The barrier between two wells becomes a valley, and a classical path rolls from one hill to the other: an **instanton**. Its action gives the splitting: $\Delta E\propto\ee^{-S_0/\hbar}$, $S_0=\int\sqrt{2mV}\,\dd x$, the WKB exponent.

:::exercise Instanton action
For $V=\frac{(x^2-a^2)^2}{8a^2}$ write `action(a)` numerically ($\hbar=m=1$). The exact value is $\frac{2a^2}3$.

```python starter
import numpy as np

def action(a):
    return a
```

```python solution
import numpy as np

def action(a):
    n = 20000
    x = -a + 2 * a * (np.arange(n) + 0.5) / n
    return np.sum(np.sqrt(2 * (x * x - a * a) ** 2 / (8 * a * a))) * 2 * a / n
```

```python tests
import numpy as np, qm
check_close(action(2.0), 8 / 3, "2 a^2 / 3", tol=1e-6)
s = []
for a in (2.5, 3.0):
    x = np.linspace(-a - 5, a + 5, 241)
    e = qm.solve1d(lambda x: (x * x - a * a) ** 2 / 8 / a / a, x, 2)[0]; s.append(np.log((e[1] - e[0]) / a))
check_close(s[0] - s[1], action(3.0) - action(2.5), "the measured splitting falls with this exponent", tol=0.15)
```

**Line by line.**

- Dividing by $a$ removes the prefactor $\sqrt{S_0}\propto a$ of the instanton formula.
:::

:::quiz multi
Where is the path integral the best tool?
- [x] Semiclassical approximations
- [ ] The hydrogen atom as a first exercise
- [x] Gauge theories and topological effects
- [x] Statistical mechanics of many bosons
> Hydrogen took until 1979 (Duru and Kleinert). For few-body bound states solve the differential equation.
:::

## This module on one page

- $K=\int\mathcal D[x]\ee^{\ii S/\hbar}$. All paths, equal weights.
- Stationary phase → classical path.
- Quadratic actions: $K=F\ee^{\ii S_{cl}/\hbar}$ exactly.
- $t\to-\ii\hbar\beta$: $Z$, ring polymers, Monte Carlo.
- Tunnelling: instantons.

| Common mistake | Better |
|---|---|
| "The particle chooses the shortest path" | All interfere; the stationary one survives |
| Smooth paths | Typical paths are as rough as a random walk |

## Challenge questions

**1.** How does $\Delta x$ within one slice scale with $\epsilon$?

:::answer
$(\Delta x)^2\sim\hbar\epsilon/m$, so $\Delta x/\epsilon\to\infty$: paths are continuous but have no velocity. This roughness *is* the commutator $[x,p]=\ii\hbar$.
:::

**2.** How does a magnetic flux enter?

:::answer
$L$ contains $q\dot{\mathbf x}\cdot\mathbf A$, so each path gets the extra phase $\frac q\hbar\int\mathbf A\cdot\dd\mathbf x$. Two paths around a flux differ by $q\Phi/\hbar$ even if no field touches them: Aharonov–Bohm (module 22).
:::

## Plan your project: quantum mechanics by dice

Path-integral Monte Carlo for the oscillator and the quartic potential $\frac{x^4}4$: ground-state energy (virial estimator), $\expval{x^2}$ and the first gap from the correlation $\expval{x(0)x(\tau)}\propto\ee^{-(E_1-E_0)\tau}$. Compare with matrix diagonalisation.

**Plan before you code.** Update even and odd beads in turn, many chains at once. Virial: $E=\expval{V+\frac12xV'}$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
import qm
rng = np.random.default_rng(7)

def pimc(V, dV, beta=10.0, M=100, chains=400, sweeps=6000):
    eps = beta / M; x = rng.normal(size=(chains, M)) * 0.5
    size, acc = 0.9 * np.sqrt(2 * eps), 0
    E, X2, C, k = 0, 0, np.zeros(M // 2), 0
    for s in range(sweeps):
        for par in (0, 1):
            i = np.arange(par, M, 2)
            old, new = x[:, i], x[:, i] + size * rng.uniform(-1, 1, (chains, M // 2)) * 1.6
            l, r = x[:, i - 1], x[:, (i + 1) % M]
            dS = ((new - l) ** 2 + (r - new) ** 2 - (old - l) ** 2 - (r - old) ** 2) / 2 / eps + eps * (V(new) - V(old))
            ok = rng.random(dS.shape) < np.exp(-np.clip(dS, -50, 50))
            x[:, i] = np.where(ok, new, old); acc += ok.mean() / 2 / sweeps
        if s % 10 == 0:                                      # move the whole ring: speeds up the centre of mass
            d = rng.uniform(-0.8, 0.8, (chains, 1)); dS = eps * (V(x + d) - V(x)).sum(1)
            x = np.where((rng.random(chains) < np.exp(-np.clip(dS, -50, 50)))[:, None], x + d, x)
        if s > sweeps // 10 and s % 5 == 0:
            E += np.mean(V(x) + 0.5 * x * dV(x)); X2 += np.mean(x * x); k += 1
            f = np.fft.rfft(x, axis=1); C += np.fft.irfft(abs(f) ** 2, axis=1).mean(0)[: M // 2] / M
    C /= k; j = np.arange(3, 13)
    gap = -np.polyfit(j * eps, np.log(C[j]), 1)[0]
    return E / k, X2 / k, gap, acc

print("potential     E0 (paths)  E0 (matrix)   <x^2> paths  matrix    gap paths  matrix    acceptance")
for name, V, dV in (("x^2/2", lambda x: x * x / 2, lambda x: x), ("x^4/4", lambda x: x**4 / 4, lambda x: x**3)):
    e, x2, g, a = pimc(V, dV)
    y = np.linspace(-6, 6, 121); w, u = qm.solve1d(V, y, 3)
    print(f"{name:10s}     {e:.4f}      {w[0]:.4f}         {x2:.4f}     {np.sum(u[:,0]**2*y*y)*(y[1]-y[0]):.4f}      {g:.3f}     {w[1]-w[0]:.3f}      {a:.2f}")
```

The program prints:

```text
potential     E0 (paths)  E0 (matrix)   <x^2> paths  matrix    gap paths  matrix    acceptance
x^2/2          0.5004      0.5000         0.5004     0.5000      0.998     1.000      0.51
x^4/4          0.4179      0.4208         0.4549     0.4561      1.089     1.087      0.51
```

**Line by line.**

- Even beads depend only on odd neighbours, so half of the ring can be updated at once.
- The virial estimator needs no velocities and has little noise.
- The gap comes from how fast a path forgets its position in imaginary time. No wave function was calculated.
- Results agree within about one per cent. The remaining difference comes from finite $\epsilon=0.1$ and statistics. The method works unchanged for hundreds of particles, where matrices are hopeless.
:::

**Going further.** Put the ring in a double well and watch instantons: beads jump from one side to the other.

## The research frontier

Ring-polymer molecular dynamics includes nuclear quantum effects in water and enzymes. Lattice QCD computes proton masses with four-dimensional path integrals.

**Read next.** Module 10: the semiclassical approximation.

## Sixteen books, one chapter

:::merge
all: Amplitudes are sums over histories weighted by the phase of the classical action.
sakurai 2:9.1,9.2 | derives it from the propagator in ten pages.
shankar 2:9.2; 8:9.1,9.2; 21:9.3,9.4 | gives the best textbook treatment, with imaginary time, instantons and spin.
ballentine 4:9.1 | includes a short, critical section.
gottfried 2:9.1 | adds it to the formal framework.
bransden 5:9.1 | has a supplement on Feynman's method in the second edition.
differ: Real or imaginary time, and where V is evaluated within a slice (midpoint matters with magnetic fields).
:::

**Further reading on this topic**

:::books
shankar | Chapters 8 and 21 | Step by step, then advanced uses
:::
