---
title: "Entanglement, Bell's Theorem, Quantum Information"
part: Part VII · Modern Topics
focus: ★★★ Core
time: 6 h
summary: What two particles can do that two coins can't. Tensor products and Bell states; EPR; Bell's inequality and its violation; no signalling, no cloning; dense coding, teleportation and key distribution; measures of entanglement; gates and algorithms; error correction. Project - a Bell test, teleportation and Grover's search.
tag: Two particles can share one state while each has none. Nature then beats every local explanation.
first: 1,2,3,4
---

Einstein thought entanglement showed that quantum mechanics was incomplete. Bell turned the question into an experiment, and the experiments (Nobel Prize 2022) decided it.

:::start
plain: Put one glove of a pair in each of two boxes. Open one: left, so the other is right. No mystery. Entangled particles behave like gloves that agree on whatever question you ask, even questions chosen at the last moment. No hidden list of answers can do it.
can: recognise and measure entanglement
can: derive and test Bell's inequality
can: run teleportation and a search algorithm
words: entanglement, tensor product, Bell state, EPR argument, hidden variables, Bell inequality, CHSH inequality, no-cloning theorem, teleportation, entanglement entropy, quantum gate, quantum error correction
:::

## 36.1 Composite systems

Two systems live in $\mathcal H_A\otimes\mathcal H_B$: dimensions multiply. $n$ qubits need $2^n$ amplitudes. A state that isn't a product $\ket a\ket b$ is **entangled**. The four Bell states:

$$\ket{\Phi^\pm}=\tfrac1{\sqrt2}(\ket{00}\pm\ket{11}),\qquad\ket{\Psi^\pm}=\tfrac1{\sqrt2}(\ket{01}\pm\ket{10}).$$

**Measure**: entropy of a part, $S=-\operatorname{Tr}\rho_A\log_2\rho_A$, 1 for a Bell state. **Schmidt decomposition**: any pure state is $\sum_k\lambda_k\ket{a_k}\ket{b_k}$, from a singular value decomposition.

:::exercise Is it entangled?
Write `ebits(psi)` for a two-qubit state (4 amplitudes) by SVD of the $2\times2$ matrix of amplitudes.

```python starter
import numpy as np

def ebits(psi):
    return 0.0
```

```python solution
import numpy as np

def ebits(psi):
    s = np.linalg.svd(np.asarray(psi, complex).reshape(2, 2))[1] ** 2
    s = s[s > 1e-15] / s.sum()
    return float(-np.sum(s * np.log2(s)))
```

```python tests
import numpy as np
check_close(ebits([1, 0, 0, 1]), 1.0, "Bell state: 1 bit")
check_close(ebits([0.5, 0.5, 0.5, 0.5]), 0.0, "|+>|+> is a product, although all amplitudes are non-zero", tol=1e-9)
check_close(ebits([0.5, 0.5, 0.5, -0.5]), 1.0, "one sign makes it maximally entangled")
```

**Line by line.**

- A matrix of rank 1 is a product. Its second singular value measures how far the state is from one.
:::

## 36.2 EPR and Bell

Singlet: opposite results along *any* common axis. EPR (1935): if I can predict the distant result without touching it, it must have existed before. So assume hidden variables λ and local answers $A(\mathbf a,\lambda),B(\mathbf b,\lambda)=\pm1$. Then for any four settings (**CHSH**)

$$|S|=|E(a,b)-E(a,b')+E(a',b)+E(a',b')|\le2 .$$

Proof: $B-B'$ or $B+B'$ is 0 and the other ±2. Quantum: $E(\mathbf a,\mathbf b)=-\mathbf a\cdot\mathbf b$. At angles 0°, 45°, 90°, 135°: $|S|=2\sqrt2$. Experiments since 1972, without loopholes since 2015, agree with quantum mechanics. **No local hidden-variable theory is possible.**

It can't be used to send messages: $\rho_B$ doesn't depend on what's done at A.

:::widget chsh
:::

:::quiz single
Alice measures her half of a singlet. What changes for Bob?
- [ ] His results become certain, and he notices
- [ ] His particle moves
- [x] Nothing he can observe; only when results are compared the correlation shows
- [ ] His particle's density matrix
> For Alice, Bob's state is now known. For Bob it's still $\frac12$ until he gets a classical message.
:::

:::quiz single
Which value of the CHSH sum proves that no local hidden-variable theory works?
- [ ] 1.9
- [x] 2.4
- [ ] 0
- [ ] 2.0
> Anything clearly above 2. Quantum mechanics allows up to 2.83.
:::

## 36.3 Using it

**No cloning**: linear operators can't copy unknown states. From $\ket0\to\ket{00}$, $\ket1\to\ket{11}$ follows $\ket+\to\ket{\Phi^+}\ne\ket{++}$.

- **Dense coding**: 2 classical bits by sending 1 qubit of a pair.
- **Teleportation**: 1 qubit by sending 2 classical bits and using up 1 pair. The original is destroyed.
- **Key distribution**: eavesdropping shows up as errors or a smaller $S$.

## 36.4 Computing

Gates are unitary matrices: H, T and CNOT suffice for everything.

$$H=\tfrac1{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix},\quad T=\begin{pmatrix}1&0\\0&\ee^{\ii\pi/4}\end{pmatrix},\quad\text{CNOT}:\ket{x,y}\to\ket{x,x\oplus y}.$$

- **Grover**: search among $N$ in $\frac\pi4\sqrt N$ steps.
- **Shor**: factoring in polynomial time by finding a period with the quantum Fourier transform.
- **Simulation** of quantum systems: Feynman's original idea and probably the first use.

A quantum computer doesn't "try all answers at once" and read them: a measurement yields one. Interference must raise the right one.

**Error correction**: three qubits correct one bit flip, nine or seven any single error, surface codes with thousands per logical qubit. Errors are measured without measuring the data. Below a threshold of about 1 % larger codes get better; this was shown in 2024.

:::exercise Teleportation
Write `teleport(psi, m0, m1)`: qubit 0 holds `psi`, qubits 1, 2 are $\Phi^+$. Apply CNOT(0→1), H on 0, project on results `m0`, `m1`, then correct qubit 2 with $X^{m_1}$, then $Z^{m_0}$. Return the normalised state of qubit 2.

```python starter
import numpy as np

def teleport(psi, m0, m1):
    return np.array([1.0, 0.0])
```

```python solution
import numpy as np

def teleport(psi, m0, m1):
    s = np.einsum("a,bc->abc", np.asarray(psi, complex), np.eye(2) / np.sqrt(2))
    s = np.stack([s[0], s[1][::-1]])                        # CNOT: flip qubit 1 if qubit 0 is 1
    s = np.einsum("xa,abc->xbc", np.array([[1, 1], [1, -1]]) / np.sqrt(2), s)
    q = s[m0, m1]
    if m1: q = q[::-1]
    if m0: q = q * np.array([1, -1])
    return q / np.linalg.norm(q)
```

```python tests
import numpy as np
psi = np.array([0.6, 0.8j])
for a in (0, 1):
    for b in (0, 1):
        check_close(abs(np.vdot(psi, teleport(psi, a, b))), 1.0, f"results {a}{b}: state arrives")
```

**Line by line.**

- All four results are equally likely and tell nothing about `psi`. Without the two bits Bob has a random state: no faster-than-light message.
:::

:::quiz single
Grover's search among a million entries needs about
- [x] 800 steps
- [ ] 1 step
- [ ] 20 steps
- [ ] 1 000 000 steps
> (π/4)·√(10⁶) = 785.
:::

## 36.5 Many particles

Entanglement of a region in a ground state usually grows with its *surface* (**area law**), logarithmically at critical points in 1D: $S=\frac c3\ln L$. That's why matrix product states work (module 38). Three or more: GHZ states $\ket{000}+\ket{111}$ contradict local realism without statistics.

:::quiz multi
Which statements are right?
- [x] CNOT turns $\ket+\ket0$ into a Bell state
- [x] $\lvert S\rvert\le2\sqrt2$ in quantum mechanics (Tsirelson)
- [ ] Entanglement allows faster-than-light signals
- [x] Teleportation destroys the original state
> No signalling is a theorem: local operations at A don't change $\rho_B$.
:::

## This module on one page

- Tensor products; Bell states; entropy of a part.
- CHSH: classical ≤ 2, quantum $2\sqrt2$.
- No cloning; teleportation: 1 pair + 2 bits.
- Gates H, T, CNOT; Grover $\frac\pi4\sqrt N$; Shor.

| Common mistake | Better |
|---|---|
| Correlation = entanglement | Gloves are correlated |
| "Superposition computes in parallel" | Interference does the work |

## Challenge questions

**1.** Show that a unitary can't clone two non-orthogonal states.

:::answer
$U\ket\psi\ket0=\ket\psi\ket\psi$, $U\ket\phi\ket0=\ket\phi\ket\phi$. Inner products: $\braket\psi\phi=\braket\psi\phi^2$, so 0 or 1.
:::

**2.** GHZ without inequalities?

:::answer
For $\frac{1}{\sqrt2}(\ket{000}-\ket{111})$: $\sigma_x\sigma_y\sigma_y=\sigma_y\sigma_x\sigma_y=\sigma_y\sigma_y\sigma_x=+1$ and $\sigma_x\sigma_x\sigma_x=-1$. Predetermined values ±1 give for the product of the first three $x_1x_2x_3=+1$. Contradiction in one run.
:::

## Plan your project: a small quantum laboratory

Write a state-vector simulator with gates; run a Bell test with random settings and finite statistics, including a local hidden-variable model; run Grover's search on 8 qubits; correct random bit flips with three qubits.

**Plan before you code.** A gate on qubit $q$: reshape the state so that $q$ is one axis.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
rng = np.random.default_rng(12)

class Q:                                                       # state-vector simulator, qubit 0 is the first axis
    def __init__(self, n): self.n = n; self.s = np.zeros([2] * n, complex); self.s[(0,) * n] = 1
    def g(self, U, q): self.s = np.moveaxis(np.tensordot(U, self.s, (1, q)), 0, q); return self
    def cx(self, c, t):
        i = [slice(None)] * self.n; i[c] = 1; self.s[tuple(i)] = np.flip(self.s[tuple(i)], t - (t > c)).copy(); return self
    def p(self): return abs(self.s.ravel()) ** 2
H = np.array([[1, 1], [1, -1]]) / np.sqrt(2); X = np.array([[0, 1], [1, 0.0]]); Z = np.diag([1, -1.0])
rot = lambda t: np.array([[np.cos(t / 2), np.sin(t / 2)], [-np.sin(t / 2), np.cos(t / 2)]])      # measure along angle t

A, B = (0, np.pi / 2), (np.pi / 4, 3 * np.pi / 4)
def singlet_run(a, b, n):
    q = Q(2).g(X, 0).g(X, 1).g(H, 0).cx(0, 1).g(rot(a), 0).g(rot(b), 1)
    r = rng.choice(4, n, p=q.p()); return (1 - 2 * (r >> 1)) * (1 - 2 * (r & 1))
def hidden_run(a, b, n):                                       # each pair carries a direction; answers are its sign
    l = rng.uniform(0, 2 * np.pi, n); return -np.sign(np.cos(a - l)) * np.sign(np.cos(b - l))
print("CHSH test, 50000 pairs per setting   E(a,b)   E(a,b')   E(a',b)   E(a',b')     |S|")
for name, f in (("quantum singlet", singlet_run), ("local hidden variables", hidden_run)):
    E = [f(a, b, 50000).mean() for a in A for b in B]; print(f"   {name:30s} " + "  ".join(f"{e:+.3f} " for e in E) + f"    {abs(E[0]-E[1]+E[2]+E[3]):.3f}")
print("   bounds: 2 for local theories, 2 sqrt(2) =", round(2 * np.sqrt(2), 3), "for quantum mechanics")

n, target = 8, 147
q = Q(n); [q.g(H, i) for i in range(n)]
print("\nGrover: 256 entries, one marked; probability of the right answer")
out = []
for k in range(1, 26):
    s = q.s.ravel(); s[target] *= -1; s = 2 * s.mean() - s; q.s = s.reshape([2] * n)
    if k in (1, 3, 6, 9, 12, 15, 25): out.append(f"{k}: {q.p()[target]:.3f}")
print("   after step " + ",  ".join(out), f"\n   best at pi/4 sqrt(256) = {np.pi/4*16:.1f}; theory for step 12: {np.sin(25*np.arcsin(1/16))**2:.3f}")

psi = np.array([0.6, 0.8j]); print("\nthree-qubit code against bit flips: failure rate\n    p       bare qubit    coded     3p^2 - 2p^3")
for p in (0.2, 0.05, 0.01):
    bad, N = 0, 20000
    for _ in range(N):
        e = rng.random(3) < p; s1, s2 = e[0] ^ e[1], e[1] ^ e[2]     # the two parities, measured without touching the data
        fix = {(1, 0): 0, (1, 1): 1, (0, 1): 2}.get((int(s1), int(s2)))
        if fix is not None: e[fix] ^= True
        bad += e[0]
    print(f"   {p:.2f}       {p:.4f}       {bad/N:.4f}     {3*p**2-2*p**3:.4f}")
c = Q(3).g(np.array([[psi[0], -np.conj(psi[1])], [psi[1], np.conj(psi[0])]]), 0).cx(0, 1).cx(0, 2); c.g(X, 1)
v = c.s.ravel(); par = lambda i, j: sum(abs(v[k]) ** 2 * (-1) ** ((k >> 2 - i & 1) + (k >> 2 - j & 1)) for k in range(8))
print(f"   a flip on qubit 1 of the coded state: parities Z0Z1 = {par(0,1):+.0f}, Z1Z2 = {par(1,2):+.0f}: error found, amplitudes 0.6 and 0.8 untouched")
```

The program prints:

```text
CHSH test, 50000 pairs per setting   E(a,b)   E(a,b')   E(a',b)   E(a',b')     |S|
   quantum singlet                -0.714   +0.708   -0.703   -0.709     2.835
   local hidden variables         -0.504   +0.501   -0.497   -0.501     2.003
   bounds: 2 for local theories, 2 sqrt(2) = 2.828 for quantum mechanics

Grover: 256 entries, one marked; probability of the right answer
   after step 1: 0.035,  3: 0.180,  6: 0.528,  9: 0.861,  12: 1.000,  15: 0.871,  25: 0.002 
   best at pi/4 sqrt(256) = 12.6; theory for step 12: 1.000

three-qubit code against bit flips: failure rate
    p       bare qubit    coded     3p^2 - 2p^3
   0.20       0.2000       0.1040     0.1040
   0.05       0.0500       0.0080     0.0073
   0.01       0.0100       0.0002     0.0003
   a flip on qubit 1 of the coded state: parities Z0Z1 = -1, Z1Z2 = -1: error found, amplitudes 0.6 and 0.8 untouched
```

**Line by line.**

- `tensordot` applies a $2\times2$ matrix along one axis of an $n$-dimensional array: that's a full simulator in a few lines.
- The quantum pairs give $|S|\approx2.83$. The hidden-variable model reaches 2 at most, within statistics: no cleverer local model can do better.
- Grover's probability rises to nearly 1 at step 12 and *falls* again afterwards: more steps aren't better.
- The code reduces errors from $p$ to $3p^2$, useful for $p<\frac12$. The two parities are certain and say nothing about 0.6 and 0.8.
:::

**Going further.** Add phase flips and build Shor's nine-qubit code.

## The research frontier

Logical qubits that outlive their physical parts were demonstrated in 2024 and 2025. Entanglement entropy links quantum matter with black holes.

**Read next.** Module 37: the nucleus.

## Sixteen books, one chapter

:::merge
all: Composite systems allow entangled states whose correlations violate Bell's inequality.
griffiths 12:36.2,36.3 | ends the book with EPR, Bell and no-cloning.
sakurai 3:36.2 | places spin correlations and Bell's inequality next to angular momentum.
cohen 21:36.1,36.2,36.5 | closes volume III with a chapter on it, GHZ included.
ballentine 20:36.2; 21:36.1,36.3,36.4 | gives Bell's theorem with stronger versions and a new chapter on information.
weinberg 12:36.1,36.2,36.4 | explains entanglement, Bell and computing.
gottfried 12:36.2 | analyses experiments and hidden variables.
bransden 17:36.2 | explains EPR and Bell for undergraduates.
feynman 18:36.2 | discusses the EPR argument with positronium's photons.
differ: Angles are half as large for photon polarisation as for spins.
:::

**Further reading on this topic**

:::books
ballentine | Chapters 20 and 21 | Careful theory
cohen | Chapter XXI | Detailed and modern
:::
