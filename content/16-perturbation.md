---
title: "Time-Independent Perturbation Theory"
part: Part IV · Approximations and Scattering
focus: ★★★ Core
time: 6 h
summary: Small changes, small corrections. First and second order without degeneracy; the degenerate case and the right basis; near-degeneracy and effective Hamiltonians; why the series usually diverges and is still useful; and polarisability. Project - a series to order 40, its failure, and its rescue.
tag: Start from a problem you can solve, and add the rest step by step.
first: 1,2,3
---

Hardly any real problem has an exact solution. Most are close to one that has.

:::start
plain: You know the exact weight of a loaded truck. Someone adds a box. You don't weigh the truck again, you add the box. If the box shifts the load a bit, that's a smaller second correction.
can: calculate first- and second-order shifts
can: handle degenerate levels
can: build an effective Hamiltonian
words: perturbation theory, first-order correction, second-order correction, degenerate perturbation theory, level repulsion, effective Hamiltonian, asymptotic series, polarisability
:::

## 16.1 Without degeneracy

$H=H_0+\lambda V$ with $H_0\ket n=E_n^{(0)}\ket n$. Expand in $\lambda$:

$$E_n=E_n^{(0)}+\lambda V_{nn}+\lambda^2\sum_{m\ne n}\frac{|V_{mn}|^2}{E_n^{(0)}-E_m^{(0)}}+\dots,\qquad\ket{\psi_n}=\ket n+\lambda\sum_{m\ne n}\frac{V_{mn}}{E_n^{(0)}-E_m^{(0)}}\ket m+\dots$$

- First order: the average of $V$ in the old state.
- Second order: levels **repel**. The ground state always goes *down* in second order.
- Condition: $|V_{mn}|\ll|E_n-E_m|$.

:::exercise Second order by summation
Write `second(H0diag, V, n)` returning first- and second-order corrections of level `n`.

```python starter
import numpy as np

def second(H0diag, V, n):
    return V[n, n], 0.0
```

```python solution
import numpy as np

def second(H0diag, V, n):
    m = np.arange(len(H0diag)) != n
    return V[n, n].real, np.sum(abs(V[m, n]) ** 2 / (H0diag[n] - H0diag[m]))
```

```python tests
import numpy as np
rng = np.random.default_rng(2)
E = np.array([0.0, 1.0, 2.5, 4.0]); V = rng.normal(size=(4, 4)); V = V + V.T
def exact(l): return np.linalg.eigvalsh(np.diag(E) + l * V)[0]
a, b = second(E, V, 0)
l = 1e-3
check_close((exact(l) - exact(-l)) / 2 / l, a, "first order = slope", tol=1e-5)
check_close((exact(l) + exact(-l) - 2 * exact(0)) / 2 / l**2, b, "second order = half the curvature", tol=1e-3)
check(b < 0, "the ground state is pushed down")
```

**Line by line.**

- Numerical derivatives of an exact result are the best test of a perturbation formula.
:::

:::quiz single
A perturbation has no diagonal elements. The ground-state energy
- [ ] doesn't change at all
- [x] goes down in second order
- [ ] changes in first order
- [ ] goes up
> All denominators E₀ − E_m are negative.
:::

## 16.2 Degenerate levels

If two states have the same energy the denominator vanishes. First diagonalise $V$ **within** the degenerate group. Its eigenvalues are the first-order shifts, its eigenvectors the right starting states. Choose states by symmetry and $V$ is often diagonal from the start.

:::widget perturb
:::

:::quiz single
$H_0$ has a doubly degenerate level, and $V=\begin{pmatrix}0&v\\v&0\end{pmatrix}$ in it. What are the first-order shifts?
- [x] $+v$ and $-v$
- [ ] 0 and 0, the diagonal elements
- [ ] Infinite
- [ ] $v^2$
> The right basis is $\frac{1}{\sqrt2}(1,\pm1)$. Linear shifts are the mark of degeneracy.
:::

## 16.3 Effective Hamiltonians

Often a group of low levels is far below the rest, by $\Delta$. Eliminate the high ones:

$$H_{\text{eff}}=PHP+PVQ\frac{1}{E_0-H_0}QVP .$$

The low states get a new interaction by *virtual* visits to the high ones. Two examples that made careers: **superexchange**, $J=\frac{4t^2}U$ between spins in magnetic insulators; and the effective mass of band electrons.

:::exercise Superexchange
Two sites, two electrons with opposite spin: basis $\ket{\uparrow,\downarrow},\ket{\downarrow,\uparrow},\ket{\uparrow\downarrow,0},\ket{0,\uparrow\downarrow}$. $H$ has $U$ for the last two, and hopping $-t$ from $\ket{\uparrow,\downarrow}$ and $+t$ from $\ket{\downarrow,\uparrow}$ to both. Write `singlet_triplet(t, U)`: the exact gap between the two lowest levels.

```python starter
import numpy as np

def singlet_triplet(t, U):
    return 4 * t * t / U
```

```python solution
import numpy as np

def singlet_triplet(t, U):
    H = np.array([[0, 0, -t, -t], [0, 0, t, t], [-t, t, U, 0], [-t, t, 0, U]], float)
    e = np.linalg.eigvalsh(H)
    return e[1] - e[0]
```

```python tests
import numpy as np
check_close(singlet_triplet(1.0, 100.0), 0.04, "large U: 4 t^2 / U", tol=1e-4)
check_close(singlet_triplet(1.0, 4.0), (np.sqrt(16 + 16) - 4) / 2, "exact: (sqrt(U^2 + 16 t^2) - U)/2")
```

**Line by line.**

- The triplet combination can't hop at all (Pauli), so it stays at 0. The singlet gains energy: antiferromagnetism.
:::

:::quiz single
Superexchange J = 4t²/U comes from
- [ ] magnetic dipole forces
- [x] virtual hops of an electron to its neighbour and back
- [ ] phonons
- [ ] the kinetic energy of free electrons
> Second-order perturbation theory in the hopping.
:::

## 16.4 Does the series converge?

For $H=\frac{p^2}2+\frac{x^2}2+gx^4$ the ground state is $E=\frac12+\frac34g-\frac{21}8g^2+\frac{333}{16}g^3-\dots$ with coefficients growing like $n!\,3^n$. The radius of convergence is zero: for *negative* $g$, however small, the particle escapes to infinity. The series is **asymptotic**: it improves up to order $n\sim\frac1{3g}$, then explodes. Methods like Padé or Borel summation recover the exact value.

## 16.5 Response

An atom in a field $F$: $V=eFz$. For a state of definite parity the first order vanishes, and $E=-\frac12\alpha F^2$, $\alpha=2e^2\sum_m\frac{|z_{m0}|^2}{E_m-E_0}$. Hydrogen: $\alpha=\frac92a_0^3$ exactly. Trick (Dalgarno–Lewis): instead of summing, solve $(E_0-H_0)\ket{\psi_1}=V\ket{\psi_0}$ once.

:::quiz multi
Which statements are right?
- [ ] A perturbation series that diverges is worthless
- [x] Second order pushes the ground state down
- [x] States mix in first order, energies feel it in second
- [x] Linear Stark shifts need degenerate (or nearly degenerate) states of opposite parity
> Quantum electrodynamics is an asymptotic series and agrees with experiment to 12 digits.
:::

## This module on one page

- $E^{(1)}=V_{nn}$, $E^{(2)}=\sum\frac{|V_{mn}|^2}{E_n-E_m}$.
- Degenerate: diagonalise $V$ in the group first.
- $H_{\text{eff}}=PHP+PV\frac{Q}{E_0-H_0}VP$.
- Series are usually asymptotic.

| Common mistake | Better |
|---|---|
| Using the formula with equal energies | Diagonalise the block |
| More orders = better | Only up to the smallest term |

## Challenge questions

**1.** How accurate is an energy if the wave function is known to order $\lambda^n$?

:::answer
To order $\lambda^{2n+1}$ (Wigner's rule). With $\ket{\psi_1}$ one has $E^{(3)}=\bra{\psi_1}V-E^{(1)}\ket{\psi_1}$.
:::

**2.** A two-level system with gap $\Delta$ and coupling $V$: compare exact and second order.

:::answer
$\frac\Delta2-\sqrt{\frac{\Delta^2}4+V^2}=-\frac{V^2}\Delta+\frac{V^4}{\Delta^3}-\dots$ converges for $|V|<\frac\Delta2$: where the square root has its branch point in the complex plane.
:::

## Plan your project: a divergent series that works

Compute 40 orders for the quartic oscillator with exact fractions, watch the partial sums fail, and rescue them with Padé approximants. Compute the polarisability of hydrogen by solving a radial equation.

**Plan before you code.** Recursion (Bender–Wu): with $\psi=\ee^{-x^2/2}\sum_ng^nB_n(x)$, polynomials with coefficients from a two-index recursion.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from fractions import Fraction as F
import qm

def series(N):
    """Ground-state coefficients of p^2/2 + x^2/2 + g x^4. b[n][j]: coefficient of x^(2j) at order g^n."""
    b, E = [{0: F(1)}], [F(1, 2)]
    for n in range(1, N + 1):
        c = {}
        for j in range(2 * n, 0, -1):                     # from  2j b_j = (j+1)(2j+1) b_(j+1) + sum E_k b_(n-k),j - b_(n-1),(j-2)
            s = (j + 1) * (2 * j + 1) * c.get(j + 1, F(0)) - b[n - 1].get(j - 2, F(0))
            s += sum(E[k] * b[n - k].get(j, F(0)) for k in range(1, n))
            c[j] = s / (2 * j)
        E.append(-c.get(1, F(0))); c[0] = F(0); b.append(c)
    return E
E = series(40)
print("coefficients:", ", ".join(str(e) for e in E[:5]), "...")
print("growth E_(n+1)/E_n / n at n = 39:", round(float(E[40] / E[39]) / 39.5, 3), "(tends to -3)")

def pade(c, M):                                           # diagonal [M/M] approximant as a function
    c = [float(x) for x in c[: 2 * M + 1]]
    s = 3.0 ** np.arange(2 * M + 1); c = np.array(c) / s   # scale to keep numbers moderate
    A = np.array([[c[M + i - j] for j in range(1, M + 1)] for i in range(1, M + 1)])
    q = np.concatenate([[1], np.linalg.solve(A, -c[M + 1 : 2 * M + 1])])
    p = [sum(q[j] * c[i - j] for j in range(min(i, M) + 1)) for i in range(M + 1)]
    return lambda g: np.polyval(p[::-1], 3 * g) / np.polyval(q[::-1], 3 * g)

x = np.linspace(-7, 7, 201)
print("\n  g     exact      order 1    order 3    order 6    order 12   order 20      Pade [6/6]")
for g in (0.01, 0.05, 0.1, 0.5):
    ex = qm.solve1d(lambda x: x * x / 2 + g * x**4, x, 1)[0][0]
    S = [sum(float(E[k]) * g**k for k in range(n + 1)) for n in (1, 3, 6, 12, 20)]
    print(f" {g:4.2f}  {ex:.6f}   " + " ".join(f"{s:10.5g}" for s in S) + f"      {pade(E, 6)(g):.6f}")

r = np.linspace(0, 40, 4001)[1:]; h = r[1] - r[0]           # hydrogen polarisability: (H_p - E_0) u1 = -r u0
u0 = 2 * r * np.exp(-r)
d = 1 / h**2 + 1 / r**2 - 1 / r + 0.5; o = -0.5 / h**2
cp, dp = np.zeros(len(r)), np.zeros(len(r))                # solve the tridiagonal system
cp[0], dp[0] = o / d[0], -r[0] * u0[0] / d[0]
for i in range(1, len(r)):
    m = d[i] - o * cp[i - 1]; cp[i] = o / m; dp[i] = (-r[i] * u0[i] - o * dp[i - 1]) / m
u1 = dp.copy()
for i in range(len(r) - 2, -1, -1): u1[i] -= cp[i] * u1[i + 1]
print(f"\nhydrogen polarisability: {-2/3*np.sum(u1*r*u0)*h:.4f} a0^3  (exact 4.5)")
```

The program prints:

```text
coefficients: 1/2, 3/4, -21/8, 333/16, -30885/128 ...
growth E_(n+1)/E_n / n at n = 39: -3.003 (tends to -3)

  g     exact      order 1    order 3    order 6    order 12   order 20      Pade [6/6]
 0.01  0.507256       0.5075    0.50726    0.50726    0.50726    0.50726      0.507256
 0.05  0.532643       0.5375    0.53354    0.53215    0.52828      -4.96      0.532643
 0.10  0.559146        0.575    0.56956    0.51726    -21.124 -6.5824e+06      0.559146
 0.50  0.696176        0.875     2.8203    -900.09 -6.4091e+09 -7.0965e+20      0.695052

hydrogen polarisability: 4.5000 a0^3  (exact 4.5)
```

**Line by line.**

- Matching powers of $x$ and $g$ in Schrödinger's equation gives a recursion with exact fractions. The first coefficients are $\frac34,-\frac{21}8,\frac{333}{16}$.
- At $g=0.01$ any order works. At $g=0.1$ order 6 is already worse than order 1, and at order 20 the sum is nonsense.
- A Padé approximant is a fraction of two polynomials with the same series. It uses the *same* 13 numbers and gives three to six digits even where the series fails.
- For the polarisability one linear equation replaces an infinite sum including the continuum.
:::

**Going further.** Use Borel summation, the method behind critical exponents.

## The research frontier

"Resurgence" links the divergence of perturbation series with instantons (module 9). Perturbation theory for band electrons yields Berry curvature and orbital magnetism.

**Read next.** Module 17: the fine details of hydrogen.

## Sixteen books, one chapter

:::merge
all: Corrections follow order by order, after the perturbation has been diagonalised within degenerate groups.
griffiths 7:16.1,16.2 | derives both cases carefully, with many problems.
sakurai 5:16.1,16.2,16.5 | gives the formal development and Stark examples.
mahan 6:16.1,16.5 | connects it with matrix methods and polarisabilities.
shankar 17:16.1,16.2,16.5 | includes selection rules and the Dalgarno–Lewis trick.
cohen 11:16.1,16.2,16.3 | adds van der Waals forces, electron gas and exchange as complements.
landau 6:16.1,16.2 | treats close levels, the secular equation and rate problems together.
ballentine 10:16.1 | places it among methods for bound states.
weinberg 5:16.1,16.2 | is short and exact about conditions.
dirac 7:16.1 | is the source of much later notation.
messiah 16:16.1,16.2,16.3 | sums to all orders with resolvents.
merzbacher 8:16.1; 18:16.1,16.2,16.5 | begins simply and later goes to general order.
zettili 9:16.1,16.2 | has many solved problems.
bransden 8:16.1,16.2 | is clear and slow.
differ: Normalisation of the perturbed state (unit norm or ⟨n|ψ⟩ = 1).
:::

**Further reading on this topic**

:::books
sakurai | Chapter 5 | Standard treatment
messiah | Chapter XVI | All orders
:::
