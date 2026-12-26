---
title: "Atoms and the Periodic Table"
part: Part V · Many Particles
focus: ★★★ Core
time: 6 h
summary: Many electrons around one nucleus. Mean fields and the Hartree and Hartree–Fock equations; the order of filling; Hund's rules and term symbols; Thomas–Fermi; screening and Slater's rules; X-ray lines; ionisation and affinity; a look at density functional theory. Project - a self-consistent atom program.
tag: Fill the levels of a self-made potential, and the periodic table appears.
first: 1,2,3
---

The Schrödinger equation of iron has 78 coordinates. The trick is to let each electron move in the average field of the others.

:::start
plain: In a crowd you don't track every person. You feel the average push. Everybody does, and together they create that average. Guess the crowd, compute the push, let people move, repeat until nothing changes.
can: explain the structure of the periodic table
can: find ground-state terms with Hund's rules
can: write a self-consistent calculation
words: Hartree–Fock, self-consistent field, screening, Hund's rules, term symbol, ionisation energy, Thomas–Fermi model, density functional theory, Moseley's law
:::

## 24.1 Mean field

**Hartree**: each electron sees the nucleus and the charge cloud of all electrons,

$$\left[-\tfrac12\nabla^2-\frac Zr+\int\frac{n(\mathbf r')}{|\mathbf r-\mathbf r'|}\dd^3r'\right]\phi_i=\epsilon_i\phi_i\quad(\text{minus self-interaction}).$$

**Hartree–Fock**: the best single Slater determinant. It adds the non-local exchange term and removes self-interaction. Solve by iteration: a **self-consistent field**. Total energies are right to 0.5 %, but chemistry needs the rest, the *correlation energy* (about 1 eV per electron pair).

**Koopmans**: $-\epsilon_i\approx$ energy to remove electron $i$.

## 24.2 Order of filling

The mean field isn't $1/r$, so levels with the same $n$ split: $s<p<d<f$, since low $l$ penetrates the core. Order: 1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p … (rule: increasing $n+l$). So periods have 2, 8, 8, 18, 18, 32 elements. Exceptions such as Cr (3d⁵4s¹) and Cu (3d¹⁰4s¹) show how close 3d and 4s are.

:::exercise Configurations
Write `configuration(Z)` returning a dict such as `{"1s": 2, "2s": 2, "2p": 3}` following the $n+l$ rule (ties: smaller $n$ first).

```python starter
def configuration(Z):
    return {"1s": Z}
```

```python solution
def configuration(Z):
    out = {}
    for n, l in sorted(((n, l) for n in range(1, 9) for l in range(min(n, 4))), key=lambda x: (sum(x), x[0])):
        if Z <= 0: break
        out[f"{n}{'spdf'[l]}"] = min(Z, 2 * (2 * l + 1)); Z -= 2 * (2 * l + 1)
    return out
```

```python tests
check(configuration(5) == {"1s": 2, "2s": 2, "2p": 1}, "boron")
c = configuration(26)
check(c["3d"] == 6 and c["4s"] == 2, "iron: 3d6 4s2")
closed = [z for z in range(1, 90) if list(configuration(z))[-1][1] == "p" and list(configuration(z).values())[-1] == 6]
check(closed == [10, 18, 36, 54, 86], "noble gases: Ne, Ar, Kr, Xe, Rn")
```

**Line by line.**

- `sorted` with the key $(n+l,n)$ is the whole Madelung rule.
:::

:::quiz single
Which element has the configuration [Ar] 3d⁵ 4s¹?
- [x] Chromium
- [ ] Potassium
- [ ] Manganese
- [ ] Iron
> Exchange energy favours a half-filled d shell.
:::

## 24.3 Hund's rules

For a partly filled shell: (1) largest $S$, (2) then largest $L$ allowed by Pauli, (3) $J=|L-S|$ if less than half full, $L+S$ if more. Examples: C ³P₀, N ⁴S₃⸝₂, O ³P₂, Fe ⁵D₄. The first two come from repulsion (exchange), the third from spin–orbit coupling.

:::widget atoms
:::

:::exercise Ground-state terms
Write `hund(l, n)` for $n$ electrons in a shell $l$ returning $(S,L,J)$.

```python starter
def hund(l, n):
    return n / 2, 0, n / 2
```

```python solution
def hund(l, n):
    m = 2 * l + 1
    ml = [l - i % m for i in range(n)]
    S = n / 2 if n <= m else (2 * m - n) / 2
    L = abs(sum(ml))
    return S, L, abs(L - S) if n <= m else L + S
```

```python tests
check(hund(1, 2) == (1.0, 1, 0.0), "carbon: 3P0")
check(hund(1, 4) == (1.0, 1, 2.0), "oxygen: 3P2")
check(hund(2, 6) == (2.0, 2, 4.0), "iron: 5D4")
check(hund(3, 9) == (2.5, 5, 7.5), "dysprosium 3+: 6H15/2")
```

**Line by line.**

- First fill all $m_l$ with spin up, from the largest down, then with spin down. The sums are $S$ and $L$.
:::

:::quiz single
Why is the first ionisation energy of oxygen (13.6 eV) *below* that of nitrogen (14.5 eV)?
- [x] Oxygen's fourth 2p electron must share an orbital and has no exchange gain
- [ ] Oxygen is a molecule
- [ ] A measurement error
- [ ] Oxygen has fewer protons
> Nitrogen has a half-filled shell with maximal exchange energy.
:::

:::quiz single
The ground state of an atom with two p electrons has total spin
- [ ] 0
- [ ] 2
- [x] 1
- [ ] ½
> Hund's first rule: parallel spins in different orbitals.
:::

## 24.4 Statistical atom

For large $Z$ treat electrons as a gas with local Fermi momentum: $n(\mathbf r)=\frac{1}{3\pi^2}[2(\mu-V)]^{3/2}$, together with Poisson's equation. **Thomas–Fermi**: $E=-0.7687\,Z^{7/3}$ Ha, most electrons within $\sim Z^{-1/3}a_0$. All atoms look alike in it, there are no shells, and no molecule binds. But it contains the key idea of **density functional theory** (Kohn, 1964): the ground-state energy is a functional of the density alone. With Kohn–Sham orbitals to treat the kinetic energy and a local approximation for exchange and correlation it became the workhorse of materials science.

## 24.5 Inner shells

A hole in the 1s shell is filled from 2p with X-ray energy $\approx\frac34\text{Ry}(Z-1)^2$ (**Moseley**, 1913). His straight line sorted the elements by $Z$, exposed gaps, and is used for chemical analysis in every electron microscope. In heavy atoms $v/c\approx Z\alpha$: relativity contracts 6s. Mercury is liquid and gold yellow because of it.

:::quiz multi
Which statements are right?
- [x] Radii of atoms change little from Z = 10 to Z = 90
- [ ] 4s lies below 3d in every ion
- [x] Kα energies grow roughly as $Z^2$
- [x] Hartree–Fock energies are upper bounds
> In ions such as Fe²⁺ 3d is lower: iron loses its 4s electrons first.
:::

## This module on one page

- Self-consistent field: density → potential → orbitals → density.
- $n+l$ rule; periods 2, 8, 8, 18, 18, 32.
- Hund: S max, L max, J.
- Thomas–Fermi $-0.7687Z^{7/3}$; DFT from the density.
- Moseley: $\frac34\text{Ry}(Z-1)^2$.

| Common mistake | Better |
|---|---|
| Sum of orbital energies = total energy | Repulsion is counted twice |
| Hund's rules for excited states | Only for the ground state |

## Challenge questions

**1.** Why does the size of atoms hardly change along the table?

:::answer
More charge pulls inner shells in ($\frac{a_0}Z$), while the outer electron always sees about one net charge with $n$ growing slowly.
:::

**2.** Estimate the energy of the Kα line of iron.

:::answer
$10.2\times25^2=6.4$ keV. Measured: 6.40 keV. Astronomers see it, shifted and broadened, from gas near black holes.
:::

## Plan your project: a self-consistent atom

Solve the Hartree equations with local-density exchange for He, Ne and Ar. Print total and orbital energies, compare with literature values, and show the shells in the radial density.

**Plan before you code.** Radial matrices on a logarithmic grid (module 13); Hartree potential by two running integrals; mix old and new potentials.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

def atom(Z, shells, N=700):
    s = np.linspace(np.log(1e-3 / Z), np.log(30.0), N); h = s[1] - s[0]; r = np.exp(s)
    n = np.zeros(N); Vh = np.zeros(N); Vx = np.zeros(N); mix = 0.4
    V = -Z / r * np.exp(-r) - (1 - np.exp(-r)) / r
    lmax = max(l for l, _ in shells)
    for it in range(200):
        eps, new = [], np.zeros(N)
        for l in range(lmax + 1):
            occ = [o for ll, o in shells if ll == l]
            d = 1 / h**2 + 0.5 * (l + 0.5) ** 2 + r * r * V          # u = sqrt(r) y, symmetrised with r
            o = -0.5 / h**2; d[0] += o * np.exp(-(l + 0.5) * h)          # y ~ r^(l + 1/2) at the origin
            A = np.diag(d / r / r) + np.diag(o / r[1:] / r[:-1], 1) + np.diag(o / r[1:] / r[:-1], -1)
            e, y = np.linalg.eigh(A)
            for k, f in enumerate(occ):
                u2 = y[:, k] ** 2 / (r * h)                          # |u|^2 with integral |u|^2 dr = 1
                new += f * u2; eps.append((l + 1 + k, "spdf"[l], f, e[k]))
        old, n = n, new                                              # n is the radial density 4 pi r^2 rho
        q = np.cumsum(n * r) * h; q -= 0.5 * n * r * h               # charge inside r
        out = np.cumsum((n * h)[::-1])[::-1] - 0.5 * n * h
        Vh = q / r + out; rho = n / (4 * np.pi * r * r)
        Vx = -((3 * rho / np.pi) ** (1 / 3))
        Vn = -Z / r + Vh + Vx
        if it > 5 and np.sum(abs(n - old) * r) * h < 1e-6: break
        V = V + mix * (Vn - V)
    I = lambda f: np.sum(f * r) * h
    Ex = 0.75 * I(n * Vx)
    E = sum(f * e for *_, f, e in eps) - 0.5 * I(n * Vh) - I(n * Vx) + Ex - I(n * (V - Vn))
    return E, eps, r, n, it
lit = {"He": (-2.7236, -2.8617), "Ne": (-127.4907, -128.5471), "Ar": (-524.5174, -526.8175)}
for name, Z, sh in (("He", 2, [(0, 2)]), ("Ne", 10, [(0, 2), (0, 2), (1, 6)]), ("Ar", 18, [(0, 2), (0, 2), (0, 2), (1, 6), (1, 6)])):
    E, eps, r, n, it = atom(Z, sh)
    print(f"{name}: total energy {E:.3f} Ha after {it} iterations (reference with the same exchange: {lit[name][0]}, Hartree-Fock: {lit[name][1]})")
    print("    orbitals: " + "  ".join(f"{a}{b} {e:.2f}" for a, b, f, e in sorted(eps, key=lambda x: x[3])))
    pk = [i for i in range(1, len(r) - 1) if n[i] > n[i - 1] and n[i] > n[i + 1] and n[i] > 0.05]
    print("    shells: maxima of the radial density at r = " + ", ".join(f"{r[i]:.3f}" for i in pk) + f" a0; mean radius {np.sum(n*r*r)*np.log(r[1]/r[0])/Z:.3f}")
print("Thomas-Fermi for argon:", round(-0.7687 * 18 ** (7 / 3), 1), "Ha")
print("X-ray K-alpha: ", {k: round(0.0102 * (z - 1) ** 2, 2) for k, z in (("Al", 13), ("Fe", 26), ("Cu", 29), ("Mo", 42))}, "keV; measured 1.49, 6.40, 8.05, 17.48")
```

The program prints:

```text
He: total energy -2.724 Ha after 21 iterations (reference with the same exchange: -2.7236, Hartree-Fock: -2.8617)
    orbitals: 1s -0.52
    shells: maxima of the radial density at r = 0.568 a0; mean radius 0.972
Ne: total energy -127.492 Ha after 25 iterations (reference with the same exchange: -127.4907, Hartree-Fock: -128.5471)
    orbitals: 1s -30.23  2s -1.27  2p -0.44
    shells: maxima of the radial density at r = 0.106, 0.643 a0; mean radius 0.807
Ar: total energy -524.525 Ha after 24 iterations (reference with the same exchange: -524.5174, Hartree-Fock: -526.8175)
    orbitals: 1s -113.72  2s -10.73  2p -8.38  3s -0.83  3p -0.33
    shells: maxima of the radial density at r = 0.059, 0.294, 1.234 a0; mean radius 0.901
Thomas-Fermi for argon: -652.7 Ha
X-ray K-alpha:  {'Al': 1.47, 'Fe': 6.38, 'Cu': 8.0, 'Mo': 17.15} keV; measured 1.49, 6.40, 8.05, 17.48
```

**Line by line.**

- A logarithmic grid resolves the nucleus of argon and its outer shell at once.
- The Hartree potential of a spherical cloud: the charge inside acts from the centre, shells outside give a constant.
- `Vx` is Dirac's local exchange. It's the simplest density functional.
- `mix` prevents oscillation between two densities. Without it heavier atoms never settle.
- Total energies agree with published values for this functional to 0.01 Ha, and are within 0.5–5 % of Hartree–Fock. One maximum for He, two for Ne, three for Ar: the shells.
:::

**Going further.** Add the correlation functional and compute ionisation energies as differences of total energies.

## The research frontier

Elements up to 118 have been made, a few atoms at a time; oganesson may be a solid because relativity changes its shells. Machine-learned functionals approach chemical accuracy.

**Read next.** Module 25: molecules.

## Sixteen books, one chapter

:::merge
all: A self-consistent mean field plus Pauli's principle explains shells and the periodic table.
griffiths 5:24.2,24.3 | gives the periodic table in a few pages.
landau 10:24.1,24.2,24.3,24.4 | has a full chapter on the atom, with Thomas–Fermi and X-ray terms.
mahan 9:24.1,24.4 | goes through two-electron atoms, Hartree–Fock and density functionals.
feynman 19:24.2 | walks through the periodic table with physical arguments.
gottfried 6:24.1,24.3 | concentrates on two-electron atoms.
merzbacher 22:24.1 | derives Hartree–Fock in second quantisation.
bransden 10:24.1,24.2,24.3,24.4 | covers many-electron atoms for undergraduates.
differ: Units: Hartree (27.21 eV) or Rydberg (13.61 eV).
:::

**Further reading on this topic**

:::books
landau | Chapter X | Terms and multiplets
bransden | Chapter 10 | A readable start
:::
