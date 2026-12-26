---
title: "Second Quantisation and Pairing"
part: Part V · Many Particles
focus: ★★ Important
time: 6 h
summary: The language for many particles. Fock space; creation and annihilation operators and their rules; one- and two-body operators; Wick contractions and Hartree–Fock again; correlation functions; weakly interacting bosons and Bogoliubov's sound; pairing and the BCS state. Project - exact diagonalisation of pairing and Hubbard models.
tag: Count how many particles are in each state. Let operators add and remove them.
first: 1,2,3
---

Wave functions of $10^{23}$ particles are unusable. Second quantisation replaces "which particle is where" by "how many are in each state", and builds the symmetry in from the start.

:::start
plain: A hotel doesn't track which atom of a guest is where. It keeps a list of rooms and how many guests are in each. Check-in and check-out change the list. For fermions each room holds one.
can: write any Hamiltonian with creation operators
can: evaluate averages with contractions
can: explain Bogoliubov and BCS
words: Fock space, creation operator, annihilation operator, anticommutator, number operator, field operator, Wick's theorem, Bogoliubov transformation, Cooper pair, BCS theory, Hubbard model
:::

## 26.1 Operators

Bosons: $[a_i,a_j^\dagger]=\delta_{ij}$. Fermions: $\{c_i,c_j^\dagger\}=\delta_{ij}$, $\{c_i,c_j\}=0$, so $(c_i^\dagger)^2=0$: Pauli built in. $n_i=c_i^\dagger c_i$. Any state is made from the vacuum: $c_1^\dagger c_3^\dagger\ket0$; the order gives the sign.

**Field operator** $\psi(\mathbf r)=\sum_i\phi_i(\mathbf r)c_i$ removes a particle at $\mathbf r$. The Hamiltonian:

$$H=\int\psi^\dagger\left(-\frac{\hbar^2\nabla^2}{2m}+V\right)\psi+\frac12\iint\psi^\dagger(\mathbf r)\psi^\dagger(\mathbf r')\,v(\mathbf r-\mathbf r')\,\psi(\mathbf r')\psi(\mathbf r)=\sum t_{ij}c_i^\dagger c_j+\frac12\sum v_{ijkl}c_i^\dagger c_j^\dagger c_lc_k .$$

It looks like one-particle quantum mechanics with ψ an operator, hence the odd name.

:::exercise Fermions on a computer
Represent states of $n$ levels by the bits of an integer. Write `c_op(i, n)`: the matrix of $c_i$ with sign $(-1)^{\text{number of occupied levels below }i}$.

```python starter
import numpy as np

def c_op(i, n):
    M = np.zeros((2**n, 2**n))
    for s in range(2**n):
        if s >> i & 1: M[s ^ (1 << i), s] = 1
    return M
```

```python solution
import numpy as np

def c_op(i, n):
    M = np.zeros((2**n, 2**n))
    for s in range(2**n):
        if s >> i & 1: M[s ^ (1 << i), s] = (-1) ** bin(s & ((1 << i) - 1)).count("1")
    return M
```

```python tests
import numpy as np
c = [c_op(i, 4) for i in range(4)]
ac = lambda A, B: A @ B + B @ A
check(all(np.allclose(ac(c[i], c[j].T), (i == j) * np.eye(16)) for i in range(4) for j in range(4)), "{c_i, c_j+} = delta_ij")
check(all(np.allclose(ac(c[i], c[j]), 0) for i in range(4) for j in range(4)), "{c_i, c_j} = 0")
```

**Line by line.**

- The sign string is what makes operators of different levels anticommute. It's called the Jordan–Wigner transformation.
:::

:::quiz single
What is c†c† for the same state?
- [ ] 1
- [ ] c†
- [ ] 2c†
- [x] 0
> You can't put two fermions into one state.
:::

## 26.2 Averages

For any state that is a single determinant (or a thermal state of free particles) products of operators split into pairs, **Wick's theorem**:

$$\expval{c_1^\dagger c_2^\dagger c_3c_4}=\expval{c_1^\dagger c_4}\expval{c_2^\dagger c_3}-\expval{c_1^\dagger c_3}\expval{c_2^\dagger c_4}.$$

The interaction energy is then "direct minus exchange": Hartree–Fock in one line. Minimising gives the mean-field equations of module 24. What's left out is called correlation. Going further systematically needs Green's functions and diagrams: see the companion course on many-body theory.

:::quiz single
In a state with a fixed number of particles, $\expval{c_i}$ equals
- [x] 0
- [ ] $\sqrt n$
- [ ] 1
- [ ] $n_i$
> $c_i$ changes the number, so bra and ket don't match. A non-zero value signals a coherent state (laser, superconductor in the usual description).
:::

## 26.3 Bogoliubov's bosons

Almost all atoms are in $k=0$. Keep terms with two such: $H=\sum_k(\epsilon_k+gn)a_k^\dagger a_k+\frac{gn}2(a_ka_{-k}+h.c.)$. New operators $\alpha_k=u_ka_k+v_ka_{-k}^\dagger$ make it diagonal:

$$E_k=\sqrt{\epsilon_k(\epsilon_k+2gn)},\qquad\epsilon_k=\frac{\hbar^2k^2}{2m}.$$

Small $k$: **sound**, $E=\hbar ck$, $c=\sqrt{gn/m}$. So the gas is **superfluid**: an object slower than $c$ can't create excitations (Landau's criterion).

:::widget bcs
:::

:::exercise Diagonalise a quadratic Hamiltonian
For bosons the right matrix is $\begin{pmatrix}A&B\\-B&-A\end{pmatrix}$, for fermions $\begin{pmatrix}A&B\\B&-A\end{pmatrix}$. Write `bose(eps, gn)` and `fermi(xi, delta)` returning the positive eigenvalue.

```python starter
import numpy as np

def bose(eps, gn):
    return eps + gn

def fermi(xi, delta):
    return abs(xi)
```

```python solution
import numpy as np

def bose(eps, gn):
    A, B = eps + gn, gn
    return max(np.linalg.eigvals(np.array([[A, B], [-B, -A]])).real)

def fermi(xi, delta):
    return max(np.linalg.eigvalsh(np.array([[xi, delta], [delta, -xi]])))
```

```python tests
import numpy as np
check_close(bose(0.5, 1.0), np.sqrt(0.5 * 2.5), "Bogoliubov")
check_close(bose(1e-4, 1.0) / bose(4e-4, 1.0), 0.5, "linear in k: sound", tol=1e-3)
check_close(fermi(0.0, 0.3), 0.3, "fermions: a gap")
```

**Line by line.**

- The minus sign for bosons comes from commutators. Forgetting it gives wrong frequencies.
:::

## 26.4 Pairing: BCS

Fermions with a weak attraction near the Fermi surface form **Cooper pairs** $(\mathbf k\uparrow,-\mathbf k\downarrow)$. The state

$$\ket{\text{BCS}}=\prod_k(u_k+v_kc_{k\uparrow}^\dagger c_{-k\downarrow}^\dagger)\ket0,\qquad v_k^2=\frac12\left(1-\frac{\xi_k}{E_k}\right),\quad E_k=\sqrt{\xi_k^2+\Delta^2}$$

has a gap Δ given by $1=\frac{g}{2}\sum_k\frac1{E_k}$. For weak coupling $\Delta=2\hbar\omega_D\,\ee^{-1/gN(0)}$: not expandable in $g$, so perturbation theory never finds it. $\frac{2\Delta}{k_BT_c}=3.53$. Pairing also explains nuclei (module 37) and superfluid ³He.

:::quiz single
Without the Fermi sea, a very weak attraction in three dimensions
- [ ] makes a crystal
- [ ] binds three
- [x] doesn't bind two electrons
- [ ] always binds them
> A shallow 3D well has no bound state. The sea changes that.
:::

## 26.5 Lattice models

**Hubbard**: $H=-t\sum c_{i\sigma}^\dagger c_{j\sigma}+U\sum n_{i\uparrow}n_{i\downarrow}$. Two terms, one of the great open problems. Metal for small $U$, Mott insulator and antiferromagnet for large $U$ at half filling.

:::quiz multi
Which statements are right?
- [x] The BCS gap can't be written as a power series in the coupling
- [x] A Bogoliubov quasi-particle in a superconductor has no definite charge
- [ ] An ideal Bose gas is superfluid by Landau's criterion
- [x] $c_i^\dagger c_j^\dagger=-c_j^\dagger c_i^\dagger$
> For the ideal gas $E_k\propto k^2$: the critical velocity is zero.
:::

## This module on one page

- $[a,a^\dagger]=1$, $\{c,c^\dagger\}=1$.
- $H=\sum t_{ij}c_i^\dagger c_j+\frac12\sum v\,c^\dagger c^\dagger cc$.
- Wick: sum over pairings with signs.
- Bogoliubov $\sqrt{\epsilon(\epsilon+2gn)}$; BCS $\sqrt{\xi^2+\Delta^2}$.

| Common mistake | Better |
|---|---|
| Order $c_kc_l$ vs $c_lc_k$ in $v$ | $c_i^\dagger c_j^\dagger c_lc_k$ |
| "Second" quantisation quantises again | Only a new notation |

## Challenge questions

**1.** Show Cooper's result: two electrons above a filled sea bind for any attraction.

:::answer
$1=g\sum_{\xi>0}\frac{1}{2\xi+E_b}=\frac{gN}{2}\ln\frac{2\omega_D+E_b}{E_b}$, so $E_b\approx2\omega_D\ee^{-2/gN}$. The sea makes the density of states finite at the edge, as in a two-dimensional problem, where any well binds.
:::

**2.** How does the number of particles fluctuate in the BCS state?

:::answer
$(\Delta N)^2=4\sum u_k^2v_k^2\sim N(0)\Delta$, proportional to the volume, so $\frac{\Delta N}{N}\propto N^{-1/2}$. The state with fixed $N$ is obtained by averaging over the phase.
:::

## Plan your project: exact against mean field

Exact diagonalisation: (a) the pairing Hamiltonian with 10 levels and 10 particles against BCS, (b) a six-site Hubbard ring: energy, double occupation and spin correlations against $U$, with Hartree–Fock for comparison.

**Plan before you code.** (a) only pairs move: states are subsets of levels. (b) separate up and down, use bit patterns and Kronecker products.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from itertools import combinations

L, P = 10, 5                                                  # ten equally spaced levels, five pairs
lev = np.arange(L) - (L - 1) / 2.0
S = list(combinations(range(L), P)); ix = {s: i for i, s in enumerate(S)}
def pairing(g):
    H = np.zeros((len(S), len(S)))
    for s, i in ix.items():
        H[i, i] = 2 * sum(lev[k] for k in s) - g * P
        for k in s:
            for q in range(L):
                if q not in s: H[ix[tuple(sorted(set(s) - {k} | {q}))], i] -= g
    e, v = np.linalg.eigh(H)
    occ = [sum(v[i, 0] ** 2 for s, i in ix.items() if k in s) for k in range(L)]
    return e[0], np.array(occ)
def bcs(g):
    d = 0.0 if g * np.sum(0.5 / abs(lev)) < 1 else 1.0
    for _ in range(4000):
        if d: d = d * g * np.sum(0.5 / np.sqrt(lev**2 + d * d))
    E = np.sqrt(lev**2 + d * d); v2 = 0.5 * (1 - lev / E)
    return 2 * np.sum(lev * v2) - d * d / g * (d > 0) - g * np.sum(v2**2), v2, d
E0 = 2 * lev[:P].sum()
print("pairing: energy gained by correlations (level spacing = 1)\n    g     exact    BCS     gap    occupation just above the Fermi level: exact, BCS")
for g in (0.2, 0.35, 0.6, 1.0):
    a, o = pairing(g); b, v, d = bcs(g)
    print(f"  {g:4.2f}   {E0-g*P-a:6.3f}  {E0-g*P-b:6.3f}   {d:5.2f}            {o[P]:.3f}  {v[P]:.3f}")

N = 6
up = [s for s in range(2**N) if bin(s).count("1") == N // 2]; pos = {s: i for i, s in enumerate(up)}
K = np.zeros((len(up), len(up)))
for s in up:
    for i in range(N):
        j = (i + 1) % N
        for a, b in ((i, j), (j, i)):
            if s >> a & 1 and not s >> b & 1:
                t = s ^ (1 << a) ^ (1 << b); lo, hi = min(a, b), max(a, b)
                sg = (-1) ** bin(s & (((1 << hi) - 1) ^ ((1 << (lo + 1)) - 1))).count("1")
                K[pos[t], pos[s]] -= sg
n = np.array([[s >> i & 1 for i in range(N)] for s in up], float); D = n @ n.T; I = np.eye(len(up)); K2 = np.kron(K, I) + np.kron(I, K)
nu, nd = np.repeat(n, len(up), 0), np.tile(n, (len(up), 1)); sz = (nu - nd) / 2
print("\nHubbard ring, 6 sites, half filled\n    U     E/N exact   E/N unpolarised HF   double occupancy   <Sz Sz> neighbours   <Sz Sz> opposite")
for U in (0, 2, 4, 8, 16):
    e, v = np.linalg.eigh(K2 + np.diag(U * D.ravel())); p = v[:, 0] ** 2
    print(f"  {U:4d}    {e[0]/N:8.4f}        {-4*2/N + U/4:8.4f}             {np.sum(p*D.ravel())/N:.4f}             {np.sum(p*sz[:,0]*sz[:,1]):+.4f}            {np.sum(p*sz[:,0]*sz[:,3]):+.4f}")
J = 4 / 16
print(f"  large U: Heisenberg model predicts E/N = J (e - 1/4) = {J*(-0.467129-0.25):.4f} for U = 16")
```

The program prints:

```text
pairing: energy gained by correlations (level spacing = 1)
    g     exact    BCS     gap    occupation just above the Fermi level: exact, BCS
  0.20    0.167   0.000    0.00            0.025  0.000
  0.35    0.638  -0.043    0.56            0.104  0.165
  0.60    2.559   1.067    1.96            0.299  0.376
  1.00    8.463   5.918    4.26            0.424  0.442

Hubbard ring, 6 sites, half filled
    U     E/N exact   E/N unpolarised HF   double occupancy   <Sz Sz> neighbours   <Sz Sz> opposite
     0     -1.3333         -1.3333             0.2500             -0.0556            -0.0139
     2     -0.9016         -0.8333             0.1808             -0.0800            -0.0271
     4     -0.6115         -0.3333             0.1111             -0.1089            -0.0469
     8     -0.3414          0.6667             0.0391             -0.1395            -0.0678
    16     -0.1767          2.6667             0.0108             -0.1513            -0.0748
  large U: Heisenberg model predicts E/N = J (e - 1/4) = -0.1793 for U = 16
```

**Line by line.**

- In (a) BCS finds no pairing below a critical $g$, although the exact ground state always gains energy. In small systems, such as nuclei and tiny grains, fluctuations matter. Just above that point the BCS gain is even slightly negative, because the gap equation leaves out the small term $g\sum v^4$. For stronger pairing BCS finds most of the energy, and its occupations are right within a few per cent.
- The sign `sg` in (b) counts electrons passed over: anticommutation again.
- Hartree–Fock without polarisation can't avoid double occupation, so its energy rises linearly. The exact state avoids it and builds antiferromagnetic correlations: neighbours opposite, with alternating sign.
- At large $U$ the energy approaches that of the Heisenberg model with $J=\frac{4t^2}U$ from module 16.
:::

**Going further.** Compute the energy to add and remove an electron: the Mott gap.

## The research frontier

Quantum gas microscopes realise the Hubbard model atom by atom. The best numerical methods agreed only recently that stripes compete with superconductivity in it.

**Read next.** Part VI: solids.

## Sixteen books, one chapter

:::merge
all: Creation and annihilation operators encode symmetry, and quadratic Hamiltonians are solved by a change of operators.
griffiths 5:26.1 | stays with wave functions; this module goes beyond it.
sakurai 7:26.1,26.2,26.4 | introduces it with the electron gas in the later editions.
mahan 9:26.1,26.3 | applies it to electron gas and Bose condensation, by the author of the standard many-body book.
cohen 15:26.1; 16:26.1,26.2; 17:26.3,26.4 | devotes most of volume III to it.
ballentine 18:26.1,26.2,26.4 | covers Hartree–Fock and BCS in one chapter.
merzbacher 21:26.1; 22:26.2 | builds identical particles directly on it.
messiah 14:26.1 | remains with symmetrised wave functions.
ashcroft 32:26.5 | uses the two-electron system and Hubbard model for magnetism.
differ: Factor ½ and operator order in the interaction.
:::

**Further reading on this topic**

:::books
cohen | Volume III, chapters XV to XVII | A detailed course
ballentine | Chapter 18 | Short and clear
:::
