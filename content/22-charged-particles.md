---
title: "Charged Particles in Fields: Gauge, Aharonov–Bohm, Landau Levels"
part: Part V · Many Particles
focus: ★★★ Core
time: 6 h
summary: Electromagnetism enters through potentials. Minimal coupling and gauge invariance; kinetic and canonical momentum; the Aharonov–Bohm effect; flux quantisation; Landau levels and their huge degeneracy; edge states and the integer quantum Hall effect; Dirac's monopole. Project - Landau levels and Hofstadter's butterfly on a lattice.
tag: In quantum mechanics the potentials are felt even where the fields are zero.
first: 1,2,3,4
---

Charges in magnetic fields gave physics the quantum Hall effect, flux quantisation and the idea of gauge symmetry on which particle theory is built.

:::start
plain: Two hikers walk round a mountain on opposite sides. Neither meets anything unusual. But their watches differ when they meet, by an amount that depends on what's inside the mountain. For electrons the mountain is a coil and the watch is the phase.
can: write H with fields and change the gauge
can: explain Aharonov–Bohm and flux quanta
can: derive Landau levels
words: vector potential, gauge invariance, minimal coupling, kinetic momentum, Aharonov–Bohm effect, flux quantum, Landau level, magnetic length, cyclotron frequency, quantum Hall effect
:::

## 22.1 Minimal coupling

$$H=\frac{(\mathbf p-q\mathbf A)^2}{2m}+q\phi,\qquad\mathbf B=\nabla\times\mathbf A,\quad\mathbf E=-\nabla\phi-\partial_t\mathbf A .$$

$\mathbf p=-\ii\hbar\nabla$ is the *canonical* momentum, $m\mathbf v=\mathbf p-q\mathbf A$ the *kinetic* one. The components of velocity no longer commute: $[v_x,v_y]=\frac{\ii\hbar q}{m^2}B_z$.

**Gauge transformation**: $\mathbf A\to\mathbf A+\nabla\chi$, $\phi\to\phi-\partial_t\chi$, $\psi\to\ee^{\ii q\chi/\hbar}\psi$. All measurable things are unchanged. The current is $\mathbf j=\frac1m\Re\left[\psi^*(\mathbf p-q\mathbf A)\psi\right]$. Turned around: demanding that the phase of ψ may be chosen freely at each point *requires* a field $\mathbf A$. That's the gauge principle.

:::quiz single
Which quantity changes under a gauge transformation?
- [ ] The energy levels in a static magnetic field
- [ ] The probability density
- [ ] The velocity expectation value
- [x] The expectation value of $\mathbf p=-\ii\hbar\nabla$
> Canonical momentum isn't directly measurable. $\mathbf p-q\mathbf A$ is.
:::

## 22.2 Aharonov–Bohm

A beam is split and led around a coil. Outside the coil $\mathbf B=0$, but $\oint\mathbf A\cdot\dd\mathbf l=\Phi$. The phase difference is

$$\Delta\varphi=\frac q\hbar\Phi=2\pi\frac{\Phi}{\Phi_0},\qquad\Phi_0=\frac he=4.136\times10^{-15}\text{ T m}^2 .$$

The fringes shift although no force acted. Confirmed beyond doubt by Tonomura (1986). A ring with flux has levels $E_n=\frac{\hbar^2}{2mR^2}\left(n-\frac\Phi{\Phi_0}\right)^2$ (for charge $+e$): periodic, with persistent currents. In a superconductor pairs carry $2e$ and ψ must be single valued: trapped flux comes in units of $\frac h{2e}$.

:::widget landau
:::

:::exercise A ring with flux
Discretise a ring: $N$ sites, hopping $-t\,\ee^{\pm2\pi\ii f/N}$ with $f=\frac{\Phi}{\Phi_0}$. Write `ring(N, f)` returning the levels ($t=1$) and `current(N, f)` $=-\frac{\dd E_0}{\dd f}$ of the lowest level.

```python starter
import numpy as np

def ring(N, f):
    return np.zeros(N)

def current(N, f):
    return 0.0
```

```python solution
import numpy as np

def ring(N, f):
    T = np.roll(np.eye(N), 1, axis=0) * np.exp(2j * np.pi * f / N)
    return np.linalg.eigvalsh(-(T + T.conj().T))

def current(N, f):
    d = 1e-5
    return -(ring(N, f + d)[0] - ring(N, f - d)[0]) / 2 / d
```

```python tests
check_close(ring(8, 0.3), ring(8, 1.3), "one flux quantum changes nothing", tol=1e-9)
check(abs(current(8, 0.0)) < 1e-6 and abs(current(8, 0.25)) > 0.01, "a current without voltage, except at f = 0")
check_close(ring(8, 0.5)[0], ring(8, 0.5)[1], "at half a quantum two states cross", tol=1e-9)
```

**Line by line.**

- The phase could be put on a single bond. Only the total around the ring matters: gauge freedom.
:::

:::quiz single
A superconducting ring traps flux only in units of h/2e. This shows that
- [ ] the field is weak
- [ ] the ring is small
- [ ] electrons have spin
- [x] the carriers are pairs
> The charge in the phase factor is 2e.
:::

## 22.3 Landau levels

For $\mathbf B=B\hat z$ choose $\mathbf A=(0,Bx,0)$. $p_y=\hbar k$ is conserved, and

$$H=\frac{p_x^2}{2m}+\frac12m\omega_c^2(x-x_k)^2,\quad\omega_c=\frac{|q|B}m,\quad x_k=\ell^2k\ (q>0),\quad\ell=\sqrt{\frac\hbar{|q|B}} .$$

An oscillator: $E_n=\hbar\omega_c(n+\frac12)+\frac{\hbar^2k_z^2}{2m}$. Each level holds *one state per flux quantum* through the area: $\frac{B}{\Phi_0}$ per unit area, $2.4\times10^{10}$ cm⁻² per tesla. $\ell=25.7$ nm at 1 T.

:::exercise Numbers for a real sample
GaAs, $m=0.067m_e$, density $n=3\times10^{11}$ cm⁻². Write `filling(n, B)` (spin split levels) and `splitting(m, B)` in meV ($\hbar e/m_e=0.11577$ meV/T).

```python starter
def filling(n, B):
    return 1.0

def splitting(m, B):
    return 0.11577 * B
```

```python solution
def filling(n, B):
    return n / (B / 4.135667e-15 * 1e-4)

def splitting(m, B):
    return 0.11577 / m * B
```

```python tests
check_close(filling(3e11, 6.2036), 2.0, "filling 2 at 6.2 T", tol=1e-3)
check_close(splitting(0.067, 6.2), 10.7, "10.7 meV = 124 K: use liquid helium", tol=0.05)
```

**Line by line.**

- $\Phi_0$ in T m², times $10^{-4}$ to convert the density per m² to per cm².
:::

:::quiz single
The magnetic field is doubled. How many electrons fit into one Landau level?
- [ ] The same number
- [ ] Half as many
- [x] Twice as many
- [ ] Four times as many
> One state per flux quantum.
:::

## 22.4 Quantum Hall effect

With $\nu$ filled levels the Hall resistance is

$$R_{xy}=\frac{h}{\nu e^2}=\frac{25\,812.807\ \Omega}\nu$$

to ten digits, whatever the sample's shape or dirt (von Klitzing, 1980). Reasons: impurities *localise* most states in a level, leaving plateaus; the current runs in one-way **edge states** that can't scatter back; and the conductance is a topological integer, the **Chern number**, the integral of the Berry curvature (module 19) divided by 2π.

## 22.5 A monopole

If one magnetic charge $g$ existed anywhere, the phase of ψ around it would be consistent only for $eg=nh$ (SI units, $n$ a whole number): electric charge would have to be quantised (Dirac, 1931). None has been found.

:::quiz multi
Which statements are right?
- [ ] The magnetic force does work on the electron
- [x] The field inside an unreachable coil can influence interference outside
- [x] The degeneracy of a Landau level grows with $B$
- [x] The Hall plateau value doesn't depend on the material
> The magnetic force is perpendicular to the velocity. Energy only changes with electric fields.
:::

## This module on one page

- $H=\frac{(\mathbf p-q\mathbf A)^2}{2m}+q\phi$. Phase of ψ and gauge of A go together.
- $\Delta\varphi=2\pi\Phi/\Phi_0$, $\Phi_0=h/e$.
- $E_n=\hbar\omega_c(n+\frac12)$, one state per flux quantum.
- $R_{xy}=h/\nu e^2$.

| Common mistake | Better |
|---|---|
| $\mathbf v=\mathbf p/m$ in a field | $(\mathbf p-q\mathbf A)/m$ |
| Different gauge, different physics | Only ψ looks different |

## Challenge questions

**1.** How large is the diamagnetic term $\frac{e^2B^2}{8m}r_\perp^2$ in an atom at 10 T?

:::answer
With $r\sim a_0$: about $6\times10^{-9}$ eV, a hundred thousand times less than $\mu_BB=0.58$ meV. For a Rydberg state $r^2\propto n^4a_0^2$, so the two become equal near $n\approx18$.
:::

**2.** Why do free electrons have a diamagnetic response at all, although classically it's zero (Bohr–van Leeuwen)?

:::answer
Quantised orbits: filling of Landau levels raises the energy on average by $\frac{(\hbar\omega_c)^2}{24}\rho(E_F)$. Landau diamagnetism is minus one third of the Pauli paramagnetism for free electrons.
:::

## Plan your project: a butterfly

Electrons on a square lattice with flux $\alpha=\frac pq$ per cell: compute the spectrum (Hofstadter's butterfly), show that low-lying levels are Landau levels for small α, and compute Chern numbers of the gaps with the link method.

**Plan before you code.** Harper matrix $q\times q$: diagonal $-2\cos(k_y+2\pi\alpha j)$, hopping −1. Chern number: phases of overlaps around small plaquettes.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from math import gcd

def harper(p, q, kx, ky):
    j = np.arange(q); H = np.diag(-2 * np.cos(ky + 2 * np.pi * p / q * j)).astype(complex)
    for a in range(q):
        b = (a + 1) % q; ph = np.exp(1j * kx) if b == 0 else 1.0
        H[a, b] -= ph; H[b, a] -= np.conj(ph)
    return H

print("small flux: levels from the band bottom, (E + 4) / (4 pi alpha)   (free electrons: 0.5, 1.5, 2.5)")
for q in (20, 50, 100):
    e = np.linalg.eigvalsh(harper(1, q, 0.3, 0.1))[:3]
    print(f"   alpha = 1/{q:<3d}  {np.round((e + 4) * q / 4 / np.pi, 4)}")

print("\nHofstadter's butterfly (energy from -4 to 4 across, flux 0 to 1 downwards)")
for i in range(1, 24):
    p, q = i, 24; g = gcd(p, q); p, q = p // g, q // g
    e = np.concatenate([np.linalg.eigvalsh(harper(p, q, kx, ky)) for kx in (0, np.pi) for ky in np.linspace(0, 2 * np.pi / q, 9)])
    row = [" "] * 65
    for lo, hi in zip(*[np.sort(np.concatenate([np.linalg.eigvalsh(harper(p, q, kx, ky)) for kx, ky in ((0, 0), (np.pi, np.pi / q), (0, np.pi / q), (np.pi, 0))]).reshape(4, q), axis=0)[k] for k in (0, 3)]):
        for c in range(int(round((lo + 4) * 8)), int(round((hi + 4) * 8)) + 1): row[min(max(c, 0), 64)] = "#"
    print(f"{i/24:5.3f} {''.join(row)}")

def chern(p, q, n, N=24):                                      # total Chern number of the n lowest bands
    kx, ky = 2 * np.pi * np.arange(N) / N, 2 * np.pi * np.arange(N) / N
    v = np.array([[np.linalg.eigh(harper(p, q, a, b))[1][:, :n] for b in ky] for a in kx])
    link = lambda a, b: (lambda d: d / abs(d))(np.linalg.det(a.conj().T @ b))
    F = 0.0
    for a in range(N):
        for b in range(N):
            v1, v2, v3, v4 = v[a, b], v[(a + 1) % N, b], v[(a + 1) % N, (b + 1) % N], v[a, (b + 1) % N]
            F += np.angle(link(v1, v2) * link(v2, v3) * link(v3, v4) * link(v4, v1))
    return int(round(F / 2 / np.pi))
print("\nHall conductance (in e^2/h) with the Fermi level in each gap")
for p, q in ((1, 5), (2, 5), (1, 7)):
    print(f"   alpha = {p}/{q}:", {r: chern(p, q, r) for r in range(1, q)})
```

The program prints:

```text
small flux: levels from the band bottom, (E + 4) / (4 pi alpha)   (free electrons: 0.5, 1.5, 2.5)
   alpha = 1/20   [0.4806 1.404  2.2529]
   alpha = 1/50   [0.4922 1.4611 2.3993]
   alpha = 1/100  [0.4961 1.4805 2.4493]

Hofstadter's butterfly (energy from -4 to 4 across, flux 0 to 1 downwards)
0.042   #   #   #  #  #  #  # # # # ##### # # # #  #  #  #  #   #   #  
0.083     #      #      #    #   ## ##### ##   #    #      #      #    
0.125       #         #      ###  #########  ###      #         #      
0.167        #           ###     ###########     ###           #       
0.208          #            ####     ###     ####            #         
0.250          ###           ###################           ###         
0.292           ####            ##   ###   ##            ####          
0.333           #######         #############         #######          
0.375            #### ##            #####            ## ####           
0.417            ##  # ###           ###           ### #  ##           
0.458            # # ## #  #          #          #  # ## # #           
0.500          ###############################################         
0.542            # # ## #  #          #          #  # ## # #           
0.583            ##  # ###           ###           ### #  ##           
0.625            #### ##            #####            ## ####           
0.667           #######         #############         #######          
0.708           ####            ##   ###   ##            ####          
0.750          ###           ###################           ###         
0.792          #            ####     ###     ####            #         
0.833        #           ###     ###########     ###           #       
0.875       #         #      ###  #########  ###      #         #      
0.917     #      #      #    #   ## ##### ##   #    #      #      #    
0.958   #   #   #  #  #  #  # # # # ##### # # # #  #  #  #  #   #   #  

Hall conductance (in e^2/h) with the Fermi level in each gap
   alpha = 1/5: {1: -1, 2: -2, 3: 2, 4: 1}
   alpha = 2/5: {1: 2, 2: -1, 3: 1, 4: -2}
   alpha = 1/7: {1: -1, 2: -2, 3: -3, 4: 3, 5: 2, 6: 1}
```

**Line by line.**

- For small flux the levels approach $\hbar\omega_c(n+\frac12)$ with $m=\frac1{2t}$, so $\hbar\omega_c=4\pi\alpha t$. The lattice lowers them slightly.
- The picture is Hofstadter's fractal of 1976: for each rational flux $\frac pq$ there are $q$ bands. It was observed in graphene on boron nitride in 2013.
- Chern numbers $C$ come out as exact integers with opposite signs below and above the centre. (The overall sign depends on the direction of the field.) With $r$ filled bands they satisfy $r=qs-pC$ for an integer $s$: a Hall conductance that no weak disorder can change.
- For $q$ even the two central bands touch, so odd $q$ is used here.
:::

**Going further.** Make a strip instead of a torus and see edge states cross the gaps.

## The research frontier

Fractional quantum Hall states have quasi-particles with a third of an electron's charge. In twisted MoTe₂ they were found in 2023 *without* any magnetic field.

**Read next.** Module 23: identical particles.

## Sixteen books, one chapter

:::merge
all: Potentials enter through p − qA, change phases, and quantise motion in a field into Landau levels.
griffiths 4:22.1,22.2 | places it inside the chapter on three dimensions of the third edition.
sakurai 2:22.1,22.2,22.5 | has a famous section on potentials and gauge transformations.
mahan 5:22.3 | solves Landau levels among two-dimensional problems.
landau 15:22.1,22.3 | is where Landau levels come from.
ballentine 11:22.1,22.2,22.3 | discusses gauge invariance and flux with unusual care.
weinberg 10:22.1,22.2,22.3 | is a compact chapter including the integer Hall effect.
feynman 21:22.1,22.2 | explains two kinds of momentum with superconductors.
bransden 12:22.1,22.3 | covers fields and atoms.
gottfried 4:22.2,22.3 | treats motion in a plane with flux.
differ: Sign of the charge: books write e for |e| or for −|e|.
:::

**Further reading on this topic**

:::books
sakurai | Chapter 2, last sections | Gauge transformations
ballentine | Chapter 11 | Subtleties
:::
