---
title: "The Wave Function and Schrödinger's Equation"
part: Part II · Waves and Motion
focus: ★★★ Core
time: 6 h
summary: Quantum mechanics of a moving particle. The wave function and its normalisation; Schrödinger's equation and why it has this form; conservation of probability and the current; free particles, wave packets, phase and group velocity, spreading; momentum space; Ehrenfest's theorem; and separation into stationary states. Project - send wave packets at anything with your own time-evolution code.
tag: A complex function that spreads like a wave, and whose square tells where the particle may be found.
first: 1,2,3,5
---

Take the position basis of module 2 and let the state be a function $\psi(x,t)=\braket x{\psi(t)}$. The rules of module 3 then become a wave equation, found by Schrödinger during the Christmas holidays of 1925.

:::start
plain: Drop ink into water and it spreads and thins out while the total stays the same. A wave function does something similar, but it's a wave: it has crests that travel and can cancel. Where it's strong the particle is likely to be found.
can: normalise and interpret a wave function
can: follow a wave packet and predict its spreading
can: find a probability current
words: wave function, Schrödinger equation, normalisation, probability current, wave packet, group velocity, momentum space, Ehrenfest theorem, stationary state
:::

## 5.1 The equation

$$\boxed{\;\ii\hbar\frac{\partial\psi}{\partial t}=\left[-\frac{\hbar^2}{2m}\nabla^2+V(\mathbf r,t)\right]\psi\;}$$

It can't be proved, but it can be made plausible: a plane wave $\ee^{\ii(kx-\omega t)}$ with $E=\hbar\omega$, $p=\hbar k$ and $E=\frac{p^2}{2m}+V$ solves it for constant $V$. It's linear, so superpositions are solutions. It's of first order in time, so $\psi(x,0)$ determines the future.

$|\psi(x,t)|^2\dd x$ is the probability to find the particle in $\dd x$, with $\int|\psi|^2\dd x=1$.

:::quiz single
Which function can be a physical state of a particle on a line?
- [ ] $\frac1{\sqrt{\lvert x\rvert}}$
- [ ] $\ee^{+x}$
- [x] $\frac{A}{x^2+a^2}$
- [ ] $\ee^{\ii kx}$ exactly
> The integral of the square must be finite. A plane wave isn't normalisable; it's an idealised limit of a very long packet.
:::

## 5.2 Probability flows

$|\psi|^2$ obeys a continuity equation, $\frac{\partial|\psi|^2}{\partial t}+\nabla\cdot\mathbf j=0$, with the **current**

$$\mathbf j=\frac{\hbar}{m}\Im\left(\psi^*\nabla\psi\right).$$

For $\psi=\sqrt\rho\,\ee^{\ii S/\hbar}$: $\mathbf j=\rho\,\nabla S/m$. The *phase* carries the motion. A real wave function has no current.

:::exercise Norm and current
On a grid write `current(psi, h, m)` with centred differences (`np.gradient`), and `norm(psi, h)`.

```python starter
import numpy as np

def norm(psi, h):
    return np.sum(abs(psi)) * h

def current(psi, h, m=1.0):
    return np.zeros(len(psi))
```

```python solution
import numpy as np

def norm(psi, h):
    return np.sum(abs(psi) ** 2) * h

def current(psi, h, m=1.0):
    return (psi.conj() * np.gradient(psi, h)).imag / m
```

```python tests
import numpy as np, qm
x = np.linspace(-20, 20, 2001); h = x[1] - x[0]
p = qm.packet(x, 0.0, 1.5, 2.0)
check_close(norm(p, h), 1, "normalised")
check_close(np.sum(current(p, h)) * h, 1.5, "total current = mean velocity", tol=1e-3)
check(np.max(abs(current(np.exp(-x**2), h))) < 1e-12, "a real function carries none")
```

**Line by line.**

- $\int j\,\dd x=\expval p/m$: the current adds up to the mean velocity.
:::

:::quiz single
For ψ = A e^{ikx} + B e^{−ikx} the current is proportional to
- [x] k(∣A∣² − ∣B∣²)
- [ ] k AB
- [ ] zero always
- [ ] k(∣A∣² + ∣B∣²)
> Right-moving minus left-moving part. The interference terms carry no net current.
:::

## 5.3 Wave packets

A free particle is a superposition of plane waves, $\psi=\int\dd k\,\phi(k)\,\ee^{\ii(kx-\omega_kt)}$ with $\omega_k=\frac{\hbar k^2}{2m}$. Crests move with the phase velocity $\frac\omega k$, the packet with the **group velocity** $\frac{\dd\omega}{\dd k}=\frac{\hbar k}m$, the classical one. Since different $k$ move at different speeds, packets spread. For a Gaussian

$$\Delta x(t)=\Delta x_0\sqrt{1+\left(\frac{\hbar t}{2m\,\Delta x_0^2}\right)^2}.$$

An electron confined to 1 Å doubles its width in $3\times10^{-16}$ s. A grain of dust of 1 μg needs far longer than the age of the universe.

:::widget packet
:::

## 5.4 Momentum space

$\phi(p)=\frac{1}{\sqrt{2\pi\hbar}}\int\ee^{-\ii px/\hbar}\psi(x)\,\dd x$ contains the same information. $|\phi(p)|^2$ is the probability density of momentum. Position acts as $\ii\hbar\frac\partial{\partial p}$. For free motion $\phi$ only gets a phase: $|\phi(p)|^2$ doesn't change while $|\psi(x)|^2$ spreads.

## 5.5 Averages and stationary states

**Ehrenfest**: $\frac{\dd\expval x}{\dd t}=\frac{\expval p}m$, $\ \frac{\dd\expval p}{\dd t}=-\expval{V'(x)}$. Averages follow Newton exactly if $V$ is at most quadratic, and nearly so if the packet is small compared with the scale on which the force changes.

If $V$ doesn't depend on time, try $\psi=u(x)\ee^{-\ii Et/\hbar}$:

$$\left[-\frac{\hbar^2}{2m}\frac{\dd^2}{\dd x^2}+V(x)\right]u=Eu .$$

Solve this eigenvalue problem once, and all motion is known: $\psi(x,t)=\sum_nc_nu_n(x)\ee^{-\ii E_nt/\hbar}$, $c_n=\braket{u_n}{\psi(0)}$.

:::exercise Expansion in a box
In a box $0<x<1$ ($\hbar=m=1$): $u_n=\sqrt2\sin n\pi x$, $E_n=\frac{n^2\pi^2}2$. Write `evolve_box(f, x, t, N)` that expands `f` in $N$ states and returns $\psi(x,t)$.

```python starter
import numpy as np

def evolve_box(f, x, t, N=60):
    return f.astype(complex)
```

```python solution
import numpy as np

def evolve_box(f, x, t, N=60):
    n = np.arange(1, N + 1)
    u = np.sqrt(2) * np.sin(np.pi * np.outer(x, n))
    c = u.T @ f * (x[1] - x[0])
    return u @ (c * np.exp(-0.5j * n**2 * np.pi**2 * t))
```

```python tests
import numpy as np
x = np.linspace(0, 1, 2001); h = x[1] - x[0]
f = np.exp(-(x - 0.3) ** 2 / 0.005).astype(complex); f /= np.sqrt(np.sum(abs(f) ** 2) * h)
T = 4 / np.pi
check_close(np.sum(abs(evolve_box(f, x, 0.123)) ** 2) * h, 1, "norm conserved", tol=1e-4)
check(np.max(abs(evolve_box(f, x, T) - f)) < 1e-2, "complete revival at t = 4 m L^2 / (pi hbar)")
g = abs(evolve_box(f, x, T / 2)) ** 2
check_close(x[np.argmax(g)], 0.7, "at half the time: the mirror image", tol=2e-3)
```

**Line by line.**

- All $E_nT$ are multiples of $2\pi$, since $n^2$ is an integer. A classical ball in a box never does this.
:::

:::quiz multi
A particle is in one energy eigenstate. What is constant in time?
- [x] $|\psi(x,t)|^2$
- [x] The probability current density
- [x] The expectation value of every time-independent operator
- [ ] $\psi(x,t)$ itself
> Only an overall phase $\ee^{-\ii Et/\hbar}$ turns. Motion needs at least two energies.
:::

:::quiz single
In which potential does the centre of a packet follow Newton's law exactly, however wide it is?
- [ ] Square well
- [ ] Double well
- [x] Harmonic oscillator
- [ ] Coulomb potential
> Ehrenfest: ⟨V′(x)⟩ = V′(⟨x⟩) only for at most quadratic potentials.
:::

## This module on one page

- $\ii\hbar\partial_t\psi=H\psi$, $\int|\psi|^2=1$, $\mathbf j=\frac\hbar m\Im\psi^*\nabla\psi$.
- Packets move with $\frac{\dd\omega}{\dd k}$ and spread.
- $\phi(p)$ is the Fourier transform.
- Averages obey Ehrenfest.
- $\psi(t)=\sum c_nu_n\ee^{-\ii E_nt/\hbar}$.

| Common mistake | Better |
|---|---|
| $\psi$ is a density | $\lvert\psi\rvert^2$ is; $\psi$ is complex |
| $\expval{V'(x)}=V'(\expval x)$ | Only for quadratic $V$ |

## Challenge questions

**1.** Show that the norm is conserved.

:::answer
$\frac{\dd}{\dd t}\int|\psi|^2=\frac1{\ii\hbar}\int(\psi^*H\psi-(H\psi)^*\psi)=0$ since $H$ is Hermitian (boundary terms vanish).
:::

**2.** Multiply a real wave function by $\ee^{\ii qx}$. What happens?

:::answer
$|\psi|^2$ is unchanged, and the momentum distribution shifts by $\hbar q$. The particle gets a kick: that's what a short force pulse does.
:::

## Plan your project: a wave-packet simulator

Write a split-step Fourier program. Check norm, energy and spreading of a free packet, then send a packet at a barrier of height 1.5 times its energy and at a well, and print the reflected and transmitted parts. Compare with plane-wave theory averaged over the packet's momenta.

**Plan before you code.** $\ee^{-\ii H\Delta t}\approx\ee^{-\ii V\Delta t/2}\ee^{-\ii T\Delta t}\ee^{-\ii V\Delta t/2}$; $T$ is diagonal after an FFT.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

x = np.linspace(-204.8, 204.8, 2048, endpoint=False); h = x[1] - x[0]
k = 2 * np.pi * np.fft.fftfreq(len(x), h)
def packet(x0, k0, s): return (2 * np.pi * s * s) ** -0.25 * np.exp(-(x - x0) ** 2 / 4 / s**2 + 1j * k0 * x)
def evolve(psi, V, dt, n):
    a, b = np.exp(-0.5j * V * dt), np.exp(-0.5j * k**2 * dt)
    for _ in range(n): psi = a * np.fft.ifft(b * np.fft.fft(a * psi))
    return psi
norm = lambda p: np.sum(abs(p) ** 2) * h
mean = lambda p, f: np.sum(abs(p) ** 2 * f) * h
energy = lambda p, V: np.sum(abs(np.fft.fft(p)) ** 2 * k**2 / 2) / np.sum(abs(np.fft.fft(p)) ** 2) + mean(p, V)

psi = packet(-20, 1.0, 2.0)
print("free packet:  t    <x>      width    exact width   norm")
for t in (0, 10, 20, 40):
    q = evolve(psi, 0 * x, 0.05, int(t / 0.05)); m = mean(q, x)
    print(f"           {t:4d}  {m:6.2f}   {np.sqrt(mean(q, x*x)-m*m):6.3f}    {2*np.sqrt(1+(t/8)**2):6.3f}      {norm(q):.10f}")

def T_plane(q, V0, a):                                    # transmission of a square barrier (or well) for wave number q
    E = q * q / 2; K = np.sqrt(2 * (E - V0) + 0j)
    return 1 / abs(np.cos(K * a) - 0.5j * (K / q + q / K) * np.sin(K * a)) ** 2

print("\n potential        reflected   transmitted   theory (averaged)   energy before / after")
k0, s = 1.0, 8.0
psi = packet(-60, k0, s)
qs = np.linspace(0.5, 1.5, 2001); w = np.exp(-2 * s**2 * (qs - k0) ** 2); w /= w.sum()
for name, V0, a in (("barrier 1.5 E", 0.75, 1.6), ("barrier 0.8 E", 0.40, 3.2), ("well -2 E", -1.0, 2.0)):
    V = np.where(abs(x) < a / 2, V0, 0.0) + np.where(np.isclose(abs(x), a / 2), V0 / 2, 0)
    q = evolve(psi, V, 0.02, 6500)
    print(f" {name:14s}     {np.sum(abs(q[x<0])**2)*h:.4f}      {np.sum(abs(q[x>0])**2)*h:.4f}         {np.sum(w*T_plane(qs, V0, a)):.4f}           {energy(psi, V):.5f} / {energy(q, V):.5f}")
```

The program prints:

```text
free packet:  t    <x>      width    exact width   norm
              0  -20.00    2.000     2.000      1.0000000000
             10  -10.00    3.202     3.202      1.0000000000
             20    0.00    5.385     5.385      1.0000000000
             40   20.00   10.198    10.198      1.0000000000

 potential        reflected   transmitted   theory (averaged)   energy before / after
 barrier 1.5 E      0.6809      0.3191         0.3175           0.50195 / 0.50195
 barrier 0.8 E      0.4559      0.5441         0.5632           0.50195 / 0.50195
 well -2 E          0.0307      0.9693         0.9678           0.50195 / 0.50195
```

**Line by line.**

- Each factor is a pure phase, so the norm is exact to rounding errors. The energy is conserved up to $\Delta t^2$.
- The width follows the formula, and the centre moves with the velocity $k_0$.
- A barrier *higher* than the energy lets part of the packet through, and a *well* reflects part of it. Both are impossible for a ball.
- The averaged plane-wave result agrees within about two per cent: a long packet behaves like its plane waves. The rest comes from the grid, which can't represent sharp edges exactly.
- The time step matters. If the largest kinetic phase per step, $\frac{k_{\max}^2}2\Delta t$, exceeds $\pi$, the splitting creates false resonances and the energy drifts. Here it's 2.5.
:::

**Going further.** Make the potential move, or add a second barrier and look for resonances.

## The research frontier

Attosecond laser pulses film electron packets in atoms and molecules; the 2023 Nobel Prize honoured the technique.

**Read next.** Module 6: levels and tunnelling.

## Sixteen books, one chapter

:::merge
all: Schrödinger's equation governs a complex amplitude whose square is a probability density and whose packets move like particles.
griffiths 1:5.1,5.2; 2:5.3,5.5 | explains probability, momentum and the free particle step by step.
mahan 1:5.1,5.2 | sets up the equation, currents and units in a few pages.
shankar 5:5.3 | derives the free propagator and packet spreading.
ballentine 4:5.1,5.2; 5:5.4 | derives the equation from Galilean symmetry instead of postulating it.
landau 3:5.1,5.2 | discusses general properties of the solutions.
cohen 1:5.3 | treats packets in the first chapter, with complements on spreading.
feynman 16:5.1,5.4 | reaches the equation from amplitudes on a lattice.
messiah 2:5.1,5.3; 5:5.4 | motivates the equation historically.
merzbacher 2:5.3; 3:5.1,5.2 | has a very clear chapter on wave packets.
bransden 3:5.1,5.2,5.5 | gives all steps for undergraduates.
differ: Signs and factors of 2πħ in the Fourier transform.
:::

**Further reading on this topic**

:::books
griffiths | Chapters 1 and 2 | The friendliest start
merzbacher | Chapters 2 and 3 | Packets in depth
:::
