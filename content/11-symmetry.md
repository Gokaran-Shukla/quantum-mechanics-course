---
title: "Symmetry: Translation, Parity, Time Reversal"
part: Part III · Symmetry and Spin
focus: ★★★ Core
time: 5 h
summary: Why conservation laws exist and how symmetry saves work. Transformations as unitary operators; generators and conserved quantities; translations and rotations; parity and selection rules; degeneracy; time reversal and Kramers pairs; and a first look at groups and crystal fields. Project - find symmetries of a Hamiltonian and use them to split it into blocks.
tag: Every symmetry gives a conserved quantity, a label for the states, and a list of things that can't happen.
first: 1,2,3,4
---

You can often answer a question without solving anything: this integral is zero, these levels are equal, that decay is forbidden. The tool is symmetry.

:::start
plain: If a room looks the same after you turn it by a quarter, then whatever happens in one corner can happen in the others with the same cost. In quantum mechanics "the same cost" means equal energies, and what stays unchanged under the turning is conserved.
can: find conserved quantities from symmetries
can: use selection rules
can: explain Kramers degeneracy
words: symmetry, generator, translation operator, parity, selection rule, degeneracy, time reversal, Kramers degeneracy, irreducible representation, crystal field
:::

## 11.1 Symmetries are unitary operators

A transformation $\ket\psi\to U\ket\psi$ is a symmetry if $U^\dagger HU=H$, that is $[H,U]=0$. (Wigner: every symmetry is unitary or antiunitary.) A continuous family is $U(\theta)=\ee^{-\ii\theta G/\hbar}$ with a Hermitian **generator** $G$, and

$$[H,U(\theta)]=0\ \text{for all}\ \theta\quad\Leftrightarrow\quad[H,G]=0\quad\Leftrightarrow\quad\frac{\dd\expval G}{\dd t}=0 .$$

| Symmetry | Generator | Conserved |
|---|---|---|
| shift in space | $\mathbf p$ | momentum |
| rotation | $\mathbf J$ | angular momentum |
| shift in time | $H$ | energy |
| phase $\ee^{\ii q\alpha}$ | $q$ | charge |

Translation: $\ee^{-\ii pa/\hbar}\psi(x)=\psi(x-a)$. This alone implies $p=-\ii\hbar\partial_x$ and $[x,p]=\ii\hbar$.

## 11.2 Parity

$\Pi\psi(\mathbf r)=\psi(-\mathbf r)$, $\Pi^2=1$, eigenvalues $\pm1$. If $V(-\mathbf r)=V(\mathbf r)$, non-degenerate states are even or odd. The position operator is odd, so

$$\bra m\mathbf r\ket n=0\quad\text{unless the parities differ.}$$

This is a **selection rule**: light doesn't connect two s states (in lowest order). A state of definite parity has no electric dipole moment. The weak interaction violates parity (Wu, 1957).

:::widget symmetry
:::

:::quiz single
A molecule has a measured permanent electric dipole moment. How does that fit with parity?
- [x] Its rotational states of opposite parity are so close that a weak field mixes them
- [ ] Its Hamiltonian isn't symmetric under parity
- [ ] The dipole is an illusion
- [ ] Parity doesn't apply to molecules
> In zero field an isolated water molecule in a rotational eigenstate has zero average dipole. Compare ammonia in module 4.
:::

:::quiz single
Which matrix element vanishes by parity?
- [ ] ⟨3d∣z∣2p⟩
- [ ] ⟨2p∣z∣1s⟩
- [x] ⟨2s∣z∣1s⟩
- [ ] ⟨2p∣z∣2s⟩
> Both s states are even and z is odd.
:::

## 11.3 Degeneracy

If $[H,A]=[H,B]=0$ but $[A,B]\ne0$, then $H$ has degenerate levels. (Otherwise all three would share eigenvectors.) Rotations don't commute with each other, so levels in a central potential come in multiplets of $2l+1$. The set of states mixed by the symmetry group is an **irreducible representation**. Equal energies that no obvious symmetry explains hint at a hidden one: hydrogen has the Runge–Lenz vector and the larger group SO(4).

:::exercise Degeneracy from non-commuting symmetries
A particle hops on a ring of $N$ sites, $H=-\sum(\ket{j+1}\bra j+h.c.)$. Write `ring(N)` for $H$, `shift(N)` for the translation and `mirror(N)` for $j\to-j$ (mod $N$).

```python starter
import numpy as np

def ring(N):
    return np.zeros((N, N))

def shift(N):
    return np.eye(N)

def mirror(N):
    return np.eye(N)
```

```python solution
import numpy as np

def shift(N):
    return np.roll(np.eye(N), 1, axis=0)

def ring(N):
    T = shift(N)
    return -(T + T.T)

def mirror(N):
    return np.eye(N)[(-np.arange(N)) % N]
```

```python tests
import numpy as np
H, T, M = ring(6), shift(6), mirror(6)
c = lambda A, B: abs(A @ B - B @ A).max()
check(c(H, T) < 1e-12 and c(H, M) < 1e-12, "both are symmetries")
check(c(T, M) > 0.5, "but they don't commute with each other")
check_close(np.linalg.eigvalsh(H), [-2, -1, -1, 1, 1, 2], "so there are pairs: benzene's levels")
```

**Line by line.**

- States $+k$ and $-k$ are exchanged by the mirror. Only $k=0$ and $k=\pi$ are their own image.
:::

## 11.4 Time reversal

$\Theta$ must turn $p\to-p$, $x\to x$, so $\Theta\,\ii\,\Theta^{-1}=-\ii$: it's **antiunitary**, $\Theta=UK$ with complex conjugation $K$. For spin ½: $\Theta=-\ii\sigma_yK$ and

$$\Theta^2=-1\ \text{(odd number of spin-½ particles)},\qquad\Theta^2=+1\ \text{(even)}.$$

If $\Theta^2=-1$, $\ket\psi$ and $\Theta\ket\psi$ are always orthogonal: every level is at least doubly degenerate, whatever electric fields act: **Kramers degeneracy**. Only a magnetic field (or magnetic order) lifts it. In crystals $E_\uparrow(\mathbf k)=E_\downarrow(-\mathbf k)$, and with inversion symmetry all bands are doubly degenerate.

:::exercise Kramers pairs
Build a random time-reversal symmetric Hamiltonian for $n$ orbitals with spin: $H=A\otimes1+\ii\sum_iB_i\otimes\sigma_i$ with $A$ real symmetric and $B_i$ real antisymmetric. Write `kramers(n, seed, zeeman)`, adding `zeeman` $\cdot1\otimes\sigma_z$, and return the sorted levels.

```python starter
import numpy as np, qm

def kramers(n, seed, zeeman=0.0):
    rng = np.random.default_rng(seed)
    A = rng.normal(size=(2 * n, 2 * n))
    return np.linalg.eigvalsh(A + A.T)
```

```python solution
import numpy as np, qm

def kramers(n, seed, zeeman=0.0):
    rng = np.random.default_rng(seed)
    A = rng.normal(size=(n, n)); H = np.kron(A + A.T, np.eye(2)).astype(complex)
    for s in (qm.sx, qm.sy, qm.sz):
        B = rng.normal(size=(n, n)); H += 1j * np.kron(B - B.T, s)
    H += zeeman * np.kron(np.eye(n), qm.sz)
    return np.linalg.eigvalsh(H)
```

```python tests
import numpy as np
e = kramers(5, 3)
check(np.max(abs(e[::2] - e[1::2])) < 1e-9, "all levels come in pairs")
check(np.min(np.diff(e[::2])) > 1e-3, "and nothing else is degenerate")
f = kramers(5, 3, 0.1)
check(np.min(f[1::2] - f[::2]) > 1e-3, "a magnetic field splits every pair")
```

**Line by line.**

- Spin–orbit coupling is $\ii\times$(real antisymmetric)$\otimes\sigma$: Hermitian and time-reversal symmetric.
:::

:::quiz single
An ion with 5 electrons on a site of low symmetry, no magnetic field. Its levels are
- [x] at least doubly degenerate
- [ ] triple
- [ ] only double if the site is cubic
- [ ] all single
> Odd number of electrons: Kramers.
:::

## 11.5 Finite groups

A crystal site has a finite symmetry group. Its representations tell how an atomic level splits: five d orbitals in a cubic field become $t_{2g}$ (3) and $e_g$ (2). The number of states in each representation follows from characters: $n_\alpha=\frac1{|G|}\sum_g\chi_\alpha(g)^*\chi(g)$. For a rotation by $\phi$, $\chi_l(\phi)=\frac{\sin(l+\frac12)\phi}{\sin\frac\phi2}$.

:::quiz multi
Which statements are right?
- [x] Time reversal is antiunitary
- [x] A conserved quantity commutes with $H$
- [x] Strain that lowers the symmetry can split levels
- [ ] Every degeneracy is due to a known symmetry
> Accidental degeneracies exist, but they need fine tuning.
:::

## This module on one page

- $[H,U]=0$; $U=\ee^{-\ii\theta G/\hbar}$; $G$ conserved.
- Parity: $\bra m\mathbf r\ket n\ne0$ only between opposite parities.
- Non-commuting symmetries → degeneracy.
- $\Theta^2=-1$ → Kramers pairs.
- Characters count how multiplets split.

| Common mistake | Better |
|---|---|
| $\Theta$ is linear | $\Theta c\ket\psi=c^*\Theta\ket\psi$ |
| Electric fields split Kramers pairs | Never; only broken time reversal does |

## Challenge questions

**1.** How does a p level split in a tetragonal field, and a d level in a cubic one?

:::answer
p: $z$ alone and $(x,y)$ as a pair. d: $\chi_2$ for the cubic rotations is 5, −1 (120°), 1 (180° about axes), −1 (90°), 1 (180° diagonal). It contains $E$ and $T_2$ once each: 2 + 3.
:::

**2.** Why is a permanent electric dipole moment of the electron so interesting?

:::answer
It must point along the spin. Under time reversal the spin flips and the dipole doesn't, so it would violate time reversal. Present limit: about $4\times10^{-30}$ e cm.
:::

## Plan your project: let symmetry do the work

For a particle on an $L\times L$ grid with a square-symmetric potential, find which of the eight symmetry operations commute with $H$, build projectors onto the five representations of $C_{4v}$, split $H$ into blocks and predict all degeneracies. Then add a term $xy$ and see what's left.

**Plan before you code.** Permutation matrices for the operations, character table of $C_{4v}$, $P_\alpha=\frac{d_\alpha}{8}\sum_g\chi_\alpha(g)R_g$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

L = 15; c = np.arange(L) - L // 2
X, Y = [m.ravel() for m in np.meshgrid(c, c, indexing="ij")]
idx = {(a, b): i for i, (a, b) in enumerate(zip(X, Y))}
def perm(f):
    R = np.zeros((L * L, L * L)); R[[idx[f(a, b)] for a, b in zip(X, Y)], np.arange(L * L)] = 1; return R
ops = {"E": [lambda a, b: (a, b)], "C2": [lambda a, b: (-a, -b)], "C4": [lambda a, b: (-b, a), lambda a, b: (b, -a)],
       "m(axes)": [lambda a, b: (-a, b), lambda a, b: (a, -b)], "m(diag)": [lambda a, b: (b, a), lambda a, b: (-b, -a)]}
R = {k: [perm(f) for f in v] for k, v in ops.items()}
chi = {"A1": (1, 1, 1, 1, 1), "A2": (1, 1, 1, -1, -1), "B1": (1, 1, -1, 1, -1), "B2": (1, 1, -1, -1, 1), "E": (2, -2, 0, 0, 0)}

d = abs(X[:, None] - X) + abs(Y[:, None] - Y)
def ham(extra=0.0):
    return np.where(d == 1, -1.0, 0) + np.diag(4 + 0.03 * (X**2 + Y**2) + 0.0008 * (X**4 + Y**4 - 3 * X**2 * Y**2) * 0.5 + extra * X * Y)

for extra in (0.0, 0.01):
    H = ham(extra)
    good = [k for k in R if all(abs(H @ r - r @ H).max() < 1e-12 for r in R[k])]
    print(f"\nterm {extra} x y: symmetries that commute with H: {', '.join(good)}")
    print("lowest levels:", np.round(np.linalg.eigvalsh(H)[:10], 4))
H = ham()
print("\nblocks of the symmetric Hamiltonian")
total = 0
for name, ch in chi.items():
    P = ch[0] / 8 * sum(x * sum(R[k]) for x, k in zip(ch, R))
    w, v = np.linalg.eigh(P); B = v[:, w > 0.5]
    e = np.linalg.eigvalsh(B.T @ H @ B); total += B.shape[1]
    print(f"   {name}: size {B.shape[1]:3d}, dimension {ch[0]},  lowest levels {np.round(e[:4], 4)}")
print("sum of block sizes:", total, "=", L * L)
mix = lambda n1, n2, op: None
w, v = np.linalg.eigh(H)
print("dipole element <0|x|n> for n = 1 ... 8:", np.round(np.sqrt(sum((v[:, 0] @ (q[:, None] * v[:, 1:9])) ** 2 for q in (X, Y))), 3))
```

The program prints:

```text

term 0.0 x y: symmetries that commute with H: E, C2, C4, m(axes), m(diag)
lowest levels: [0.3514 0.7047 0.7047 1.0267 1.0556 1.0949 1.3581 1.3581 1.4675 1.4675]

term 0.01 x y: symmetries that commute with H: E, C2, m(diag)
lowest levels: [0.3502 0.6727 0.7321 0.9755 1.0922 1.0992 1.2637 1.4172 1.4619 1.4908]

blocks of the symmetric Hamiltonian
   A1: size  36, dimension 1,  lowest levels [0.3514 1.0556 1.6654 1.8657]
   A2: size  21, dimension 1,  lowest levels [1.7841 2.4793 3.1282 3.3366]
   B1: size  28, dimension 1,  lowest levels [1.0949 1.8443 2.4653 2.649 ]
   B2: size  28, dimension 1,  lowest levels [1.0267 1.6695 2.269  2.5566]
   E: size 112, dimension 2,  lowest levels [0.7047 0.7047 1.3581 1.3581]
sum of block sizes: 225 = 225
dipole element <0|x|n> for n = 1 ... 8: [1.641 1.641 0.    0.    0.    0.011 0.011 0.053]
```

**Line by line.**

- Each operation is a permutation of grid points. Checking a commutator is a matrix product.
- The projector formula needs only the character table, five rows of small integers.
- Pairs of equal levels all belong to the two-dimensional representation E. All others are single. That was predicted before diagonalising.
- The term $xy$ destroys the 90° rotation and the axis mirrors. The pairs split.
- From the ground state (A1) light polarised in the plane reaches only E states: all other dipole elements vanish. That's a selection rule at work.
:::

**Going further.** Include spin and the double group.

## The research frontier

Topological insulators are protected by time reversal with $\Theta^2=-1$. Altermagnets, a class of magnets identified in the 2020s, have spin splitting without net magnetisation because a rotation, not a translation or inversion, connects the two sublattices.

**Read next.** Module 12: rotations in detail.

## Sixteen books, one chapter

:::merge
all: Symmetry operators that commute with H give conserved quantities, multiplets and selection rules.
griffiths 6:11.1,11.2,11.3 | devotes a new chapter of the third edition to it.
sakurai 4:11.2,11.4 | is the standard reference for parity and time reversal, with lattice translations.
shankar 11:11.1,11.2,11.4 | connects classical and quantum symmetries.
landau 2:11.1; 3:11.3; 12:11.5 | contains a complete short course on point groups.
ballentine 3:11.1; 13:11.2,11.4 | derives operators from the Galilei group and explains antiunitarity.
weinberg 3:11.1 | puts symmetry at the centre of the theory.
feynman 17:11.1,11.2 | explains conservation laws in plain words.
messiah 15:11.1,11.4 | treats invariance and time reversal in depth.
merzbacher 17:11.1,11.2,11.4 | combines rotations with other symmetry operations.
gottfried 7:11.1,11.2,11.4 | has a long chapter on symmetries.
differ: Active transformations (move the state) or passive (move the axes): the sign of θ changes.
:::

**Further reading on this topic**

:::books
sakurai | Chapter 4 | Discrete symmetries
landau | Chapter XII | Group theory in fifty pages
:::
