---
title: "The Mathematics: Vectors, Operators, Dirac Notation"
part: Part I · Foundations
focus: ★★★ Core
time: 7 h
summary: Linear algebra as quantum mechanics needs it. Complex vectors, kets and bras; inner products and orthonormal bases; operators as matrices; Hermitian and unitary operators; eigenvalues and the spectral theorem; commutators and shared eigenvectors; projectors and functions of operators; and continuous bases with delta functions. Project - an algebra toolbox that proves theorems by experiment.
tag: States are vectors, measurable quantities are Hermitian operators, and changing the point of view is a rotation.
first: 1,2,3,4
---

Quantum mechanics is linear algebra with complex numbers. If you know what a matrix does to a vector, you know most of it already. This module sets up the language, and Dirac's notation in which most of the sixteen books are written.

:::start
plain: An arrow on paper exists before you draw axes. With one set of axes it's described by the numbers 3 and 4, with another by 5 and 0. A quantum state is such an arrow, in a space with complex numbers. A measurement picks the axes.
can: compute with kets, bras and matrices
can: find eigenvalues and use them
can: tell which quantities can be known together
words: ket, bra, inner product, Hermitian operator, unitary operator, eigenvalue, eigenvector, commutator, projector, completeness relation, delta function
:::

## 2.1 Kets and bras

A **ket** $\ket\psi$ is a vector. In an orthonormal basis $\ket{1},\ket2,\dots$ it's a column of complex numbers $c_n$. The **bra** $\bra\psi$ is the row of complex conjugates. Together they make the **inner product**

$$\braket{\phi}{\psi}=\sum_nd_n^*c_n,\qquad\braket\phi\psi=\braket\psi\phi^*,\qquad\braket\psi\psi\ge0 .$$

$\braket nm=\delta_{nm}$ for an orthonormal basis, so the components are $c_n=\braket n\psi$, and

$$\ket\psi=\sum_n\ket n\braket n\psi\quad\Rightarrow\quad\boxed{\sum_n\ket n\bra n=1}$$

the **completeness relation**. Insert it wherever you need a basis. Half of all derivations are this one trick.

Schwarz: $|\braket\phi\psi|^2\le\braket\phi\phi\braket\psi\psi$.

## 2.2 Operators

An operator $A$ turns kets into kets, linearly. Its matrix is $A_{mn}=\bra mA\ket n$. The **adjoint** $A^\dagger$ is the conjugate transpose, and $(AB)^\dagger=B^\dagger A^\dagger$.

| Kind | Definition | Role |
|---|---|---|
| Hermitian | $A^\dagger=A$ | measurable quantity |
| Unitary | $U^\dagger U=1$ | change of basis, time evolution, symmetry |
| Projector | $P^2=P=P^\dagger$ | "is the state in this subspace?" |

A unitary operator preserves all inner products, as a rotation preserves angles.

:::widget matvec
:::

:::quiz single
$A$ and $B$ are Hermitian. Which product is always Hermitian?
- [x] $AB+BA$
- [ ] $AB-BA$
- [ ] $\ii AB$
- [ ] $AB$
> $(AB)^\dagger=BA$. The sum of both orders is symmetric. The commutator is anti-Hermitian, so $\ii[A,B]$ is Hermitian.
:::

## 2.3 Eigenvalues

$A\ket a=a\ket a$. For Hermitian $A$:

- all eigenvalues are **real**,
- eigenvectors with different eigenvalues are **orthogonal**,
- the eigenvectors form a basis: $A=\sum_aa\ket a\bra a$ (spectral theorem).

Then functions are easy: $f(A)=\sum_af(a)\ket a\bra a$. For example $\ee^{-\ii Ht}$ is unitary for Hermitian $H$.

For a $2\times2$ matrix $\begin{pmatrix}a&c\\c^*&b\end{pmatrix}$ remember

$$E_\pm=\frac{a+b}2\pm\sqrt{\left(\frac{a-b}2\right)^2+|c|^2}.$$

:::exercise Functions of a matrix
Write `func(A, f)` for a Hermitian matrix using the spectral theorem, and `two_level(a, b, c)` with the formula above (lower value first).

```python starter
import numpy as np

def func(A, f):
    return f(A)

def two_level(a, b, c):
    return a, b
```

```python solution
import numpy as np

def func(A, f):
    e, v = np.linalg.eigh(A)
    return (v * f(e)) @ v.conj().T

def two_level(a, b, c):
    m, r = (a + b) / 2, np.hypot((a - b) / 2, abs(c))
    return m - r, m + r
```

```python tests
import numpy as np
rng = np.random.default_rng(0)
A = rng.normal(size=(4, 4)) + 1j * rng.normal(size=(4, 4)); A = A + A.conj().T
s = func(A @ A, np.sqrt)
check(np.allclose(s @ s, A @ A), "the square root squares back")
U = func(A, lambda e: np.exp(-0.3j * e))
check(np.allclose(U.conj().T @ U, np.eye(4)), "exp(-iAt) is unitary")
check_close(two_level(1.0, 2.0, 0.5j), np.linalg.eigvalsh([[1, 0.5j], [-0.5j, 2]]), "the two-level formula")
```

**Line by line.**

- `f(A)` in NumPy acts on each element. That is *not* the function of the operator.
- `v * f(e)` multiplies column $a$ by $f(a)$.
:::

:::quiz single
A 2 × 2 Hermitian matrix has trace 5 and determinant 6. Its eigenvalues are
- [x] 2 and 3
- [ ] 1 and 6
- [ ] 5 and 6
- [ ] −2 and −3
> The trace is their sum, the determinant their product, in any basis.
:::

## 2.4 Commutators

$[A,B]=AB-BA$. If it's zero, $A$ and $B$ have a **common** set of eigenvectors, so both quantities can have definite values. If not, they can't in general. Useful:

$$[A,BC]=[A,B]C+B[A,C],\qquad\ee^{A}B\ee^{-A}=B+[A,B]+\tfrac1{2!}[A,[A,B]]+\cdots$$

and $\ee^A\ee^B=\ee^{A+B+\frac12[A,B]}$ if $[A,B]$ commutes with both.

If an eigenvalue is degenerate, one operator doesn't fix the vector. Add commuting operators until each state has a unique set of labels: a **complete set of commuting observables**. For hydrogen: $H,L^2,L_z,S_z$.

:::quiz multi
Which pairs of operators can have common eigenvectors for all states of a basis?
- [ ] x and p_x
- [x] L² and L_z
- [x] H and parity in a symmetric well
- [x] x and y
> Commuting operators share a basis. x and p_x don't commute.
:::

## 2.5 Continuous bases

Position has a continuum of values. Sums become integrals, $\delta_{nm}$ becomes Dirac's $\delta$:

$$\braket x{x'}=\delta(x-x'),\qquad\int\dd x\,\ket x\bra x=1,\qquad\psi(x)=\braket x\psi .$$

So the wave function is the list of components of $\ket\psi$ along the position basis. The momentum basis has $\braket xp=\frac{1}{\sqrt{2\pi\hbar}}\ee^{\ii px/\hbar}$, and $\braket p\psi$ is the Fourier transform. $\hat p$ acts on wave functions as $-\ii\hbar\frac{\dd}{\dd x}$, and

$$[\hat x,\hat p]=\ii\hbar .$$

$\ket x$ itself isn't a normalisable state. It's a limit, useful as long as it stands under an integral.

:::exercise The trace argument
No finite matrices satisfy $[X,P]=\ii\hbar$, since the trace of a commutator vanishes. Build the $N\times N$ matrices $X=\frac{a+a^\dagger}{\sqrt2}$, $P=\frac{a-a^\dagger}{\ii\sqrt2}$ with $a_{n-1,n}=\sqrt n$. Write `xp(N)` that returns $[X,P]$.

```python starter
import numpy as np

def xp(N):
    return 1j * np.eye(N)
```

```python solution
import numpy as np

def xp(N):
    a = np.diag(np.sqrt(np.arange(1, N)), 1)
    X, P = (a + a.T) / np.sqrt(2), (a - a.T) / (1j * np.sqrt(2))
    return X @ P - P @ X
```

```python tests
import numpy as np
C = xp(12)
check(np.allclose(C[:11, :11], 1j * np.eye(11)), "i on the diagonal, as it should be ...")
check_close(C[11, 11], -11j, "... except in the last corner")
check_close(np.trace(C), 0, "so that the trace vanishes", tol=1e-9)
```

**Line by line.**

- The corner element pays for all others. In the infinite space there is no corner.
- Such truncated matrices are used all the time in computing. Keep the state away from the edge.
:::

:::quiz multi
Which statements are right?
- [ ] $\ket\psi$ and $\braket x\psi$ are the same thing
- [x] A Hermitian matrix is made diagonal by a unitary one
- [x] $\sum_n\ket n\bra n=1$ holds in every orthonormal basis
- [x] The trace doesn't depend on the basis
> $\braket x\psi$ is one list of components, $\ket\psi$ the vector itself. Any other basis gives another list for the same state.
:::

## This module on one page

- $\braket\phi\psi=\sum d_n^*c_n$. Insert $1=\sum\ket n\bra n$.
- Hermitian: real eigenvalues, orthogonal eigenvectors, $A=\sum a\ket a\bra a$.
- Unitary: preserves inner products.
- Commuting operators share eigenvectors.
- $\psi(x)=\braket x\psi$, $[\hat x,\hat p]=\ii\hbar$.

| Common mistake | Better |
|---|---|
| Forgetting to conjugate the bra | `np.vdot(a, b)`, not `a @ b` |
| $\ee^{A+B}=\ee^A\ee^B$ | Only if $[A,B]=0$ |

## Challenge questions

**1.** Prove that eigenvalues of a Hermitian operator are real.

:::answer
$\bra aA\ket a=a\braket aa$. Its conjugate is $\bra aA^\dagger\ket a=\bra aA\ket a$. So $a=a^*$.
:::

**2.** Show that a matrix that commutes with all others is a multiple of 1.

:::answer
Take $E_{mn}=\ket m\bra n$. $AE_{mn}=E_{mn}A$ gives $\sum_kA_{km}\ket k\bra n=\sum_kA_{nk}\ket m\bra k$. Comparing: $A_{km}=0$ for $k\ne m$ and $A_{mm}=A_{nn}$. This is Schur's lemma in its simplest form.
:::

## Plan your project: theorems by experiment

Write functions that test, on random matrices, the spectral theorem, the shared basis of commuting operators (also when one is degenerate), the Baker–Campbell–Hausdorff formula and the Schwarz inequality.

**Plan before you code.** To get commuting matrices use the same eigenvectors with different eigenvalues. To diagonalise two together, diagonalise $A+\epsilon B$ with a random mixing.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
rng = np.random.default_rng(4)
dag = lambda M: M.conj().T
comm = lambda A, B: A @ B - B @ A

def hermitian(n):
    M = rng.normal(size=(n, n)) + 1j * rng.normal(size=(n, n))
    return (M + dag(M)) / 2

A = hermitian(6)
e, v = np.linalg.eigh(A)
print("spectral theorem, error:", f"{abs(A - sum(e[i] * np.outer(v[:, i], v[:, i].conj()) for i in range(6))).max():.1e}")
print("completeness, error:    ", f"{abs(sum(np.outer(v[:, i], v[:, i].conj()) for i in range(6)) - np.eye(6)).max():.1e}")

# two commuting matrices, the first with a degenerate eigenvalue
B1 = (v * np.array([1, 1, 1, 2, 2, 5.0])) @ dag(v)
B2 = (v * np.array([3, 4, 5, 3, 4, 3.0])) @ dag(v)
print("commutator:", f"{abs(comm(B1, B2)).max():.1e}")
w = np.linalg.eigh(B1)[1]                                 # eigenvectors of B1 alone
off = lambda M: abs(M - np.diag(np.diag(M))).max()
print("eigenvectors of B1 alone make B2 diagonal?   off-diagonal", round(off(dag(w) @ B2 @ w), 3))
w = np.linalg.eigh(B1 + 0.37 * B2)[1]                     # eigenvectors of a mixture
print("eigenvectors of a mixture:                   off-diagonal", f"{max(off(dag(w) @ B1 @ w), off(dag(w) @ B2 @ w)):.1e}")
print("labels:", sorted((round((dag(w) @ B1 @ w)[i, i].real), round((dag(w) @ B2 @ w)[i, i].real)) for i in range(6)))

def expm(M):                                              # power series with scaling
    k = 12; X = np.eye(len(M), dtype=complex); T = X.copy()
    for j in range(1, 20): T = T @ M / 2**k / j; X = X + T
    for _ in range(k): X = X @ X
    return X

X, Y = 1j * hermitian(4), 1j * hermitian(4)
print("\n eps    |e^X e^Y - e^(X+Y)|    with [X,Y]/2 added    with third order added")
for s in (0.2, 0.1, 0.05):
    x, y = s * X, s * Y; c = comm(x, y)
    P = expm(x) @ expm(y)
    third = (comm(x, c) - comm(y, c)) / 12
    print(f"{s:5.2f}      {abs(P-expm(x+y)).max():.2e}             {abs(P-expm(x+y+c/2)).max():.2e}              {abs(P-expm(x+y+c/2+third)).max():.2e}")

r = [abs(np.vdot(a, b)) ** 2 / (np.vdot(a, a) * np.vdot(b, b)).real for a, b in ((rng.normal(size=5) + 1j * rng.normal(size=5), rng.normal(size=5) + 1j * rng.normal(size=5)) for _ in range(10000))]
print("\nSchwarz: largest ratio in 10000 random pairs", round(max(r), 3), "(never above 1); mean", round(np.mean(r), 3), "= 1/5")
```

The program prints:

```text
spectral theorem, error: 1.6e-15
completeness, error:     5.5e-16
commutator: 7.2e-15
eigenvectors of B1 alone make B2 diagonal?   off-diagonal 0.937
eigenvectors of a mixture:                   off-diagonal 1.5e-14
labels: [(1, 3), (1, 4), (1, 5), (2, 3), (2, 4), (5, 3)]

 eps    |e^X e^Y - e^(X+Y)|    with [X,Y]/2 added    with third order added
 0.20      3.33e-02             3.90e-03              4.72e-04
 0.10      8.77e-03             4.87e-04              2.84e-05
 0.05      2.22e-03             6.02e-05              1.73e-06

Schwarz: largest ratio in 10000 random pairs 0.934 (never above 1); mean 0.2 = 1/5
```

**Line by line.**

- With a degenerate $B_1$ the computer returns *some* eigenvectors, which needn't fit $B_2$. A mixture of both operators picks the common ones.
- The pairs of eigenvalues label each state uniquely: a complete set of commuting observables.
- Halving `eps` divides the first error by 4, the second by 8, the third by 16. Each term of the formula removes one order. The splitting used in time evolution (module 8) rests on this.
- Two random vectors in five complex dimensions have a mean overlap of $\frac15$: a random direction shares itself equally among five axes.
:::

**Going further.** Generalise to a rectangular matrix: the singular value decomposition, which reappears as entanglement in module 36.

## The research frontier

Most quantum computing on classical machines is finding eigenvalues of huge sparse matrices. Today's records are states with more than $10^{12}$ components.

**Read next.** Module 3: the rules that connect vectors with experiments.

## Sixteen books, one chapter

:::merge
all: States live in a complex vector space, and observables are Hermitian operators with a complete set of eigenvectors.
griffiths 3:2.1,2.3,2.5 | introduces the formalism after wave mechanics, with examples in function space.
sakurai 1:2.1,2.2,2.3,2.5 | derives it from Stern–Gerlach experiments. A model of clarity.
shankar 1:2.1,2.2,2.3,2.4,2.5 | has the most patient mathematical introduction, 75 pages long.
cohen 2:2.1,2.2,2.3,2.4,2.5 | is the most complete reference for students.
ballentine 1:2.1,2.3,2.5 | is careful about infinite dimensions and rigged Hilbert space.
landau 1:2.2,2.4 | builds operators from the superposition principle in a few pages.
weinberg 3:2.1,2.2 | prefers plain vectors to Dirac's notation and says why.
feynman 20:2.2 | explains operators in words after having used them for 19 chapters.
dirac 2:2.2,2.3; 3:2.1,2.5 | is where bras and kets come from.
messiah 7:2.1,2.2,2.3 | presents the mathematical framework in full.
merzbacher 9:2.1,2.2; 10:2.3,2.4 | gives vector spaces after wave mechanics.
zettili 2:2.1,2.2,2.3,2.4,2.5 | has over fifty solved problems on operators.
gottfried 2:2.2,2.4 | sets up the formal framework compactly.
differ: Order of the inner product: mathematicians conjugate the second factor, physicists the first.
:::

**Further reading on this topic**

:::books
shankar | Chapter 1 | If linear algebra is new or rusty
sakurai | Chapter 1 | If you want physics at once
:::
