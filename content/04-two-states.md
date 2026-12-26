---
title: "Two-State Systems"
part: Part I · Foundations
focus: ★★★ Core
time: 6 h
summary: The smallest quantum systems, solved completely. Spin ½ and Pauli matrices; the Bloch sphere; time evolution as precession; tunnelling between two wells and the ammonia molecule; avoided crossings; Rabi oscillations in an oscillating field; neutrinos, kaons, benzene and qubits as the same problem. Project - drive a qubit and make gates.
tag: Two levels and one coupling. Ammonia clocks, neutrinos and qubits are the same calculation.
first: 1,2,3,4
---

A two-dimensional space has everything: superposition, interference, measurement, dynamics. And it can be solved by hand. Feynman builds his whole course on it, and today's quantum computers are made of it.

:::start
plain: Two equal swings joined by a weak spring. Push one, and after a while the other swings while the first rests, then back again. Two quantum states with a small coupling do the same with probability instead of motion.
can: use Pauli matrices and the Bloch sphere
can: solve any two-level problem, with or without a drive
can: recognise two-level systems in nature
words: spin one half, Pauli matrices, Bloch sphere, precession, tunnelling, avoided crossing, Rabi oscillation, qubit, neutrino oscillation
:::

## 4.1 Pauli matrices

$$\sigma_x=\begin{pmatrix}0&1\\1&0\end{pmatrix},\quad\sigma_y=\begin{pmatrix}0&-\ii\\\ii&0\end{pmatrix},\quad\sigma_z=\begin{pmatrix}1&0\\0&-1\end{pmatrix}.$$

$\sigma_i^2=1$, $\sigma_x\sigma_y=\ii\sigma_z$ (cyclic), $\{\sigma_i,\sigma_j\}=2\delta_{ij}$. Every $2\times2$ Hermitian matrix is

$$H=\epsilon_0+\tfrac12\hbar\,\boldsymbol\Omega\cdot\boldsymbol\sigma ,\qquad E_\pm=\epsilon_0\pm\tfrac12\hbar|\boldsymbol\Omega| .$$

Spin ½ has $\mathbf S=\frac\hbar2\boldsymbol\sigma$. Stern and Gerlach (1922) sent silver atoms through a magnet and found *two* spots, not a smear.

## 4.2 The Bloch sphere

Up to a phase every state is

$$\ket\psi=\cos\tfrac\theta2\ket0+\ee^{\ii\phi}\sin\tfrac\theta2\ket1\quad\leftrightarrow\quad\mathbf r=\expval{\boldsymbol\sigma}=(\sin\theta\cos\phi,\sin\theta\sin\phi,\cos\theta).$$

A point on a sphere. Orthogonal states are *opposite* points. The equation of motion is that of a gyroscope:

$$\frac{\dd\mathbf r}{\dd t}=\boldsymbol\Omega\times\mathbf r .$$

The state **precesses** about $\boldsymbol\Omega$. In a magnetic field an electron spin precesses at 28 GHz per tesla. After a full turn the ket changes sign: $\ee^{-\ii\pi\sigma_z}=-1$. Interference of neutrons has shown this minus sign.

:::widget bloch
:::

:::quiz single
$H=\frac{\hbar\omega}2\sigma_z$ and the start is $\ket{+x}$. When is the state $\ket{-x}$ reached?
- [x] At $t=\pi/\omega$
- [ ] Never
- [ ] At $t=2\pi/\omega$
- [ ] At once
> The vector turns in the equator with angular velocity $\omega$, so half a turn takes $\pi/\omega$.
:::

:::quiz single
How many real numbers describe the pure state of a qubit, up to an overall phase?
- [ ] 3
- [ ] 4
- [x] 2
- [ ] 1
> Two angles on the Bloch sphere.
:::

## 4.3 Tunnelling: ammonia

In NH₃ the nitrogen sits on one side of the hydrogen plane or on the other, $\ket L,\ket R$, with a small amplitude $-A$ to tunnel:

$$H=\begin{pmatrix}E_0+\mu F&-A\\-A&E_0-\mu F\end{pmatrix},\qquad E_\pm=E_0\pm\sqrt{A^2+(\mu F)^2}$$

($F$: electric field, $\mu$: dipole moment). Without a field the levels are symmetric and antisymmetric combinations, split by $2A=h\cdot23.79$ GHz. A nitrogen that starts left is found right with probability $\sin^2(At/\hbar)$. The first maser (Townes, 1954) used this line.

With growing $F$ the levels approach straight lines that would cross at $F=0$ but don't: an **avoided crossing**. This picture returns in atoms, bands and molecules.

:::exercise Any two-level system
Write `transition(t, delta, V)` for $H=\frac12\begin{pmatrix}\delta&2V\\2V&-\delta\end{pmatrix}$ ($\hbar=1$): the probability to be in state 2 when starting in 1, by matrix exponential (`qm.expm_h`), and `rabi(t, delta, V)` with the formula $\frac{4V^2}{\Omega^2}\sin^2\frac{\Omega t}2$, $\Omega=\sqrt{\delta^2+4V^2}$.

```python starter
import numpy as np, qm

def transition(t, delta, V):
    return 0.0

def rabi(t, delta, V):
    return np.sin(V * t) ** 2
```

```python solution
import numpy as np, qm

def transition(t, delta, V):
    H = np.array([[delta, 2 * V], [2 * V, -delta]]) / 2
    return abs(qm.expm_h(H, t)[1, 0]) ** 2

def rabi(t, delta, V):
    W = np.sqrt(delta**2 + 4 * V**2)
    return 4 * V**2 / W**2 * np.sin(W * t / 2) ** 2
```

```python tests
for t, d, V in ((1.0, 0.0, 0.5), (2.3, 1.0, 0.4), (7.0, -3.0, 0.2)):
    check_close(transition(t, d, V), rabi(t, d, V), f"detuning {d}: formula and matrix agree", tol=1e-10)
check_close(rabi(np.pi / 2, 0.0, 1.0), 1.0, "equal levels: complete transfer")
```

**Line by line.**

- With detuning the transfer is faster but never complete. The coupling must compete with the energy difference.
:::

## 4.4 Driving: Rabi oscillations

Two levels separated by $\hbar\omega_0$, driven by $\hbar\Omega_R\cos\omega t\,\sigma_x$. In a frame that rotates with the drive, dropping the fast term (rotating-wave approximation), one gets the static problem above with $\delta=\omega_0-\omega$ and $2V=\Omega_R$:

$$P_2(t)=\frac{\Omega_R^2}{\Omega_R^2+\delta^2}\sin^2\frac{\sqrt{\Omega_R^2+\delta^2}\;t}2 .$$

On resonance any weak field moves *all* the population: a $\pi$ pulse with $\Omega_Rt=\pi$. A $\frac\pi2$ pulse makes an equal superposition. Magnetic resonance, atomic clocks and qubit gates are all this formula.

:::quiz single
On resonance the drive is made four times weaker. The π pulse must be
- [ ] equally long
- [ ] four times shorter
- [x] four times longer
- [ ] sixteen times longer
> The product of Rabi frequency and time must be π.
:::

## 4.5 The same problem everywhere

| System | The two states | Splitting |
|---|---|---|
| Spin in a field | up, down | GHz |
| Ammonia | N left, right | 24 GHz |
| H₂⁺ | electron at proton 1, 2 | eV: the chemical bond |
| Benzene | two bond patterns | eV |
| Neutrino | flavour against mass | $10^{-12}$ eV and below |
| Superconducting qubit | two lowest levels | 5 GHz |

**Neutrinos** are produced as $\nu_e$ or $\nu_\mu$, which are mixtures of states with definite mass. Over a distance $L$

$$P(\nu_\mu\to\nu_\tau)=\sin^22\theta\,\sin^2\left(1.267\,\frac{\Delta m^2[\text{eV}^2]\,L[\text{km}]}{E[\text{GeV}]}\right).$$

Seeing it (1998) proved that neutrinos have mass.

:::exercise Neutrinos from the atmosphere
With $\Delta m^2=2.5\times10^{-3}$ eV² and maximal mixing write `survival(L, E)` for $\nu_\mu$, and `best_distance(E)` where the first minimum lies.

```python starter
import numpy as np

def survival(L, E):
    return 1.0

def best_distance(E):
    return 0.0
```

```python solution
import numpy as np

def survival(L, E):
    return 1 - np.sin(1.267 * 2.5e-3 * L / E) ** 2

def best_distance(E):
    return np.pi / 2 * E / (1.267 * 2.5e-3)
```

```python tests
import numpy as np
check(survival(20, 1.0) > 0.99, "from above (20 km): all arrive")
E = np.linspace(0.5, 1.5, 20001)
check_close(np.mean(survival(12800, E)), 0.5, "through the Earth: half are missing", tol=0.05)
check_close(best_distance(0.6), 297.6, "T2K: 295 km is chosen for 0.6 GeV", tol=1)
```

**Line by line.**

- Over 12 800 km the phase makes several turns within the energy spread, so only the average ½ is seen.
:::

:::quiz multi
What do ammonia and a chemical bond have in common?
- [x] A particle or arrangement can be in two equivalent places
- [x] The ground state is the symmetric combination
- [x] The energy gain equals the tunnelling amplitude
- [ ] Both need a magnetic field
> In H₂⁺ the electron shared between two protons lowers its energy by the exchange amplitude. That *is* the bond (module 25).
:::

## This module on one page

- $H=\epsilon_0+\frac\hbar2\boldsymbol\Omega\cdot\boldsymbol\sigma$, $E=\epsilon_0\pm\frac\hbar2\Omega$.
- States = points on the Bloch sphere, motion = precession about $\boldsymbol\Omega$.
- Coupling $A$: splitting $2A$, transfer $\sin^2(At/\hbar)$, avoided crossing.
- Drive: Rabi formula. $\pi$ pulse flips, $\pi/2$ makes a superposition.

| Common mistake | Better |
|---|---|
| Orthogonal states at 90° on the Bloch sphere | They're at 180° |
| Weak drive = weak effect | On resonance it only takes longer |

## Challenge questions

**1.** Why does the symmetric combination have the lower energy?

:::answer
With $\bra LH\ket R=-A<0$ the state $\frac{1}{\sqrt2}(\ket L+\ket R)$ has energy $E_0-A$. Physically its wave function has no node between the wells, so less curvature and less kinetic energy. For one particle this is always so.
:::

**2.** Two spin echoes: after a $\frac\pi2$ pulse spins with slightly different fields fan out. What does a $\pi$ pulse at time $\tau$ do?

:::answer
It mirrors the fan: the fast ones are now behind. At $2\tau$ all have caught up and the signal returns. Static differences are undone, random changes in between aren't. That's how $T_2$ is measured (module 14).
:::

## Plan your project: drive a qubit

Integrate the full time-dependent Schrödinger equation for a driven two-level system, without the rotating-wave approximation. Compare with Rabi's formula for weak and strong drive, scan the frequency to get the resonance curve, and build a NOT and a square-root-of-NOT gate.

**Plan before you code.** Small steps with the exact exponential of the midpoint Hamiltonian: $\ee^{-\ii\mathbf a\cdot\boldsymbol\sigma}=\cos a-\ii\frac{\mathbf a\cdot\boldsymbol\sigma}a\sin a$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

def run(w0, w, W, T, steps, psi=(1, 0)):
    """H = -w0/2 sz + W cos(w t) sx (hbar = 1). Returns the final state."""
    a, b = complex(psi[0]), complex(psi[1]); dt = T / steps
    for k in range(steps):
        x, z = W * np.cos(w * (k + 0.5) * dt) * dt, -w0 / 2 * dt
        r = np.hypot(x, z); c, s = np.cos(r), np.sin(r) / r
        a, b = (c - 1j * z * s) * a - 1j * x * s * b, -1j * x * s * a + (c + 1j * z * s) * b
    return np.array([a, b])

w0 = 2 * np.pi                                             # one turn per unit of time
print("on resonance: population of the upper state at the time of a pi pulse")
for W in (0.02 * w0, 0.1 * w0, 0.5 * w0):
    T = np.pi / W                                          # Rabi frequency of the rotating frame = W
    print(f"   drive / w0 = {W/w0:4.2f}    exact {abs(run(w0, w0, W, T, 40000)[1])**2:.4f}    Rabi formula 1.0000")

W = 0.05 * w0; T = np.pi / W
print("\nresonance curve for a pi pulse (weak drive)")
print("  detuning / Rabi frequency    exact     formula")
for d in (-3, -1.5, -0.8, 0, 0.8, 1.5, 3):
    w = w0 + d * W
    O = W * np.sqrt(1 + d * d)
    print(f"          {d:5.1f}              {abs(run(w0, w, W, T, 20000)[1])**2:.4f}    {np.sin(O*T/2)**2/(1+d*d):.4f}")

def gate(angle, W=0.01 * w0):                              # propagator in the rotating frame
    n = round(angle / W); T = n                            # whole turns of w0, so both frames agree at the end
    amp = angle / T
    U = np.array([run(w0, w0, amp, T, 200 * n, p) for p in ((1, 0), (0, 1))]).T
    return U * np.exp(-1j * np.angle(np.linalg.det(U)) / 2)
np.set_printoptions(precision=3, suppress=True)
N, S = gate(np.pi), gate(np.pi / 2)
print("\nNOT gate (up to a phase):\n", N, "\nsquare root of NOT:\n", S)
print("two square roots make a NOT, error:", f"{min(abs(S@S-N).max(), abs(S@S+N).max()):.1e}")
```

The program prints:

```text
on resonance: population of the upper state at the time of a pi pulse
   drive / w0 = 0.02    exact 1.0000    Rabi formula 1.0000
   drive / w0 = 0.10    exact 0.9994    Rabi formula 1.0000
   drive / w0 = 0.50    exact 0.9818    Rabi formula 1.0000

resonance curve for a pi pulse (weak drive)
  detuning / Rabi frequency    exact     formula
           -3.0              0.1074    0.0936
           -1.5              0.0260    0.0286
           -0.8              0.4923    0.4988
            0.0              0.9998    1.0000
            0.8              0.5043    0.4988
            1.5              0.0324    0.0286
            3.0              0.0823    0.0936

NOT gate (up to a phase):
 [[ 0.-0.002j -0.-1.j   ]
 [ 0.-1.j     0.+0.002j]] 
square root of NOT:
 [[-0.707+0.002j  0.   +0.707j]
 [-0.   +0.707j -0.707-0.002j]]
two square roots make a NOT, error: 7.0e-15
```

**Line by line.**

- Each step is exactly unitary, so the norm is conserved however long the run.
- On resonance weak pulses agree with Rabi's formula to three digits, and off resonance (at 5 % drive) within about 0.015. At half the level spacing the rotating-wave approximation fails visibly: the dropped term matters.
- The resonance curve has its first zero near $\delta=\sqrt3\,\Omega_R$. Longer, weaker pulses give narrower lines. Atomic clocks use pulses as long as a second.
- `gate` returns the full $2\times2$ matrix. Two half pulses equal a whole one: a logic gate with no classical counterpart.
:::

**Going further.** Replace the single pulse by two $\pi/2$ pulses with a pause: Ramsey's method. The fringes get narrower with the length of the pause.

## The research frontier

Superconducting and trapped-ion qubits reach single-qubit errors below $10^{-5}$ with shaped versions of these pulses. Optical clocks, two-level systems at $10^{15}$ Hz, lose less than a second in the age of the universe.

**Read next.** Part II: particles that move. Module 5.

## Sixteen books, one chapter

:::merge
all: A two-level system with coupling shows superposition, oscillation and avoided crossing in closed form.
feynman 5:4.2; 6:4.1,4.2; 8:4.3; 9:4.3,4.4; 10:4.5; 11:4.1,4.5 | builds half of the volume on two- and three-state systems, from ammonia to neutral kaons. Unsurpassed.
sakurai 1:4.1,4.2; 2:4.2,4.5 | uses spin ½ as the first system and treats neutrino oscillations as an example.
cohen 4:4.1,4.2,4.3,4.4 | gives the general theory with a geometrical picture and many complements.
griffiths 4:4.1 | introduces spin ½ later, inside angular momentum.
shankar 14:4.2 | treats spin dynamics and precession.
landau 8:4.1 | presents spinors in general.
merzbacher 16:4.1,4.2 | treats spin as a two-component problem.
gottfried 4:4.3,4.5 | includes two-state systems among low-dimensional ones.
differ: Sign of H for a spin (electron or proton), and whether the upper component is the upper level.
:::

**Further reading on this topic**

:::books
feynman | Chapters 8 to 11 | The ammonia maser and its relatives
cohen | Chapter IV and its complements | Fictitious spin, magnetic resonance
:::
