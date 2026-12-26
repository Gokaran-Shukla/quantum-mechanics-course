---
title: "The Variational Method"
part: Part IV · Approximations and Scattering
focus: ★★★ Core
time: 5 h
summary: Upper bounds from good guesses. The principle and its proof; the helium atom; linear variation and generalised eigenvalues; excited states and nodes; lower bounds and quality checks; Hellmann–Feynman; and the methods built on it. Project - helium from one parameter to four digits.
tag: Any guess gives an energy that's too high. So make better guesses and keep the lowest.
first: 1,2,3
---

Perturbation theory needs a small parameter. The variational method needs only an idea of what the state looks like. Most of computational physics and chemistry rests on it.

:::start
plain: You search the lowest point of a valley in fog. Each step gives a height that can't be below the bottom. The lowest height you found is your best answer, and you know on which side the error is.
can: get energies from trial functions
can: use a basis and a generalised eigenvalue problem
can: judge how good a result is
words: variational principle, trial function, Rayleigh–Ritz method, generalised eigenvalue problem, Hellmann–Feynman theorem, helium atom, electron correlation, variance
:::

## 18.1 The principle

For any normalisable $\ket\phi$:

$$\boxed{\;E[\phi]=\frac{\bra\phi H\ket\phi}{\braket\phi\phi}\ge E_0\;}$$

Proof: expand in eigenstates, $E=\sum|c_n|^2E_n\ge E_0$. If the function is wrong by $\epsilon$, the energy is wrong by $\epsilon^2$: energies are better than wave functions. $E$ is *stationary* at every eigenstate.

:::exercise One parameter
For $V=x^4$ ($\hbar=m=1$) use $\phi=\ee^{-ax^2/2}$: $E(a)=\frac a4+\frac{3}{4a^2}$. Write `best()` returning the optimal $a$ and $E$.

```python starter
def best():
    a = 1.0
    return a, a / 4 + 3 / 4 / a**2
```

```python solution
def best():
    a = 6 ** (1 / 3)                        # dE/da = 1/4 - 3/(2 a^3) = 0
    return a, a / 4 + 3 / 4 / a**2
```

```python tests
import numpy as np, qm
a, E = best()
ex = qm.solve1d(lambda x: x**4, np.linspace(-4, 4, 121), 1)[0][0]
check(E >= ex, "an upper bound")
check(E / ex - 1 < 0.025, "within 2.5 % from a single Gaussian")
check_close(a / 4 / (3 / 4 / a**2), 2.0, "virial theorem 2<T> = 4<V> holds at the optimum")
```

**Line by line.**

- Scaling a trial function optimally always makes the virial theorem true. It doesn't prove the function is good.
:::

:::quiz single
A trial function is wrong by 10 %. The energy error is typically of order
- [ ] 0.1 %
- [ ] 10 %
- [x] 1 %
- [ ] 50 %
> The error is quadratic in the deviation.
:::

## 18.2 Helium

$H=-\frac12\nabla_1^2-\frac12\nabla_2^2-\frac2{r_1}-\frac2{r_2}+\frac1{r_{12}}$. Two electrons in $\ee^{-\zeta r}$ each:

$$E(\zeta)=\zeta^2-4\zeta+\tfrac58\zeta,\qquad\zeta=2-\tfrac5{16}=1.6875,\quad E=-2.8477\text{ Ha}.$$

Exact: $-2.9037$. One parameter gives 98 %. Its meaning: each electron screens the nucleus for the other.

| Method | $E$ (Ha) |
|---|---|
| no repulsion | −4 |
| first-order perturbation | −2.75 |
| screened charge | −2.8477 |
| best product of orbitals (Hartree–Fock) | −2.8617 |
| Hylleraas, 3 terms | −2.9024 |
| exact | −2.90372 |

The gap between Hartree–Fock and exact is the **correlation energy**.

:::widget variational
:::

:::quiz single
Student A finds −2.88 Ha for helium with a variational function, student B −2.91. Who is closer?
- [ ] B
- [x] B must have made an error: nothing variational can lie below −2.9037
- [ ] Both equally
- [ ] One can't tell
> That's the strength of a bound: it exposes mistakes.
:::

:::quiz single
Why is the best charge in helium's trial function 1.69 and not 2?
- [ ] Relativity
- [ ] The electrons are heavier
- [x] Each electron partly hides the nucleus from the other
- [ ] The nucleus is smaller than thought
> Screening.
:::

## 18.3 Many parameters

Take $\phi=\sum_ic_i\chi_i$. Minimising gives a matrix problem

$$\sum_jH_{ij}c_j=E\sum_jS_{ij}c_j,\qquad S_{ij}=\braket{\chi_i}{\chi_j}.$$

The $k$-th eigenvalue is an upper bound for the $k$-th level (Hylleraas–Undheim). Larger bases can only improve. For excited states one can also impose symmetry: the lowest state of each symmetry has its own principle.

:::exercise Gaussians for hydrogen
s functions $\ee^{-\alpha_ir^2}$ have $S_{ij}=\left(\frac{\pi}{p}\right)^{3/2}$, $T_{ij}=\frac{3\alpha_i\alpha_j}{p}\left(\frac\pi p\right)^{3/2}$, $V_{ij}=-\frac{2\pi}p$ with $p=\alpha_i+\alpha_j$. Write `hydrogen(alphas)` returning the lowest energy.

```python starter
import numpy as np

def hydrogen(alphas):
    return -0.4244
```

```python solution
import numpy as np

def hydrogen(alphas):
    a = np.array(alphas, float); p = a[:, None] + a
    S = (np.pi / p) ** 1.5
    H = 3 * np.outer(a, a) / p * S - 2 * np.pi / p
    w, U = np.linalg.eigh(S)
    X = U / np.sqrt(w)
    return np.linalg.eigvalsh(X.T @ H @ X)[0]
```

```python tests
import numpy as np
check_close(hydrogen([8 / 9 / np.pi]), -4 / 3 / np.pi, "one Gaussian: -4/(3 pi)", tol=1e-9)
check_close(hydrogen([13.00773, 1.962079, 0.444529, 0.1219492]), -0.499278, "four Gaussians: -0.49928", tol=1e-5)
check(hydrogen(0.02 * 3.0 ** np.arange(10)) > -0.5, "never below -0.5")
```

**Line by line.**

- `X` makes the basis orthonormal: $X^TSX=1$. Then an ordinary eigenvalue problem is left.
- Gaussians have the wrong shape at the nucleus, but their integrals are easy, so chemistry uses thousands of them.
:::

## 18.4 How good is it?

- **Variance** $\sigma^2=\expval{H^2}-E^2$ is zero for an exact eigenstate.
- Weinstein: there's an eigenvalue within $E\pm\sigma$.
- Extrapolate with basis size.

**Hellmann–Feynman**: $\frac{\dd E}{\dd\lambda}=\expval{\frac{\partial H}{\partial\lambda}}$ for exact and fully optimised states. Forces on nuclei come from it.

## 18.5 Descendants

Hartree–Fock (best product), density functional theory (minimise over densities), variational Monte Carlo, matrix product states (minimise over limited entanglement), variational quantum algorithms, neural-network states: all are this module with cleverer trial functions.

:::quiz multi
Which statements are right?
- [ ] The method gives a lower bound
- [x] An error of 1 % in ψ typically gives an energy error of order 0.01 %
- [x] With orthogonality by symmetry, one gets bounds for excited states
- [x] In 1D an even attractive potential of any strength has a variational proof of binding
> A wide enough trial function has $E<0$ for any potential with negative integral.
:::

## This module on one page

- $\expval H\ge E_0$; error quadratic.
- Linear variation: $H\mathbf c=ES\mathbf c$.
- Helium: $\zeta=\frac{27}{16}$, −2.848 of −2.904 Ha.
- Check: variance, virial, convergence.
- $\dd E/\dd\lambda=\expval{\partial H/\partial\lambda}$.

| Common mistake | Better |
|---|---|
| Good energy → good wave function | Other quantities may be poor |
| Forgetting $S$ for a non-orthogonal basis | Generalised problem |

## Challenge questions

**1.** Prove that H⁻ (one proton, two electrons) is bound.

:::answer
One needs $E<-0.5$. The screened product gives $\zeta=\frac{11}{16}$, $E=-0.473$: not enough. Chandrasekhar's $\ee^{-ar_1-br_2}+\ee^{-br_1-ar_2}$ with $a=1.04,b=0.28$ gives $-0.513$: bound. One electron inside, one outside. H⁻ makes the Sun opaque.
:::

**2.** Why is $E$ of the first excited state not bounded if one simply minimises an odd-looking function in a potential without symmetry?

:::answer
It contains some ground state, which pulls it down. Without symmetry one must project out the ground state or use the matrix form.
:::

## Plan your project: helium to four digits

Use Hylleraas functions $\ee^{-\zeta s}s^at^{2b}u^c$ with $s=r_1+r_2$, $t=r_1-r_2$, $u=r_{12}$. Compare 1, 3, 6 and more terms with the exact energy.

**Plan before you code.** $r_1^{-1}$ etc. are simple in these coordinates. All integrals are of the form $\int\ee^{-2\zeta s}s^at^bu^c$ with $0\le t\le u\le s$: products of factorials.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from math import factorial

def I(a, b, c, k):                                            # integral of e^(-k s) s^a t^b u^c over 0 < t < u < s
    return factorial(a + b + c + 2) / k ** (a + b + c + 3) / (b + 1) / (b + c + 2)

def poly_mul(p, q):
    out = {}
    for x, v in p.items():
        for y, w in q.items():
            k = tuple(i + j for i, j in zip(x, y)); out[k] = out.get(k, 0) + v * w
    return out
def diff(p, i, z):                                            # derivative of (polynomial times e^(-z s))
    out = {}
    for k, v in p.items():
        if k[i]:
            q = list(k); q[i] -= 1; out[tuple(q)] = out.get(tuple(q), 0) + v * k[i]
        if i == 0: out[k] = out.get(k, 0) - z * v
    return out
def integ(p, k): return sum(v * I(*x, k) for x, v in p.items() if v)

vol = {(2, 0, 1): 1, (0, 2, 1): -1}                           # volume element u (s^2 - t^2)
def matrices(terms, z):
    n = len(terms); H, S = np.zeros((n, n)), np.zeros((n, n))
    P = [{t: 1.0} for t in terms]; D = [[diff(p, i, z) for i in range(3)] for p in P]
    for i in range(n):
        for j in range(i, n):
            pq = poly_mul(P[i], P[j])
            S[i, j] = integ(poly_mul(pq, vol), 2 * z)
            kin = 0.0                                          # Hylleraas's form of the kinetic energy
            for a in range(3): kin += integ(poly_mul(poly_mul(D[i][a], D[j][a]), vol), 2 * z)
            for a, w in ((0, {(1, 0, 2): 1, (1, 2, 0): -1}), (1, {(2, 1, 0): 1, (0, 1, 2): -1})):
                x = poly_mul(D[i][a], D[j][2]); y = poly_mul(D[i][2], D[j][a])
                kin += integ(poly_mul(x, w), 2 * z) + integ(poly_mul(y, w), 2 * z)
            pot = integ(poly_mul(pq, {(1, 0, 1): -8.0, (2, 0, 0): 1.0, (0, 2, 0): -1.0}), 2 * z)   # -2/r1 - 2/r2 + 1/r12
            H[i, j] = kin + pot
    f = lambda M: np.triu(M) + np.triu(M, 1).T
    return f(H), f(S)
def energy(terms, z):
    H, S = matrices(terms, z); L = np.linalg.inv(np.linalg.cholesky(S))
    return np.linalg.eigvalsh(L @ H @ L.T)[0]
def optimise(terms):
    lo, hi = 1.2, 3.2
    for _ in range(18):
        a, b = lo + 0.382 * (hi - lo), lo + 0.618 * (hi - lo)
        lo, hi = (lo, b) if energy(terms, a) < energy(terms, b) else (a, hi)
    return (lo + hi) / 2
exact = -2.903724377
print("terms                     zeta     E (Hartree)     error (meV)")
sets = [("1", [(0, 0, 0)]), ("1, u", [(0, 0, 0), (0, 0, 1)]), ("1, u, t^2", [(0, 0, 0), (0, 0, 1), (0, 2, 0)]),
        ("1, u, t^2, s, s^2, u^2", [(0, 0, 0), (0, 0, 1), (0, 2, 0), (1, 0, 0), (2, 0, 0), (0, 0, 2)])]
sets += [(f"all up to degree {d}: {len(q)}", q) for d in (3, 4) for q in [[(a, 2 * b, c) for a in range(d + 1) for b in range(d // 2 + 1) for c in range(d + 1) if a + 2 * b + c <= d]]]
for name, t in sets:
    z = optimise(t); e = energy(t, z)
    print(f"{name:25s} {z:.3f}    {e:.6f}      {(e-exact)*27211.4:9.2f}")
print(f"exact (non-relativistic)           {exact:.6f}\nionisation energy: {-(e+2)*27.2114:.3f} eV; measured 24.587 eV")
```

The program prints:

```text
terms                     zeta     E (Hartree)     error (meV)
1                         1.687    -2.847656        1525.69
1, u                      1.850    -2.891121         342.96
1, u, t^2                 1.816    -2.902432          35.17
1, u, t^2, s, s^2, u^2    1.756    -2.903329          10.75
all up to degree 3: 13    1.905    -2.903640           2.28
all up to degree 4: 22    2.038    -2.903714           0.28
exact (non-relativistic)           -2.903724
ionisation energy: 24.591 eV; measured 24.587 eV
```

**Line by line.**

- Integrals over $s,t,u$ are products of factorials: `I` is all the calculus there is.
- One term gives −2.8477 with $\zeta=1.6875$, as derived by hand.
- Adding the distance $u$ between the electrons is the decisive step: they avoid each other. Three terms are within 40 meV.
- Each larger set has a lower energy, always above the exact one.
- Hylleraas did this in 1929 with a mechanical calculator. It was the first proof that quantum mechanics works for more than one electron. The remaining difference to experiment is due to the moving nucleus and relativity.
:::

**Going further.** Calculate H⁻ by changing the nuclear charge to 1. One term doesn't bind it, three do.

## The research frontier

Neural networks as trial functions reach chemical accuracy for small molecules. Tensor networks settle phase diagrams of quantum magnets.

**Read next.** Module 19: perturbations that depend on time.

## Sixteen books, one chapter

:::merge
all: The energy average of any trial state bounds the ground state from above.
griffiths 8:18.1,18.2 | treats helium and the hydrogen molecule ion.
sakurai 5:18.1 | includes it briefly among approximation methods.
mahan 3:18.1; 9:18.2 | applies it widely, to two electrons and beyond.
shankar 16:18.1,18.2 | explains why it's better than one expects.
cohen 11:18.1,18.3 | has a complement with band and molecule examples.
landau 3:18.1 | states the principle as an alternative to the differential equation.
ballentine 10:18.1,18.3,18.4 | discusses bounds and accuracy.
weinberg 5:18.1 | derives the virial theorem from it.
messiah 18:18.1,18.3 | includes Hartree and Hartree–Fock.
merzbacher 8:18.1,18.3 | connects it with matrix methods.
gottfried 6:18.2,18.5 | gives a chapter to two-electron atoms.
bransden 8:18.1,18.3; 10:18.2 | works through helium.
differ: Little. Only the choice of trial functions.
:::

**Further reading on this topic**

:::books
griffiths | Chapter 8 | Helium and H₂⁺
gottfried | Chapter 6 | Two-electron atoms
:::
