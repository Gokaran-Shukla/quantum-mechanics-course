---
title: "Tight Binding and Real Band Structures"
part: Part VI · Solids
focus: ★★★ Core
time: 6 h
summary: Bands grown from atomic levels. One orbital per site; the tight-binding method in general; graphene and its Dirac points; d bands and hybridisation; other methods, from APW to density functional theory; alkali, noble and transition metals; Wannier functions; SSH chain and topology. Project - a small tight-binding package.
tag: Let electrons hop from atom to atom, and each atomic level spreads into a band.
first: 1,2,3
---

Near the ions electrons remember their atoms. This opposite starting point leads to the same bands, and to the models used in research every day.

:::start
plain: One pendulum has one pitch. Couple a thousand equal pendulums in a row, and the single pitch spreads into a range of a thousand close ones. Atomic levels in a crystal do that. The stronger the coupling, the broader the range.
can: write a tight-binding Hamiltonian for any lattice
can: explain graphene's Dirac cones
can: read a band structure of a real metal
words: tight-binding method, hopping, band width, graphene, Dirac point, van Hove singularity, d band, hybridisation, augmented plane wave, density functional theory, Wannier function, SSH model
:::

## 29.1 One orbital

Orbital $\phi$ at each site, energy $\epsilon_0$, hopping $-t$ to neighbours:

$$E(\mathbf k)=\epsilon_0-t\sum_{\boldsymbol\delta}\ee^{\ii\mathbf k\cdot\boldsymbol\delta}.$$

Chain: $\epsilon_0-2t\cos ka$. Square: $-2t(\cos k_xa+\cos k_ya)$. Band width $2zt$ with $z$ neighbours. $m^*=\frac{\hbar^2}{2ta^2}$. The density of states has **van Hove singularities** where $\nabla E=0$: a step at the edges and a logarithm in the middle in 2D.

:::quiz single
Pressure brings the atoms of a crystal closer. Its bands become
- [ ] flat
- [ ] empty
- [ ] narrower
- [x] wider
> More overlap, larger hopping.
:::

## 29.2 In general

Orbitals $\alpha$ in a cell: $H_{\alpha\beta}(\mathbf k)=\sum_{\mathbf R}\ee^{\ii\mathbf k\cdot\mathbf R}\bra{0\alpha}H\ket{\mathbf R\beta}$. Diagonalise for each $\mathbf k$. The hoppings come from fits, from Slater–Koster rules, or from first principles: **Wannier functions**, localised combinations of Bloch states.

:::widget tightbinding
:::

## 29.3 Graphene

Two atoms per cell, so $H=\begin{pmatrix}0&f\\f^*&0\end{pmatrix}$, $f=-t\sum_{j=1}^3\ee^{\ii\mathbf k\cdot\boldsymbol\delta_j}$, $E=\pm|f|$. $f=0$ at two corners K, K' of the zone. Around them

$$E=\pm\hbar v_F|\mathbf q|,\qquad v_F=\frac{\sqrt3ta}{2\hbar}\approx10^6\text{ m/s}\quad(t=2.8\text{ eV},\ a=2.46\ \text{Å}).$$

Massless Dirac electrons (module 34) in a pencil line. Landau levels $\propto\sqrt{nB}$, measured in 2005. Different atoms on the two sites (boron nitride) open a gap.

:::exercise Dirac cone
Write `graphene(kx, ky)` with $t=a=1$, lattice vectors $\mathbf a_1=(1,0)$, $\mathbf a_2=(\frac12,\frac{\sqrt3}2)$ and $f=1+\ee^{\ii\mathbf k\cdot\mathbf a_1}+\ee^{\ii\mathbf k\cdot\mathbf a_2}$, returning the positive energy.

```python starter
import numpy as np

def graphene(kx, ky):
    return 3.0
```

```python solution
import numpy as np

def graphene(kx, ky):
    return abs(1 + np.exp(1j * kx) + np.exp(1j * (kx / 2 + np.sqrt(3) / 2 * ky)))
```

```python tests
import numpy as np
check_close(graphene(0, 0), 3, "band edge at Gamma")
K = (2 * np.pi / 3, 2 * np.pi / np.sqrt(3))
check(graphene(*K) < 1e-12, "zero at the zone corner")
for ang in (0, 1, 2):
    q = 1e-4
    check_close(graphene(K[0] + q * np.cos(ang), K[1] + q * np.sin(ang)) / q, np.sqrt(3) / 2, f"slope sqrt(3)/2 in direction {ang}", tol=1e-3)
```

**Line by line.**

- $\frac{2\pi}3\cdot\frac12+\frac{\sqrt3}2\cdot\frac{2\pi}{\sqrt3}=\frac{4\pi}3$: the three phases are the cube roots of 1, whose sum is zero.
:::

:::quiz single
What happens to graphene's Dirac points if one hopping of the three is changed slightly?
- [ ] A gap opens at once
- [x] They move, but stay gapless
- [ ] Nothing at all
- [ ] They disappear
> They're protected by inversion and time reversal. They must meet and annihilate before a gap can open, for a change of a factor 2.
:::

:::quiz single
Around the Dirac point of graphene, energy depends on momentum
- [ ] as a cube
- [ ] quadratically
- [x] linearly
- [ ] not at all
> Like light, but 300 times slower.
:::

## 29.4 Real metals

| Group | Picture |
|---|---|
| Alkali | nearly free, almost spherical Fermi surface |
| Copper, silver, gold | full d band 2–4 eV below $E_F$, sphere with necks at L. The d band gives copper its colour |
| Transition metals | $E_F$ inside narrow d bands: high density of states, magnetism, high melting points |
| Aluminium | free-electron sphere cut by Bragg planes into pieces |
| Semimetals | Bi: $10^{-5}$ electrons per atom |

**Methods for calculating bands**: cellular, augmented plane waves (APW), Green's functions (KKR), orthogonalised plane waves, pseudopotentials. All must describe fast wiggles near nuclei and smooth waves between. Today nearly all use density functional theory (module 24) for the potential. Its gaps are too small; self-energy methods such as GW correct them.

## 29.5 Topology in one dimension

The **SSH** chain has alternating hoppings $v,w$: $E=\pm|v+w\ee^{\ii ka}|$. Gap $2|v-w|$. The cases $v>w$ and $v<w$ have equal bands but differ in the winding of $h(k)=v+w\ee^{\ii ka}$ around zero. A finite chain with $v<w$ has two states of zero energy at its ends. Boundary states tied to a bulk integer: the principle behind topological insulators.

:::exercise Edge states
Write `ssh(v, w, N)` for the levels of a finite chain with $N$ cells and `winding(v, w)` from the phase of $h(k)$.

```python starter
import numpy as np

def ssh(v, w, N):
    return np.linalg.eigvalsh(np.eye(2 * N))

def winding(v, w):
    return 0
```

```python solution
import numpy as np

def ssh(v, w, N):
    t = np.array([v if i % 2 == 0 else w for i in range(2 * N - 1)], float)
    return np.linalg.eigvalsh(np.diag(t, 1) + np.diag(t, -1))

def winding(v, w):
    k = np.linspace(0, 2 * np.pi, 2001)
    return int(round((np.unwrap(np.angle(v + w * np.exp(1j * k)))[-1] - np.angle(v + w)) / 2 / np.pi))
```

```python tests
import numpy as np
check(winding(1.0, 0.5) == 0 and winding(0.5, 1.0) == 1, "two different phases")
check(np.sum(abs(ssh(0.5, 1.0, 30)) < 1e-6) == 2, "winding 1: two states at zero")
check(np.min(abs(ssh(1.0, 0.5, 30))) > 0.45, "winding 0: none")
```

**Line by line.**

- With $v=0$ it's obvious: the first and last atom have no partner. Any small $v$ can't remove them without closing the gap.
:::

:::quiz multi
Which statements are right?
- [x] The width of a one-orbital band is $2zt$ on a bipartite lattice
- [x] The colour of gold is linked to its d band
- [ ] Tight binding only works for insulators
- [x] Larger overlap means a broader band
> With enough orbitals tight binding describes any band structure near $E_F$, as Wannier models do.
:::

## This module on one page

- $E=\epsilon_0-t\sum\ee^{\ii\mathbf k\cdot\boldsymbol\delta}$; many orbitals: matrix $H(\mathbf k)$.
- Graphene: $\pm|f|$, cones at K with $v_F=\frac{\sqrt3ta}{2\hbar}$.
- d bands narrow, sp bands wide.
- SSH: winding ↔ edge states.

| Common mistake | Better |
|---|---|
| Forgetting $H$ at $-\mathbf R$ | $H(\mathbf k)$ must be Hermitian |
| $k$ mesh through a Dirac point only | Check convergence |

## Challenge questions

**1.** Why do carbon nanotubes come as metals and semiconductors?

:::answer
Rolling up quantises $\mathbf k$ around the tube. If an allowed line hits K, that is $n-m$ divisible by 3, it's metallic, otherwise the gap is $\frac{2\hbar v_F}{3R}$.
:::

**2.** Estimate the critical temperature scale of magnetism in a flat band.

:::answer
If the band width goes to zero, kinetic energy can't oppose exchange, so the scale is the interaction itself. Flat bands in kagome lattices and twisted graphene are studied for that reason.
:::

## Plan your project: a tight-binding package

Write a small class: lattice vectors, orbitals, hoppings → bands, density of states, slab. Use it for graphene (density of states, zigzag ribbon with flat edge states), a kagome lattice (flat band) and check band width and symmetry.

**Plan before you code.** Store hoppings as `(i, j, R, t)`; add the Hermitian partner automatically; a slab repeats the cell in one direction.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

class TB:
    def __init__(self, n, dim): self.n, self.dim, self.h = n, dim, []
    def hop(self, i, j, R, t): self.h.append((i, j, tuple(R), t)); return self
    def H(self, k):                                            # k in units where k.R uses fractional coordinates times 2 pi
        M = np.zeros((self.n, self.n), complex)
        for i, j, R, t in self.h:
            ph = t * np.exp(2j * np.pi * np.dot(k, R)); M[i, j] += ph
            if (i, j) != (j, i) or any(R): M[j, i] += np.conj(ph)
        return M
    def bands(self, k): return np.linalg.eigvalsh(self.H(k))
    def ribbon(self, N):                                       # finite with N cells along the second lattice vector
        r = TB(self.n * N, 1)
        for i, j, R, t in self.h:
            for c in range(N):
                d = c + R[1]
                if 0 <= d < N: r.hop(self.n * c + i, self.n * d + j, (R[0],), t)
        return r
    def dos(self, n, edges):
        k = (np.arange(n) + 0.5) / n
        e = np.concatenate([self.bands((a, b)) for a in k for b in k])
        return np.histogram(e, edges)[0] / n / n / (edges[1] - edges[0])

g = TB(2, 2).hop(0, 1, (0, 0), -1).hop(0, 1, (-1, 0), -1).hop(0, 1, (0, -1), -1)
print("graphene: Gamma", np.round(g.bands((0, 0)), 3), " K", np.round(g.bands((1/3, 2/3)), 3), " M", np.round(g.bands((0.5, 0)), 3))
ed = np.linspace(-3, 3, 31); D = g.dos(150, ed)
print("density of states (energy: value)")
for i in range(15, 30, 2): print(f"   {(ed[i]+ed[i+1])/2:4.1f}: {D[i]:.3f} " + "*" * int(40 * D[i]))
E = 0.3; k = (np.arange(600) + 0.5) / 600
print(f"   near zero it's linear: DOS(0.3) = {np.mean([np.sum(abs(g.bands((a, b)) - E) < 0.05) for a in k[::3] for b in k[::3]])/0.1:.4f}, two Dirac cones give 2 E / (sqrt(3) pi) = {2*E/np.pi/np.sqrt(3):.4f}")

r = g.ribbon(30)
print("\nzigzag ribbon, 30 cells wide: the two levels nearest zero")
for q in (0.0, 0.2, 0.3, 0.36, 0.42, 0.5):
    w, v = np.linalg.eigh(r.H((q,))); i = np.argsort(abs(w))[:2]; p = abs(v[:, i[0]]) ** 2 + abs(v[:, i[1]]) ** 2
    print(f"   k = {q:.2f} x 2 pi:  |E| = {abs(w[i[0]]):.5f}   weight on the outer cells {(p[:4].sum()+p[-4:].sum())/2:.2f}")

kg = TB(3, 2)
for i, j, R in ((0, 1, (1, 0)), (0, 2, (0, 1)), (1, 2, (-1, 1))): kg.hop(i, j, (0, 0), -1).hop(j, i, R, -1)
b = np.array([kg.bands((x, y)) for x in k[::30] for y in k[::30]])
print("\nkagome lattice: range of each band", [(round(float(b[:, i].min()), 3), round(float(b[:, i].max()), 3)) for i in range(3)])
print("   at K:", np.round(kg.bands((1/3, 2/3)), 3), " at Gamma:", np.round(kg.bands((0, 0)), 3))
```

The program prints:

```text
graphene: Gamma [-3.  3.]  K [-0.  0.]  M [-1.  1.]
density of states (energy: value)
    0.1: 0.036 *
    0.5: 0.202 ********
    0.9: 0.575 **********************
    1.3: 0.467 ******************
    1.7: 0.374 **************
    2.1: 0.332 *************
    2.5: 0.302 ************
    2.9: 0.280 ***********
   near zero it's linear: DOS(0.3) = 0.1130, two Dirac cones give 2 E / (sqrt(3) pi) = 0.1103

zigzag ribbon, 30 cells wide: the two levels nearest zero
   k = 0.00 x 2 pi:  |E| = 1.00959   weight on the outer cells 0.01
   k = 0.20 x 2 pi:  |E| = 0.63007   weight on the outer cells 0.01
   k = 0.30 x 2 pi:  |E| = 0.19920   weight on the outer cells 0.04
   k = 0.36 x 2 pi:  |E| = 0.00222   weight on the outer cells 0.47
   k = 0.42 x 2 pi:  |E| = 0.00000   weight on the outer cells 0.94
   k = 0.50 x 2 pi:  |E| = 0.00000   weight on the outer cells 1.00

kagome lattice: range of each band [(-4.0, -1.171), (-0.829, 2.0), (2.0, 2.0)]
   at K: [-1. -1.  2.]  at Gamma: [-4.  2.  2.]
```

**Line by line.**

- `hop` stores one direction, `H` adds the partner, so the matrix is always Hermitian.
- Graphene's density of states vanishes linearly at zero and peaks at $E=t$, a van Hove singularity from the M points.
- `ribbon` turns any 2D model into a strip. For $\frac{2\pi}3<k<\pi$ (0.33–0.5) the zigzag ribbon has flat states at zero energy that sit on the edges. They're expected to be magnetic.
- The kagome lattice has a completely flat band at $+2t$ by destructive interference, touching a dispersive band at Γ, and Dirac points at K.
:::

**Going further.** Add spin–orbit coupling (Kane–Mele) and see helical edge states.

## The research frontier

Kagome metals such as CsV₃Sb₅ combine flat bands, Dirac points, charge order and superconductivity. Flat bands in magic-angle graphene make electrons interact so strongly that new phases appear.

**Read next.** Module 30: electrons in motion.

## Sixteen books, one chapter

:::merge
all: Overlapping atomic orbitals form bands whose width measures the hopping.
ashcroft 10:29.1,29.2; 11:29.4; 15:29.4 | covers the method, all rivals, and the metals one by one.
feynman 13:29.1; 15:29.2 | does tight binding under another name and applies it to molecules and spin waves.
griffiths 5:29.1 | stays with the delta comb.
ballentine 18:29.4 | explains the many-body side behind one-electron bands.
mahan 5:29.3 | solves two-dimensional problems useful for layers.
differ: Phase convention of H(k): with or without atomic positions inside the cell. Energies agree, Berry curvature needs care.
:::

**Further reading on this topic**

:::books
ashcroft | Chapters 10, 11 and 15 | Method and real metals
:::
