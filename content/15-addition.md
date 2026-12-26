---
title: "Adding Angular Momenta, Tensor Operators"
part: Part III · Symmetry and Spin
focus: ★★ Important
time: 6 h
summary: How spins and orbits combine. Singlet and triplet; total angular momentum and the triangle rule; Clebsch–Gordan coefficients; spin–orbit levels and term symbols; tensor operators and the Wigner–Eckart theorem; selection rules and g factors. Project - your own Clebsch–Gordan machine and Landé's g factor.
tag: Two spins make a triplet and a singlet. All coupling in atoms and nuclei repeats this step.
first: 1,2,3
---

Atoms contain many angular momenta. If interactions couple them, only the total is conserved. We need the change of basis from "each on its own" to "sum".

:::start
plain: Two arrows of length 1 can add to anything between 0 and 2. Quantum arrows add only to whole steps: 0, 1 or 2. And there's a fixed recipe that says how much of each combination is in each result.
can: list possible totals and write the states
can: use Clebsch–Gordan tables
can: apply the Wigner–Eckart theorem
words: singlet, triplet, total angular momentum, Clebsch–Gordan coefficient, spin–orbit coupling, tensor operator, Wigner–Eckart theorem, Landé g factor, term symbol
:::

## 15.1 Two spins

Four product states regroup under $\mathbf S=\mathbf S_1+\mathbf S_2$:

$$\ket{1,1}=\ket{\uparrow\uparrow},\quad\ket{1,0}=\tfrac1{\sqrt2}(\ket{\uparrow\downarrow}+\ket{\downarrow\uparrow}),\quad\ket{1,-1}=\ket{\downarrow\downarrow},\qquad\ket{0,0}=\tfrac1{\sqrt2}(\ket{\uparrow\downarrow}-\ket{\downarrow\uparrow}).$$

**Triplet** (symmetric) and **singlet** (antisymmetric). A coupling $J\,\mathbf S_1\cdot\mathbf S_2$ is diagonal here, since $\mathbf S_1\cdot\mathbf S_2=\frac12(S^2-S_1^2-S_2^2)$: $+\frac J4\hbar^2$ for the triplet, $-\frac{3J}4\hbar^2$ for the singlet. This trick is used everywhere.

:::quiz single
The energy of J S₁·S₂ for two spins ½ in the singlet is (ħ = 1)
- [ ] −J/2
- [x] −3J/4
- [ ] 0
- [ ] +J/4
> ½(0 − ¾ − ¾)J.
:::

## 15.2 The general rule

$$j=|j_1-j_2|,\dots,j_1+j_2,\qquad\ket{jm}=\sum_{m_1+m_2=m}\underbrace{\braket{j_1m_1j_2m_2}{jm}}_{\text{Clebsch–Gordan}}\ket{j_1m_1}\ket{j_2m_2}.$$

Count check: $\sum_j(2j+1)=(2j_1+1)(2j_2+1)$. To build them: start with the highest state, apply $J_-$, and take orthogonal combinations for the next lower $j$.

:::widget cgvector
:::

:::exercise Which totals?
Write `totals(j1, j2)` returning the list of allowed $j$, and `coupled_levels(j1, j2)`: the eigenvalues of $\mathbf J_1\cdot\mathbf J_2$ ($\hbar=1$) from matrices, rounded and without repetition.

```python starter
import numpy as np, qm

def totals(j1, j2):
    return [j1 + j2]

def coupled_levels(j1, j2):
    return [j1 * j2]
```

```python solution
import numpy as np, qm

def totals(j1, j2):
    return [abs(j1 - j2) + k for k in range(int(j1 + j2 - abs(j1 - j2)) + 1)]

def coupled_levels(j1, j2):
    H = sum(np.kron(a, b) for a, b in zip(qm.spin(j1), qm.spin(j2)))
    return sorted(set(np.round(np.linalg.eigvalsh(H), 9)))
```

```python tests
check(totals(2, 0.5) == [1.5, 2.5], "d electron with spin: 3/2 and 5/2")
check(sum(2 * j + 1 for j in totals(3, 2)) == 35, "the count of states is right")
for a, b in ((0.5, 0.5), (1, 0.5), (2, 1.5)):
    check_close(coupled_levels(a, b), [(j * (j + 1) - a * (a + 1) - b * (b + 1)) / 2 for j in totals(a, b)], f"{a} with {b}: levels follow j")
```

**Line by line.**

- One number, $j$, labels each level of the coupled system, although the matrix has $(2j_1+1)(2j_2+1)$ rows.
:::

:::quiz single
Two d electrons (l = 2 each). The possible total L are
- [ ] 2, 4
- [ ] 0, 2, 4
- [ ] 4 only
- [x] 0, 1, 2, 3, 4
> From ∣l₁ − l₂∣ to l₁ + l₂. Pauli's principle then links even L to singlets.
:::

## 15.3 Spin–orbit coupling and terms

$H_{SO}=\xi(r)\,\mathbf L\cdot\mathbf S$ splits a level into $j=l\pm\frac12$ with energies $\frac{\hbar^2\xi}2\left[l\text{ or }-(l+1)\right]$. In light atoms with several electrons: first add all $\mathbf l$ to $\mathbf L$ and all $\mathbf s$ to $\mathbf S$, then $\mathbf J=\mathbf L+\mathbf S$. **Term symbol** $^{2S+1}L_J$: sodium's yellow doublet is $3^2P_{3/2,1/2}\to3^2S_{1/2}$, 589.0 and 589.6 nm.

:::quiz single
In which combination do an electron with $l=1$ and its spin have $j=\frac12$, and how many states has it?
- [ ] Spin parallel; 4 states
- [ ] It doesn't exist
- [x] Spin mostly opposite to the orbit; 2 states
- [ ] Spin opposite; 4 states
> $p_{1/2}$ has 2, $p_{3/2}$ has 4: six in total, as many as $3\times2$.
:::

## 15.4 Tensor operators

Operators can also carry angular momentum. $\mathbf r$, $\mathbf p$ and $\mathbf S$ are vectors, rank $k=1$; the quadrupole has rank 2. **Wigner–Eckart theorem**:

$$\bra{\alpha'j'm'}T^{(k)}_q\ket{\alpha jm}=\braket{jm;kq}{j'm'}\;\langle\alpha'j'\Vert T^{(k)}\Vert\alpha j\rangle .$$

All dependence on directions sits in a Clebsch–Gordan coefficient. The physics is in *one* number. Consequences:

- **Selection rules**: $m'=m+q$, $|j-k|\le j'\le j+k$. For dipole light: $\Delta j=0,\pm1$ (not $0\to0$), $\Delta m=0,\pm1$.
- A state with $j<\frac k2$ has no moment of rank $k$. Spin ½ has no quadrupole.
- Within one $j$ all vectors are proportional to $\mathbf J$ (**projection theorem**).

## 15.5 Landé's g factor

The moment $\boldsymbol\mu=-\mu_B(\mathbf L+2\mathbf S)/\hbar$ isn't parallel to $\mathbf J$. Its projection gives

$$g_J=1+\frac{J(J+1)+S(S+1)-L(L+1)}{2J(J+1)}.$$

:::exercise Landé from matrices
Write `lande(L, S, J)` from the formula and `numeric(L, S, J)` from the state $\ket{J,m=J}$: $\expval{L_z+2S_z}/J$, built with `qm.cg`.

```python starter
import numpy as np, qm

def lande(L, S, J):
    return 1.0

def numeric(L, S, J):
    return 0.0
```

```python solution
import numpy as np, qm

def lande(L, S, J):
    return 1 + (J * (J + 1) + S * (S + 1) - L * (L + 1)) / (2 * J * (J + 1))

def numeric(L, S, J):
    s = 0.0
    for k in range(int(2 * S) + 1):
        ms = -S + k; ml = J - ms
        if abs(ml) <= L:
            s += qm.cg(L, ml, S, ms, J, J) ** 2 * (ml + 2 * ms)
    return s / J
```

```python tests
for t in ((1, 0.5, 0.5), (1, 0.5, 1.5), (2, 0.5, 2.5), (3, 1.5, 4.5), (2, 1, 1)):
    check_close(numeric(*t), lande(*t), f"L, S, J = {t}")
check_close(lande(1, 0.5, 0.5), 2 / 3, "p1/2: g = 2/3")
```

**Line by line.**

- Only $m_L+m_S=J$ contributes. The square of a coefficient is the probability of that combination.
:::

:::quiz multi
Which transitions can absorb one photon in the electric dipole approximation?
- [ ] $j=0\to j=0$
- [ ] $j=\frac12\to j=\frac52$
- [x] $j=2\to j=2$ with a change of parity
- [x] $j=\frac12\to j=\frac32$
> The photon brings one unit of angular momentum and odd parity.
:::

## This module on one page

- $j=|j_1-j_2|\dots j_1+j_2$.
- $\mathbf J_1\cdot\mathbf J_2=\frac12(J^2-J_1^2-J_2^2)$.
- Triplet symmetric, singlet antisymmetric.
- Wigner–Eckart: geometry × one reduced element.
- $g_J$ from the projection on $\mathbf J$.

| Common mistake | Better |
|---|---|
| Using $m_l,m_s$ with spin–orbit coupling | Use $j,m_j$ |
| $\ket{\uparrow\downarrow}$ has $S=0$ | It's half singlet, half triplet |

## Challenge questions

**1.** Three spins ½: which totals, and how often?

:::answer
$(0\oplus1)\otimes\frac12=\frac12\oplus\frac12\oplus\frac32$: spin ½ twice, 3/2 once. $2\cdot2+4=8$. The two doublets can encode a qubit that exchange coupling alone can control.
:::

**2.** Why do nuclei with spin 0 or ½ give sharp NMR lines?

:::answer
They have no electric quadrupole moment (rank 2 needs $j\ge1$), so electric field gradients can't act on them.
:::

## Plan your project: Clebsch–Gordan machine

Compute coupling coefficients by the ladder method in exact fractions, print the table for $1\otimes\frac12$, test unitarity and the Wigner–Eckart theorem for a dipole operator between hydrogen states, and derive the relative strengths of the sodium D lines' Zeeman components.

**Plan before you code.** Keep signed squares as `Fraction`. For exact ladder steps use diagonalisation as a check.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from fractions import Fraction as F
import qm

def cg_table(j1, j2):
    """All |j m> as vectors in the product basis, by lowering and orthogonalising. Returns {(j, m): vector}."""
    A, B = qm.spin(j1), qm.spin(j2); n1, n2 = len(A[0]), len(B[0])
    low = np.kron((A[0] - 1j * A[1]).real, np.eye(n2)) + np.kron(np.eye(n1), (B[0] - 1j * B[1]).real)
    m12 = [(j1 - a, j2 - b) for a in range(n1) for b in range(n2)]
    out, j = {}, j1 + j2
    while j >= abs(j1 - j2):
        idx = [i for i, (a, b) in enumerate(m12) if a + b == j]          # states with m = j
        have = [out[(J, j)] for J, m in out if m == j]
        v = np.zeros(n1 * n2); v[idx[0]] = 1.0                           # start with largest m1, make it orthogonal
        for h in have: v = v - (h @ v) * h
        v /= np.linalg.norm(v); v *= np.sign(v[idx[0]])
        m = j
        while m >= -j:
            out[(j, m)] = v
            if m > -j: v = low @ v / np.sqrt(j * (j + 1) - m * (m - 1))
            m -= 1
        j -= 1
    return m12, out

frac = lambda x: ("-" if x < -1e-12 else " ") + ("0" if abs(x) < 1e-12 else "sqrt(" + str(F(x * x).limit_denominator(200)) + ")")
m12, T = cg_table(1, 0.5)
print("1 x 1/2:  (m1, m2)      " + "  ".join(f"({a:+.0f},{b:+.1f})".center(12) for a, b in m12))
for (j, m), v in T.items(): print(f"   |{j}, {m:+.1f}>            " + "  ".join(frac(x).center(12) for x in v))
for a, b in ((1, 1), (2, 1.5), (3, 2)):
    M = np.array(list(cg_table(a, b)[1].values()))
    ref = np.array([[qm.cg(a, x, b, y, j, m) for x, y in cg_table(a, b)[0]] for j, m in cg_table(a, b)[1]])
    print(f"{a} x {b}: unitary to {abs(M @ M.T - np.eye(len(M))).max():.0e}, equal to Racah's formula to {abs(M - ref).max():.0e}")

# Wigner-Eckart: <l' m'| Y_1q |l m> computed by integration over angles, divided by the coupling coefficient
from math import factorial, pi
z, w = np.polynomial.legendre.leggauss(24)
def P(l, m):
    a = abs(m); p = (-1.0) ** a * np.prod(np.arange(2 * a - 1, 0, -2.0)) * (1 - z * z) ** (a / 2); q = z * (2 * a + 1) * p
    for k in range(a + 2, l + 1): p, q = q, ((2 * k - 1) * z * q - (k + a - 1) * p) / (k - a)
    f = (p if l == a else q) * np.sqrt((2 * l + 1) / 4 / pi * factorial(l - a) / factorial(l + a))
    return f if m >= 0 else (-1) ** a * f
print("\nreduced matrix elements <l'm'|Y_1q|lm> / <l m 1 q|l'm'> for l = 2 -> 3:")
r = [2 * pi * np.sum(w * P(3, m + q) * P(1, q) * P(2, m)) / qm.cg(2, m, 1, q, 3, m + q) for m in range(-2, 3) for q in (-1, 0, 1)]
print("   ", np.round(sorted(set(np.round(r, 8))), 6), "- one number for all 15 elements")

print("\nsodium in a weak field: components (shift in units of mu_B B, relative strength)")
for J, name in ((1.5, "D2, 589.0 nm"), (0.5, "D1, 589.6 nm")):
    g1, g0 = 1 + (J * (J + 1) + .75 - 2) / (2 * J * (J + 1)), 2.0
    lines = []
    for k in range(int(2 * J) + 1):
        for m0 in (0.5, -0.5):
            m = J - k; q = m - m0
            if abs(q) <= 1: lines.append((round(g1 * m - g0 * m0, 3), "pi" if q == 0 else "sigma", round(12 / (2 * J + 1) * (2 * J + 1) / 2 * qm.cg(0.5, m0, 1, q, J, m) ** 2, 2)))
    print("  ", name, " ".join(f"{s:+.2f}{p}[{a}]" for s, p, a in sorted(lines)))
```

The program prints:

```text
1 x 1/2:  (m1, m2)       (+1,+0.5)     (+1,-0.5)     (+0,+0.5)     (+0,-0.5)     (-1,+0.5)     (-1,-0.5)  
   |1.5, +1.5>               sqrt(1)          0             0             0             0             0     
   |1.5, +0.5>                  0         sqrt(1/3)     sqrt(2/3)         0             0             0     
   |1.5, -0.5>                  0             0             0         sqrt(2/3)     sqrt(1/3)         0     
   |1.5, -1.5>                  0             0             0             0             0          sqrt(1)  
   |0.5, +0.5>                  0         sqrt(2/3)    -sqrt(1/3)         0             0             0     
   |0.5, -0.5>                  0             0             0         sqrt(1/3)    -sqrt(2/3)         0     
1 x 1: unitary to 9e-16, equal to Racah's formula to 6e-16
2 x 1.5: unitary to 3e-15, equal to Racah's formula to 2e-15
3 x 2: unitary to 8e-15, equal to Racah's formula to 6e-15

reduced matrix elements <l'm'|Y_1q|lm> / <l m 1 q|l'm'> for l = 2 -> 3:
    [0.319865] - one number for all 15 elements

sodium in a weak field: components (shift in units of mu_B B, relative strength)
   D2, 589.0 nm -1.67sigma[2.0] -1.00sigma[6.0] -0.33pi[4.0] +0.33pi[4.0] +1.00sigma[6.0] +1.67sigma[2.0]
   D1, 589.6 nm -1.33sigma[4.0] -0.67pi[2.0] +0.67pi[2.0] +1.33sigma[4.0]
```

**Line by line.**

- `low` is $J_-$ in the product space. Everything follows from it and from orthogonality.
- Squares of the coefficients are fractions such as $\frac13$ and $\frac23$: tables print them with a root understood.
- Fifteen different integrals share one reduced element. That's the content of the Wigner–Eckart theorem.
- Without spin every line would split in three. With spin there are four and six components: the "anomalous" Zeeman effect that tormented physicists before 1925.
:::

**Going further.** Program 6j symbols and recouple three angular momenta.

## The research frontier

Spin–orbit torque memories and the search for spin–orbital liquids use coupled $j=\frac12$ states in heavy elements such as iridium.

**Read next.** Part IV: approximations.

## Sixteen books, one chapter

:::merge
all: Coupled angular momenta have fixed totals, and matrix elements of tensor operators factor into geometry and one number.
griffiths 4:15.1,15.2; 6:15.4 | introduces it with two spins and comes back to Wigner–Eckart.
sakurai 3:15.2,15.4 | is the classic for tensor operators.
mahan 4:15.1,15.2 | adds momenta with matrices.
shankar 15:15.1,15.2,15.4 | works through tables in detail.
cohen 10:15.1,15.2,15.4,15.5 | includes vector operators and Landé factors in complements.
landau 14:15.2,15.4 | develops 3j and 6j symbols.
ballentine 7:15.2,15.4 | treats tensor operators rigorously.
weinberg 4:15.2,15.4 | explains Clebsch–Gordan coefficients through examples from particles.
messiah 13:15.2,15.4 | contains the full algebra with tables.
merzbacher 17:15.2,15.4 | derives the theorem and applies it.
zettili 7:15.2,15.4 | is good for practice.
differ: Order of j₁ and j₂ changes the sign by (−1)^(j₁+j₂−j); reduced elements differ by √(2j+1).
:::

**Further reading on this topic**

:::books
sakurai | Chapter 3 | Theory
zettili | Chapter 7 | Solved problems
:::
