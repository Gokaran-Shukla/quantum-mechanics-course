---
title: "Identical Particles"
part: Part V · Many Particles
focus: ★★★ Core
time: 5 h
summary: Particles without names. Bosons and fermions; Slater determinants and Pauli's principle; the exchange hole; exchange energy without a magnetic force; counting states and the three statistics; bunching; Bose–Einstein condensation; and collisions of identical particles. Project - the exchange hole, statistics by counting, and condensation in a trap.
tag: Swap two electrons and nothing changes, except a sign. That sign builds the periodic table.
first: 1,2,3
---

Two electrons can't be marked. This simple fact makes matter stable, atoms different and lasers possible.

:::start
plain: Two coins of the same year can be told apart if you look closely. Two electrons can't, even in principle. Nature then allows only two behaviours. One kind likes to share a seat. The other never does.
can: write wave functions with the right symmetry
can: explain exchange energy
can: use the three distributions
words: identical particles, boson, fermion, Pauli principle, Slater determinant, exchange interaction, exchange hole, Fermi–Dirac distribution, Bose–Einstein distribution, Bose–Einstein condensation
:::

## 23.1 Two kinds

Exchanging two identical particles can't change any probability: $\psi(2,1)=\pm\psi(1,2)$.

- **Bosons** (+): integer spin. Photons, ⁴He, phonons.
- **Fermions** (−): half-integer spin. Electrons, protons, ³He.

The link with spin is a theorem of relativistic field theory. In two dimensions other phases are possible: **anyons**.

Fermions in orbitals $a,b,\dots$ form a **Slater determinant** $\frac{1}{\sqrt{N!}}\det[\phi_j(x_i)]$. Two in the same orbital: zero. **Pauli's principle**.

Composite particles count their fermions: ⁴He (6) is a boson, ³He (5) a fermion, as long as they aren't broken up.

:::quiz single
How many particles of the same spin direction can sit in the 2p orbitals of one atom?
- [ ] 2
- [ ] 6
- [x] 3
- [ ] 1
> Three orbitals, one electron each for a given spin.
:::

## 23.2 Exchange energy

Two electrons in orbitals $a\ne b$. Total antisymmetry: spin singlet ⊗ symmetric space, or triplet ⊗ antisymmetric. With Coulomb repulsion

$$E_\pm=E_a+E_b+J\pm K,\quad J=\iint|a(1)|^2|b(2)|^2\frac{e^2}{r_{12}},\quad K=\iint a^*(1)b^*(2)\frac{e^2}{r_{12}}b(1)a(2)>0 .$$

(+ singlet, − triplet.) Parallel spins keep electrons apart, so they repel less: **Hund's first rule**, ferromagnetism in iron. A purely electric force looks like a coupling of spins, $-2K\,\mathbf s_1\cdot\mathbf s_2/\hbar^2$, a thousand times stronger than any dipole force.

:::widget exchange
:::

:::quiz single
In helium the level 1s2s with parallel spins lies 0.8 eV below that with total spin 0. Why?
- [ ] The triplet has three states
- [x] The space part is antisymmetric, so the electrons avoid each other and repel less
- [ ] Spin 1 has less kinetic energy
- [ ] Parallel magnetic moments attract
> The magnetic interaction would be about $10^{-4}$ eV and doesn't matter here.
:::

:::exercise Distance between two particles in a box
Two particles in the two lowest states of a box $0<x<1$. Write `mean_sq(sign)` for $\expval{(x_1-x_2)^2}$: `sign` = +1, −1, or 0 for distinguishable. Use a grid of 400 midpoints.

```python starter
import numpy as np

def mean_sq(sign):
    return 1 / 6
```

```python solution
import numpy as np

def mean_sq(sign):
    x = (np.arange(400) + 0.5) / 400
    a, b = np.sqrt(2) * np.sin(np.pi * x), np.sqrt(2) * np.sin(2 * np.pi * x)
    p = np.outer(a, b)
    if sign: p = (p + sign * p.T) / np.sqrt(2)
    return np.sum(p**2 * (x[:, None] - x) ** 2) / 400**2
```

```python tests
import numpy as np
base = 1 / 6 - (1 + 1 / 4) / 2 / np.pi**2
X = 16 / 9 / np.pi**2
check_close(mean_sq(0), base, "distinguishable", tol=1e-4)
check_close(mean_sq(1), base - 2 * X**2, "bosons are closer", tol=1e-4)
check_close(mean_sq(-1), base + 2 * X**2, "fermions are further apart", tol=1e-4)
```

**Line by line.**

- $X=\lvert\bra ax\ket b\rvert$. No force acts, yet the particles seem to attract or repel. If $a$ and $b$ don't overlap the effect vanishes: that's why you can ignore electrons on the Moon.
:::

## 23.3 Counting

Two particles, two states: distinguishable 4 arrangements, bosons 3, fermions 1. From this follow the mean occupations

$$n(\epsilon)=\frac{1}{\ee^{(\epsilon-\mu)/k_BT}+s},\qquad s=+1\ \text{Fermi–Dirac},\ -1\ \text{Bose–Einstein},\ 0\ \text{Boltzmann}.$$

Quantum statistics matters when the thermal wavelength $\lambda_T=\frac{h}{\sqrt{2\pi mk_BT}}$ reaches the distance between particles.

:::exercise Statistics from partitions
Three particles share the levels $0,1,2,\dots,9$ and have total energy $6$. All allowed arrangements are equally likely. Write `average(kind)` giving the mean occupation of level 0 for `"bose"` and `"fermi"`.

```python starter
def average(kind):
    return 1.0
```

```python solution
from itertools import combinations, combinations_with_replacement

def average(kind):
    pick = combinations if kind == "fermi" else combinations_with_replacement
    sets = [s for s in pick(range(10), 3) if sum(s) == 6]
    return sum(s.count(0) for s in sets) / len(sets)
```

```python tests
check_close(average("fermi"), 2 / 3, "fermions: 015, 024, 123")
check_close(average("bose"), 5 / 7, "bosons: 006, 015, 024, 033, 114, 123, 222")
check(average("bose") > average("fermi"), "bosons crowd into the lowest level")
```

**Line by line.**

- `combinations` forbids repetition: Pauli's principle in one word.
:::

:::quiz single
Three bosons and two single-particle states. How many different states of the whole are there?
- [x] 4
- [ ] 3
- [ ] 8
- [ ] 1
> Count how many sit in the first state: 0, 1, 2 or 3.
:::

## 23.4 Condensation

Excited states of a Bose gas can hold only a limited number. Below

$$T_c=\frac{2\pi\hbar^2}{mk_B}\left(\frac{n}{2.612}\right)^{2/3}$$

the rest falls into *one* state: **Bose–Einstein condensation**, seen in rubidium at 170 nK in 1995. In a harmonic trap $k_BT_c=0.941\,\hbar\omega N^{1/3}$ and $\frac{N_0}N=1-(T/T_c)^3$.

Fermions fill levels up to the Fermi energy (module 27). Their pressure holds up metals, white dwarfs and neutron stars.

## 23.5 Collisions and coincidences

Identical particles scattered through θ and π−θ can't be told apart:

$$\frac{\dd\sigma}{\dd\Omega}=|f(\theta)\pm f(\pi-\theta)|^2 .$$

At 90° spinless bosons have four times one channel, twice the classical sum. Spin-½ particles, unpolarised: $\frac14|f_+|^2+\frac34|f_-|^2$. Two photons that meet at a half-silvered mirror always leave together (Hong, Ou, Mandel).

:::quiz multi
Which statements are right?
- [x] Lasers are possible because photons are bosons
- [x] Without exchange there would be no ferromagnets
- [ ] The exclusion principle is a strong repulsive force
- [x] An atom of ⁴⁰K with 19 protons, 21 neutrons and 19 electrons is a fermion
> $19+21+19=59$, odd.
:::

## This module on one page

- $\psi(2,1)=\pm\psi(1,2)$: bosons, fermions.
- Slater determinant → Pauli.
- $E=J\pm K$: triplet lower.
- $n=1/(\ee^{(\epsilon-\mu)/k_BT}\pm1)$.
- BEC when $n\lambda_T^3>2.612$.

| Common mistake | Better |
|---|---|
| Antisymmetrising only space or spin | The *total* function |
| Exchange as a new force | Electrostatics plus symmetry |

## Challenge questions

**1.** How would the world look if electrons were bosons?

:::answer
All would sit in the 1s state. No periodic table, no chemistry. And matter wouldn't be stable: the energy of $N$ atoms would fall faster than $N$, so putting two stones together would release enormous energy (Dyson).
:::

**2.** Why does ³He become superfluid only at 2.6 mK, ⁴He at 2.17 K?

:::answer
³He atoms are fermions. They must first form pairs, by a weak attraction, as electrons do in a superconductor.
:::

## Plan your project: statistics at work

Compute the pair correlation of $N$ free fermions in one dimension from a determinant and compare with the formula; do exact counting for bosons in a trap with the recursion for the partition function; and find the condensate fraction for 100 and 10 000 atoms.

**Plan before you code.** $Z_N=\frac1N\sum_{k=1}^N(\pm1)^{k+1}z(k\beta)Z_{N-k}$, where $z$ is the one-particle partition function.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

N, L = 21, 21.0                                                # density 1, periodic box
k = 2 * np.pi / L * np.arange(-(N // 2), N // 2 + 1)
def pair(r):                                                   # g(r) for fermions of one spin: 1 - |rho1(r)/n|^2
    return 1 - abs(np.mean(np.exp(1j * k * r))) ** 2
rng = np.random.default_rng(5)
def sample(steps=60000):                                       # Monte Carlo with the square of a Slater determinant
    x = np.arange(N) * L / N + 0.1; H = np.zeros(20); logp = lambda y: 2 * np.sum(np.log(abs(np.sin(np.pi * (y[:, None] - y)[np.triu_indices(N, 1)] / L)) + 1e-300))
    p = logp(x); cnt = 0
    for s in range(steps):
        i = rng.integers(N); y = x.copy(); y[i] = (y[i] + rng.uniform(-0.8, 0.8)) % L
        d = np.sin(np.pi * (y[i] - np.delete(x, i)) / L) / np.sin(np.pi * (x[i] - np.delete(x, i)) / L)
        if rng.random() < np.prod(d) ** 2: x = y
        if s % 10 == 0 and s > 3000:
            q = abs(x[:, None] - x)[np.triu_indices(N, 1)]; q = np.minimum(q, L - q)
            H += np.histogram(q, 20, (0, 2))[0]; cnt += 1
    return H / cnt / (N / L * N / 2 * 2 * 0.1)
g = sample()
print("the exchange hole: probability to find another fermion at distance r (1 = no correlation)")
print("    r    Monte Carlo   1 - (sin(pi r)/(pi r))^2")
for i in (0, 2, 4, 7, 9, 14, 19):
    r = 0.1 * (i + 0.5); print(f"  {r:4.2f}     {g[i]:.3f}         {pair(r):.3f}")
print("  one particle is missing in the hole:", round(float(np.sum([1 - pair(r) for r in np.linspace(-L / 2, L / 2, 4000)]) * L / 4000), 4))

def trap(N, T, sign):                                          # exact canonical recursion, 3D trap, hbar omega = 1
    z = lambda m: (1 / (1 - np.exp(-m / T))) ** 3
    zs = np.array([z(m) for m in range(1, N + 1)]); lz = np.zeros(N + 1)      # log Z
    for n in range(1, N + 1):
        t = np.log(zs[:n]) + lz[n - 1 :: -1]; s = sign ** np.arange(n) * 1.0; m = t.max()
        lz[n] = m + np.log(np.sum(s * np.exp(t - m)) / n)
    return sum(np.exp(lz[N - m] - lz[N]) for m in range(1, N + 1)) / N        # condensate fraction (level 0, energy 0)
print("\nBose condensation in a harmonic trap: share of atoms in the ground state")
print("  T/Tc     N = 100    N = 2000    1 - (T/Tc)^3")
for f in (0.2, 0.5, 0.8, 1.0, 1.2):
    print(f"  {f:3.1f}      {trap(100, f*0.9405*100**(1/3), 1):.3f}      {trap(2000, f*0.9405*2000**(1/3), 1):.3f}       {max(0, 1-f**3):.3f}")
m, kB, hbar = 86.909 * 1.66054e-27, 1.380649e-23, 1.054572e-34
print(f"\nrubidium, 2000 atoms, trap 120 Hz: Tc = {0.9405*hbar*2*np.pi*120*2000**(1/3)/kB*1e9:.0f} nK")
```

The program prints:

```text
the exchange hole: probability to find another fermion at distance r (1 = no correlation)
    r    Monte Carlo   1 - (sin(pi r)/(pi r))^2
  0.05     0.011         0.008
  0.25     0.176         0.189
  0.45     0.537         0.511
  0.75     0.911         0.910
  0.95     0.978         0.997
  1.45     0.961         0.952
  1.95     0.987         0.999
  one particle is missing in the hole: 0.9998

Bose condensation in a harmonic trap: share of atoms in the ground state
  T/Tc     N = 100    N = 2000    1 - (T/Tc)^3
  0.2      0.973      0.984       0.992
  0.5      0.742      0.827       0.875
  0.8      0.172      0.367       0.488
  1.0      0.024      0.004       0.000
  1.2      0.009      0.001       0.000

rubidium, 2000 atoms, trap 120 Hz: Tc = 68 nK
```

**Line by line.**

- The square of a determinant of plane waves is a product of sines. The random walk samples it without any force between particles.
- Around each fermion there's an empty region, the **exchange hole**. Integrated it's exactly one missing particle.
- `trap` counts all states of $N$ bosons exactly. For 2000 atoms the ideal curve is almost reached; small samples condense more softly and a little lower.
- The temperature is of the order of 100 nK, as in the experiments that won the 2001 Nobel Prize.
:::

**Going further.** Use `sign = -1` for fermions; the sum then has alternating signs and needs high precision. That's the sign problem in its smallest form.

## The research frontier

Fractional statistics of anyons was seen directly in 2020 in quantum Hall devices. Fermionic atoms in optical lattices are photographed one by one.

**Read next.** Module 24: atoms.

## Sixteen books, one chapter

:::merge
all: Total wave functions are symmetric or antisymmetric, and exchange turns electric repulsion into spin order.
griffiths 5:23.1,23.2,23.3 | introduces exchange with two particles in a box.
sakurai 7:23.1,23.2,23.5 | goes from permutation symmetry to second quantisation.
shankar 10:23.1,23.2 | builds many-particle space systematically.
cohen 14:23.1,23.2,23.5 | removes exchange degeneracy with great care.
landau 9:23.1,23.2 | connects permutations and total spin.
ballentine 17:23.1 | separates what's postulate from what's derived.
weinberg 4:23.1,23.2 | includes bosons, fermions and their counting.
feynman 4:23.1,23.3,23.5 | derives stimulated emission and blackbody radiation from boson amplitudes.
dirac 9:23.1,23.2 | treats permutations as dynamical variables.
messiah 14:23.1,23.2 | gives the complete theory.
merzbacher 21:23.1,23.2 | introduces them directly with creation operators.
zettili 8:23.1,23.2 | solves many small examples.
gottfried 11:23.1,23.3,23.4 | includes Bose–Einstein condensation.
bransden 10:23.1,23.2; 14:23.3,23.4 | has a whole chapter on quantum statistics.
differ: K is defined with either sign.
:::

**Further reading on this topic**

:::books
feynman | Chapter 4 | Bosons in lasers and light
cohen | Chapter XIV | The careful version
:::
