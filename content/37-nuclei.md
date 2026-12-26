---
title: "Nuclei"
part: Part VII · Modern Topics
focus: ★ Specialised
time: 4 h
summary: Quantum mechanics a hundred thousand times smaller. Nuclear forces and isospin; the deuteron; binding energies and the drop model; shell model and magic numbers; pairing and collective motion; decays; fission and fusion. Project - magic numbers from an oscillator with spin–orbit coupling, and the valley of stability.
tag: The same shells, spins and tunnelling, with a stronger force and a million times the energy.
first: 1,2,3
---

The nucleus is a self-bound quantum liquid drop with shells. All tools from earlier modules are used again.

:::start
plain: Protons and neutrons stick like drops of water: each only touches its neighbours. But some drops are extra stable, those with 2, 8, 20, 28, 50, 82 or 126 pieces of one kind, like noble gases among atoms.
can: estimate nuclear binding energies
can: derive magic numbers
can: explain which nuclei decay and how
words: nucleon, isospin, deuteron, binding energy, semi-empirical mass formula, magic number, nuclear shell model, spin–orbit coupling, beta decay, fission, fusion
:::

## 37.1 Forces

Range 1–2 fm, strongly attractive at 1 fm, repulsive below 0.5 fm. It doesn't depend on charge: proton and neutron are two states of one **nucleon** with **isospin** ½, handled exactly like spin. It depends on spin and contains a *tensor* part.

**Deuteron**: one bound state, 2.224 MeV, spin 1. A square well of radius 2.1 fm needs a depth of 34 MeV: just enough to bind. Its tail reaches 4.3 fm, twice the range of the force. Quadrupole moment 0.286 fm² shows a D-wave part of about 5 %.

:::exercise Deuteron
Radius $R$ in fm, binding $B=2.2246$ MeV, $\frac{\hbar^2}{2\mu}=41.47$ MeV fm². Solve $k\cot kR=-\kappa$ for the depth: `depth(R)`.

```python starter
import numpy as np

def depth(R, B=2.2246):
    return 10.0
```

```python solution
import numpy as np

def depth(R, B=2.2246):
    kap = np.sqrt(B / 41.47)
    lo, hi = np.pi / 2 / R, np.pi / R
    for _ in range(80):
        k = (lo + hi) / 2
        lo, hi = (k, hi) if k / np.tan(k * R) > -kap else (lo, k)
    return 41.47 * k * k + B
```

```python tests
import numpy as np
check_close(depth(2.1), 33.7, "34 MeV for 2.1 fm", tol=0.3)
check(depth(2.1) / (41.47 * (np.pi / 4.2) ** 2) < 1.5, "barely more than the minimum needed for binding")
check(depth(1.0) > 100, "a smaller well must be much deeper")
```

**Line by line.**

- $kR$ lies just above $\frac\pi2$: the wave function has barely turned over inside the well.
:::

## 37.2 The drop

Density constant, 0.16 nucleons per fm³: $R=1.2A^{1/3}$ fm. Binding energy (Weizsäcker, 1935):

$$B=a_VA-a_SA^{2/3}-a_C\frac{Z(Z-1)}{A^{1/3}}-a_A\frac{(A-2Z)^2}A+\delta$$

with 15.75, 17.8, 0.711, 23.7 MeV and pairing $\delta=\pm11.2A^{-1/2}$ for even–even / odd–odd. Largest per nucleon near iron, 8.8 MeV. The asymmetry term is Pauli's principle: two Fermi seas are cheapest when equally full.

:::widget shell
:::

:::quiz single
Why do heavy nuclei have more neutrons than protons?
- [x] Coulomb repulsion of protons balances against the Pauli cost of extra neutrons
- [ ] Neutrons are lighter
- [ ] By accident of formation
- [ ] Neutrons attract more strongly
> Minimising over $Z$: $Z\approx\frac{A}{2+0.015A^{2/3}}$.
:::

:::quiz single
Two nuclei have mass numbers 27 and 216. Their radii are in the ratio
- [x] 1 : 2
- [ ] 1 : 64
- [ ] 1 : 4
- [ ] 1 : 8
> R ∝ A^{1/3}: 3 and 6.
:::

## 37.3 Shells

An average potential between oscillator and square well gives gaps at 2, 8, 20, 40, … Real magic numbers: **2, 8, 20, 28, 50, 82, 126**. Goeppert Mayer and Jensen (1949): a strong **spin–orbit** force, opposite in sign to atoms and 20 times larger, pulls the highest $j=l+\frac12$ level down into the shell below. $^{208}$Pb is doubly magic. Ground-state spins: all pairs couple to 0, the last odd nucleon decides.

**Pairing** as in BCS (module 26); far from magic numbers nuclei are deformed and rotate, $E=\frac{\hbar^2}{2I}J(J+1)$, $J=0,2,4\dots$ (module 12).

## 37.4 Decays and energy

- **α**: tunnelling (module 10).
- **β**: $n\to p+e^-+\bar\nu$. The continuous electron spectrum led Pauli to the neutrino. Rate $\propto Q^5$ by phase space and the golden rule.
- **γ**: photons, as in atoms.
- **Fission**: for $\frac{Z^2}A\gtrsim48$ a drop is unstable at once; uranium needs 6 MeV, which a slow neutron supplies to ²³⁵U. 200 MeV per event.
- **Fusion**: tunnelling through the Coulomb barrier; Gamow peak. In the Sun it starts with a *weak* process, so it's slow: a billion years per proton.

:::exercise Mass formula
Write `binding(A, Z)` in MeV with the constants above, and `fission_energy()` for ²³⁶U → two equal fragments (A = 118, Z = 46).

```python starter
def binding(A, Z):
    return 8.0 * A

def fission_energy():
    return 0.0
```

```python solution
def binding(A, Z):
    N = A - Z
    d = 11.2 / A**0.5 * (1 if Z % 2 == 0 and N % 2 == 0 else -1 if Z % 2 and N % 2 else 0)
    return 15.75 * A - 17.8 * A ** (2 / 3) - 0.711 * Z * (Z - 1) / A ** (1 / 3) - 23.7 * (A - 2 * Z) ** 2 / A + d

def fission_energy():
    return 2 * binding(118, 46) - binding(236, 92)
```

```python tests
check_close(binding(56, 26), 492.3, "iron-56: 492.3 MeV measured", tol=4)
check_close(binding(208, 82), 1636.4, "lead-208: 1636 MeV measured", tol=15)
check(170 < fission_energy() < 200, "fission frees about 185 MeV")
```

**Line by line.**

- The gain comes from less Coulomb energy, minus the larger surface.
:::

:::quiz multi
Which statements are right?
- [ ] The nuclear force has infinite range
- [x] Nuclear spin–orbit coupling has the opposite sign to that in atoms
- [x] ⁴He, ¹⁶O and ⁴⁰Ca are doubly magic
- [x] Energy is gained by fusing light and splitting heavy nuclei
> Constant binding per nucleon shows a short range.
:::

:::quiz single
Why does the Sun burn slowly?
- [ ] It has little hydrogen
- [x] Its first step needs a weak interaction besides tunnelling
- [ ] It's too hot
- [ ] Gravity is weak
> Two protons must turn into a deuteron, with a beta decay during the collision.
:::

## This module on one page

- $R=1.2A^{1/3}$ fm, 8 MeV per nucleon, maximum near iron.
- Mass formula: volume, surface, Coulomb, asymmetry, pairing.
- Magic 2, 8, 20, 28, 50, 82, 126 from spin–orbit.
- α tunnelling, β weak, fission and fusion.

| Common mistake | Better |
|---|---|
| Nucleons collide all the time, so no shells | Pauli blocks collisions |
| Mass number = mass | Binding energy weighs: 0.8 % |

## Challenge questions

**1.** Predict spin and parity of ¹⁷O.

:::answer
8 protons (closed), 9 neutrons: one above the closed shell at 8, in $1d_{5/2}$: $\frac52^+$. Correct.
:::

**2.** Why are there no stable nuclei with $A=5$ or 8, and why does it matter?

:::answer
⁴He is so tightly bound that $A=5$ and ⁸Be fall apart. So the Big Bang stopped at helium. Carbon needs three α's to meet, helped by a resonance in ¹²C predicted by Hoyle in 1953 because we exist.
:::

## Plan your project: magic numbers and stability

(a) Levels of an oscillator with $-\,\kappa(2\,\mathbf l\cdot\mathbf s+\mu l^2)$: find gaps. (b) Woods–Saxon potential with spin–orbit solved numerically for neutrons in ²⁰⁸Pb. (c) Valley of stability and Q-values from the mass formula.

**Plan before you code.** (b) the radial matrix of module 13, one for each $(l,j)$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

def nilsson(kap, mu, Nmax=7):                                 # E = N + 3/2 - kap (2 l.s + mu l^2)
    out = []
    for N in range(Nmax + 1):
        for l in range(N % 2, N + 1, 2):
            for j2 in ([2 * l + 1, 2 * l - 1] if l else [1]):
                ls = (j2 / 2 * (j2 / 2 + 1) - l * (l + 1) - 0.75) / 2
                out.append((N + 1.5 - kap * (2 * ls + mu * (l * (l + 1) - N * (N + 3) / 2)), j2 + 1, f"{(N-l)//2+1}{'spdfghij'[l]}{j2}/2"))
    return sorted(out)
def gaps(levels, cut):
    tot, res = 0, []
    for (e, d, _), nx in zip(levels, levels[1:]):
        tot += d
        if nx[0] - e > cut and tot < 200: res.append(tot)
    return res
print("oscillator without spin-orbit: closed shells", gaps(nilsson(0, 0), 0.5))
print("with spin-orbit coupling:      closed shells", gaps(nilsson(0.06, 0.4), 0.28), "   nature: 2 8 20 28 50 82 126")

A, Z = 208, 82; hb = 41.47 * 0.5 * (A) / (A - 1)              # hbar^2 / 2m in MeV fm^2 (reduced mass)
R, a = 1.27 * A ** (1 / 3), 0.67; V0 = 51 - 33 * (A - 2 * Z) / A
r = np.linspace(0, 20, 401)[1:]; h = r[1] - r[0]; f = 1 / (1 + np.exp((r - R) / a)); df = -f * (1 - f) / a
T = hb / h**2 * (2 * np.eye(len(r)) - np.eye(len(r), k=1) - np.eye(len(r), k=-1)); lev = []
for l in range(8):
    for j2 in ([2 * l + 1, 2 * l - 1] if l else [1]):
        ls = (j2 / 2 * (j2 / 2 + 1) - l * (l + 1) - 0.75) / 2
        e = np.linalg.eigvalsh(T + np.diag(hb * l * (l + 1) / r**2 - V0 * f + 0.44 * V0 * 1.27**2 / r * df * ls))
        lev += [(x, j2 + 1, f"{k+1}{'spdfghij'[l]}{j2}/2") for k, x in enumerate(e) if x < 0]
lev.sort(); tot = 0; print("\nneutron levels of lead-208 in a Woods-Saxon potential (MeV), upper part")
for e, d, n in lev:
    tot += d
    if tot > 82 and tot <= 142: print(f"   {n:8s} {e:7.2f}   filled up to here: {tot}" + ("   <- closed shell" if tot == 126 else ""))

def B(A, Z): N = A - Z; return 15.75 * A - 17.8 * A ** (2 / 3) - 0.711 * Z * (Z - 1) / A ** (1 / 3) - 23.7 * (A - 2 * Z) ** 2 / A + 11.2 / A**0.5 * ((Z % 2 == 0) * 1.0 + (N % 2 == 0) - 1)
print("\nvalley of stability:  A: best Z, binding per nucleon")
print("   " + "   ".join(f"{A}: {z}, {B(A, z)/A:.2f}" for A in (16, 56, 120, 208, 238) for z in [max(range(1, A), key=lambda q: B(A, q))]))
best = max(((B(A, Z) / A, A, Z) for A in range(20, 120) for Z in range(A // 3, A // 2 + 1))); print(f"   most tightly bound in the formula: A = {best[1]}, Z = {best[2]}, {best[0]:.2f} MeV per nucleon (nature: nickel-62, 8.79)")
q = lambda A, Z: B(A - 4, Z - 2) + 28.296 - B(A, Z)
print("   alpha decay possible (Q > 0) along the valley from A =", next(A for A in range(60, 260) if q(A, max(range(1, A), key=lambda s: B(A, s))) > 0), "; Q(uranium-238) =", round(q(238, 92), 1), "MeV (measured 4.27)")
```

The program prints:

```text
oscillator without spin-orbit: closed shells [2, 8, 20, 40, 70, 112, 168]
with spin-orbit coupling:      closed shells [2, 8, 20, 28, 40, 50, 82, 126, 164]    nature: 2 8 20 28 50 82 126

neutron levels of lead-208 in a Woods-Saxon potential (MeV), upper part
   1h9/2     -10.72   filled up to here: 92
   2f7/2     -10.22   filled up to here: 100
   1i13/2     -8.36   filled up to here: 114
   3p3/2      -8.07   filled up to here: 118
   2f5/2      -7.91   filled up to here: 124
   3p1/2      -7.17   filled up to here: 126   <- closed shell
   2g9/2      -3.61   filled up to here: 136

valley of stability:  A: best Z, binding per nucleon
   16: 8, 7.87   56: 26, 8.85   120: 50, 8.55   208: 82, 7.86   238: 92, 7.62
   most tightly bound in the formula: A = 58, Z = 26, 8.86 MeV per nucleon (nature: nickel-62, 8.79)
   alpha decay possible (Q > 0) along the valley from A = 154 ; Q(uranium-238) = 4.3 MeV (measured 4.27)
```

**Line by line.**

- Without spin–orbit coupling the closed shells are 2, 8, 20, 40, 70, 112: wrong above 20. One additional term gives all the observed ones. The extra gap at 40 is real but weaker: zirconium-90 with 40 protons shows it.
- The numerical Woods–Saxon levels show the gap of several MeV at neutron number 126.
- The mass formula finds the most stable $Z$ for each $A$ within one or two units, and the maximum of binding near iron and nickel.
- α decay is energetically possible for most nuclei above $A\approx150$. That we don't see it in most is due to tunnelling (module 10).
:::

**Going further.** Plot measured minus calculated binding energies: magic numbers stand out as peaks.

## The research frontier

Chiral effective field theory derives nuclear forces from QCD symmetries, and quantum many-body methods now compute nuclei up to lead. Neutron-star mergers make gold.

**Read next.** Module 38: the numerical toolbox.

## Sixteen books, one chapter

:::merge
all: Mean field, spin–orbit coupling and pairing explain nuclear shells; tunnelling and phase space explain decays.
landau 16:37.1,37.3 | is the only one with a chapter on nuclear structure, with isospin and shell model.
weinberg 4:37.1; 6:37.4 | uses nuclear and particle examples throughout.
ballentine 18:37.3 | discusses pairing and Hartree–Fock for nuclei.
griffiths 9:37.4 | explains alpha decay.
cohen 12:37.1 | treats nuclear moments through hyperfine structure.
differ: Sign of isospin: nuclear physicists often give the neutron +½.
:::

**Further reading on this topic**

:::books
landau | Chapter XVI | Short and classic
:::
