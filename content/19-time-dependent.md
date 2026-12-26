---
title: "Time-Dependent Perturbations and Berry's Phase"
part: Part IV · Approximations and Scattering
focus: ★★★ Core
time: 6 h
summary: How systems respond to change. First-order transition amplitudes; Fermi's golden rule; absorption, stimulated and spontaneous emission; decay and line width; sudden and adiabatic changes; Landau–Zener; and Berry's geometric phase. Project - golden rule, exponential decay and Landau–Zener from the full equation.
tag: Shake a system at the right frequency and it jumps. Change it slowly and it follows, and remembers the path.
first: 1,2,3,4
---

Spectroscopy, lasers, radioactivity and chemical reactions are transitions caused by time-dependent forces.

:::start
plain: Push a child on a swing in step with the swing, and small pushes add up. Out of step they cancel. If you carry a full glass slowly nothing spills; jerk it and it does. Atoms answer light and fields in the same three ways.
can: calculate transition rates with the golden rule
can: judge whether a change is sudden or adiabatic
can: compute a Berry phase
words: transition probability, Fermi's golden rule, density of states, stimulated emission, spontaneous emission, lifetime, sudden approximation, adiabatic theorem, Landau–Zener formula, Berry phase, Berry curvature
:::

## 19.1 First order

In the interaction picture (module 8) with $\omega_{fi}=(E_f-E_i)/\hbar$:

$$c_f(t)=-\frac\ii\hbar\int_0^t\bra fV(t')\ket i\,\ee^{\ii\omega_{fi}t'}\dd t' .$$

The transition amplitude is the *Fourier component* of the perturbation at the transition frequency. For a pulse $V=V_0\ee^{-t^2/2\tau^2}$ transitions with $\omega_{fi}\tau\gg1$ are suppressed exponentially.

Harmonic perturbation $V\ee^{-\ii\omega t}+h.c.$ for time $t$:

$$P_{if}=\frac{|V_{fi}|^2}{\hbar^2}\,\frac{\sin^2[(\omega_{fi}-\omega)t/2]}{[(\omega_{fi}-\omega)/2]^2}.$$

:::widget golden
:::

## 19.2 Fermi's golden rule

The peak has height $\propto t^2$ and width $\propto\frac1t$, so its *area* grows as $t$. For a continuum of final states this is a constant **rate**:

$$\boxed{\;\Gamma_{i\to f}=\frac{2\pi}\hbar|V_{fi}|^2\,\rho(E_f)\;}$$

with $E_f=E_i\pm\hbar\omega$. Valid if $t$ is long enough to resolve the energy, and short enough that the initial state isn't used up.

:::exercise From sinc to a rate
Final states are spaced by $\delta$ around resonance, coupling $V$ each, $\hbar=1$. Write `total(V, delta, t)` summing first-order probabilities over 4001 levels, and `golden(V, delta)`.

```python starter
import numpy as np

def total(V, delta, t):
    return V**2 * t**2

def golden(V, delta):
    return V**2
```

```python solution
import numpy as np

def total(V, delta, t):
    w = delta * np.arange(-2000, 2001)
    return np.sum(V**2 * t**2 * np.sinc(w * t / 2 / np.pi) ** 2)

def golden(V, delta):
    return 2 * np.pi * V**2 / delta
```

```python tests
V, d = 1e-4, 0.01
check_close(total(V, d, 50) / 50 / golden(V, d), 1, "a constant rate after a short time", tol=0.02)
check_close(total(V, d, 100) / total(V, d, 50), 2, "probability proportional to time", tol=0.02)
check(total(V, d, 0.05) / 0.05 < 0.6 * golden(V, d), "but slower at very short times")
```

**Line by line.**

- `np.sinc(x)` is $\frac{\sin\pi x}{\pi x}$, hence the division by $\pi$.
- The density of states is $\frac1\delta$.
:::

:::quiz single
In the golden rule the coupling is doubled. The rate becomes
- [x] 4 times larger
- [ ] the same
- [ ] √2 times larger
- [ ] 2 times larger
> The rate is proportional to ∣V∣².
:::

## 19.3 Light and atoms

Electric dipole interaction: $V=-q\mathbf r\cdot\mathbf E$. **Absorption** and **stimulated emission** have equal rates. Emission also occurs **spontaneously** (Einstein 1917, Dirac 1927):

$$A=\frac{\omega^3|\mathbf d_{fi}|^2}{3\pi\varepsilon_0\hbar c^3}.$$

For hydrogen 2p → 1s: $6.27\times10^8$ s⁻¹, lifetime 1.6 ns. A decaying state has $|c|^2=\ee^{-\Gamma t}$ and a Lorentzian line of width $\hbar\Gamma$. A laser needs more atoms in the upper state than in the lower.

:::quiz single
X-ray transitions in heavy atoms are much faster than visible ones. Why?
- [ ] X rays move faster
- [x] The rate grows as $\omega^3|d|^2$, and ω is a thousand times larger while $d$ is only about 30–100 times smaller
- [ ] Heavy nuclei are unstable
- [ ] Selection rules don't apply
> For a hydrogen-like ion the rate goes as $Z^4$.
:::

## 19.4 Sudden and slow

**Sudden** ($\tau\ll\hbar/\Delta E$): the state has no time to change. Expand it in new eigenstates. When tritium decays, the electron suddenly sees $Z=2$ and stays in the ground state of He⁺ with probability $\left(\frac{16\sqrt2}{27}\right)^2=0.702$.

**Adiabatic**: if $H$ changes slowly compared with $\hbar/\Delta E$, a system in state $n$ stays in state $n$. The boundary, for two levels crossing at speed $v=\left|\frac{\dd(E_1-E_2)}{\dd t}\right|$ with coupling $V$: **Landau–Zener**

$$P_{\text{jump}}=\exp\left(-\frac{2\pi|V|^2}{\hbar v}\right).$$

:::quiz single
You move a glass of water with a stone hanging in it so slowly that the pendulum never swings. Which theorem is this like?
- [ ] The optical theorem
- [ ] Bloch's theorem
- [x] The adiabatic theorem
- [ ] The virial theorem
> Changes slow compared with the system's own period don't excite it.
:::

## 19.5 Berry's phase

Carry a Hamiltonian slowly around a closed loop in its parameter space $\mathbf R$. Besides $-\frac1\hbar\int E\,\dd t$ the state gets a **geometric phase**

$$\gamma_n=\oint\mathbf A_n\cdot\dd\mathbf R,\qquad\mathbf A_n=\ii\bra n\nabla_{\mathbf R}\ket n,\qquad\boldsymbol\Omega_n=\nabla\times\mathbf A_n .$$

$\mathbf A$ is like a vector potential, $\boldsymbol\Omega$, the **Berry curvature**, like a magnetic field. For spin ½ in a field: $\gamma=\mp\frac12\times$ solid angle of the loop. In crystals the parameter is $\mathbf k$, and the curvature causes anomalous and quantum Hall effects (module 30).

:::exercise Berry phase on a grid
The gauge-independent formula: $\gamma=-\arg\prod_j\braket{n_j}{n_{j+1}}$ around the loop. Write `berry(theta, N)` for the lower state of $\mathbf n\cdot\boldsymbol\sigma$ with $\mathbf n$ on a cone of angle `theta`.

```python starter
import numpy as np, qm

def berry(theta, N=400):
    return 0.0
```

```python solution
import numpy as np, qm

def berry(theta, N=400):
    p = 1.0; first = last = None
    for phi in 2 * np.pi * np.arange(N) / N:
        n = np.sin(theta) * (np.cos(phi) * qm.sx + np.sin(phi) * qm.sy) + np.cos(theta) * qm.sz
        v = np.linalg.eigh(n)[1][:, 0]
        if last is None: first = v
        else: p *= np.vdot(last, v)
        last = v
    return -np.angle(p * np.vdot(last, first))
```

```python tests
import numpy as np
for th in (0.5, 1.0, 1.4):
    check_close(berry(th), np.pi * (1 - np.cos(th)), f"half the solid angle, cone {th}", tol=1e-3)
```

**Line by line.**

- `eigh` returns arbitrary phases. In the product each vector appears once as bra and once as ket, so they cancel.
:::

:::quiz multi
Which statements are right?
- [ ] Spontaneous emission needs an external light field
- [x] A Berry phase doesn't depend on how fast the loop is run
- [x] The golden rule needs a continuum or a broad spectrum
- [x] The adiabatic theorem fails where levels cross
> It's caused by the vacuum field (module 33).
:::

## This module on one page

- $c_f=-\frac\ii\hbar\int V_{fi}\ee^{\ii\omega_{fi}t}\dd t$.
- $\Gamma=\frac{2\pi}\hbar|V|^2\rho$.
- $A=\frac{\omega^3d^2}{3\pi\varepsilon_0\hbar c^3}$.
- Sudden: project. Slow: follow. Between: $\ee^{-2\pi V^2/\hbar v}$.
- Berry: $\gamma=\oint\ii\braket n{\nabla n}\cdot\dd\mathbf R$.

| Common mistake | Better |
|---|---|
| Golden rule between two discrete levels | That's Rabi (module 4) |
| Berry phase from raw eigenvectors | Use the product formula |

## Challenge questions

**1.** An electron in a box: the wall moves out to twice the width. Compare sudden and slow.

:::answer
Slow: it stays in the ground state, energy falls to ¼. Sudden: the old function, expanded in new states, has 36 % in the new ground state ($\frac{32}{9\pi^2}$) and 50 % in the second. The mean energy doesn't change: the wall did no work.
:::

**2.** Why is exponential decay not exact?

:::answer
At very short times the survival probability starts quadratically (module 8), and at very long times a power law remains because the spectrum has a lower edge. Between lie many lifetimes of perfect exponential.
:::

## Plan your project: rates from the full equation

One level coupled to a band of 1500 levels: solve exactly, compare with golden rule and Lorentzian line. Then sweep two levels through a crossing at several speeds and compare with Landau–Zener.

**Plan before you code.** Diagonalise the star-shaped matrix once. The sweep: small unitary steps.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

n, width = 1500, 8.0
e = np.linspace(-width / 2, width / 2, n); rho = 1 / (e[1] - e[0])
G = 0.2; V = np.sqrt(G / 2 / np.pi / rho)                      # chosen so that the golden rule gives G
H = np.diag(np.concatenate([[0.0], e])); H[0, 1:] = H[1:, 0] = V
w, U = np.linalg.eigh(H)
amp = lambda t: np.sum(U[0] ** 2 * np.exp(-1j * w * t))
print("decay of one level into a band: survival probability\n    t      exact      exp(-G t)")
for t in (0.05, 0.2, 1, 5, 10, 20): print(f"  {t:5.2f}    {abs(amp(t))**2:.5f}    {np.exp(-G*t):.5f}")
print("  at short times 1 - P is quadratic: (1-P)/t^2 =", round((1 - abs(amp(0.02)) ** 2) / 0.02**2, 4), " sum of V^2 =", round(n * V * V, 4))
t = 60.0; pop = abs((U[1:] * np.exp(-1j * w * t)) @ U[0]) ** 2 * rho    # emitted spectrum
half = e[pop > pop.max() / 2]
print(f"  line in the band after the decay: width {half[-1]-half[0]:.3f} (expected G = {G}), centre {np.sum(e*pop)/np.sum(pop):+.3f}")

def sweep(V, v, T=150.0, dt=0.004):
    a, b = 1.0 + 0j, 0j
    for t in np.arange(-T, T, dt) + dt / 2:                     # H = [[v t/2, V], [V, -v t/2]]
        z, x = v * t / 2 * dt, V * dt; r = np.hypot(z, x); c, s = np.cos(r), np.sin(r) / r
        a, b = (c - 1j * z * s) * a - 1j * x * s * b, -1j * x * s * a + (c + 1j * z * s) * b
    return abs(a) ** 2
print("\nLandau-Zener: chance to stay on the old straight line")
print("   V     speed    computed    exp(-2 pi V^2 / v)")
for V, v in ((0.2, 1.0), (0.4, 1.0), (0.4, 0.4), (0.4, 3.0)): print(f"  {V:.1f}     {v:.1f}      {sweep(V, v):.4f}        {np.exp(-2*np.pi*V*V/v):.4f}")

a0, alpha, c, wl = 0.529177e-10, 1 / 137.036, 2.99792458e8, 10.2 / 6.582e-16
d = 2**7.5 / 3**5                                               # <1s|z|2p0> in units of a0
print(f"\nhydrogen 2p: rate = 4 alpha w^3 d^2 / (3 c^2) = {4*alpha*wl**3*(d*a0)**2/3/c**2:.3e} per second, lifetime {3*c**2/(4*alpha*wl**3*(d*a0)**2)*1e9:.2f} ns")
```

The program prints:

```text
decay of one level into a band: survival probability
    t      exact      exp(-G t)
   0.05    0.99936    0.99005
   0.20    0.99002    0.96079
   1.00    0.83957    0.81873
   5.00    0.37469    0.36788
  10.00    0.13553    0.13534
  20.00    0.01767    0.01832
  at short times 1 - P is quadratic: (1-P)/t^2 = 0.2548  sum of V^2 = 0.2548
  line in the band after the decay: width 0.197 (expected G = 0.2), centre +0.000

Landau-Zener: chance to stay on the old straight line
   V     speed    computed    exp(-2 pi V^2 / v)
  0.2     1.0      0.7769        0.7778
  0.4     1.0      0.3698        0.3659
  0.4     0.4      0.0878        0.0810
  0.4     3.0      0.7148        0.7153

hydrogen 2p: rate = 4 alpha w^3 d^2 / (3 c^2) = 6.261e+08 per second, lifetime 1.60 ns
```

**Line by line.**

- The exact solution of 1501 coupled levels decays exponentially with the golden-rule rate. Nothing random was put in: the energy simply gets lost among many levels.
- At very short times the loss is quadratic, as unitarity requires.
- The energies found in the band form a Lorentzian of width $\Gamma$: lifetime and line width are Fourier partners.
- The sweep agrees with Landau and Zener within 0.01, the ripple of a sweep of finite length: a fast sweep keeps the old state, a slow one follows the lower curve.
- The last line gives the measured 1.6 ns.
:::

**Going further.** Reduce the number of band levels and see the revival when the probability comes back.

## The research frontier

Shortcuts to adiabaticity reach the slow result in a short time. Berry curvature is measured in cold atoms and engineered in twisted 2D crystals.

**Read next.** Module 20: scattering.

## Sixteen books, one chapter

:::merge
all: Transition amplitudes are Fourier components of the perturbation; a continuum turns them into rates; slow changes add a geometric phase.
griffiths 11:19.1,19.2,19.3,19.4,19.5 | covers all of this in one clear chapter.
sakurai 5:19.1,19.2,19.3,19.5 | includes the interaction picture and energy shifts of decaying states.
mahan 7:19.1,19.2,19.4 | concentrates on time-dependent perturbations and impulsive ones.
shankar 18:19.1,19.2,19.4 | explains when each limit holds.
cohen 13:19.1,19.2,19.3 | adds random perturbations and relaxation.
landau 6:19.1,19.2,19.4 | treats sudden and slow perturbations elegantly.
ballentine 12:19.1,19.3,19.5 | clarifies the energy–time relation and atomic radiation.
weinberg 6:19.1,19.2,19.4,19.5 | includes the adiabatic theorem and Berry phase.
messiah 17:19.1,19.4 | proves the adiabatic theorem.
merzbacher 19:19.1,19.2,19.3 | discusses exponential decay in depth.
zettili 10:19.1,19.2,19.4 | gives solved problems for each limit.
bransden 9:19.1,19.2,19.4,19.5; 11:19.3 | separates general theory from radiation.
dirac 7:19.1 | invented the method in 1927.
differ: Definition of V for harmonic perturbations: with cos ωt there's a factor ½ in the amplitude.
:::

**Further reading on this topic**

:::books
griffiths | Chapter 11 | A complete first course
sakurai | Chapter 5 | More formal
:::
