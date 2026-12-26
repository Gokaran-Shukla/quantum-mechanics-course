---
title: "Lippmann–Schwinger, S Matrix, Inelastic Scattering"
part: Part IV · Approximations and Scattering
focus: ★ Specialised
time: 5 h
summary: The general theory of collisions. Green's functions and the Lippmann–Schwinger equation; T and S matrices; unitarity; many channels and inelastic processes; poles of S as bound states and resonances; Fano line shapes; neutron scattering from many-body systems. Project - two coupled channels with a Feshbach resonance.
tag: The S matrix connects what comes in with what goes out, and must conserve probability.
first: 1,2,4
---

Real collisions excite atoms, break nuclei and create particles. A few general ideas organise them all.

:::start
plain: Think of a railway station with several tracks. Trains arrive on one and leave on others. The timetable that says how many leave on each is the S matrix. No train may vanish, so the rows must add up to one.
can: solve an integral equation for scattering
can: use unitarity with several channels
can: explain asymmetric resonances
words: Green's function, Lippmann–Schwinger equation, T matrix, S matrix, unitarity, inelastic scattering, Feshbach resonance, Fano line shape, structure factor
:::

## 21.1 The integral equation

$(E-H_0)\ket\psi=V\ket\psi$ with outgoing waves:

$$\ket{\psi^+}=\ket{\mathbf k}+\frac{1}{E-H_0+\ii0}V\ket{\psi^+},\qquad G_0^+(\mathbf r)=-\frac{m}{2\pi\hbar^2}\frac{\ee^{\ii kr}}r .$$

Iterate: Born series. Define $T$ by $T\ket{\mathbf k}=V\ket{\psi^+}$:

$$T=V+VG_0^+T=\frac{V}{1-G_0^+V},\qquad f(\mathbf k',\mathbf k)=-4\pi^2\frac{m}{\hbar^2}\bra{\mathbf k'}T\ket{\mathbf k}\quad(\text{plane waves }(2\pi)^{-3/2}\ee^{\ii\mathbf k\cdot\mathbf r}).$$

The golden rule becomes exact if $V$ is replaced by $T$.

:::exercise One dimension
In 1D $G_0^+(x)=\frac{1}{\ii k}\ee^{\ii k|x|}$ ($\hbar=m=1$). Write `transmit(V, x, k)` that solves $\psi=\ee^{\ii kx}+\int G_0V\psi$ as a linear system on a midpoint grid and returns $T=|1+\frac1{\ii k}\int\ee^{-\ii kx}V\psi|^2$.

```python starter
import numpy as np

def transmit(V, x, k):
    h = x[1] - x[0]
    return abs(1 + np.sum(V) * h / (1j * k)) ** 2
```

```python solution
import numpy as np

def transmit(V, x, k):
    h = x[1] - x[0]; p = np.exp(1j * k * x)
    G = np.exp(1j * k * abs(x[:, None] - x)) / (1j * k)
    psi = np.linalg.solve(np.eye(len(x)) - G * V * h, p)
    return abs(1 + np.sum(p.conj() * V * psi) * h / (1j * k)) ** 2
```

```python tests
import numpy as np
a, V0 = 2.0, 0.8
x = (np.arange(600) + 0.5) * a / 600
for E in (0.4, 1.5):
    q = np.sqrt(2 * (E - V0) + 0j)
    ex = 1 / (1 + V0**2 * (np.sin(q * a) ** 2).real / (4 * E * (E - V0)))
    check_close(transmit(np.full(600, V0), x, np.sqrt(2 * E)), ex, f"barrier at E = {E}: exact", tol=1e-4)
```

**Line by line.**

- Replacing `solve` by `p` itself is the Born approximation. It gives $T>1$ sometimes, which shows it doesn't conserve probability.
:::

## 21.2 The S matrix

$S_{fi}=\delta_{fi}-2\pi\ii\,\delta(E_f-E_i)T_{fi}$, $S^\dagger S=1$. For one partial wave $S_l=\ee^{2\ii\delta_l}$. Unitarity gives the optical theorem for any interaction. As a function of complex momentum $S_l$ has poles:

- on the positive imaginary axis: **bound states**, $k=\ii\kappa$;
- just below the real axis: **resonances**, $E=E_r-\ii\frac\Gamma2$;
- on the negative imaginary axis: virtual states (singlet np).

:::quiz single
A pole of the S matrix lies just below the real energy axis. It describes
- [ ] a stable bound state
- [ ] a mistake
- [ ] a free particle
- [x] a resonance with a finite lifetime
> The distance from the axis is half the width.
:::

## 21.3 Many channels

A target with internal states defines channels. A channel is open if there's enough energy. With absorption $S_l=\eta_l\ee^{2\ii\delta_l}$, $\eta_l\le1$:

$$\sigma_{el}=\frac\pi{k^2}\sum(2l+1)|1-S_l|^2,\qquad\sigma_{inel}=\frac\pi{k^2}\sum(2l+1)(1-|S_l|^2).$$

There's no absorption without elastic scattering: a black disc has $\sigma_{el}=\sigma_{inel}=\pi R^2$.

:::widget fano
:::

:::quiz single
In one partial wave, what's the largest possible inelastic cross section, and the elastic one then?
- [ ] No limit
- [ ] $\frac{\pi}{k^2}(2l+1)$ and 0
- [x] $\frac{\pi}{k^2}(2l+1)$ and the same
- [ ] $\frac{4\pi}{k^2}(2l+1)$ and 0
> At $S_l=0$ the outgoing wave is fully absorbed. Its absence is itself a scattered wave.
:::

## 21.4 Fano and Feshbach

If a discrete state overlaps a continuum, two ways lead to the same result and interfere:

$$\sigma\propto\frac{(q+\epsilon)^2}{1+\epsilon^2},\qquad\epsilon=\frac{E-E_r}{\Gamma/2}.$$

Asymmetric, with an exact zero. **Feshbach resonance**: the discrete state is a bound state in a *closed* channel. A magnetic field shifts it: $a(B)=a_{bg}\left(1-\frac{\Delta}{B-B_0}\right)$. That makes interactions in cold gases adjustable.

## 21.5 Scattering from many-body systems

Neutrons or light that lose energy $\hbar\omega$ and momentum $\hbar\mathbf q$ in a sample measure, in Born approximation, the **dynamic structure factor**

$$S(\mathbf q,\omega)=\sum_f|\bra f\rho_{\mathbf q}\ket i|^2\delta(\hbar\omega-E_f+E_i).$$

Its peaks are phonons and magnons (modules 31, 32). Detailed balance: $S(-\mathbf q,-\omega)=\ee^{-\hbar\omega/k_BT}S(\mathbf q,\omega)$.

:::exercise Two channels
$S$ for two open channels coupled at one point: $K$ matrix symmetric and real, $S=(1+\ii K)(1-\ii K)^{-1}$. Write `smatrix(K)` and `fractions(K)`: probabilities to leave in channels 1 and 2 when entering in 1.

```python starter
import numpy as np

def smatrix(K):
    return np.eye(len(K)) + 2j * K

def fractions(K):
    return abs(smatrix(K)[:, 0]) ** 2
```

```python solution
import numpy as np

def smatrix(K):
    I = np.eye(len(K))
    return (I + 1j * K) @ np.linalg.inv(I - 1j * K)

def fractions(K):
    return abs(smatrix(K)[:, 0]) ** 2
```

```python tests
import numpy as np
K = np.array([[0.4, 0.7], [0.7, -0.2]])
S = smatrix(K)
check(np.allclose(S.conj().T @ S, np.eye(2)), "unitary for any real symmetric K")
check(np.allclose(S, S.T), "symmetric: forward and backward equal (time reversal)")
check_close(sum(fractions(K)), 1.0, "nothing is lost")
check_close(fractions(np.array([[0, 1.0], [1.0, 0]]))[1], 1.0, "K = sigma_x: complete transfer")
```

**Line by line.**

- Any approximation made for $K$ keeps probability conserved. That's why it's used for fits.
:::

:::quiz multi
Which statements are right?
- [ ] Inelastic scattering can occur without elastic
- [x] An asymmetric line shows interference with a background
- [x] Replacing $V$ by $T$ in the golden rule makes it exact
- [x] A pole of $S$ on the positive imaginary $k$ axis is a bound state
> See the black disc.
:::

:::quiz single
Neutrons lose 5 meV in a crystal. What have they created?
- [ ] A photon
- [ ] Nothing
- [ ] A positron
- [x] A phonon or a magnon
> The loss spectrum maps the excitations of the sample.
:::

## This module on one page

- $\psi=\phi+G_0V\psi$; $T=V+VG_0T$.
- $S^\dagger S=1$, poles = bound states and resonances.
- $\sigma_{el}\propto|1-S|^2$, $\sigma_{inel}\propto1-|S|^2$.
- Fano $(q+\epsilon)^2/(1+\epsilon^2)$; Feshbach $a(B)$.
- Neutrons measure $S(\mathbf q,\omega)$.

| Common mistake | Better |
|---|---|
| Truncated Born series | Violates unitarity; use $K$ or solve |
| Every peak is a Lorentzian | With background it's a Fano profile |

## Challenge questions

**1.** Show that the inelastic cross section of slow exothermic reactions goes as $\frac1v$.

:::answer
The flux divides by $v$, while $|\psi(0)|^2$ and the final density of states are constant: $\sigma\propto\frac1v$ (Bethe, Wigner). That's why thermal neutrons are absorbed so well.
:::

**2.** What does the pole structure say about time?

:::answer
$S(E)$ analytic in the upper half plane means no output before input: causality. It leads to dispersion relations between real and imaginary parts.
:::

## Plan your project: a tunable resonance

Two coupled square wells: an open channel and a closed one whose threshold is shifted by a field. Compute the scattering length against the field and the elastic cross section against energy, and fit the Feshbach formula and a Fano profile.

**Plan before you code.** Inside, diagonalise the $2\times2$ potential matrix. Outside, the closed channel decays. Match at $r=1$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

Vo, Vc, W = 3.6, 7.0, 0.25                                     # depths of open and closed channel, coupling
def phase(E, B):
    """s-wave phase shift in the open channel; the closed channel has its threshold at B."""
    U = np.array([[-Vo, W], [W, B - Vc]]); w, R = np.linalg.eigh(U)
    q = np.sqrt(2 * (E - w) + 0j)
    F = R @ np.diag(np.sin(q) / q) ; D = R @ np.diag(np.cos(q))     # two regular solutions and derivatives at r = 1
    kap = np.sqrt(2 * (B - E))
    c = np.array([D[1, 1] + kap * F[1, 1], -(D[1, 0] + kap * F[1, 0])])   # closed channel must decay: u' = -kap u
    u, du = F[0] @ c, D[0] @ c
    k = np.sqrt(2 * E)
    return (np.arctan2((k * u).real, du.real) - k + np.pi / 2) % np.pi - np.pi / 2

def length(B): k = 1e-4; return -np.tan(phase(k * k / 2, B)) / k
B = np.linspace(1.0, 6.0, 5001); a = np.array([length(b) for b in B])
i = int(np.argmax(np.where(np.sign(a[1:]) != np.sign(a[:-1]), abs(a[1:]) + abs(a[:-1]), 0)))
lo, hi = B[i], B[i + 1]
for _ in range(60):
    m = (lo + hi) / 2
    lo, hi = (m, hi) if np.sign(length(m)) == np.sign(length(B[i])) else (lo, m)
B0 = (lo + hi) / 2
near = [B0 + d for d in (-0.3, -0.2, 0.2, 0.3)]
A = np.array([[1, 1 / (b - B0)] for b in near]); abg, s = np.linalg.lstsq(A, np.array([length(b) for b in near]), rcond=None)[0]
print(f"resonance at B0 = {B0:.4f}; background a = {abg:.3f}, width Delta = {-s/abg:.4f}")
print("  B - B0      a (computed)    a_bg (1 - Delta/(B - B0))")
for d in (-0.5, -0.1, -0.01, 0.01, 0.05, 0.1, 0.5): print(f"  {d:+5.2f}      {length(B0+d):9.3f}          {abg + s/d:9.3f}")

b = B0 + 0.45
E = np.linspace(0.02, 1.4, 6901); d = np.unwrap(2 * np.array([phase(e, b) for e in E])) / 2
s0 = np.sin(d) ** 2; g = np.gradient(d, E); j = int(np.argmax(g))
print(f"\nelastic scattering with the closed-channel state above threshold: resonance at E = {E[j]:.4f}, width = {2/g[j]:.4f}")
G = 2 / g[j]; bg = d[j] - np.pi / 2; q = -1 / np.tan(bg)
print(f"background phase {bg:.3f}, Fano parameter q = {q:.3f}")
print("  epsilon    sin^2(delta)    Fano profile")
for x in (-6, -2, -q, 0, 1, 3, 6):
    e = E[j] + x * G / 2
    print(f"  {x:+6.2f}      {np.sin(phase(e, b))**2:.4f}         {np.sin(bg)**2*(q+x)**2/(1+x*x):.4f}")
```

The program prints:

```text
resonance at B0 = 4.0170; background a = 1.184, width Delta = 0.0092
  B - B0      a (computed)    a_bg (1 - Delta/(B - B0))
  -0.50          1.205              1.205
  -0.10          1.293              1.293
  -0.01          2.275              2.275
  +0.01          0.092              0.093
  +0.05          0.965              0.965
  +0.10          1.075              1.075
  +0.50          1.162              1.162

elastic scattering with the closed-channel state above threshold: resonance at E = 0.4456, width = 0.0150
background phase -1.055, Fano parameter q = 0.567
  epsilon    sin^2(delta)    Fano profile
   -6.00      0.5519         0.6040
   -2.00      0.2949         0.3111
   -0.57      0.0000         0.0000
   +0.00      0.2430         0.2430
   +1.00      0.9287         0.9289
   +3.00      0.9682         0.9629
   +6.00      0.9050         0.8822
```

**Line by line.**

- Inside the wells the two channels mix. Outside only the open one reaches infinity; the closed one must decay, which fixes the combination `c`.
- Moving the closed threshold brings its bound state to zero energy, and $a$ goes through infinity following the standard formula with three numbers.
- When the bound state lies *above* the open threshold it becomes a resonance in energy. Its line isn't a Lorentzian: at $\epsilon=-q$ the cross section vanishes exactly.
- Small deviations far from the centre come from the energy dependence of the background phase.
:::

**Going further.** Give the closed channel a loss and find the maximum of the inelastic cross section.

## The research frontier

Efimov states, three-body bound states at the point where two bodies just don't bind, were seen with Feshbach-tuned atoms in 2006. Amplitude methods compute gluon collisions without Feynman diagrams.

**Read next.** Part V: many particles, starting with charges in fields.

## Sixteen books, one chapter

:::merge
all: An integral equation and a unitary S matrix describe every collision, elastic or not.
sakurai 6:21.1,21.2,21.3 | develops T and S matrices and inelastic electron scattering.
mahan 10:21.1,21.3 | includes scattering by many particles and electron–solid collisions.
landau 18:21.3,21.2 | is the classic on inelastic collisions and threshold laws.
ballentine 16:21.1,21.2 | derives general theorems.
weinberg 8:21.1,21.2,21.3 | presents general scattering theory as in field theory.
messiah 19:21.1,21.2,21.3 | is a full treatise on collisions.
merzbacher 20:21.1,21.2 | formulates the theory with wave packets.
gottfried 9:21.3,21.5 | covers inelastic collisions, including photons and neutrons.
bransden 13:21.1,21.3 | connects to atomic collisions.
differ: Normalisation of plane waves changes the factor between T and f.
:::

**Further reading on this topic**

:::books
weinberg | Chapter 8 | General theory
landau | Chapter XVIII | Inelastic collisions
:::
