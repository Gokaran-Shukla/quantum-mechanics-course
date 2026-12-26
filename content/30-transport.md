---
title: "Semiclassics, Transport and Semiconductors"
part: Part VI · Solids
focus: ★★★ Core
time: 6 h
summary: Moving Bloch electrons. Equations of motion with Berry curvature; Bloch oscillations; holes; orbits in magnetic fields and quantum oscillations; Boltzmann equation; scattering by impurities and phonons; Hall effect and magnetoresistance; semiconductors, doping, p–n junction and transistor; defects. Project - conductivity tensor from a band structure, and a diode.
tag: Give a Bloch electron a push, and its band structure decides where it goes.
first: 1,2,4
---

With bands in hand, currents can be calculated. This is where quantum mechanics turns into electronics.

:::start
plain: A car on a hilly road doesn't always speed up when you press the pedal. On the wrong slope it slows. Electrons in a band do that: at the top of the band a push forward sends them backward. It's easier to follow the one empty place, the hole.
can: use the semiclassical equations
can: compute a conductivity from bands
can: explain a diode
words: semiclassical model, Bloch oscillation, cyclotron orbit, de Haas–van Alphen effect, Boltzmann equation, Matthiessen's rule, magnetoresistance, doping, depletion layer, p–n junction, anomalous Hall effect
:::

## 30.1 Equations of motion

For wave packets in band $n$ and fields that change slowly:

$$\hbar\dot{\mathbf k}=-e(\mathbf E+\dot{\mathbf r}\times\mathbf B),\qquad\dot{\mathbf r}=\frac1\hbar\nabla_{\mathbf k}E_n-\dot{\mathbf k}\times\boldsymbol\Omega_n(\mathbf k).$$

The last term, with the Berry curvature of module 19, is missing in Ashcroft and Mermin; it was recognised as essential in the 1990s. It gives the intrinsic **anomalous Hall effect** $\sigma_{xy}=-\frac{e^2}\hbar\int\frac{\dd^2k}{(2\pi)^2}f\,\Omega$ and, for a full band, the quantum Hall value.

In a constant field $k$ grows uniformly and runs through the zone again and again: **Bloch oscillations** with $\hbar\omega=eEa$. In metals scattering stops them early. In superlattices and cold atoms they're seen.

**Holes**: a full band carries no current, so a band with one empty state acts like *one* particle with charge $+e$, mass $-m^*$ and wave vector $-\mathbf k$.

:::widget blochosc
:::

:::quiz single
A band is nearly full. The Hall coefficient is
- [ ] zero
- [ ] infinite
- [x] positive: holes carry the current
- [ ] negative, as for all metals
> $R_H=+\frac{1}{pe}$. This solved the oldest puzzle of module 27.
:::

## 30.2 Orbits

In a magnetic field $\mathbf k$ moves along lines of constant energy on the Fermi surface. Closed orbits have area $A_k$ and are quantised (Onsager): $A_k=\frac{2\pi eB}\hbar(n+\gamma)$. Magnetisation and resistance oscillate in $\frac1B$ with

$$\Delta\left(\frac1B\right)=\frac{2\pi e}{\hbar A_{ext}} .$$

**De Haas–van Alphen effect**: it measured the Fermi surfaces of most metals. Angle-resolved photoemission now shows them directly.

:::exercise Size of a Fermi surface
For gold the main oscillation frequency is $F=1/\Delta(1/B)=44\,900$ T. Write `area(F)` in Å⁻² using $\frac{2\pi e}{\hbar}=9.5463\times10^{15}$ m⁻²/T, and `radius(F)`.

```python starter
import numpy as np

def area(F):
    return 1.0

def radius(F):
    return 1.0
```

```python solution
import numpy as np

def area(F):
    return 9.5463e15 * F * 1e-20

def radius(F):
    return np.sqrt(area(F) / np.pi)
```

```python tests
check_close(radius(44900), 1.168, "k = 1.17 per angstrom", tol=2e-3)
check(abs(radius(44900) / 1.21 - 1) < 0.05, "close to the free-electron sphere of gold, 1.21")
```

**Line by line.**

- $10^{-20}$ converts m⁻² to Å⁻².
:::

:::quiz single
The frequency of quantum oscillations in 1/B measures
- [ ] the sample size
- [ ] the lattice constant
- [x] the area of the Fermi surface cut
- [ ] the temperature
> Onsager's relation.
:::

## 30.3 Boltzmann

The distribution $f(\mathbf r,\mathbf k,t)$ changes by drift and collisions. With a relaxation time τ:

$$\sigma_{ij}=e^2\tau\int\frac{2\,\dd^3k}{(2\pi)^3}\,v_iv_j\left(-\frac{\partial f}{\partial E}\right).$$

An integral over the *Fermi surface*. **Matthiessen**: rates add, $\rho=\rho_{imp}+\rho_{ph}(T)$. Phonons: $\rho\propto T$ when hot, $T^5$ when cold (Bloch). Electron–electron: $T^2$. For transport small-angle collisions count less: weight $1-\cos\theta$. The relaxation-time form is an approximation: the full collision integral depends on where electrons go.

:::exercise Conductivity of a band
2D square lattice $E=-2(\cos k_x+\cos k_y)$, $\hbar=e=\tau=1$, one spin. Write `sigma(mu, T, n)` for $\sigma_{xx}$ on an $n\times n$ mesh: average of $v_x^2(-f')$.

```python starter
import numpy as np

def sigma(mu, T=0.05, n=400):
    return 0.0
```

```python solution
import numpy as np

def sigma(mu, T=0.05, n=400):
    k = 2 * np.pi * (np.arange(n) + 0.5) / n
    kx, ky = np.meshgrid(k, k)
    x = (-2 * (np.cos(kx) + np.cos(ky)) - mu) / T
    return np.mean((2 * np.sin(kx)) ** 2 / (4 * T * np.cosh(np.clip(x / 2, -300, 300)) ** 2))
```

```python tests
import numpy as np
check_close(sigma(1.3), sigma(-1.3), "electrons and holes are symmetric here", tol=1e-6)
check_close(sigma(-3.7), (4 - 3.7) / (4 * np.pi) * 2, "nearly empty band: n tau / m*", tol=0.01)
check(sigma(-4.8) < 1e-4, "no states, no current")
```

**Line by line.**

- $-\frac{\partial f}{\partial E}=\frac{1}{4T\cosh^2(x/2)}$ is a peak of width $T$ at the Fermi level.
- For few electrons $n=\frac{E+4}{4\pi}$ (one spin) and $m^*=\frac12$: $\sigma=\frac{n}{m^*}$.
:::

## 30.4 Semiconductors

Intrinsic: $n_i=\sqrt{N_cN_v}\,\ee^{-E_g/2k_BT}$; silicon at 300 K: $10^{10}$ cm⁻³. One phosphorus atom per million gives $5\times10^{16}$: **doping** controls everything. Donor levels are hydrogen atoms (module 13), 45 meV in silicon. $np=n_i^2$ always in equilibrium.

**p–n junction**: electrons and holes diffuse and leave a charged **depletion layer** with a built-in voltage $V_b=\frac{k_BT}e\ln\frac{N_aN_d}{n_i^2}$. A voltage lowers or raises the barrier: $I=I_s(\ee^{eV/k_BT}-1)$. That's a diode; run backwards by light, a solar cell; with direct gap, an LED. In a transistor a gate voltage opens a channel. More than $10^{22}$ have been made: the most numerous product of quantum mechanics.

:::quiz single
A silicon crystal is doped with 10¹⁶ donors per cm³ (n_i = 10¹⁰). The density of holes is
- [ ] 10¹⁶
- [ ] 10¹⁰
- [ ] 0
- [x] 10⁴ per cm³
> np = n_i².
:::

## 30.5 Imperfection

Vacancies exist in equilibrium: $\ee^{-E_v/k_BT}$. Dislocations let metals bend at a thousandth of the ideal strength. Colour centres are electrons in vacancies (particle in a box) and colour gemstones. In strongly disordered systems waves interfere to a stop: **Anderson localisation**; in 1D and 2D (without spin–orbit coupling) any disorder is enough.

:::quiz multi
Which statements are right?
- [x] Quantum oscillations are periodic in $1/B$
- [x] Electrons at the top of a band accelerate against the usual force direction
- [ ] Resistivity of a pure metal grows as $T^5$ at room temperature
- [x] Doping by one part in a million changes silicon's conductivity by many orders of magnitude
> $T^5$ holds far below the Debye temperature.
:::

## This module on one page

- $\hbar\dot{\mathbf k}=$ force; $\dot{\mathbf r}=\nabla E/\hbar-\dot{\mathbf k}\times\boldsymbol\Omega$.
- $\Delta(1/B)=2\pi e/\hbar A$.
- $\sigma=e^2\tau\int v^2(-f')$; rates add.
- $np=n_i^2$; $I=I_s(\ee^{eV/kT}-1)$.

| Common mistake | Better |
|---|---|
| All electrons drift | Shift of the Fermi surface: only the edge matters |
| Holes are just missing electrons with $-m$ | Positive charge, positive mass at the top of a band |

## Challenge questions

**1.** Why does the resistance of a simple free-electron metal not depend on a transverse magnetic field?

:::answer
The Hall field balances the Lorentz force for all electrons at once since they share one velocity and τ. With two kinds of carriers no single field balances both: magnetoresistance $\propto B^2$. In compensated semimetals (WTe₂) it doesn't saturate.
:::

**2.** How does a thermocouple work?

:::answer
Seebeck: $S=-\frac{\pi^2k_B^2T}{3e}\frac{\dd\ln\sigma}{\dd E}\big|_{E_F}$ (Mott). Hot electrons diffuse differently above and below $E_F$. Metals: μV/K, semiconductors hundreds.
:::

## Plan your project: from bands to devices

(a) Anomalous Hall conductivity of a massive Dirac lattice model as a function of filling, via Berry curvature. (b) Wave packet in a tilted lattice: Bloch oscillation compared with the semiclassical formula. (c) A silicon p–n junction by solving Poisson's equation.

**Plan before you code.** (a) $H=\mathbf d\cdot\boldsymbol\sigma$, $\Omega_\pm=\mp\frac{1}{2}\hat{\mathbf d}\cdot(\partial_x\hat{\mathbf d}\times\partial_y\hat{\mathbf d})$. (c) Newton iteration on $\phi''=-\frac\rho\varepsilon$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

# (a) two-band Chern insulator: d = (sin kx, sin ky, m + cos kx + cos ky)
n = 300; k = 2 * np.pi * (np.arange(n) + 0.5) / n; kx, ky = np.meshgrid(k, k, indexing="ij")
def hall(m, mu):
    d = np.array([np.sin(kx), np.sin(ky), m + np.cos(kx) + np.cos(ky)]); D = np.sqrt((d**2).sum(0))
    dx, dy = np.array([np.cos(kx), 0 * kx, -np.sin(kx)]), np.array([0 * kx, np.cos(ky), -np.sin(ky)])
    om = 0.5 * np.sum(d * np.cross(dx, dy, axis=0), 0) / D**3          # curvature of the lower band
    return 2 * np.pi * (np.mean(om * (-D < mu)) - np.mean(om * (D < mu)))
print("anomalous Hall conductivity (units e^2/h, overall sign by convention)")
print("   mass m     mu = 0 (gap)    mu = -1.2   mu = -2.0")
for m in (-1.0, 1.0, 2.5): print(f"   {m:+.1f}          {hall(m, 0.0):+.3f}         {hall(m, -1.2):+.3f}      {hall(m, -2.0):+.3f}")

# (b) Bloch oscillation: hopping 1, force F
N, F = 401, 0.2; x = np.arange(N) - N // 2
H = -(np.eye(N, k=1) + np.eye(N, k=-1)) + np.diag(-F * x)
w, U = np.linalg.eigh(H); psi = np.exp(-x**2 / 4 / 8.0**2).astype(complex); psi /= np.linalg.norm(psi); c = U.T @ psi
print(f"\nBloch oscillation, period 2 pi / F = {2*np.pi/F:.2f}\n     t     <x> exact    semiclassical (2/F)(1 - cos F t)")
for t in np.array([0, 0.25, 0.5, 0.75, 1.0]) * 2 * np.pi / F:
    p = U @ (np.exp(-1j * w * t) * c); print(f"   {t:5.1f}    {np.sum(abs(p)**2*x):7.3f}      {2/F*(1-np.cos(F*t)):7.3f}")

# (c) silicon p-n junction at 300 K: lengths in nm, potentials in units of kT/e
kT, ni, eps = 0.025852, 1.0e10, 11.7 * 8.854e-14                       # V, cm^-3, F/cm
Na, Nd = 1e16, 1e17
z = np.linspace(-500, 300, 1601) ; h = (z[1] - z[0]) * 1e-7; dop = np.where(z < 0, -Na, Nd)
u = np.arcsinh(dop / 2 / ni); q = 1.602e-19 / eps / kT
for _ in range(100):
    rho = q * (2 * ni * np.sinh(-u) + dop); J = q * 2 * ni * np.cosh(u)
    r = np.zeros(len(u)); r[1:-1] = (u[2:] - 2 * u[1:-1] + u[:-2]) / h**2 + rho[1:-1]
    A = np.diag(-2 / h**2 - J) + np.diag(np.full(len(u) - 1, 1 / h**2), 1) + np.diag(np.full(len(u) - 1, 1 / h**2), -1)
    A[0] = 0; A[-1] = 0; A[0, 0] = A[-1, -1] = 1.0
    s = np.linalg.solve(A, -r); u += np.clip(s, -2, 2)
    if abs(s).max() < 1e-9: break
Vb = kT * (u[-1] - u[0]); W = np.sqrt(2 * eps * Vb / 1.602e-19 * (Na + Nd) / Na / Nd) * 1e7
net = abs(2 * ni * np.sinh(-u) + dop); left = -z[(z < 0) & (net > 0.5 * Na)][0]
print(f"\np-n junction: built-in voltage {Vb:.3f} V (formula {kT*np.log(Na*Nd/ni**2):.3f}), largest field {np.max(np.gradient(u, h))*kT/1e3:.1f} kV/cm")
print(f"   depletion on the p side {left:.0f} nm (box model {W*Nd/(Na+Nd):.0f} nm); ideal diode: 60 mV more voltage = {np.exp(0.0595/kT):.0f} times more current")
```

The program prints:

```text
anomalous Hall conductivity (units e^2/h, overall sign by convention)
   mass m     mu = 0 (gap)    mu = -1.2   mu = -2.0
   -1.0          +1.000         +0.062      -0.084
   +1.0          -1.000         -0.062      +0.084
   +2.5          +0.000         -0.131      -0.082

Bloch oscillation, period 2 pi / F = 31.42
     t     <x> exact    semiclassical (2/F)(1 - cos F t)
     0.0      0.000        0.000
     7.9      9.980       10.000
    15.7     19.961       20.000
    23.6      9.980       10.000
    31.4      0.000        0.000

p-n junction: built-in voltage 0.774 V (formula 0.774), largest field 45.3 kV/cm
   depletion on the p side 285 nm (box model 302 nm); ideal diode: 60 mV more voltage = 10 times more current
```

**Line by line.**

- With the Fermi level in the gap the Hall conductivity is $\pm1$ or 0, exactly: a quantum anomalous Hall insulator. Inside a band it takes any value.
- The exact packet follows the semiclassical curve: it swings by $\frac4F$ lattice sites and comes back, although the force is constant.
- The junction is a *nonlinear* problem because the charge depends on the potential. Newton's method solves it in a few steps.
- The built-in voltage agrees with the formula. The depletion width of the box model is a little too large, since the edge isn't sharp.
- 60 mV per decade of current: the basic limit of transistors at room temperature.
:::

**Going further.** Apply a voltage with separate Fermi levels for electrons and holes.

## The research frontier

Orbital currents, the orbital Hall effect, may switch magnets with light, abundant metals. Berry-curvature dipoles give a Hall voltage without magnetic field at second order in current.

**Read next.** Module 31: vibrating crystals.

## Sixteen books, one chapter

:::merge
all: Packets of Bloch waves obey classical equations with band energies, and a kinetic equation turns them into currents.
ashcroft 12:30.1,30.2; 13:30.3; 14:30.2; 16:30.3; 28:30.4; 29:30.4; 30:30.5 | is the backbone: dynamics, conduction, Fermi surface experiments, collisions, semiconductors, junctions, defects.
feynman 14:30.4 | explains holes, junction and transistor without band theory.
weinberg 10:30.1 | includes the Berry phase in its approximations and the Hall effect in fields.
bransden 16:30.4 | covers basic semiconductors.
differ: Sign conventions for Ω and e. Test with a known case.
:::

**Further reading on this topic**

:::books
ashcroft | Chapters 12, 13, 28 and 29 | Transport and semiconductors
feynman | Chapter 14 | How a transistor works
:::
