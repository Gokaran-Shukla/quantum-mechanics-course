---
title: "The Classical Limit and WKB"
part: Part II · Waves and Motion
focus: ★★ Important
time: 5 h
summary: Where classical mechanics comes from and how to use it. Phase as action, Hamilton–Jacobi; the WKB wave; connection at turning points; quantisation rule and its accuracy; tunnelling exponent, alpha decay and field emission; the correspondence principle; and chaos. Project - alpha decay over 24 orders of magnitude.
tag: If the wavelength changes slowly, quantum mechanics is classical mechanics plus a phase.
first: 1,2,3
---

Wentzel, Kramers and Brillouin (1926) found a method that needs no solution of a differential equation, only an integral. It gives levels to a per cent and tunnelling rates over dozens of orders of magnitude.

:::start
plain: Light in a hot, shimmering layer of air bends gently as long as the air changes slowly. Then you can draw rays. Matter waves also follow rays when the landscape is smooth. The rays are the orbits of classical mechanics.
can: quantise any well with one integral
can: estimate any tunnelling rate
can: say when classical mechanics is good enough
words: WKB approximation, turning point, Bohr–Sommerfeld quantisation, connection formula, Gamow factor, alpha decay, correspondence principle, field emission
:::

## 10.1 The slowly changing wave

Write $\psi=\sqrt\rho\,\ee^{\ii S/\hbar}$. To lowest order in $\hbar$, $S$ obeys the classical **Hamilton–Jacobi** equation, with $p=S'$. The next order gives

$$\psi(x)\approx\frac{C}{\sqrt{p(x)}}\exp\left(\pm\frac\ii\hbar\int^xp\,\dd x'\right),\qquad p=\sqrt{2m[E-V(x)]}.$$

$|\psi|^2\propto\frac1p$: found most often where it's slow. Valid if $\left|\frac{\dd\lambda}{\dd x}\right|\ll2\pi$, so *not* at **turning points** where $p=0$.

## 10.2 Quantisation

Around a turning point the potential is linear and the exact solution is an Airy function. It tells how to connect both sides: a phase loss of $\frac\pi4$ at each soft turning point. Hence

$$\boxed{\;\int_{x_1}^{x_2}p\,\dd x=\left(n+\tfrac12\right)\pi\hbar\;}$$

(hard wall: $\frac12\to\frac34$ for one wall, $1$ for two.) It's exact for the oscillator, and excellent for large $n$.

:::exercise Levels from an integral
For $V=|x|^s$ ($\hbar=m=1$) write `wkb(n, s)` that solves the rule by bisection, with the integral done by the substitution $x=x_2\sin\theta$.

```python starter
import numpy as np

def wkb(n, s):
    return n + 0.5
```

```python solution
import numpy as np

def wkb(n, s):
    th = (np.arange(4000) + 0.5) * np.pi / 2 / 4000
    def phase(E):
        b = E ** (1 / s); x = b * np.sin(th)
        return 2 * np.sum(np.sqrt(np.clip(2 * (E - x**s), 0, None)) * b * np.cos(th)) * np.pi / 2 / 4000
    lo, hi = 1e-6, 1e4
    for _ in range(100):
        m = np.sqrt(lo * hi)
        lo, hi = (m, hi) if phase(m) < (n + 0.5) * np.pi else (lo, m)
    return lo
```

```python tests
import numpy as np, qm
check_close(wkb(3, 2), 3.5 * np.sqrt(2), "oscillator V = x^2: exact", tol=1e-4)
e = qm.solve1d(lambda x: x**4, np.linspace(-4.5, 4.5, 161), 11)[0]
check(abs(wkb(0, 4) / e[0] - 1) < 0.2, "x^4 ground state: within 20 %")
check(abs(wkb(10, 4) / e[10] - 1) < 1e-3, "tenth excited state: within 0.1 %")
```

**Line by line.**

- The substitution removes the square-root singularity at the turning point.
:::

:::quiz single
A particle bounces between two hard walls. In ∫p dx = (n + c)πħ with n = 0, 1, … the constant c is
- [ ] 0
- [ ] ½
- [x] 1
- [ ] ¾
> Each hard wall gives half a unit instead of a quarter. The result is the exact box formula.
:::

## 10.3 Tunnelling

$$T\approx\ee^{-2\gamma},\qquad\gamma=\frac1\hbar\int_{x_1}^{x_2}\sqrt{2m(V-E)}\,\dd x .$$

**Alpha decay** (Gamow; Gurney and Condon, 1928): an α particle with a few MeV is held by the Coulomb barrier $\frac{2Ze^2}{r}$. It hits the wall $10^{21}$ times per second. The exponent $2\gamma\approx\frac{2\pi\cdot2Ze^2}{\hbar v}-\dots$ gives $\ln\tau\approx a\frac{Z}{\sqrt E}+b$: a factor of two in energy changes the lifetime by more than twenty orders of magnitude.

**Field emission** (Fowler–Nordheim): triangular barrier, $T\approx\exp\left(-\frac{4\sqrt{2m}\,W^{3/2}}{3\hbar eF}\right)$.

:::widget wkb
:::

:::quiz single
The energy of an α particle rises from 4.3 to 8.8 MeV. Its half-life changes from $4.5\times10^9$ years to
- [x] about 0.3 μs
- [ ] it stays the same
- [ ] some days
- [ ] $2\times10^9$ years
> Uranium-238 against polonium-212: a factor of $10^{24}$ from a factor of 2 in energy. Exponentials of integrals are powerful.
:::

:::quiz single
The width of a barrier is doubled. The WKB tunnelling probability T becomes about
- [ ] T/4
- [x] T²
- [ ] T/2
- [ ] 2T
> The exponent doubles.
:::

## 10.4 Correspondence

For large quantum numbers $\frac{E_{n+1}-E_n}\hbar$ equals the classical frequency, and packets follow classical orbits up to the **Ehrenfest time**. For regular motion this time grows as a power of $S/\hbar$. For *chaotic* motion only as $\frac1\lambda\ln\frac S\hbar$: a tumbling moon would spread within decades, if it weren't watched by sunlight. Levels of chaotic systems repel each other like eigenvalues of random matrices.

:::exercise Field emission
$W$ in eV, field $F$ in V/Å. Write `exponent(W, F)` $=\frac{4\sqrt{2m}W^{3/2}}{3\hbar eF}$ using $\sqrt{2m}/\hbar=0.5123\ \text{eV}^{-1/2}\text{Å}^{-1}$, and `by_integral(W, F)` from $2\int\kappa\,\dd x$ for the barrier $W-Fx$.

```python starter
import numpy as np

def exponent(W, F):
    return W / F

def by_integral(W, F):
    return W / F
```

```python solution
import numpy as np

def exponent(W, F):
    return 4 / 3 * 0.5123 * W**1.5 / F

def by_integral(W, F):
    n = 100000
    x = (np.arange(n) + 0.5) * W / F / n
    return 2 * np.sum(0.5123 * np.sqrt(W - F * x)) * W / F / n
```

```python tests
check_close(exponent(4.5, 0.5), by_integral(4.5, 0.5), "formula = integral", tol=1e-4)
check_close(exponent(4.5, 0.5), 13.04, "tungsten at 5 V/nm: exp(-13)", tol=0.01)
```

**Line by line.**

- Tips of 50 nm radius produce such fields at a few hundred volts. That's the electron source of modern microscopes.
:::

:::quiz multi
When is WKB a good approximation?
- [ ] For the ground state of a narrow well
- [x] Many nodes in the wave function
- [x] A thick, smooth barrier
- [ ] At a sharp step
> The potential must change little within a wavelength. A step does the opposite.
:::

## This module on one page

- $\psi\approx p^{-1/2}\ee^{\pm\ii\int p/\hbar}$.
- $\int p\,\dd x=(n+\frac12)\pi\hbar$ (soft walls).
- $T\approx\ee^{-2\int\kappa}$. Gamow factor, field emission.
- Large $n$: classical frequencies.

| Common mistake | Better |
|---|---|
| Using WKB at the turning point | Connect with Airy functions |
| $\oint p\,\dd x=nh$ | $(n+\frac12)h$ for smooth wells |

## Challenge questions

**1.** Apply WKB to hydrogen s states with $V=-\frac{e^2}{r}$.

:::answer
With one hard end at $r=0$ use Langer's replacement $l(l+1)\to(l+\frac12)^2$. The integral $\int p_r\dd r=\pi\left(\frac{e^2\sqrt m}{\sqrt{-2E}}-\hbar(l+\frac12)\right)$ gives exactly $E=-\frac{me^4}{2\hbar^2(n_r+l+1)^2}$.
:::

**2.** How many bound states does a wide well have?

:::answer
One per $h$ of phase space: $N\approx\frac{1}{\pi\hbar}\int\sqrt{-2mV}\,\dd x$. In three dimensions $\frac{1}{(2\pi\hbar)^3}\int\dd^3r\,\dd^3p$. This is the basis of the Thomas–Fermi atom (module 24).
:::

## Plan your project: alpha decay

Compute half-lives of even–even α emitters from $^{144}$Nd to $^{212}$Po with the Gamow integral for a square nuclear well and Coulomb barrier, with one fitted radius parameter, and compare with experiment.

**Plan before you code.** $\gamma=\frac{\sqrt{2\mu E}}\hbar b\left[\arccos\sqrt{\frac Rb}-\sqrt{\frac Rb\left(1-\frac Rb\right)}\right]$, $b=\frac{2Z_de^2}{E}$, $R=r_0(A_d^{1/3}+4^{1/3})$. Rate $=\frac{v}{2R}\ee^{-2\gamma}$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

e2, hbarc, u, c = 1.43996, 197.327, 931.494, 2.998e23           # MeV fm, MeV fm, MeV, fm/s
year = 3.156e7
data = [("144Nd", 60, 144, 1.905, 2.29e15 * year), ("232Th", 90, 232, 4.082, 1.40e10 * year), ("238U", 92, 238, 4.270, 4.47e9 * year),
        ("226Ra", 88, 226, 4.871, 1600 * year), ("238Pu", 94, 238, 5.593, 87.7 * year), ("210Po", 84, 210, 5.407, 138.4 * 86400),
        ("222Rn", 86, 222, 5.590, 3.82 * 86400), ("218Po", 84, 218, 6.115, 186.0), ("214Po", 84, 214, 7.834, 1.64e-4), ("212Po", 84, 212, 8.954, 2.95e-7)]

def log_half_life(Z, A, Q, r0):
    Zd, Ad = Z - 2, A - 4
    mu = 4.0 * Ad / (4 + Ad) * u
    R = r0 * (Ad ** (1 / 3) + 4 ** (1 / 3)); b = 2 * Zd * e2 / Q
    g = np.sqrt(2 * mu * Q) / hbarc * b * (np.arccos(np.sqrt(R / b)) - np.sqrt(R / b * (1 - R / b)))
    v = np.sqrt(2 * Q / mu) * c
    return np.log10(np.log(2) * 2 * R / v) + 2 * g / np.log(10)

r = np.linspace(1.0, 1.4, 401)
cost = [sum((log_half_life(Z, A, Q, x) - np.log10(t)) ** 2 for _, Z, A, Q, t in data) for x in r]
r0 = r[int(np.argmin(cost))]
print(f"fitted radius parameter r0 = {r0:.3f} fm\n")
print("nucleus   Q (MeV)   log10 T1/2 (s): measured   Gamow    difference")
for n, Z, A, Q, t in data:
    m, g = np.log10(t), log_half_life(Z, A, Q, r0)
    print(f"{n:7s}   {Q:5.3f}             {m:8.2f}          {g:8.2f}     {g-m:+.2f}")
span = np.log10(data[0][4] / data[-1][4])
print(f"\nmeasured half-lives span {span:.0f} orders of magnitude; typical error of the theory: a factor of {10**np.sqrt(min(cost)/len(data)):.1f}")
```

The program prints:

```text
fitted radius parameter r0 = 1.171 fm

nucleus   Q (MeV)   log10 T1/2 (s): measured   Gamow    difference
144Nd     1.905                22.86             23.41     +0.55
232Th     4.082                17.65             18.05     +0.41
238U      4.270                17.15             17.56     +0.41
226Ra     4.871                10.70             10.90     +0.20
238Pu     5.593                 9.44              9.45     +0.01
210Po     5.407                 7.08              5.83     -1.25
222Rn     5.590                 5.52              5.67     +0.15
218Po     6.115                 2.27              2.25     -0.02
214Po     7.834                -3.79             -3.92     -0.13
212Po     8.954                -6.53             -6.87     -0.34

measured half-lives span 29 orders of magnitude; typical error of the theory: a factor of 3.1
```

**Line by line.**

- `g` is the WKB integral in closed form, `b` the outer turning point.
- One number, the radius, is adjusted for all nuclei. Its value agrees with nuclear sizes from other experiments.
- Half-lives over about 30 orders of magnitude come out within a factor of a few. The largest deviation is ²¹⁰Po, whose daughter ²⁰⁶Pb sits next to a closed shell: the model ignores nuclear structure.
- This success in 1928 was the first application of quantum mechanics to the nucleus.
:::

**Going further.** Add angular momentum of the α particle with a centrifugal barrier.

## The research frontier

Semiclassical orbits explain high-harmonic generation: an electron leaves an atom by tunnelling, swings in the laser field and returns. Quantum chaos connects level statistics with black-hole physics.

**Read next.** Part III: symmetry.

## Sixteen books, one chapter

:::merge
all: For short wavelengths the phase of ψ is the classical action, and one integral gives levels and tunnelling rates.
griffiths 9:10.1,10.2,10.3 | derives connection formulas and Gamow's theory for beginners.
mahan 3:10.1,10.2,10.3 | uses the name WKBJ and applies it in three dimensions too.
sakurai 2:10.1,10.2 | connects with Hamilton–Jacobi theory.
shankar 6:10.4; 16:10.2 | separates the classical limit from the approximation method.
landau 7:10.1,10.2,10.3 | is the classic: complex paths, above-barrier reflection, coefficients.
ballentine 14:10.4 | shows that the classical limit is an ensemble, not one orbit.
weinberg 5:10.2 | includes WKB among approximation methods.
messiah 6:10.1,10.2 | treats the classical approximation first.
merzbacher 7:10.1,10.2,10.3 | gives connection formulas in full detail.
bransden 8:10.2 | presents it with the variational method.
differ: Phase conventions at the turning point.
:::

**Further reading on this topic**

:::books
landau | Chapter VII | Everything semiclassical
griffiths | Chapter 9 | The gentle version
:::
