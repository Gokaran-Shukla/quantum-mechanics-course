---
title: "Postulates, Measurement and Uncertainty"
part: Part I · Foundations
focus: ★★★ Core
time: 6 h
summary: The rules of the game. State, observable, Born's rule, collapse and time evolution; expectation values and spreads; the uncertainty relation and what it doesn't say; compatible observables and sequences of measurements; minimum-uncertainty packets; energy and time; and what stays open. Project - a virtual laboratory for sequences of measurements.
tag: Five sentences contain the theory. The rest is working out what they mean.
first: 1,2,3,5
---

All of non-relativistic quantum mechanics follows from a handful of postulates. They're easy to state and to use. They're also strange, and it helps to say clearly what they claim and what they don't.

:::start
plain: Ask a coin on the table "heads or tails?" and it already has the answer. Ask an electron "up or down?" and the answer is made at that moment. Ask again and you get the same. Ask a different question in between, and the first answer is lost.
can: predict probabilities and averages for any measurement
can: use the uncertainty relation correctly
can: follow a chain of measurements
words: postulate, Born rule, observable, expectation value, standard deviation, collapse, compatible observables, uncertainty relation, stationary state
:::

## 3.1 Five postulates

1. **State.** An isolated system is described by a normalised ket $\ket\psi$. An overall phase $\ee^{\ii\alpha}$ has no meaning.
2. **Observable.** Each measurable quantity corresponds to a Hermitian operator $A$. Only its eigenvalues can be found.
3. **Born's rule.** The probability to find $a$ is $P(a)=|\braket a\psi|^2$ (for degenerate $a$: $\bra\psi P_a\ket\psi$ with the projector on its subspace).
4. **After the measurement** with result $a$ the state is $\frac{P_a\ket\psi}{\lVert P_a\ket\psi\rVert}$.
5. **Between measurements** $\ii\hbar\frac{\dd}{\dd t}\ket\psi=H\ket\psi$.

A composite system lives in the **tensor product** of the spaces of its parts (module 36).

The average over many identical experiments is the **expectation value**

$$\expval A=\sum_aa\,P(a)=\bra\psi A\ket\psi,\qquad(\Delta A)^2=\expval{A^2}-\expval A^2 .$$

$\Delta A=0$ exactly when $\ket\psi$ is an eigenvector.

:::quiz single
$H$ has eigenvalues 1 and 3 eV, and $\ket\psi=\sqrt{\tfrac34}\ket1+\ii\sqrt{\tfrac14}\ket3$. What will one energy measurement show?
- [x] Either 1 eV or 3 eV, with probabilities 3/4 and 1/4
- [ ] $1+3\ii$ eV
- [ ] 1.5 eV
- [ ] 2 eV
> 1.5 eV is the average of many measurements. A single one gives an eigenvalue.
:::

## 3.2 The uncertainty relation

For any state and any two Hermitian operators (Robertson):

$$\boxed{\;\Delta A\,\Delta B\ge\tfrac12\left|\expval{[A,B]}\right|\;},\qquad\Delta x\,\Delta p\ge\frac\hbar2 .$$

It follows from Schwarz's inequality in three lines. What it says: no state has both sharp. It's a statement about *preparation*, not about clumsy apparatus. The spreads are measured on many copies, position on some and momentum on others.

Equality for $x$ and $p$ needs a Gaussian. Consequences:

- **Zero-point energy**: a particle in a box of size $L$ has $E\gtrsim\frac{\hbar^2}{2mL^2}$.
- **Atoms don't collapse** (module 1).
- **Helium doesn't freeze** at normal pressure: zero-point motion is too strong.

:::widget uncertainty
:::

:::exercise Test the relation
Write `spread(psi, A)` and `margin(psi, A, B)` $=\Delta A\Delta B-\frac12|\expval{[A,B]}|$.

```python starter
import numpy as np

def spread(psi, A):
    return abs(np.vdot(psi, A @ psi))

def margin(psi, A, B):
    return spread(psi, A) * spread(psi, B)
```

```python solution
import numpy as np

def spread(psi, A):
    m = np.vdot(psi, A @ psi).real
    return np.sqrt(max(0.0, np.vdot(A @ psi, A @ psi).real - m * m))

def margin(psi, A, B):
    return spread(psi, A) * spread(psi, B) - abs(np.vdot(psi, (A @ B - B @ A) @ psi)) / 2
```

```python tests
import numpy as np, qm
rng = np.random.default_rng(1)
Jx, Jy, Jz = qm.spin(1)
v = [rng.normal(size=3) + 1j * rng.normal(size=3) for _ in range(300)]
check(min(margin(p / np.linalg.norm(p), Jx, Jy) for p in v) > -1e-12, "never violated")
up = np.array([1, 0, 0], complex)
check_close(margin(up, Jx, Jy), 0.0, "equality for the state with largest m", tol=1e-12)
check_close(spread(up, Jx), np.sqrt(0.5), "Jx is spread although Jz is sharp")
```

**Line by line.**

- $\expval{A^2}=\lVert A\psi\rVert^2$ for Hermitian $A$. That's faster than squaring the matrix.
- For spins the right side depends on the state and can be zero. The relation is then empty, and sharper ones exist.
:::

:::quiz single
An electron is confined to 1 Å. The uncertainty relation says its kinetic energy is at least about
- [ ] zero
- [x] 1 eV
- [ ] 1 meV
- [ ] 1 MeV
> ħ²/(8mΔx²) = 7.62/8 ≈ 1 eV. That's the scale of chemistry.
:::

## 3.3 Sequences

Measure $A$, get $a$. Measure $A$ again: $a$ again. Measure $B$ in between, with $[A,B]\ne0$: the old value is gone. If $[A,B]=0$ all results can stand together: **compatible** observables.

A sharp test of the postulates: a filter that blocks *nothing* on its own can *open* the way for others. Take spin up along $z$, then a filter for down along $z$: nothing passes. Insert a filter for $+x$ between them and a quarter passes.

:::quiz single
S_z is measured and gives +ħ/2. Then S_x gives −ħ/2. What will S_z give now?
- [x] +ħ/2 or −ħ/2, each with probability ½
- [ ] −ħ/2 for certain
- [ ] zero
- [ ] +ħ/2 for certain
> The second measurement erased the first result.
:::

## 3.4 Energy and time

Time isn't an operator, so $\Delta E\Delta t\ge\hbar/2$ needs a definition of $\Delta t$. For any observable, $\Delta t=\frac{\Delta A}{|\dd\expval A/\dd t|}$ is the time in which its mean moves by one standard deviation. So a state changes quickly only if its energy is spread. A state with sharp energy is **stationary**: nothing measurable changes.

Decaying states with lifetime $\tau$ have a width $\Gamma=\hbar/\tau$. A lifetime of 1 ns means $0.66\,\mu$eV.

:::exercise Speed limit
A state needs at least $t=\frac{\pi\hbar}{2\Delta E}$ to become orthogonal to itself (Mandelstam and Tamm). For $\ket\psi=\frac{1}{\sqrt2}(\ket{E_1}+\ket{E_2})$ write `overlap(E1, E2, t)` $=|\braket{\psi(0)}{\psi(t)}|^2$ and `first_zero(E1, E2)` ($\hbar=1$).

```python starter
import numpy as np

def overlap(E1, E2, t):
    return 1.0

def first_zero(E1, E2):
    return 0.0
```

```python solution
import numpy as np

def overlap(E1, E2, t):
    return abs(0.5 * np.exp(-1j * E1 * t) + 0.5 * np.exp(-1j * E2 * t)) ** 2

def first_zero(E1, E2):
    return np.pi / abs(E2 - E1)
```

```python tests
import numpy as np
t = first_zero(1.0, 3.5)
check_close(overlap(1.0, 3.5, t), 0.0, "orthogonal at that time", tol=1e-12)
check_close(t, np.pi / (2 * 1.25), "equals the speed limit, since Delta E = 1.25")
```

**Line by line.**

- Two equal levels reach the limit exactly. Gates of quantum computers are limited in this way.
:::

## 3.5 What the postulates leave open

Postulate 5 is smooth and reversible, postulate 4 sudden and random. When exactly does which one apply? Decoherence (module 35) explains why interference between macroscopically different states can't be seen. It doesn't say why *one* result occurs. Interpretations (Copenhagen, many worlds, pilot wave, statistical) agree on all predictions and differ in the story. Bell's theorem (module 36) shows that no story with local hidden values works.

:::quiz multi
Which claims does the uncertainty relation make?
- [ ] Better instruments will remove it
- [ ] Every measurement disturbs the system by at least $\hbar$
- [x] There's no state with sharp position and sharp momentum
- [x] A narrower packet contains a wider range of momenta
> Disturbance is a separate question with its own, more recent, inequalities.
:::

## This module on one page

- State, observable, $P(a)=|\braket a\psi|^2$, projection, Schrödinger's equation.
- $\expval A=\bra\psi A\ket\psi$.
- $\Delta A\Delta B\ge\frac12|\expval{[A,B]}|$.
- Commuting observables can be known together.
- Sharp energy = nothing changes.

| Common mistake | Better |
|---|---|
| Expectation value = the most likely result | It may never occur |
| "Uncertainty is due to the measurement" | It's a property of states |

## Challenge questions

**1.** Derive the uncertainty relation.

:::answer
Let $f=(A-\expval A)\psi$, $g=(B-\expval B)\psi$. Schwarz: $(\Delta A)^2(\Delta B)^2=\braket ff\braket gg\ge|\braket fg|^2\ge(\Im\braket fg)^2$. And $2\ii\,\Im\braket fg=\braket fg-\braket gf=\expval{[A,B]}$.
:::

**2.** A particle is in an energy eigenstate. Its position is measured exactly. What about its energy afterwards?

:::answer
The new state is very narrow, so its momentum is widely spread, and so is the energy. On average the energy is much larger. It comes from the measuring device.
:::

## Plan your project: a measurement laboratory

Simulate a beam of spin-½ particles that goes through a chain of Stern–Gerlach magnets with any directions. Reproduce the three-filter effect, compare with theory, and find how much of a beam survives $N$ filters that turn step by step from $+z$ to $-z$.

**Plan before you code.** Eigenvectors of $\mathbf n\cdot\boldsymbol\sigma$. For each particle draw the result with Born's rule and project.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
import qm
rng = np.random.default_rng(2)

def axis(theta, phi=0.0):                                     # eigenvectors of n.sigma: columns (+, -)
    n = np.sin(theta) * (np.cos(phi) * qm.sx + np.sin(phi) * qm.sy) + np.cos(theta) * qm.sz
    return np.linalg.eigh(n)[1][:, ::-1]

def beam(start, filters, n=40000):
    """filters: list of (angle, wanted result +1/-1 or 0 for 'measure but let all pass'). Returns the share that survives."""
    psi = np.repeat(start[None], n, axis=0)
    for th, want in filters:
        v = axis(th)
        p = abs(psi @ v[:, 0].conj()) ** 2                     # Born's rule for +
        plus = rng.random(len(psi)) < p
        psi = np.where(plus[:, None], v[:, 0], v[:, 1])        # state after the measurement
        if want: psi = psi[plus == (want > 0)]
    return len(psi) / n

up = np.array([1, 0], complex)
print("filters                                   simulation   theory")
print(f"z-down                                      {beam(up, [(0, -1)]):.4f}     0.0000")
print(f"x-up, then z-down                           {beam(up, [(np.pi/2, 1), (0, -1)]):.4f}     0.2500")
print(f"x measured but nothing blocked, z-down      {beam(up, [(np.pi/2, 0), (0, -1)]):.4f}     0.5000")
print("\nN filters turning from +z to -z       simulation   cos^2N(pi/2N)")
for N in (1, 2, 5, 20, 100):
    f = [((k + 1) * np.pi / N, 1) for k in range(N)]
    print(f"  N = {N:3d}                               {beam(up, f):.4f}     {np.cos(np.pi/2/N)**(2*N):.4f}")
psi = np.array([np.cos(0.4), np.sin(0.4) * np.exp(0.9j)])
print("\nmean of many measurements against <psi|A|psi>:")
for name, th, A in (("sigma_x", np.pi / 2, qm.sx), ("sigma_z", 0.0, qm.sz)):
    print(f"  {name}   {2*beam(psi, [(th, 1)], 200000)-1:+.4f}   {qm.expect(psi, A):+.4f}")
```

The program prints:

```text
filters                                   simulation   theory
z-down                                      0.0000     0.0000
x-up, then z-down                           0.2518     0.2500
x measured but nothing blocked, z-down      0.4974     0.5000

N filters turning from +z to -z       simulation   cos^2N(pi/2N)
  N =   1                               0.0000     0.0000
  N =   2                               0.2485     0.2500
  N =   5                               0.6064     0.6054
  N =  20                               0.8844     0.8838
  N = 100                               0.9745     0.9756

mean of many measurements against <psi|A|psi>:
  sigma_x   +0.4467   +0.4459
  sigma_z   +0.6950   +0.6967
```

**Line by line.**

- `psi @ v.conj()` is $\braket{+}{\psi}$ for all particles at once.
- Without the middle filter nothing passes. With it a quarter does. *Measuring* $x$ without blocking anybody even lets half pass. Classical filters can only reduce a beam.
- Many small turns lead the spin along: with 100 filters almost all particles end up in the state that was forbidden at the start. The survival tends to 1: the **quantum Zeno effect** used as a steering wheel.
- The average of single results agrees with $\bra\psi A\ket\psi$ within $1/\sqrt n$.
:::

**Going further.** Add spin 1 with three outcomes, and check the interference between two paths when the middle magnet doesn't record the result.

## The research frontier

Weak measurements extract a little information with little disturbance and follow single trajectories of superconducting qubits. Error correction measures *errors* without measuring the state.

**Read next.** Module 4: everything so far in the smallest possible system.

## Sixteen books, one chapter

:::merge
all: Vectors give probabilities by Born's rule, and incompatible quantities obey an uncertainty relation.
griffiths 3:3.1,3.2,3.4 | derives the generalised uncertainty principle and explains energy and time well.
sakurai 1:3.1,3.2,3.3 | lets the postulates grow out of sequential Stern–Gerlach experiments.
shankar 4:3.1,3.3; 9:3.2,3.4 | states them in a table against classical mechanics, and gives uncertainty its own chapter.
cohen 3:3.1,3.2,3.4 | discusses physical content and consequences for 180 pages.
ballentine 2:3.1; 9:3.5 | defends the statistical interpretation and criticises careless talk about collapse.
landau 1:3.1,3.2 | begins with the uncertainty principle and the role of the classical apparatus.
weinberg 3:3.1,3.5 | is frank that he finds no interpretation satisfactory.
feynman 3:3.1,3.3 | works with filters in series.
dirac 4:3.2 | derives commutators from Poisson brackets.
messiah 4:3.2; 8:3.1,3.3 | separates statistical interpretation from formalism.
merzbacher 4:3.1 | states the principles of wave mechanics.
zettili 3:3.1,3.2,3.3 | drills the postulates with examples.
gottfried 1:3.1; 12:3.5 | returns to interpretation at the end, with Bell's theorem.
bransden 2:3.2; 5:3.1,3.3; 17:3.5 | has an accessible chapter on measurement.
differ: Whether collapse is a postulate (Cohen-Tannoudji), a convenience (Ballentine) or an open question (Weinberg).
:::

**Further reading on this topic**

:::books
cohen | Chapter III | Every consequence spelled out
ballentine | Chapters 2 and 9 | A critical view
:::
