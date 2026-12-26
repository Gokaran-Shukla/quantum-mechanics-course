---
title: "Scattering Theory"
part: Part IV · Approximations and Scattering
focus: ★★★ Core
time: 7 h
summary: How we see small things. Cross sections; the scattering amplitude; Born approximation; partial waves and phase shifts; the optical theorem; low energies and scattering length; resonances; identical particles; Coulomb. Project - phase shifts for any potential, and the Ramsauer effect.
tag: Throw waves at a target. The angles at which they come out tell what's inside.
first: 1,2,3
---

Rutherford found the nucleus by scattering, and accelerators still work on his principle. Neutron and X-ray diffraction show the structure of matter in the same way.

:::start
plain: In a dark room you throw tennis balls at an unknown object and listen where they land. From many throws you can guess its shape. If the balls are waves you also hear interference, which tells more.
can: compute cross sections in the Born approximation
can: use phase shifts
can: recognise a resonance
words: cross section, scattering amplitude, Born approximation, form factor, partial wave, phase shift, optical theorem, scattering length, resonance, Breit–Wigner formula
:::

## 20.1 Cross section and amplitude

Far from the target

$$\psi\to\ee^{\ii kz}+f(\theta,\phi)\frac{\ee^{\ii kr}}r,\qquad\frac{\dd\sigma}{\dd\Omega}=|f|^2,\qquad\sigma=\int|f|^2\dd\Omega .$$

σ is an area: number of scattered particles per time divided by the incoming flux. Unit: barn = $10^{-28}$ m².

## 20.2 Born approximation

$$f_B(\mathbf q)=-\frac{m}{2\pi\hbar^2}\int V(\mathbf r)\,\ee^{-\ii\mathbf q\cdot\mathbf r}\dd^3r,\qquad q=2k\sin\tfrac\theta2 .$$

The amplitude is the *Fourier transform* of the potential at the transferred momentum. Good for high energy or weak potential. For an extended object it factorises: point amplitude × **form factor** $F(q)$. For a crystal the Fourier transform has sharp peaks: Bragg reflections (module 28).

Yukawa potential $V=\frac{g\,\ee^{-\mu r}}r$: $f_B=-\frac{2mg}{\hbar^2(q^2+\mu^2)}$. For $\mu\to0$: $\frac{\dd\sigma}{\dd\Omega}=\left(\frac{Z_1Z_2e^2}{4E\sin^2(\theta/2)}\right)^2$, **Rutherford's formula**, classical and quantum alike.

:::exercise Born amplitude
For a central potential $f_B=-\frac{2m}{\hbar^2q}\int_0^\infty rV(r)\sin qr\,\dd r$. Write `born(V, q)` ($\hbar=m=1$).

```python starter
import numpy as np

def born(V, q):
    return 0.0
```

```python solution
import numpy as np

def born(V, q):
    r = (np.arange(400000) + 0.5) * 1e-4
    return -2 / q * np.sum(r * V(r) * np.sin(q * r)) * 1e-4
```

```python tests
import numpy as np
yuk = lambda r: 0.3 * np.exp(-r) / r
for q in (0.5, 2.0):
    check_close(born(yuk, q), -0.6 / (q * q + 1), f"Yukawa, q = {q}", tol=1e-5)
ball = lambda r: np.where(r < 1, 1.0, 0.0)
check(abs(born(ball, 4.4934)) < 1e-3, "a sharp sphere has zeros: tan qR = qR")
```

**Line by line.**

- Zeros of the form factor give the radius. Hofstadter measured nuclear sizes in this way.
:::

:::quiz single
In the Born approximation the amplitude for momentum transfer q measures
- [ ] the temperature
- [ ] the potential at distance q
- [x] the Fourier transform of the potential
- [ ] the bound states
> That's how structure is found from diffraction.
:::

## 20.3 Partial waves

A central potential conserves $l$. Each partial wave only gets a **phase shift** $\delta_l$:

$$f(\theta)=\frac1k\sum_l(2l+1)\,\ee^{\ii\delta_l}\sin\delta_l\,P_l(\cos\theta),\qquad\sigma=\frac{4\pi}{k^2}\sum_l(2l+1)\sin^2\delta_l .$$

Attraction pulls waves in ($\delta>0$), repulsion pushes out. Waves with $l\gg kR$ miss the target, so few terms suffice at low energy. **Unitarity**: each $l$ contributes at most $\frac{4\pi(2l+1)}{k^2}$. **Optical theorem**: $\sigma=\frac{4\pi}k\Im f(0)$: what's scattered is missing in the forward beam.

:::widget partialwaves
:::

:::quiz single
A hard sphere of radius $R$ is hit by very slow particles, $kR\ll1$. The total cross section is
- [x] $4\pi R^2$, the whole surface
- [ ] 0
- [ ] $\pi R^2$, the shadow area
- [ ] infinite
> $\delta_0=-kR$, so $\sigma=\frac{4\pi}{k^2}\sin^2kR\to4\pi R^2$. At high energy it's $2\pi R^2$: half from reflection, half from the diffraction that makes the shadow.
:::

## 20.4 Low energy

$k\cot\delta_0\to-\frac1a+\frac12r_0k^2$. One number, the **scattering length** $a$, describes slow collisions: $\sigma=4\pi a^2$. $a$ can be large and of either sign: positive and large means a weakly bound state at $E=-\frac{\hbar^2}{2ma^2}$ ($m$: reduced mass). Triplet neutron–proton: $a=5.4$ fm, deuteron. Singlet: $-23.7$ fm, almost bound. In cold gases a magnetic field tunes $a$ through infinity.

:::quiz single
A cold gas has scattering length 100 a₀. The cross section for distinguishable atoms is about
- [ ] 100 a₀²
- [ ] 0
- [x] 4π(100 a₀)²
- [ ] π a₀²
> σ = 4πa² for slow particles.
:::

## 20.5 Resonances

Near a quasi-bound state at $E_r$ the phase rises through $\frac\pi2$:

$$\tan\delta_l=\frac{\Gamma/2}{E_r-E},\qquad\sigma_l=\frac{4\pi(2l+1)}{k^2}\frac{(\Gamma/2)^2}{(E-E_r)^2+(\Gamma/2)^2}.$$

**Breit–Wigner**. The particle stays for a time $2\hbar\frac{\dd\delta}{\dd E}\sim\frac{4\hbar}\Gamma$. Most "particles" in tables are such peaks.

Identical particles: $|f(\theta)\pm f(\pi-\theta)|^2$ (module 23).

:::exercise Phase shift of a square well
For depth $V_0$, radius 1, $l=0$: $\delta_0=-k+\arctan\left(\frac kK\tan K\right)$, $K=\sqrt{k^2+2V_0}$. Write `sigma0(k, V0)` and `scat_length(V0)` $=1-\frac{\tan\sqrt{2V_0}}{\sqrt{2V_0}}$.

```python starter
import numpy as np

def sigma0(k, V0):
    return 4 * np.pi

def scat_length(V0):
    return 1.0
```

```python solution
import numpy as np

def sigma0(k, V0):
    K = np.sqrt(k * k + 2 * V0)
    d = -k + np.arctan(k / K * np.tan(K))
    return 4 * np.pi / k**2 * np.sin(d) ** 2

def scat_length(V0):
    K = np.sqrt(2 * V0)
    return 1 - np.tan(K) / K
```

```python tests
import numpy as np
check_close(sigma0(1e-3, 0.5), 4 * np.pi * scat_length(0.5) ** 2, "low energy: 4 pi a^2", tol=1e-3)
check(scat_length(1.23) < -100 and scat_length(1.24) > 100, "a jumps through infinity where the first bound state appears")
check(sigma0(1e-3, 4.4934**2 / 2) < 1e-6, "a well can be invisible: a = 0")
```

**Line by line.**

- Invisible wells explain the **Ramsauer–Townsend effect**: slow electrons of 0.3 eV pass through argon almost freely.
:::

:::quiz multi
Which statements are right?
- [x] The Born amplitude is real for a central potential, so it violates the optical theorem at lowest order
- [x] A zero-energy bound state makes the scattering length infinite
- [ ] A cross section can't exceed the geometric size
- [x] Total cross sections in classical mechanics are infinite for potentials without a sharp edge
> Quantum cross sections can be a million times the geometric one: xenon-135 absorbs neutrons with 2.6 million barn.
:::

## This module on one page

- $\frac{\dd\sigma}{\dd\Omega}=|f|^2$; Born: Fourier transform of $V$.
- $\sigma=\frac{4\pi}{k^2}\sum(2l+1)\sin^2\delta_l=\frac{4\pi}k\Im f(0)$.
- Slow: $\sigma=4\pi a^2$, bound state at $-\frac{\hbar^2}{2ma^2}$ for large $a>0$.
- Resonance: δ through π/2, width Γ.

| Common mistake | Better |
|---|---|
| Born for slow particles in a strong well | Partial waves |
| Forgetting the reduced mass | Work in the centre-of-mass frame |

## Challenge questions

**1.** When is the Born approximation valid at low energy?

:::answer
If $\frac{m|V_0|R^2}{\hbar^2}\ll1$: the well must be much weaker than needed to bind. At high energy the condition is weaker: $\frac{|V_0|R}{\hbar v}\ll1$.
:::

**2.** Why is the sky blue in terms of this module?

:::answer
Light scattered by a small bound charge far below resonance: amplitude $\propto\omega^2$, cross section $\propto\omega^4$. Blue has 1.5 times the frequency of red, so it's scattered about 5 times more.
:::

## Plan your project: phase shifts for any potential

Integrate the radial equation, match to spherical Bessel functions, and compute cross sections for a hard sphere (test), a Lennard-Jones potential for helium (resonance-like structure) and an argon-like atom showing the Ramsauer minimum. Verify the optical theorem.

**Plan before you code.** Numerov outwards; at two far points match $u=r[\cos\delta\,j_l-\sin\delta\,n_l]$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

def bessel(lmax, x):                                          # spherical j_l and n_l
    x = np.asarray(x, float); n = [-np.cos(x) / x, -np.cos(x) / x**2 - np.sin(x) / x]
    for l in range(1, lmax + 1): n.append((2 * l + 1) / x * n[l] - n[l - 1])
    top = lmax + 20 + int(np.max(x)); a, b = 0 * x, 0 * x + 1e-30; j = {}
    for l in range(top, -1, -1):                              # downward recursion is stable
        a, b = b, (2 * l + 3) / x * b - a
        if l <= lmax: j[l] = b.copy()
        big = abs(b) > 1e100
        if np.any(big):
            a, b = np.where(big, a * 1e-100, a), np.where(big, b * 1e-100, b)
            for q in j: j[q] = np.where(big, j[q] * 1e-100, j[q])
    s = np.where(abs(j[0]) > 0, np.sin(x) / x / j[0], 0)
    return np.array([j[l] * s for l in range(lmax + 1)]), np.array(n[: lmax + 1])

def shifts(V, k, lmax, r0, rmax, h=0.004, m=1.0):
    r = np.arange(r0, rmax, h); v = V(r); l = np.arange(lmax + 1)
    a, b = np.zeros(lmax + 1), np.full(lmax + 1, 1e-20)
    F = lambda i: 1 + h * h / 12 * (k * k - 2 * m * v[i] - l * (l + 1) / r[i] ** 2)
    f0, f1 = F(0), F(1); i1 = len(r) - int(0.8 / k / h) - 1; keep = None
    for i in range(1, len(r) - 1):
        f2 = F(i + 1); c = ((12 - 10 * f1) * b - f0 * a) / f2
        a, b, f0, f1 = b, c, f1, f2
        if i + 1 == i1: keep = b.copy()
        if i % 200 == 0:
            s = np.maximum(abs(b), 1e-200); s = np.where(s > 1e50, s, 1.0); a, b = a / s, b / s
            if keep is not None: keep = keep / s
    R1, R2 = r[i1], r[-1]; j, n = bessel(lmax, k * np.array([R1, R2]))
    q = keep / b * R2 / R1
    return np.arctan((j[:, 0] - q * j[:, 1]) / (n[:, 0] - q * n[:, 1]))
def cross(d, k): l = np.arange(len(d)); return 4 * np.pi / k**2 * np.sum((2 * l + 1) * np.sin(d) ** 2)

print("hard sphere of radius 1:   k    computed   exact (18 partial waves)   optical theorem")
for k in (0.1, 1.0, 5.0):
    d = shifts(lambda r: 0 * r, k, 17, 1.0, 1.0 + 12 / k + 3)
    j, n = bessel(17, np.array([k])); ex = cross(np.arctan(j[:, 0] / n[:, 0]), k)
    f0 = np.sum((2 * np.arange(18) + 1) * np.exp(1j * d) * np.sin(d)) / k
    print(f"                         {k:4.1f}    {cross(d, k):8.4f}    {ex:8.4f}                   {4*np.pi/k*f0.imag:8.4f}")
print("   limits: 4 pi =", round(4 * np.pi, 3), "for slow, 2 pi =", round(2 * np.pi, 3), "for fast particles")

eps, sig, hm = 10.22, 2.556, 12.12                            # helium pair: K, angstrom, hbar^2/m in K A^2
LJ = lambda r: 4 * eps / hm * ((sig / r) ** 12 - (sig / r) ** 6) / 2
print("\nhelium-4 pairs (Lennard-Jones), even l doubled:  E (K)   cross section (A^2)   largest phases")
for E in (0.1, 1.0, 3.0, 10.0):
    k = np.sqrt(E / hm); L = 14
    d = shifts(LJ, k, L, 1.7, 30.0 + 8 / k, h=0.01); l = np.arange(L + 1); e = l % 2 == 0
    print(f"                                                {E:5.1f}      {8*np.pi/k**2*np.sum((2*l+1)[e]*np.sin(d[e])**2):8.1f}          l = 0: {d[0]:+.2f}, l = 2: {d[2]:+.2f}, l = 4: {d[4]:+.2f}")

print("\nslow electrons on argon (hard core + polarisation tail -11/(2 r^4)): the Ramsauer effect")
W, core = lambda r: -5.5 / r**4, 1.662                         # core chosen to give the measured scattering length, -1.5 a0
print("   E (eV)   s wave    all waves  (units of a0^2)")
for E in (0.01, 0.05, 0.1, 0.2, 0.3, 0.5, 1, 3, 8):
    k = np.sqrt(2 * E / 27.2114); d = shifts(W, k, 5, core, 60 + 12 / k, h=0.01)
    print(f"   {E:5.2f}   {4*np.pi/k**2*np.sin(d[0])**2:7.2f}   {cross(d, k):8.2f}")
```

The program prints:

```text
hard sphere of radius 1:   k    computed   exact (18 partial waves)   optical theorem
                          0.1     12.5249     12.5250                    12.5249
                          1.0     10.6262     10.6262                    10.6262
                          5.0      8.1756      8.1756                     8.1756
   limits: 4 pi = 12.566 for slow, 2 pi = 6.283 for fast particles

helium-4 pairs (Lennard-Jones), even l doubled:  E (K)   cross section (A^2)   largest phases
                                                  0.1        2567.8          l = 0: +1.16, l = 2: +0.00, l = 4: +0.00
                                                  1.0          79.4          l = 0: +0.52, l = 2: +0.05, l = 4: +0.00
                                                  3.0          42.0          l = 0: -0.12, l = 2: +0.29, l = 4: +0.01
                                                 10.0          58.4          l = 0: -1.26, l = 2: +0.42, l = 4: +0.13

slow electrons on argon (hard core + polarisation tail -11/(2 r^4)): the Ramsauer effect
   E (eV)   s wave    all waves  (units of a0^2)
    0.01     17.31      17.46
    0.05      7.95       8.59
    0.10      3.76       4.93
    0.20      0.77       2.80
    0.30      0.04       2.74
    0.50      0.50       4.14
    1.00      3.65       8.18
    3.00     11.85      14.82
    8.00     15.13      18.07
```

**Line by line.**

- Spherical Bessel functions $j_l$ are computed downwards from high $l$, where rounding errors shrink instead of growing.
- The ratio of $u$ at two distant points fixes δ. Normalisation isn't needed.
- For the hard sphere the numbers agree with the exact phases, move from $4\pi$ towards $2\pi$, and the optical theorem holds.
- For helium atoms only even $l$ occur: they're bosons. Cross sections are much larger than the atoms, since the pair is almost bound.
- For argon the attraction of the tail and the repulsion of the core cancel in the s wave at one energy: δ₀ passes through zero. The other waves are still tiny there, so the electrons slip through. The measured minimum lies near 0.3 eV. This was one of the first signs of matter waves (1921), before anyone understood it.
:::

**Going further.** Search for shape resonances by plotting $\delta_4$ against energy.

## The research frontier

Lattice QCD extracts phase shifts from energy levels in a finite box (Lüscher's formula). Feshbach resonances turn ultracold gases into model systems for neutron stars.

**Read next.** Module 21: inelastic and general scattering.

## Sixteen books, one chapter

:::merge
all: Scattering is described by an amplitude, computed by Born's Fourier integral or by phase shifts.
griffiths 10:20.1,20.2,20.3 | introduces both methods in one short chapter.
sakurai 6:20.1,20.2,20.3,20.4,20.5 | starts from the Lippmann–Schwinger equation. Complete.
mahan 3:20.3; 10:20.1,20.2,20.3,20.5 | uses phase shifts early, for bound states and for solids.
shankar 19:20.1,20.2,20.3 | develops Green's functions from scratch.
cohen 8:20.1,20.2,20.3 | is a careful first course.
landau 17:20.1,20.2,20.3,20.4,20.5 | is a treatise on elastic collisions.
ballentine 16:20.1,20.2,20.3 | includes a critical look at asymptotic states.
weinberg 7:20.1,20.2,20.3,20.5 | treats potential scattering with wave packets.
dirac 8:20.1,20.2 | sets up collision problems generally.
messiah 10:20.1,20.3; 11:20.2 | handles central and Coulomb potentials exactly.
merzbacher 13:20.1,20.2,20.3 | begins with wave packets.
zettili 11:20.1,20.2,20.3 | gives problems with solutions.
gottfried 8:20.1,20.2,20.3,20.5 | treats elastic scattering with many applications.
bransden 13:20.1,20.2,20.3 | is written by two experts on collisions.
differ: Sign of f in the Born formula and of the scattering length (positive for repulsion here).
:::

**Further reading on this topic**

:::books
sakurai | Chapter 6 | The modern approach
landau | Chapter XVII | Depth and examples
:::
