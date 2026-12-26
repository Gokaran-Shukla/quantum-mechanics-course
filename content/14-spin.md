---
title: "Spin and Magnetic Resonance"
part: Part III · Symmetry and Spin
focus: ★★★ Core
time: 5 h
summary: An angular momentum with nothing turning. Evidence and the g factor; Pauli's equation; precession and the rotating frame; magnetic resonance, relaxation, echoes and imaging; spin 1; and spin in moving and inhomogeneous fields. Project - an NMR experiment with free decay, echo and T1.
tag: Spin is intrinsic, two-valued for electrons, and turns in a field like a gyroscope.
first: 1,2,3
---

Module 4 used spin ½ as the simplest quantum system. Here it's a physical property with a magnetic moment that doctors and chemists use every day.

:::start
plain: Every electron and proton is a tiny magnet that can't be switched off. In a strong field they circle like tops. Radio waves of the right pitch tip them, and the echo they send back tells where they sit and what surrounds them. That's an MRI scan.
can: calculate precession and resonance
can: explain T1, T2 and echoes
can: use the Pauli equation
words: spin, magnetic moment, g factor, Larmor frequency, rotating frame, spin echo, relaxation time, Pauli equation, Stern–Gerlach experiment
:::

## 14.1 Magnetic moments

$$\boldsymbol\mu=g\,\frac{q}{2m}\,\mathbf S,\qquad H=-\boldsymbol\mu\cdot\mathbf B .$$

Orbital motion has $g=1$, the electron's spin $g=2.00232$. Dirac's equation gives 2 (module 34), the rest is quantum electrodynamics. $\mu_B=\frac{e\hbar}{2m_e}=5.788\times10^{-5}$ eV/T. Protons are 1836 times heavier, and their moment is $\frac{1}{658}$ of the electron's.

| Particle | Frequency at 1 T |
|---|---|
| Electron | 28.02 GHz |
| Proton | 42.58 MHz |
| Carbon-13 | 10.71 MHz |

**Pauli equation**: $H=\frac{[\boldsymbol\sigma\cdot(\mathbf p-q\mathbf A)]^2}{2m}+q\phi$. Since $\boldsymbol\sigma\cdot\mathbf a\,\boldsymbol\sigma\cdot\mathbf b=\mathbf a\cdot\mathbf b+\ii\boldsymbol\sigma\cdot(\mathbf a\times\mathbf b)$ it contains $-\frac{q\hbar}{2m}\boldsymbol\sigma\cdot\mathbf B$: $g=2$ comes out by itself.

:::exercise The Pauli identity
Check $(\boldsymbol\sigma\cdot\mathbf a)(\boldsymbol\sigma\cdot\mathbf b)=\mathbf a\cdot\mathbf b+\ii\boldsymbol\sigma\cdot(\mathbf a\times\mathbf b)$: write `left(a, b)` and `right(a, b)`.

```python starter
import numpy as np, qm

def left(a, b):
    return np.eye(2)

def right(a, b):
    return np.dot(a, b) * np.eye(2)
```

```python solution
import numpy as np, qm

def dot(a):
    return a[0] * qm.sx + a[1] * qm.sy + a[2] * qm.sz

def left(a, b):
    return dot(a) @ dot(b)

def right(a, b):
    return np.dot(a, b) * np.eye(2) + 1j * dot(np.cross(a, b))
```

```python tests
import numpy as np
rng = np.random.default_rng(1)
a, b = rng.normal(size=3), rng.normal(size=3)
check(np.allclose(left(a, b), right(a, b)), "identity holds")
check(np.allclose(left(a, a), np.dot(a, a) * np.eye(2)), "a squared component is the length squared")
```

**Line by line.**

- For the momentum operator $\mathbf a=\mathbf b$, but $\mathbf p\times\mathbf p\ne0$ in a field: that is where $\mathbf B$ appears.
:::

## 14.2 Precession and rotating frame

$\frac{\dd\expval{\mathbf S}}{\dd t}=\gamma\expval{\mathbf S}\times\mathbf B$, $\omega_L=\gamma B$. Add a small field $B_1$ that rotates with $\omega$ in the $xy$ plane. In the frame that rotates with it the effective field is static:

$$\mathbf B_{\text{eff}}=\left(B_0-\frac\omega\gamma\right)\hat z+B_1\hat x .$$

On resonance only $B_1$ is left, and the spin turns about it: Rabi's formula of module 4, exact here for *any* strength of a rotating field.

:::widget resonance
:::

:::quiz single
A clinical scanner has 3 T. Which radio frequency addresses protons?
- [ ] 42.6 MHz
- [ ] 84 GHz
- [x] 128 MHz
- [ ] 1.5 MHz
> $3\times42.58=127.7$ MHz, near FM radio. The scanner room is shielded for that reason.
:::

:::quiz single
In the rotating frame on resonance, the spin sees
- [x] only the rotating field B₁
- [ ] only B₀
- [ ] both
- [ ] no field
> The frame's rotation cancels B₀ exactly.
:::

## 14.3 Relaxation and echoes

At room temperature in 3 T the excess of protons along the field is only $10^{-5}$, but there are $10^{22}$ of them per gram. Bloch's equations describe the total magnetisation:

- **T1**: return of $M_z$ to equilibrium by exchanging energy (seconds in water).
- **T2**: loss of transverse phase by random fields.
- **T2\***: faster loss because the static field isn't uniform.

A **spin echo** (Hahn, 1950): π/2 pulse, wait $\tau$, π pulse, wait $\tau$. Static differences refocus. The echo height falls with the true $T_2$.

**Imaging**: a field gradient makes the frequency depend on position, so a Fourier transform of the signal is a picture.

:::exercise Echo
Spins with random static offsets `d` (array) start along $x$. Write `signal(d, t, tau)`: the average of $\ee^{\ii\phi}$ at time `t`, if a π pulse about $x$ (which maps $\phi\to-\phi$) is applied at `tau` (no pulse if `tau` is None).

```python starter
import numpy as np

def signal(d, t, tau=None):
    return np.mean(np.exp(1j * d * t))
```

```python solution
import numpy as np

def signal(d, t, tau=None):
    if tau is None or t < tau:
        return np.mean(np.exp(1j * d * t))
    return np.mean(np.exp(1j * (-d * tau + d * (t - tau))))
```

```python tests
import numpy as np
d = np.random.default_rng(0).normal(size=20000)
check(abs(signal(d, 6.0)) < 0.03, "without a pulse the signal is gone")
check_close(signal(d, 6.0, 3.0), 1.0, "with a pulse it returns completely", tol=1e-9)
check(abs(signal(d, 5.0, 3.0)) < 0.7, "but only near t = 2 tau")
```

**Line by line.**

- The phase collected before the pulse is reversed, and the same amount is collected again.
:::

:::quiz single
What does a spin echo not repair?
- [ ] A slightly wrong field strength
- [ ] A field that differs from place to place
- [ ] Static chemical shifts
- [x] Random changes of the field during the experiment
> Only what's the same before and after the π pulse is undone.
:::

## 14.4 Higher spin, and moving spins

Spin 1 has three states and, besides the dipole, a **quadrupole** moment. Deuterons and the NV centre in diamond are examples. In zero field the NV centre has a splitting of 2.87 GHz, which shifts with field and temperature: a sensor of atomic size.

An electron moving in an electric field sees $\mathbf B'=-\frac{\mathbf v\times\mathbf E}{c^2}$: **spin–orbit coupling** (module 17). It lets electric fields act on spins, the basis of spintronics.

## 14.5 Stern–Gerlach

A gradient pushes the two spin states apart: $F_z=\pm\mu\frac{\partial B}{\partial z}$. Position and spin become correlated: $\frac{1}{\sqrt2}(\ket{\uparrow}\ket{z_+}+\ket\downarrow\ket{z_-})$. That's the first step of every measurement. If the two paths are brought together carefully, the original spin state returns: nothing had been measured yet.

:::quiz multi
Which statements are right?
- [x] The spin of an electron has no classical counterpart of a spinning ball
- [ ] An echo cancels random fluctuations faster than $\tau$
- [x] An echo cancels static field differences
- [x] $T_2\le2T_1$
> A ball with the electron's angular momentum would need a surface much faster than light.
:::

## This module on one page

- $H=-\gamma\mathbf S\cdot\mathbf B$, $\omega_L=\gamma B$.
- Rotating frame: $B_0-\omega/\gamma$ and $B_1$.
- T1 energy, T2 phase, T2\* including static spread, echo at $2\tau$.
- Pauli: $[\boldsymbol\sigma\cdot(\mathbf p-q\mathbf A)]^2/2m$ gives $g=2$.

| Common mistake | Better |
|---|---|
| Spins align with the field at once | They precess; relaxation aligns them |
| Electron spin and moment point the same way | Opposite: negative charge |

## Challenge questions

**1.** A neutron beam is split, one part passes a field that turns the spin by 360°, and the beams interfere. What's seen?

:::answer
The sign $-1$ shifts the fringes by half a period. After 720° they're back. Measured in 1975 by two groups.
:::

**2.** Why can't one separate free electrons with a Stern–Gerlach magnet easily?

:::answer
The Lorentz force on the charge blurs the beam more than the spin splitting (Bohr, Mott). Neutral atoms avoid it.
:::

## Plan your project: a virtual NMR spectrometer

Simulate 20 000 spins with static field spread, slow random fluctuations, and T1. Measure the free decay, the echo decay and an inversion-recovery curve; recover the input parameters by fits.

**Plan before you code.** Work in the rotating frame, with vectors. Fluctuations: random phase kicks each step give a rate $\frac1{T_2}$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
rng = np.random.default_rng(3)

N, dt = 20000, 0.02
T1, T2, spread = 4.0, 1.5, 6.0                         # seconds, seconds, rad/s
off = rng.normal(0, spread, N)                         # static offsets of the Larmor frequency
kick = np.sqrt(2 * dt / T2)                            # random phase steps: <exp(i phi)> = exp(-t/T2)

def free(phi, t):                                      # phases after a time t of free precession
    for _ in range(int(round(t / dt))): phi = phi + off * dt + kick * rng.normal(size=N)
    return phi
sig = lambda phi: abs(np.mean(np.exp(1j * phi)))

print("free decay after a pi/2 pulse")
phi, t = np.zeros(N), 0.0
for _ in range(5):
    print(f"   t = {t:4.2f} s   signal {sig(phi):.3f}   exp(-t/T2 - (spread t)^2/2) = {np.exp(-t/T2-(spread*t)**2/2):.3f}")
    phi = free(phi, 0.1); t += 0.1

print("\nspin echo: pi pulse at tau, echo at 2 tau")
taus, h = np.array([0.1, 0.2, 0.4, 0.8, 1.2]), []
for tau in taus:
    phi = free(-free(np.zeros(N), tau), tau); h.append(sig(phi))
    print(f"   2 tau = {2*tau:3.1f} s   echo {h[-1]:.3f}")
print(f"   T2 from a fit: {-1/np.polyfit(2*taus, np.log(h), 1)[0]:.2f} s (put in: {T2}),  while the free signal dies in {np.sqrt(2)/spread:.2f} s")

print("\ninversion recovery: pi pulse, wait, measure Mz")
tw = np.array([0.5, 1, 2, 2.77, 5, 10]); M = []
for w in tw:
    flipped = rng.random(N) < np.exp(-w / T1)          # not yet relaxed
    M.append(np.mean(np.where(flipped, -1.0, 1.0)))
print("   wait (s): ", tw, "\n   Mz/M0:   ", np.round(M, 3))
good = np.array(M) < 0.95
print(f"   T1 from a fit: {-1/np.polyfit(tw[good], np.log((1-np.array(M)[good])/2), 1)[0]:.2f} s (put in: {T1}); zero crossing at T1 ln 2 = {T1*np.log(2):.2f} s")

print("\nimaging: two samples at x = -1 and +2 in a field gradient")
g, n = 5.0, 512; x = np.concatenate([rng.normal(-1, 0.15, 3000), rng.normal(2, 0.15, 6000)]); tt = np.arange(n) * 0.05
S = np.array([np.mean(np.exp(1j * g * x * t - t / T2)) for t in tt])
f = np.fft.fftshift(np.fft.fftfreq(n, 0.05)) * 2 * np.pi / g; I = abs(np.fft.fftshift(np.fft.fft(S)))
for lo, hi in ((-2, 0.5), (0.5, 3)):
    m = (f > lo) & (f < hi); print(f"   peak at x = {f[m][np.argmax(I[m])]:+.2f}, height {I[m].max():.1f}")
```

The program prints:

```text
free decay after a pi/2 pulse
   t = 0.00 s   signal 1.000   exp(-t/T2 - (spread t)^2/2) = 1.000
   t = 0.10 s   signal 0.783   exp(-t/T2 - (spread t)^2/2) = 0.781
   t = 0.20 s   signal 0.427   exp(-t/T2 - (spread t)^2/2) = 0.426
   t = 0.30 s   signal 0.160   exp(-t/T2 - (spread t)^2/2) = 0.162
   t = 0.40 s   signal 0.042   exp(-t/T2 - (spread t)^2/2) = 0.043

spin echo: pi pulse at tau, echo at 2 tau
   2 tau = 0.2 s   echo 0.875
   2 tau = 0.4 s   echo 0.764
   2 tau = 0.8 s   echo 0.588
   2 tau = 1.6 s   echo 0.345
   2 tau = 2.4 s   echo 0.205
   T2 from a fit: 1.52 s (put in: 1.5),  while the free signal dies in 0.24 s

inversion recovery: pi pulse, wait, measure Mz
   wait (s):  [ 0.5   1.    2.    2.77  5.   10.  ] 
   Mz/M0:    [-0.758 -0.558 -0.211 -0.004  0.431  0.832]
   T1 from a fit: 4.04 s (put in: 4.0); zero crossing at T1 ln 2 = 2.77 s

imaging: two samples at x = -1 and +2 in a field gradient
   peak at x = -1.03, height 6.8
   peak at x = +2.01, height 12.8
```

**Line by line.**

- A normal kick with variance $2\,\dd t/T_2$ multiplies the average of $\ee^{\ii\phi}$ by $\ee^{-\dd t/T_2}$ in each step.
- The free signal disappears in a quarter of a second, because spins fan out. The echo shows that most of that loss was not real.
- At $T_1\ln2$ the magnetisation passes zero: tissues with this T1 become invisible. Radiologists use it to remove fat from an image.
- With a gradient, frequency means position. Two peaks with a ratio near 2 show two samples, one with twice as many spins.
:::

**Going further.** Replace the single π pulse by a train (CPMG) and see slow fluctuations refocused too.

## The research frontier

NV centres detect single proteins and image magnetic textures with 10 nm resolution. Dynamical decoupling, the grandchild of Hahn's echo, protects qubits.

**Read next.** Module 15: adding angular momenta.

## Sixteen books, one chapter

:::merge
all: Spin is an intrinsic angular momentum with a magnetic moment that precesses and can be driven by resonance.
griffiths 4:14.1,14.2,14.5 | has a clear section on spin in fields.
sakurai 3:14.1; 2:14.2 | uses precession as the standard example of dynamics.
mahan 4:14.1,14.2 | treats spin resonance with matrices.
shankar 14:14.1,14.2 | gives a whole chapter with paramagnetic resonance.
cohen 4:14.2,14.3; 9:14.1 | discusses Bloch equations in a complement.
landau 8:14.1 | develops spinors of any rank.
ballentine 7:14.1; 12:14.2,14.3 | analyses spin resonance with care.
weinberg 4:14.1 | explains spin through rotations.
feynman 5:14.4; 6:14.1 | follows spin-one and spin-half beams through filters.
merzbacher 16:14.1,14.2,14.5 | uses it as entry to matrix methods and polarisation.
messiah 13:14.1 | includes spin in the general theory.
differ: Sign of γ, and whether μ_B is taken positive with a separate sign for the electron.
:::

**Further reading on this topic**

:::books
cohen | Chapters IV and IX with complements | Magnetic resonance
shankar | Chapter 14 | Clear and short
:::
