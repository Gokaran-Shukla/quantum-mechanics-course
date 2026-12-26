---
title: "Numerical Quantum Mechanics"
part: Part VII · Modern Topics
focus: ★★★ Core
time: 6 h
summary: Turning equations into numbers you can trust. Grids, bases and their errors; eigenvalue solvers and Lanczos; time propagation; Monte Carlo; tensor networks; density functional codes; checks, convergence and honest error bars; and which method for which problem. Project - Lanczos, DMRG-style compression and diffusion Monte Carlo on test cases.
tag: A result without a convergence test is a guess with decimals.
first: 1,2,3
---

This module collects the methods used in the projects and adds those you need for research.

:::start
plain: To weigh a letter you don't use a truck scale. Every method has things it weighs well and things it can't see. Knowing which scale to take, and testing it with a known weight first, is most of the craft.
can: choose a method for a given problem
can: test convergence and give an error estimate
can: write the core of Lanczos and quantum Monte Carlo
words: finite differences, spectral method, sparse matrix, Lanczos method, exact diagonalisation, matrix product state, diffusion Monte Carlo, sign problem, Richardson extrapolation, convergence
:::

## 38.1 Space

| Representation | Error | Use |
|---|---|---|
| Three-point differences | $h^2$ | quick |
| Numerov | $h^4$ | 1D, radial |
| Fourier / plane waves | exponential in points | smooth or periodic |
| Finite elements | $h^p$ | odd shapes |
| Gaussians, atomic orbitals | basis-set limit | molecules |

**Richardson**: if the error is $ch^2$, then $\frac{4E(h/2)-E(h)}3$ removes it. Checking that the error ratio is really 4 tests the program.

:::exercise Richardson
Write `fd(n)`: ground-state energy of the oscillator on $[-8,8]$ with `n` intervals and three-point differences, and `rich(n)` combining `n` and `2n`.

```python starter
import numpy as np

def fd(n):
    return 0.5

def rich(n):
    return fd(n)
```

```python solution
import numpy as np

def fd(n):
    x = np.linspace(-8, 8, n + 1)[1:-1]; h = 16 / n
    H = np.diag(1 / h**2 + x * x / 2) - 0.5 / h**2 * (np.eye(n - 1, k=1) + np.eye(n - 1, k=-1))
    return np.linalg.eigvalsh(H)[0]

def rich(n):
    return (4 * fd(2 * n) - fd(n)) / 3
```

```python tests
a, b = fd(40) - 0.5, fd(80) - 0.5
check_close(a / b, 4.0, "error falls by 4 when h is halved", tol=0.15)
check(abs(rich(40) - 0.5) < abs(b) / 50, "extrapolation gains two digits for free")
```

**Line by line.**

- The energy comes from below: finite differences aren't variational. The kinetic energy on a grid is too small.
:::

:::quiz single
With h = 0.1 an energy has error 4·10⁻³ from three-point differences. With h = 0.05 you expect
- [ ] 2·10⁻³
- [ ] 4·10⁻⁴
- [x] 1·10⁻³
- [ ] the same
> The error goes as h².
:::

## 38.2 Eigenvalues

Dense diagonalisation costs $N^3$: fine to $N\sim10^4$. For larger problems only $H\psi$ is needed. **Lanczos**: build the Krylov space $\psi,H\psi,H^2\psi\dots$, orthogonalise, get a tridiagonal matrix. Its extreme eigenvalues converge after 50–200 steps, even for $N=10^9$.

:::widget convergence
:::

:::quiz single
Your Lanczos run shows the same ground-state energy twice. Is the level degenerate?
- [ ] Yes, certainly
- [x] Not necessarily: rounding errors make copies ("ghosts"); test with reorthogonalisation or another start vector
- [ ] The matrix isn't Hermitian
- [ ] No, never
> A single start vector can never find a true degeneracy in exact arithmetic.
:::

## 38.3 Many particles

| Method | Good for | Limit |
|---|---|---|
| Exact diagonalisation | anything small | $2^N$: 40–50 spins |
| Matrix product states, DMRG | 1D ground states | entanglement |
| Quantum Monte Carlo | bosons, unfrustrated spins, $T>0$ | **sign problem** |
| Hartree–Fock, DFT | electrons in atoms, solids | correlation |
| Coupled cluster | molecules | cost $N^7$ |
| Dynamical mean-field, GW | correlated solids | locality |
| Neural-network states | 2D, continuous space | optimisation |

**Diffusion Monte Carlo**: Schrödinger's equation in imaginary time is diffusion plus branching. Walkers multiply where $V$ is low. For fermions one fixes the nodes of a trial function: a variational upper bound.

:::quiz single
Which method would you choose for the ground state of a chain of 200 spins?
- [x] DMRG (matrix product states)
- [ ] WKB
- [ ] Full diagonalisation
- [ ] Perturbation theory in ħ
> 2²⁰⁰ states can't be stored, but entanglement in one dimension is small.
:::

## 38.4 Time

See module 8: split operator, Crank–Nicolson, Krylov, Chebyshev. Conserve the norm by construction, and let the energy tell you about the step.

## 38.5 Trust

1. Reproduce a case with a known answer.
2. Converge *every* parameter: grid, box, basis, step, $k$ points, sweeps.
3. Check conservation laws, sum rules, symmetries, the virial theorem.
4. For Monte Carlo give error bars that include correlations (blocking).
5. Compare two methods with different errors.
6. Keep code, input and version together.

:::exercise Honest error bars
Correlated data: successive samples are similar. Write `naive(x)` (standard error) and `blocked(x, b)` using means of blocks of length `b`.

```python starter
import numpy as np

def naive(x):
    return 0.0

def blocked(x, b):
    return naive(x)
```

```python solution
import numpy as np

def naive(x):
    return np.std(x, ddof=1) / np.sqrt(len(x))

def blocked(x, b):
    m = x[: len(x) // b * b].reshape(-1, b).mean(1)
    return np.std(m, ddof=1) / np.sqrt(len(m))
```

```python tests
import numpy as np
rng = np.random.default_rng(1); r, x = 0.95, np.zeros(200000)
z = rng.normal(size=200000)
for i in range(1, 200000): x[i] = r * x[i - 1] + z[i]
true = np.std(x) * np.sqrt((1 + r) / (1 - r) / 200000)
check(naive(x) < true / 4, "the naive error is far too small")
check_close(blocked(x, 1000) / true, 1.0, "blocking gives the right one", tol=0.2)
```

**Line by line.**

- Blocks must be longer than the correlation time, here about 20 steps. Increase `b` until the result stops growing.
:::

:::quiz multi
Which statements are right?
- [ ] The sign problem is a bug in some programs
- [x] A plane-wave basis converges very fast for smooth functions
- [x] Agreement of two methods with different errors is strong evidence
- [x] DMRG is excellent in 1D because of the area law
> It's a deep limitation: a general solution would solve NP-hard problems.
:::

## This module on one page

- Know your error order; extrapolate.
- Large sparse: Lanczos, only $H\psi$ needed.
- 1D: DMRG. Bosons: QMC. Electrons in solids: DFT and beyond.
- Test with known cases, converge everything, give honest errors.

| Common mistake | Better |
|---|---|
| Many digits = accurate | Converge first |
| Trusting defaults of a code | Vary each parameter |

## Challenge questions

**1.** Memory for the state of 40 qubits?

:::answer
$2^{40}\times16$ bytes = 17.6 TB. 50 qubits: 18 PB. That's the edge of classical simulation by brute force; tensor networks go further when entanglement is limited.
:::

**2.** Why does random noise in Monte Carlo fall only as $N^{-1/2}$ but still beat grids in high dimension?

:::answer
A grid with $n$ points per axis has error $n^{-p}=N^{-p/d}$. For $d>2p$ Monte Carlo wins: its error doesn't know the dimension.
:::

## Plan your project: three workhorses

(a) Lanczos for a Heisenberg ring of 16 spins, with extrapolation to infinite length. (b) How well can a ground state be compressed? Truncate the Schmidt spectrum. (c) Diffusion Monte Carlo for the helium atom with a simple guide function.

**Plan before you code.** (a) bit operations with NumPy arrays, no matrix stored. (c) drift, diffuse, branch.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
rng = np.random.default_rng(6)

def heis(L):                                                   # apply H = sum S.S on a ring, in the Sz = 0 sector, matrix-free
    s = np.arange(2**L); s = s[np.array([bin(x).count("1") for x in s]) == L // 2]
    look = np.full(2**L, -1); look[s] = np.arange(len(s)); hop, dg = [], np.zeros(len(s))
    for i in range(L):
        j = (i + 1) % L; d = (s >> i & 1) != (s >> j & 1); dg += np.where(d, -0.25, 0.25)
        hop.append((np.nonzero(d)[0], look[s[d] ^ (1 << i) ^ (1 << j)]))
    def H(v):
        w = dg * v
        for a, b in hop: w[a] += 0.5 * v[b]
        return w
    return H, s
def lanczos(H, n, m=80):
    v = rng.normal(size=n); v /= np.linalg.norm(v); V, a, b = [v], [], []; hist = []
    for k in range(m):
        w = H(V[-1]); a.append(V[-1] @ w); w = w - a[-1] * V[-1] - (b[-1] * V[-2] if b else 0)
        for u in V: w -= (u @ w) * u                            # reorthogonalise: no ghosts
        T = np.diag(a) + np.diag(b, 1) + np.diag(b, -1); e, y = np.linalg.eigh(T); hist.append(e[0]); b.append(np.linalg.norm(w))
        if b[-1] < 1e-10 or (k > 5 and abs(hist[-1] - hist[-2]) < 1e-12): break
        V.append(w / b[-1])
    g = sum(c * u for c, u in zip(y[:, 0], V)); return hist, g / np.linalg.norm(g)
E = {}
for L in (8, 10, 12, 14, 16):
    H, s = heis(L); h, g = lanczos(H, len(s)); E[L] = h[-1] / L
    if L == 16: print(f"16 spins: {len(s)} states; energy after 5, 10, 20, {len(h)} Lanczos steps:", " ".join(f"{h[k-1]:.6f}" for k in (5, 10, 20, len(h))))
x = np.array([1 / L**2 for L in (12, 14, 16)]); c = np.polyfit(x, [E[L] for L in (12, 14, 16)], 1)
print(f"   energy per spin: {', '.join(f'{L}: {E[L]:.5f}' for L in E)}; extrapolated {c[1]:.5f}, exact 1/4 - ln 2 = {0.25-np.log(2):.5f}")

full = np.zeros(2**16); full[s] = g; sv = np.linalg.svd(full.reshape(256, 256), compute_uv=False)
print("\ncompressing the ground state: keep chi of 256 Schmidt states\n   chi    lost weight")
for chi in (2, 4, 8, 16, 32, 64): print(f"   {chi:3d}    {np.sum(sv[chi:]**2):.1e}")

def dmc(tau, steps=2500, N=2500, Z=2.0, z=1.6875):             # helium, importance sampling with exp(-z(r1+r2)) and a cusp factor
    b = 0.3; R = rng.normal(size=(N, 2, 3)) * 0.6
    def loc(R):
        r = np.linalg.norm(R, axis=2); d = R[:, 0] - R[:, 1]; s = np.linalg.norm(d, axis=1); u = 0.5 / (1 + b * s) ** 2; up = -b / (1 + b * s) ** 3
        g = -Z * R / r[..., None]; e = (d / s[:, None]) * u[:, None]; F = g + np.stack([e, -e], 1)
        lap = np.sum(-2 * Z / r, 1) + 2 * (up + 2 * u / s)
        return F, -0.5 * (lap + np.sum(F**2, (1, 2))) - np.sum(Z / r, 1) + 1 / s
    F, EL = loc(R); Et, out = EL.mean(), []; var = []
    for t in range(steps):
        lim = 1 / np.maximum(1, np.sqrt(np.sum(F**2, 2, keepdims=True) * tau))
        R1 = R + tau * F * lim + np.sqrt(tau) * rng.normal(size=R.shape); F1, E1 = loc(R1)
        E1 = np.clip(E1, Et - 2 / np.sqrt(tau), Et + 2 / np.sqrt(tau)); w = np.exp(-tau * ((EL + E1) / 2 - Et))
        k = (w + rng.random(len(w))).astype(int); R, F, EL = np.repeat(R1, k, 0), np.repeat(F1, k, 0), np.repeat(E1, k, 0)
        if t > steps // 5: out.append(EL.mean())
        Et = np.mean(out[-200:]) if len(out) > 50 else EL.mean(); Et -= np.log(len(R) / N) / tau * 0.02
    o = np.array(out); B = o[: len(o) // 50 * 50].reshape(-1, 50).mean(1); return o.mean(), B.std(ddof=1) / np.sqrt(len(B))
print("\nhelium by diffusion Monte Carlo (exact -2.90372 Ha)")
for tau in (0.04, 0.02, 0.01): e, d = dmc(tau); print(f"   time step {tau:.2f}:  {e:.4f} +- {d:.4f}")
```

The program prints:

```text
16 spins: 12870 states; energy after 5, 10, 20, 45 Lanczos steps: -5.438489 -6.753956 -7.114118 -7.142296
   energy per spin: 8: -0.45639, 10: -0.45154, 12: -0.44895, 14: -0.44740, 16: -0.44639; extrapolated -0.44311, exact 1/4 - ln 2 = -0.44315

compressing the ground state: keep chi of 256 Schmidt states
   chi    lost weight
     2    2.9e-01
     4    3.5e-02
     8    5.7e-03
    16    6.0e-04
    32    6.5e-06
    64    9.8e-08

helium by diffusion Monte Carlo (exact -2.90372 Ha)
   time step 0.04:  -2.9239 +- 0.0006
   time step 0.02:  -2.9111 +- 0.0007
   time step 0.01:  -2.9086 +- 0.0007
```

**Line by line.**

- `H(v)` uses index lists instead of a matrix. The same idea reaches a billion states on a workstation.
- Lanczos needs a few dozen steps for ten digits. Finite rings approach the exact Bethe-ansatz value as $\frac1{L^2}$.
- Of 256 Schmidt states of half the ring 32 contain all but about $10^{-5}$ of the weight. That's why DMRG works.
- In DMC the walkers sample the *exact* ground state, limited by statistics and time step. Without any basis helium comes out within 0.2 % at the smallest step, and the error shrinks with the step. For the ground state of two electrons there are no nodes, so no sign problem.
:::

**Going further.** Replace the ring by a triangular ladder and see why Monte Carlo fails there while Lanczos doesn't.

## The research frontier

Quantum advantage claims are tested against better classical algorithms, tensor networks above all. Automatic differentiation lets one optimise whole simulations.

**Read next.** Choose a question of your own. The companion courses on many-body theory, superconductivity and quantum computing start where this one ends.

## Sixteen books, one chapter

:::merge
all: Every book ends its formulas where computing begins; this module fills the gap.
griffiths 2:38.1 | includes numerical exercises with shooting and matrices.
ballentine 10:38.1 | discusses accuracy of bound-state methods.
shankar 21:38.3 | prepares path-integral Monte Carlo.
mahan 6:38.2 | uses matrix methods systematically.
ashcroft 11:38.3 | compares band-structure methods.
differ: Mostly silent on error estimates. Be stricter than the books.
:::

**Further reading on this topic**

:::books
griffiths | Computer problems in chapters 2, 7 and 8 | First steps
:::
