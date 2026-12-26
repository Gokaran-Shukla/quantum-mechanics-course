---
title: "Phonons: Quantised Vibrations"
part: Part VI · Solids
focus: ★★★ Core
time: 5 h
summary: Atoms move. Cohesion and types of solids; the harmonic crystal; acoustic and optical branches; quantisation and heat capacity after Einstein and Debye; measuring phonons; anharmonic effects, expansion and heat conduction; electrons and phonons; dielectrics and polaritons. Project - phonons of real chains and a graphene sheet.
tag: Diagonalise the springs, quantise each mode, and heat, sound and superconductivity follow.
first: 1,2,3
---

The static lattice of the last modules can't conduct heat, expand or carry sound.

:::start
plain: A mattress has many springs, but its motion can be split into simple waves. Each wave has its own pitch and, in quantum mechanics, comes in packets of energy. Those packets, phonons, fly about, collide and carry heat.
can: compute phonon branches
can: explain the heat capacity of solids at any temperature
can: say what anharmonicity does
words: phonon, dynamical matrix, acoustic branch, optical branch, Debye temperature, Einstein model, zero-point motion, Debye–Waller factor, Umklapp process, thermal expansion, polariton, cohesive energy
:::

## 31.1 What holds solids

| Type | Force | Energy per atom |
|---|---|---|
| Noble gas | van der Waals | 0.02–0.2 eV |
| Ionic (NaCl) | Coulomb, Madelung constant 1.7476 | 3–5 eV |
| Covalent (C) | shared pairs | 4–7 eV |
| Metal | electron gas in ions | 1–9 eV |
| Hydrogen bond (ice) | proton between ions | 0.3 eV |

## 31.2 The harmonic crystal

Expand the energy to second order in displacements, $U=\frac12\sum u\Phi u$. Waves $\ee^{\ii(\mathbf k\cdot\mathbf R-\omega t)}$ turn it into the eigenvalue problem of the **dynamical matrix**, $D(\mathbf k)\mathbf e=\omega^2\mathbf e$, $D_{ij}=\sum_{\mathbf R}\frac{\Phi_{ij}(\mathbf R)}{\sqrt{M_iM_j}}\ee^{\ii\mathbf k\cdot\mathbf R}$.

Chain: $\omega=2\sqrt{\frac KM}\left|\sin\frac{ka}2\right|$. With two atoms per cell there are an **acoustic** branch (starts at 0, sound) and an **optical** one (atoms against each other). In 3D with $p$ atoms: 3 acoustic, $3p-3$ optical.

:::widget phonon
:::

:::exercise Diatomic chain
Masses $m_1,m_2$, springs $K$, cell length 1. Write `branches(k, K, m1, m2)` returning the two frequencies from the $2\times2$ matrix.

```python starter
import numpy as np

def branches(k, K, m1, m2):
    return np.array([0.0, np.sqrt(K / m1)])
```

```python solution
import numpy as np

def branches(k, K, m1, m2):
    f = -K * (1 + np.exp(-1j * k)) / np.sqrt(m1 * m2)
    D = np.array([[2 * K / m1, f], [np.conj(f), 2 * K / m2]])
    return np.sqrt(np.clip(np.linalg.eigvalsh(D), 0, None))
```

```python tests
import numpy as np
check_close(branches(0.0, 1, 1, 3), [0, np.sqrt(2 * (1 + 1 / 3))], "k = 0: sound and the optical mode", tol=1e-7)
check_close(branches(np.pi, 1, 1, 3), [np.sqrt(2 / 3), np.sqrt(2)], "a gap at the zone boundary")
c = branches(1e-3, 1, 1, 3)[0] / 1e-3
check_close(c, np.sqrt(1 / 2 / 4), "speed of sound: sqrt(K/2(m1+m2))", tol=1e-4)
```

**Line by line.**

- With equal masses the gap closes and the branches unfold into one: the cell was chosen twice too large.
:::

:::quiz single
How many optical branches has a crystal with 3 atoms per cell, in three dimensions?
- [x] 6
- [ ] 3
- [ ] 0
- [ ] 9
> 3p − 3.
:::

## 31.3 Quanta and heat

Each mode is an oscillator: **phonons** are its quanta, bosons with $\bar n=\frac1{\ee^{\hbar\omega/k_BT}-1}$.

- **Dulong–Petit**: $3k_B$ per atom when hot.
- **Einstein** (1907): one frequency; explains the freezing out.
- **Debye**: $\omega=ck$ up to $k_D=(6\pi^2n)^{1/3}$. Low temperature $c=\frac{12\pi^4}5k_B\left(\frac T{\Theta_D}\right)^3$ per atom. $\Theta_D$: lead 105 K, copper 343 K, diamond 2230 K.

Zero-point energy $\frac98k_B\Theta_D$ per atom. Atoms of a crystal blur; the **Debye–Waller factor** $\ee^{-\frac13G^2\expval{u^2}}$ weakens diffraction peaks but doesn't widen them. In one and two dimensions $\expval{u^2}$ diverges: no strict long-range order.

:::exercise Debye heat capacity
Write `debye(t)`: $c/3k_B=3t^3\int_0^{1/t}\frac{x^4\ee^x}{(\ee^x-1)^2}\dd x$ with $t=\frac{T}{\Theta_D}$.

```python starter
import numpy as np

def debye(t):
    return 1.0
```

```python solution
import numpy as np

def debye(t):
    top = min(1 / t, 60.0)
    x = (np.arange(20000) + 0.5) * top / 20000
    return 3 * t**3 * np.sum(x**4 / (4 * np.sinh(x / 2) ** 2)) * top / 20000
```

```python tests
import numpy as np
check_close(debye(5.0), 1.0, "hot: Dulong and Petit", tol=0.003)
check_close(debye(0.02), 4 * np.pi**4 / 5 * 0.02**3, "cold: T^3", tol=1e-6)
check_close(debye(1.0), 0.952, "at the Debye temperature: 95 %", tol=1e-3)
```

**Line by line.**

- $\frac{\ee^x}{(\ee^x-1)^2}=\frac{1}{4\sinh^2(x/2)}$ avoids overflow.
:::

:::quiz single
Diamond at room temperature has only a quarter of the Dulong–Petit heat capacity. Why?
- [ ] It's an insulator
- [ ] It has few atoms
- [ ] It's transparent
- [x] Stiff bonds and light atoms: its Debye temperature is 2230 K, so most modes are frozen
> The puzzle of diamond led Einstein to quantise vibrations.
:::

:::quiz single
Far below the Debye temperature, T is doubled. The lattice heat capacity grows by
- [ ] 16
- [x] 8
- [ ] 2
- [ ] 4
> The T³ law.
:::

## 31.4 Measuring and beyond harmony

Thermal neutrons have wavelength *and* energy of phonons. Energy and crystal momentum conservation, $\hbar\omega=E-E'$, $\mathbf k-\mathbf k'=\mathbf q+\mathbf G$, give $\omega(\mathbf q)$ point by point (Brockhouse, 1950s). Light sees $\mathbf q\approx0$: Raman and Brillouin scattering.

**Anharmonic** terms cause thermal expansion ($\alpha=\frac{\gamma c_v}{3B}$, Grüneisen), finite phonon lifetimes and heat resistance. $\kappa=\frac13cv\ell$. Only **Umklapp** collisions, which add a $\mathbf G$, destroy a heat current; when cold they freeze out as $\ee^{-\Theta/bT}$ and κ rises steeply until the size of the sample limits ℓ.

## 31.5 Phonons with others

- **Electrons**: exchange of phonons attracts electrons: superconductivity (module 32). Kohn anomalies: kinks at $2k_F$.
- **Light**: in ionic crystals optical phonons mix with photons to **polaritons**, a level repulsion as in module 4. Between $\omega_T$ and $\omega_L$ no light can enter. $\frac{\omega_L^2}{\omega_T^2}=\frac{\varepsilon_0}{\varepsilon_\infty}$ (Lyddane, Sachs, Teller).
- If an optical mode softens, $\omega_T\to0$, the crystal becomes **ferroelectric**.

:::quiz multi
Which statements are right?
- [x] A crystal with one atom per cell has no optical phonons
- [x] A perfectly harmonic crystal wouldn't expand when heated
- [x] The $T^3$ law comes from long sound waves only
- [ ] Phonons carry true momentum $\hbar k$
> $\hbar k$ is crystal momentum, conserved up to $\hbar\mathbf G$.
:::

## This module on one page

- $D(\mathbf k)\mathbf e=\omega^2\mathbf e$; 3 acoustic, $3p-3$ optical.
- Debye: $T^3$ cold, $3k_B$ hot.
- Neutrons measure $\omega(\mathbf q)$.
- Anharmonicity: expansion, lifetimes, Umklapp.

| Common mistake | Better |
|---|---|
| Force constants without the sum rule | Uniform shift must cost nothing |
| Normal collisions limit κ | Only Umklapp, defects, surfaces do |

## Challenge questions

**1.** Compute the Madelung constant of a one-dimensional ion chain.

:::answer
$2\left(1-\frac12+\frac13-\dots\right)=2\ln2=1.386$. In three dimensions the sum depends on its order; use neutral shells or Ewald's method.
:::

**2.** Why does helium stay liquid at zero temperature under normal pressure?

:::answer
Light atoms, weak attraction: zero-point displacement would be about 30 % of the distance between neighbours. That exceeds what a crystal tolerates (Lindemann, about 10–15 %; quantum crystals up to 30 %). 25 bar make it solid.
:::

## Plan your project: phonons of real structures

Compute (a) the Madelung constant by Ewald summation, (b) phonons of a graphene sheet with springs including out-of-plane bending, and test sound speeds and zero modes, (c) heat capacity from the real spectrum, and compare with the Debye model.

**Plan before you code.** Build $\Phi$ from bonds: each neighbour contributes $\phi_L\hat r\hat r+\phi_T(1-\hat r\hat r)$. On-site term by the sum rule.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from math import erfc

# (a) Madelung constant of rock salt by Ewald's method (nearest distance 1)
g, M = 1.2, 5
r = range(-M, M + 1)
A = sum((-1) ** (a + b + c) * erfc(g * d) / d for a in r for b in r for c in r for d in [np.sqrt(a * a + b * b + c * c)] if d)
A -= 2 * g / np.sqrt(np.pi)
for a in r:
    for b in r:
        for c in r:
            G = np.pi * np.array([2 * a + 1, 2 * b + 1, 2 * c + 1]); G2 = G @ G      # alternating charge: only odd multiples of pi
            A += 4 * np.pi / G2 * np.exp(-G2 / 4 / g**2)
print(f"Madelung constant of NaCl: {-A:.6f} (literature 1.747565)")

# (b) graphene: springs to first and second neighbours (N/m): along the bond, across in plane, out of plane
a = 2.46; a1, a2 = a * np.array([1, 0]), a * np.array([0.5, np.sqrt(3) / 2]); tau = (a1 + a2) / 3
pos = [0 * tau, tau]; spr = {1: (400.0, 160.0, 98.0), 2: (60.0, -25.0, -98.0 / 6)}
m = 12.011 * 1.66054e-27; bonds = []
for i in range(2):
    for j in range(2):
        for u in range(-3, 4):
            for v in range(-3, 4):
                d = pos[j] + u * a1 + v * a2 - pos[i]; L = np.hypot(*d); s = 1 if abs(L - a / np.sqrt(3)) < 1e-3 else 2 if abs(L - a) < 1e-3 else 0
                if s:
                    e = np.append(d / L, 0); z = np.array([0, 0, 1.0]); t = np.cross(z, e); f = spr[s]
                    bonds.append((i, j, d, f[0] * np.outer(e, e) + f[1] * np.outer(t, t) + f[2] * np.outer(z, z)))
fz = spr[1][2] * 3 * (a / np.sqrt(3)) ** 2 + spr[2][2] * 6 * a**2                      # bending: must be ~0 for a free sheet
def omega(k):
    D = np.zeros((6, 6), complex)
    for i, j, d, P in bonds:
        D[3 * i : 3 * i + 3, 3 * i : 3 * i + 3] += P; D[3 * i : 3 * i + 3, 3 * j : 3 * j + 3] -= P * np.exp(1j * (k @ d))
    w2 = np.linalg.eigvalsh(D / m); w2 = np.where(abs(w2) < 1e19, 0, w2); return np.sign(w2) * np.sqrt(abs(w2))
cm = 1 / (2 * np.pi * 2.99792e10)
K = np.array([4 * np.pi / 3 / a, 0]); Mp = np.array([0, 2 * np.pi / np.sqrt(3) / a])
for nme, k in (("Gamma", 0 * K), ("M", Mp), ("K", K)): print(f"graphene {nme:6s} frequencies (1/cm):", np.round(omega(k) * cm, 0))
print(f"   bending stiffness of the springs to first order: {fz:.1e} N/m A^2 (zero for a sheet that can bend freely)")
q = 0.01; w = np.sort(omega(np.array([q, 0])))[:3]; print("   sound speeds (km/s):", np.round(w / (q * 1e10) / 1e3, 1), "  (measured: about 13.6 and 21.3 in the plane)")

# (c) heat capacity from the spectrum against a Debye fit
b1, b2 = 2 * np.pi * np.linalg.inv(np.array([a1, a2])).T
n = 40; W = np.array([omega((x * b1 + y * b2)) for x in (np.arange(n) + .5) / n for y in (np.arange(n) + .5) / n]).ravel()
c = lambda T: np.mean((lambda x: x**2 / 4 / np.sinh(x / 2) ** 2)(np.clip(7.63823e-12 * W / T, 1e-6, 600))) * 3 * 8.314
print("\nheat capacity of the sheet (J/(mol K)); graphite measured 8.5 at 300 K, 21.6 at 1000 K")
for T in (50, 100, 300, 1000, 3000): print(f"   {T:5d} K: {c(T):6.2f}")
```

The program prints:

```text
Madelung constant of NaCl: 1.747565 (literature 1.747565)
graphene Gamma  frequencies (1/cm): [   0.    0.    0.  912. 1541. 1541.]
graphene M      frequencies (1/cm): [ 304.  608.  640. 1252. 1297. 1371.]
graphene K      frequencies (1/cm): [ 456.  456.  949. 1187. 1187. 1385.]
   bending stiffness of the springs to first order: 0.0e+00 N/m A^2 (zero for a sheet that can bend freely)
   sound speeds (km/s): [ 0.  11.4 20.4]   (measured: about 13.6 and 21.3 in the plane)

heat capacity of the sheet (J/(mol K)); graphite measured 8.5 at 300 K, 21.6 at 1000 K
      50 K:   1.07
     100 K:   2.56
     300 K:   9.41
    1000 K:  21.34
    3000 K:  24.48
```

**Line by line.**

- Ewald's trick: each ion gets a Gaussian cloud, so one sum converges in space and the other in reciprocal space. Six digits from a few hundred terms.
- Force constants obey the sum rule since the on-site block is the sum over bonds. Three modes at Γ are exactly zero.
- The out-of-plane mode has almost no sound speed: $\omega\propto k^2$, bending waves. The second out-of-plane spring was chosen so that `fz` vanishes, as it must for a free sheet.
- Carbon's modes reach 1600 cm⁻¹, so at 300 K most are frozen, and the heat capacity is little more than a third of $3R$. No single Debye temperature fits all temperatures.
:::

**Going further.** Read force constants from a DFT code such as Quantum ESPRESSO and interpolate them in the same way.

## The research frontier

Hydrides under pressure reach superconductivity near 250 K thanks to phonons of light hydrogen. Chiral phonons carry angular momentum and couple to magnetism.

**Read next.** Module 32: magnetism and superconductivity.

## Sixteen books, one chapter

:::merge
all: Small vibrations are independent oscillators whose quanta carry heat and sound; anharmonic terms do the rest.
ashcroft 19:31.1; 20:31.1; 21:31.2; 22:31.2; 23:31.3; 24:31.4; 25:31.4; 26:31.5; 27:31.5 | gives nine chapters to it; this module is their skeleton.
cohen 5:31.2 | has a complement on phonons in a chain.
mahan 2:31.3 | uses the oscillator as preparation.
feynman 4:31.3 | derives blackbody and phonon statistics alike.
differ: Force constant matrices as Φ, C or D, and the direction of the phase.
:::

**Further reading on this topic**

:::books
ashcroft | Chapters 22 to 26 | The complete story
:::
