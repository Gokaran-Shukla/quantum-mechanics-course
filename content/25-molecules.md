---
title: "Molecules and the Chemical Bond"
part: Part V · Many Particles
focus: ★★ Important
time: 5 h
summary: Why atoms stick together. Born–Oppenheimer; the hydrogen molecule ion; bonding and antibonding orbitals; the electron pair in H2; ionic, covalent and van der Waals bonds; vibration, rotation and spectra; Hückel theory; Jahn–Teller. Project - H2+ and H2 with Gaussians, from the bond length to the vibration.
tag: An electron shared by two nuclei lowers its energy. That's the bond.
first: 1,2,3
---

A molecule has three energy scales: electrons (eV), vibrations (0.1 eV), rotations (meV). Their separation makes the problem soluble.

:::start
plain: Bees move so fast around two slowly swinging hives that at each moment they behave as if the hives stood still. The hives feel only the average pull of the bees. Electrons and nuclei share the work in the same way.
can: explain the covalent bond
can: read a molecular spectrum
can: use Hückel theory
words: Born–Oppenheimer approximation, bonding orbital, antibonding orbital, covalent bond, linear combination of atomic orbitals, Morse potential, Franck–Condon principle, Hückel theory, Jahn–Teller effect
:::

## 25.1 Two speeds

Nuclei are at least 1836 times heavier. **Born–Oppenheimer**: solve the electrons for fixed nuclei; their energy $E_n(\mathbf R)$ is the potential for the nuclei. Scales: electronic $E_{el}$, vibration $\sqrt{m/M}\,E_{el}$, rotation $\frac mM E_{el}$. It fails where two surfaces come close: conical intersections, the places where photochemistry happens, vision included.

## 25.2 The simplest molecule

H₂⁺: one electron, two protons. Try $\psi_\pm=\frac{a\pm b}{\sqrt{2(1\pm S)}}$ from two 1s orbitals. With $\alpha=\bra aH\ket a$, $\beta=\bra aH\ket b$

$$E_\pm=\frac{\alpha\pm\beta}{1\pm S}.$$

$E_+$ has a minimum: the **bonding** orbital. $\psi_-$ has a node between the protons: **antibonding**. The simple function gives 1.76 eV at 1.32 Å; exact 2.79 eV at 1.06 Å. As in module 4 the gain is a tunnelling amplitude.

:::widget bond
:::

:::exercise LCAO energies
For 1s orbitals at distance $R$ (atomic units): $S=\ee^{-R}(1+R+\frac{R^2}3)$, $j=\frac1R-\ee^{-2R}(1+\frac1R)$, $k=\ee^{-R}(1+R)$. Then $E_\pm=-\frac12-\frac{j\pm k}{1\pm S}+\frac1R$. Write `energy(R, sign)`.

```python starter
import numpy as np

def energy(R, sign):
    return -0.5
```

```python solution
import numpy as np

def energy(R, sign):
    S = np.exp(-R) * (1 + R + R * R / 3)
    j = 1 / R - np.exp(-2 * R) * (1 + 1 / R)
    k = np.exp(-R) * (1 + R)
    return -0.5 - (j + sign * k) / (1 + sign * S) + 1 / R
```

```python tests
import numpy as np
R = np.linspace(1, 8, 7001); E = energy(R, 1); i = int(np.argmin(E))
check_close(R[i], 2.49, "bond length 2.49 a0 = 1.32 angstrom", tol=0.01)
check_close((-0.5 - E[i]) * 27.2114, 1.76, "binding 1.76 eV", tol=0.01)
check(np.all(energy(R, -1) > -0.5), "the antibonding state never binds")
```

**Line by line.**

- $j$ is the attraction of the electron at one proton to the other, $k$ the exchange integral which makes the bond.
:::

## 25.3 The electron pair

H₂ has two electrons in the bonding orbital, spins opposite: $D_e=4.75$ eV at 0.741 Å. Two descriptions:

- **Molecular orbitals**: both electrons in $a+b$. Good near equilibrium, but wrong for large $R$, where half of the function is H⁺H⁻.
- **Heitler–London** (1927): $a(1)b(2)+b(1)a(2)$. Right at large $R$.

Mixing them gives correlation. Bond order = (bonding − antibonding)/2: H₂ 1, He₂ 0, N₂ 3, O₂ 2, with two unpaired electrons, so liquid oxygen is magnetic.

:::quiz single
Two helium atoms don't form a normal molecule because
- [ ] of gravity
- [ ] helium nuclei repel more strongly
- [x] two electrons must go into the antibonding orbital, which costs more than bonding gains
- [ ] helium has no electrons to share
> $\frac{1}{1-S}>\frac1{1+S}$. Only the weak van der Waals attraction is left: helium boils at 4.2 K.
:::

:::quiz single
What is the bond order of O₂?
- [ ] 3
- [ ] 0
- [x] 2
- [ ] 1
> Eight bonding, four antibonding valence electrons.
:::

## 25.4 Spectra

Near the minimum: vibration $\hbar\omega(v+\frac12)-\hbar\omega x_e(v+\frac12)^2$, rotation $BJ(J+1)$. Infrared absorption needs a changing dipole: CO₂ and H₂O absorb, N₂ and O₂ don't. That's the greenhouse effect. **Franck–Condon**: electrons jump while nuclei stand still, so a transition goes vertically up in the diagram and excites several vibrations.

:::exercise Morse levels
Write `morse(D, w, v)` $=w(v+\frac12)-\frac{w^2(v+\frac12)^2}{4D}$ and `count(D, w)` for the number of bound states. HCl: $D=4.62$ eV, $w=0.371$ eV.

```python starter
def morse(D, w, v):
    return w * (v + 0.5)

def count(D, w):
    return 1
```

```python solution
def morse(D, w, v):
    return w * (v + 0.5) - w * w * (v + 0.5) ** 2 / 4 / D

def count(D, w):
    v = 0
    while 2 * D / w > v + 0.5: v += 1
    return v
```

```python tests
f = morse(4.62, 0.371, 1) - morse(4.62, 0.371, 0)
check_close(f, 0.3561, "fundamental: 0.356 eV = 3.48 micrometres", tol=2e-3)
check(count(4.62, 0.371) == 25, "25 vibrational levels before it breaks")
```

**Line by line.**

- Levels are counted while $E$ still rises with $v$; beyond the top of the parabola the formula has no meaning.
:::

:::quiz single
Why does N₂ not absorb infrared light?
- [ ] It has no vibration
- [ ] Its bond is too strong
- [ ] It's too heavy
- [x] Its vibration doesn't change a dipole moment
> A symmetric molecule has no dipole at any bond length.
:::

## 25.5 Hückel and Jahn–Teller

π electrons of planar carbon molecules: one orbital per atom, energy $\alpha$, neighbours coupled by $\beta<0$: the matrix of module 11. Ring of $N$: $E_k=\alpha+2\beta\cos\frac{2\pi k}N$. Closed shells need $4n+2$ electrons: benzene is **aromatic**, square cyclobutadiene isn't. For $N\to\infty$ it becomes a band (module 29).

**Jahn–Teller**: a non-linear molecule with a degenerate electronic ground state distorts until the degeneracy is gone. Energy gain linear in the distortion, elastic cost quadratic. In solids it orders whole crystals.

:::quiz multi
Which statements are right?
- [x] The covalent bond is an electric effect of quantum origin, not a magnetic one
- [x] D₂ is bound more strongly than H₂ because of its smaller zero-point energy
- [ ] N₂ is a greenhouse gas
- [x] Vibrational energies are of order $\sqrt{m/M}$ times electronic ones
> The electronic curves of H₂ and D₂ are the same: only the nuclear masses differ.
:::

## This module on one page

- Born–Oppenheimer; scales $1:\sqrt{m/M}:m/M$.
- $E_\pm=(\alpha\pm\beta)/(1\pm S)$.
- Bond order; Pauli limits bonding.
- Vibration, rotation, Franck–Condon.
- Hückel $\alpha+2\beta\cos\frac{2\pi k}N$, $4n+2$.

| Common mistake | Better |
|---|---|
| "Charge between nuclei glues them electrostatically" only | Kinetic energy falls as the electron spreads |
| Molecular orbitals at large distance | Need correlation |

## Challenge questions

**1.** Which molecule has a magnetic ground state, N₂ or O₂, and why?

:::answer
O₂. Its last two electrons share a doubly degenerate antibonding π* level; by Hund's rule they sit in different orbitals with parallel spins: $S=1$.
:::

**2.** Estimate the vibration of H₂ from the electronic scale.

:::answer
$k\sim\frac{E_h}{a_0^2}$, $\omega\sim\sqrt{\frac{k}{M/2}}$: $\hbar\omega\approx27.2\sqrt{\frac{2}{1836}}\approx0.9$ eV. Measured 0.546 eV: the right order.
:::

## Plan your project: H₂⁺ and H₂ from scratch

With s-type Gaussians on both nuclei compute the energy curves of H₂⁺ and H₂ (Hartree–Fock and with two-configuration mixing). Extract bond length, binding energy and vibration.

**Plan before you code.** Integrals of s Gaussians need only $\ee^{-x}$ and the error function: $F_0(t)=\frac12\sqrt{\frac\pi t}\operatorname{erf}\sqrt t$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from math import erf

F0 = np.vectorize(lambda t: 1.0 - t / 3 if t < 1e-8 else 0.5 * np.sqrt(np.pi / t) * erf(np.sqrt(t)))
base = np.array([33.8650, 5.09479, 1.15879, 0.325840, 0.102741])                # exponents for hydrogen

def integrals(R):
    a = np.concatenate([base, base]); X = np.concatenate([0 * base, 0 * base + R]); n = len(a)
    p = a[:, None] + a; mu = np.outer(a, a) / p; P = (a[:, None] * X[:, None] + a * X) / p
    d2 = (X[:, None] - X) ** 2; K = np.exp(-mu * d2); N = (2 * a / np.pi) ** 0.75; NN = np.outer(N, N)
    S = NN * (np.pi / p) ** 1.5 * K
    T = mu * (3 - 2 * mu * d2) * S
    V = sum(-2 * np.pi / p * K * NN * F0(p * (P - c) ** 2) for c in (0.0, R))
    q = p[:, :, None, None] + p; r = p[:, :, None, None] * p / q
    G = 2 * np.pi**2.5 / (p[:, :, None, None] * p * np.sqrt(q)) * (NN * K)[:, :, None, None] * (NN * K) * F0(r * (P[:, :, None, None] - P) ** 2)
    return S, T + V, G

def curve(R):
    S, h, G = integrals(R); w, U = np.linalg.eigh(S); X = U / np.sqrt(w)
    e1, c1 = np.linalg.eigh(X.T @ h @ X); ion = e1[0] + 1 / R                    # one electron: H2+
    even = lambda x: (lambda y: y / np.sqrt(y @ S @ y))(x + np.roll(x, 5) * np.sign(x[:5] @ x[5:]))    # keep the molecule symmetric
    g = even(X @ c1[:, 0]); D = np.outer(g, g)
    for _ in range(80):                                                          # Hartree-Fock for the pair
        F = h + 2 * np.einsum("ijkl,kl", G, D) - np.einsum("ikjl,kl", G, D)
        g = even(X @ np.linalg.eigh(X.T @ F @ X)[1][:, 0]); D = 0.5 * D + 0.5 * np.outer(g, g)
    u = np.concatenate([g[:5], -g[5:]]); u /= np.sqrt(u @ S @ u)                 # bonding orbital and its antibonding partner
    H1 = lambda x: x @ h @ x; g4 = lambda a, b, c, d: np.einsum("ijkl,i,j,k,l", G, a, b, c, d, optimize=True)
    M = np.array([[2 * H1(g) + g4(g, g, g, g), g4(g, u, g, u)], [g4(g, u, g, u), 2 * H1(u) + g4(u, u, u, u)]])
    return ion, M[0, 0] + 1 / R, np.linalg.eigvalsh(M)[0] + 1 / R, H1(g)
R = np.linspace(1.0, 3.2, 45); E = np.array([curve(x)[:3] for x in R])
S, h, _ = integrals(50.0); Li = np.linalg.inv(np.linalg.cholesky(S[:5, :5])); Eat = np.linalg.eigvalsh(Li @ h[:5, :5] @ Li.T)[0] + 1 / 50
print(f"hydrogen atom in this basis: {Eat:.5f} Ha (exact -0.5)")
print("                      bond length (a0)   binding (eV)   vibration (eV)     measured: R, D, vibration")
for k, name, at, exp in ((0, "H2+  (exact in basis)", Eat, "2.00, 2.79, 0.288"), (1, "H2   Hartree-Fock", 2 * Eat, "1.40, 4.75, 0.546"), (2, "H2   two configurations", 2 * Eat, "")):
    i = int(np.argmin(E[:, k])); c = np.polyfit(R[i - 3 : i + 4] - R[i], E[i - 3 : i + 4, k], 4)
    x = np.roots(np.polyder(c)); x = x[np.argmin(abs(x))].real
    print(f"  {name:24s} {R[i]+x:6.3f}          {(at-np.polyval(c, x))*27.2114:6.2f}          {np.sqrt(np.polyval(np.polyder(c, 2), x)/918.076)*27.2114:.3f}            {exp}")
print("\nat R = 8 a0 (energies relative to two atoms, eV):  Hartree-Fock", round((curve(8.0)[1] - 2 * Eat) * 27.2114, 2), "  two configurations", round((curve(8.0)[2] - 2 * Eat) * 27.2114, 2))
```

The program prints:

```text
hydrogen atom in this basis: -0.49981 Ha (exact -0.5)
                      bond length (a0)   binding (eV)   vibration (eV)     measured: R, D, vibration
  H2+  (exact in basis)     1.998            2.47          0.283            2.00, 2.79, 0.288
  H2   Hartree-Fock         1.382            3.50          0.569            1.40, 4.75, 0.546
  H2   two configurations   1.426            4.03          0.521            

at R = 8 a0 (energies relative to two atoms, eV):  Hartree-Fock 5.92   two configurations 0.68
```

**Line by line.**

- `G` holds all repulsion integrals $(ij|kl)$ of s Gaussians, from one closed formula.
- Hartree–Fock gives a good bond length, but only three quarters of the binding: the electrons don't avoid each other enough.
- Mixing in the configuration with both electrons in the antibonding orbital adds correlation. Binding improves by half an electronvolt, and the molecule falls apart almost into two *neutral* atoms. (The remaining 0.7 eV at large distance is there because the orbitals weren't optimised again.)
- Hartree–Fock at large distance is 6 eV wrong: it insists on ionic parts. This is the simplest example of strong correlation.
- Without p functions the basis can't polarise, so some binding is still missing.
:::

**Going further.** Optimise the orbitals together with the mixing, or include all configurations.

## The research frontier

Machine-learned force fields trained on quantum chemistry simulate proteins with near-quantum accuracy. Single molecules are assembled from laser-cooled atoms and used as clocks.

**Read next.** Module 26: many particles without wave functions.

## Sixteen books, one chapter

:::merge
all: Nuclei move on energy surfaces made by electrons; sharing electrons lowers energy.
griffiths 8:25.2 | does the hydrogen molecule ion as an example of the variational method.
landau 11:25.1,25.4; 13:25.4,25.5 | covers diatomic and polyatomic molecules in two full chapters.
cohen 11:25.2,25.3 | has long complements on H₂⁺ and the bond.
ballentine 18:25.3 | connects molecules with many-fermion methods.
feynman 10:25.2,25.3; 15:25.5 | explains bond, benzene and dyes with two-state arguments.
bransden 10:25.1,25.2,25.3; 16:25.4 | includes molecules among applications.
mahan 9:25.3 | treats the hydrogen molecule with two electrons.
differ: Whether orbitals are normalised with overlap S (here) or S is neglected (Hückel).
:::

**Further reading on this topic**

:::books
feynman | Chapters 10 and 15 | Intuition
landau | Chapters XI and XIII | Theory of spectra
:::
