---
title: "Magnetism and Superconductivity"
part: Part VI · Solids
focus: ★★★ Core
time: 6 h
summary: Two macroscopic quantum states. Diamagnetism and Curie's law; crystal fields; exchange in solids; mean-field theory of ferromagnets; spin waves; Stoner; domains; zero resistance and Meissner effect; London and Ginzburg–Landau; BCS results; flux quantisation; Josephson effect and SQUIDs. Project - magnons and mean field against Monte Carlo, and a Josephson junction.
tag: Many electrons agree on a direction, or on a phase, and quantum mechanics becomes visible to the naked eye.
first: 1,2,3,4
---

A magnet on the fridge and a floating superconductor are quantum effects at human size.

:::start
plain: In a stadium everyone claps at random: noise. If neighbours listen to each other, suddenly all clap together. Magnetism is agreement about a direction, superconductivity about a phase. Heat disturbs it, and above a certain temperature it breaks down.
can: use Curie, Curie–Weiss and spin waves
can: explain the Meissner effect with London's equation
can: use the Josephson relations
words: Curie's law, exchange interaction, Heisenberg model, mean-field theory, Curie temperature, magnon, antiferromagnet, magnetic domain, Meissner effect, penetration depth, BCS theory, Josephson effect, SQUID
:::

## 32.1 Independent moments

- **Larmor diamagnetism**: all atoms, weak, negative.
- **Curie paramagnetism**: ions with $J\ne0$: $M=ng\mu_BJB_J(x)$, for weak fields $\chi=\frac{n\mu_{eff}^2}{3k_BT}$, $\mu_{eff}=g\mu_B\sqrt{J(J+1)}$.
- In 3d ions crystal fields quench $L$, so $\mu_{eff}\approx2\mu_B\sqrt{S(S+1)}$. In 4f ions $J$ survives.
- Conduction electrons: Pauli (module 27).

**Bohr–van Leeuwen**: classically all magnetism vanishes. It's a quantum effect throughout.

:::exercise Brillouin function
Write `moment(J, x)` $=\expval{m}/J$ for levels $\ee^{mx/J}$, $m=-J\dots J$, summing directly.

```python starter
import numpy as np

def moment(J, x):
    return 1 / np.tanh(x) - 1 / x
```

```python solution
import numpy as np

def moment(J, x):
    m = np.arange(-J, J + 1)
    w = np.exp(m * x / J - abs(x))
    return np.sum(m * w) / np.sum(w) / J
```

```python tests
import numpy as np
check_close(moment(0.5, 0.8), np.tanh(0.8), "spin 1/2: tanh")
check_close(moment(3.5, 1e-3) / 1e-3, 4.5 / 3 / 3.5, "small field: (J+1)/3J, Curie's law", tol=1e-5)
check(moment(3.5, 20) > 0.99, "saturation")
```

**Line by line.**

- Gadolinium salts ($J=\frac72$) follow this curve perfectly. They're used to cool below 1 K by demagnetisation.
:::

## 32.2 Exchange and order

Exchange (modules 16, 23) gives the **Heisenberg model** $H=-\sum_{\langle ij\rangle}J\,\mathbf S_i\cdot\mathbf S_j$. $J>0$: ferromagnet. $J<0$: antiferromagnet (Néel). Mean field: each spin sees $\sum_jJ\expval{S}$:

$$k_BT_c=\frac{zJS(S+1)}3\ \text{(each bond counted once)},\qquad\chi=\frac{C}{T-T_c}.$$

It overestimates $T_c$, ignores short-range order and gives wrong exponents. In one and two dimensions isotropic magnets don't order at $T>0$ (Mermin–Wagner). In metals: **Stoner**, order if $I\,g(E_F)>1$: Fe, Co, Ni.

**Spin waves**: the lowest excitations aren't flipped spins but waves of small tilts, **magnons**: $\hbar\omega=zJS(1-\gamma_{\mathbf k})\approx Dk^2$ with $\gamma_{\mathbf k}=\frac1z\sum_{\boldsymbol\delta}\ee^{\ii\mathbf k\cdot\boldsymbol\delta}$. For antiferromagnets the energy is linear in $k$. $M(T)=M_0(1-cT^{3/2})$ (Bloch).

:::widget magnet
:::

**Domains** form because dipole energy, weak but long ranged, wants no outside field. The wall width $\sqrt{A/K}$ balances exchange and anisotropy (from spin–orbit coupling).

:::quiz single
Iron orders at 1043 K. Could the magnetic dipole force between atoms be responsible?
- [ ] Yes, it's strong at short distance
- [x] No: it corresponds to less than 1 K; exchange, an electrostatic effect, is needed
- [ ] Yes, with spin–orbit coupling
- [ ] Only at the surface
> $\frac{\mu_0\mu^2}{4\pi r^3}\approx0.02$ meV for iron's moments at 2.5 Å, that is 0.2 K.
:::

## 32.3 Superconductors

Below $T_c$: resistance zero, and magnetic flux is pushed out (**Meissner**), so it's a thermodynamic state, not just a perfect conductor. London: if the condensate has one wave function $\sqrt{n_s}\ee^{\ii\theta}$ with charge $-2e$ and mass $2m$, then

$$\mathbf j=-\frac{n_se^2}{m}\left(\mathbf A+\frac{\hbar}{2e}\nabla\theta\right)\ \Rightarrow\ \nabla^2\mathbf B=\frac{\mathbf B}{\lambda^2},\quad\lambda=\sqrt{\frac{m}{\mu_0n_se^2}}$$

($n_s$: density of electrons in pairs). Fields enter only by $\lambda\sim500$ Å. θ single valued: flux in units $\frac h{2e}=2.07\times10^{-15}$ T m². If λ is large against the coherence length ξ, flux enters as vortices: **type II**, needed for strong magnets. (The companion course on superconductivity covers both types in depth.)

**BCS** (module 26): $\Delta(0)=1.76k_BT_c$, $k_BT_c=1.13\hbar\omega_D\ee^{-1/N(0)V}$, isotope effect $T_c\propto M^{-1/2}$.

:::exercise London penetration
A slab of thickness $d$ in a parallel field: solve $B''=B/\lambda^2$ on a grid with $B=1$ at both faces. Write `slab(d, lam, n)` returning $B$ in the middle.

```python starter
import numpy as np

def slab(d, lam, n=401):
    return 1.0
```

```python solution
import numpy as np

def slab(d, lam, n=401):
    h = d / (n - 1)
    A = np.diag(np.full(n, -2 / h**2 - 1 / lam**2)) + np.diag(np.full(n - 1, 1 / h**2), 1) + np.diag(np.full(n - 1, 1 / h**2), -1)
    b = np.zeros(n); A[0] = 0; A[-1] = 0; A[0, 0] = A[-1, -1] = 1; b[0] = b[-1] = 1
    return np.linalg.solve(A, b)[n // 2]
```

```python tests
import numpy as np
check_close(slab(4.0, 1.0), 1 / np.cosh(2.0), "cosh profile", tol=1e-4)
check(slab(20.0, 1.0) < 1e-3, "thick slab: no field inside")
check(slab(0.2, 1.0) > 0.99, "a very thin film can't screen")
```

**Line by line.**

- The first and last rows of the matrix fix the field at the faces.
:::

:::quiz single
What distinguishes a superconductor from a perfect conductor?
- [x] It expels a field that was there before cooling
- [ ] It's cold
- [ ] It has no resistance
- [ ] It carries current
> The Meissner effect.
:::

## 32.4 Josephson

Two superconductors with a thin barrier (1962):

$$I=I_c\sin\varphi,\qquad\hbar\dot\varphi=2eV .$$

A current without voltage; and with voltage an oscillation of 483.6 GHz per mV, the basis of the volt. Two junctions in a loop, a **SQUID**: $I_{max}=2I_c\left|\cos\frac{\pi\Phi}{\Phi_0}\right|$ measures $10^{-15}$ T, enough for brain signals. Feynman derives it as a two-state system. A junction with a capacitor is a non-linear oscillator: the transmon qubit.

:::quiz multi
Which statements are right?
- [x] Flux quanta $h/2e$ show that charge carriers are pairs
- [x] The Meissner effect doesn't follow from zero resistance alone
- [ ] Magnons are fermions
- [x] Mean-field theory predicts order in one dimension, which is wrong
> A magnon reduces the total spin by 1: a boson.
:::

:::quiz single
A constant voltage of 1 μV across a Josephson junction gives an oscillating current of
- [ ] no oscillation
- [ ] 50 Hz
- [x] 484 MHz
- [ ] 1 GHz
> 2e/h = 483.6 GHz per mV.
:::

## This module on one page

- Curie $\chi\propto\frac1T$, Curie–Weiss $\frac1{T-T_c}$.
- Heisenberg exchange; magnons $Dk^2$; $T^{3/2}$ law.
- London: λ; flux quantum $\frac h{2e}$; BCS $\Delta=1.76k_BT_c$.
- Josephson $I_c\sin\varphi$, $\hbar\dot\varphi=2eV$.

| Common mistake | Better |
|---|---|
| Magnets are ordered by dipole forces | Exchange |
| Superconductor = ideal conductor | It *expels* flux |

## Challenge questions

**1.** Why is the lowest excitation of a ferromagnet not one flipped spin?

:::answer
A localised flip costs $zJS$ and isn't an eigenstate: exchange passes it on. The travelling superposition costs only $\propto k^2$. A uniform rotation costs nothing: Goldstone's theorem.
:::

**2.** What does a constant voltage across a Josephson junction do with microwaves added?

:::answer
If $2eV=n\hbar\omega$, the phase locks: Shapiro steps at exact voltages $\frac{nh f}{2e}$. The volt has been realised this way since 1990.
:::

## Plan your project: order in numbers

(a) 2D and 3D Heisenberg ferromagnets: magnon spectrum by exact calculation of one flipped spin, and $T^{3/2}$ law. (b) 3D Ising model: Monte Carlo against mean field. (c) A resistively shunted Josephson junction: I–V curve and Shapiro steps.

**Plan before you code.** (a) hopping matrix for a single flip. (b) checkerboard Metropolis updates. (c) $\dot\varphi=i-\sin\varphi$ in units $I_c$, $I_cR$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
rng = np.random.default_rng(11)

# (a) one flipped spin on a ring of 24 spins 1/2, H = -J sum S.S
N = 24; H = np.zeros((N, N))
for i in range(N):
    H[i, i] = 1.0
    for d in (1, -1): H[i, (i + d) % N] = -0.5
print("ferromagnetic ring, J = 1: one-magnon energies", np.round(np.unique(np.round(np.linalg.eigvalsh(H), 6))[:5], 4))
print("                           1 - cos k           ", np.round(1 - np.cos(2 * np.pi * np.arange(5) / N), 4))
k = 2 * np.pi * (np.arange(120) + 0.5) / 120; c = np.cos(k)
w = 3 - (c[:, None, None] + c[None, :, None] + c[None, None, :])                       # simple cubic, S = 1/2, J = 1
def loss(T): x = np.clip(w / T, 1e-12, 500); return np.mean(1 / np.expm1(x))
a = [loss(T) for T in (0.1, 0.2)]
print(f"magnons lower the magnetisation: n(0.1) = {a[0]:.5f}, n(0.2) = {a[1]:.5f}, exponent {np.log2(a[1]/a[0]):.2f} (Bloch: 1.5); formula {2.612*(0.1/(2*np.pi))**1.5:.5f}")

# (b) Ising model on a cubic lattice
L = 14; ii = np.indices((L, L, L)).sum(0) % 2
def ising(T, sweeps=1500):
    s = np.ones((L, L, L)); M = []
    for t in range(sweeps):
        for p in (0, 1):
            f = sum(np.roll(s, d, ax) for ax in range(3) for d in (1, -1))
            flip = (ii == p) & (rng.random(s.shape) < np.exp(-np.clip(2 * s * f / T, -50, 50))); s = np.where(flip, -s, s)
        if t > 300: M.append(abs(s.mean()))
    return np.mean(M)
def mf(T):
    m = 1.0
    for _ in range(3000): m = np.tanh(6 * m / T)
    return m
print("\ncubic Ising model: magnetisation       (exact Tc = 4.5115, mean field Tc = 6)")
for T in (2.0, 3.5, 4.2, 4.5, 5.0, 5.8): print(f"   T = {T:.1f}:  Monte Carlo {ising(T):.3f}   mean field {mf(T):.3f}")

# (c) Josephson junction with a resistor, phase equation d phi/d tau = i + i1 sin(W tau) - sin(phi)
def volt(i, i1=0.0, W=1.0, dt=0.02, n=40000):
    i = np.asarray(i, float); p = 0 * i; p0 = 0
    f = lambda q, t: i + i1 * np.sin(W * t) - np.sin(q)
    for s in range(n):
        t = s * dt; a = f(p, t); b = f(p + dt * a, t + dt); p = p + dt / 2 * (a + b)
        if s == n // 4: p0 = p
    return (p - p0) / (dt * (n - 1 - n // 4))
I = np.array([0.5, 0.95, 1.05, 1.5, 2.0, 3.0])
print("\nJosephson junction: current ", I, "\n   voltage (simulated)      ", np.round(volt(I), 3), "\n   sqrt(i^2 - 1)            ", np.round(np.sqrt(np.clip(I**2 - 1, 0, None)), 3))
J = np.arange(0.2, 2.2, 0.1); V = volt(J, 1.2, 0.8)
print("with microwaves of frequency 0.8: V/0.8 =", np.round(V / 0.8, 2))
```

The program prints:

```text
ferromagnetic ring, J = 1: one-magnon energies [0.     0.0341 0.134  0.2929 0.5   ]
                           1 - cos k            [0.     0.0341 0.134  0.2929 0.5   ]
magnons lower the magnetisation: n(0.1) = 0.00512, n(0.2) = 0.01503, exponent 1.55 (Bloch: 1.5); formula 0.00524

cubic Ising model: magnetisation       (exact Tc = 4.5115, mean field Tc = 6)
   T = 2.0:  Monte Carlo 0.995   mean field 0.995
   T = 3.5:  Monte Carlo 0.881   mean field 0.917
   T = 4.2:  Monte Carlo 0.662   mean field 0.829
   T = 4.5:  Monte Carlo 0.312   mean field 0.776
   T = 5.0:  Monte Carlo 0.067   mean field 0.659
   T = 5.8:  Monte Carlo 0.040   mean field 0.312

Josephson junction: current  [0.5  0.95 1.05 1.5  2.   3.  ] 
   voltage (simulated)       [0.    0.    0.315 1.119 1.73  2.828] 
   sqrt(i^2 - 1)             [0.    0.    0.32  1.118 1.732 2.828]
with microwaves of frequency 0.8: V/0.8 = [-0.   -0.   -0.   -0.01  0.19  1.    1.    1.    1.    0.99  0.99  0.99
  0.99  1.19  1.54  1.84  2.    2.    1.99  1.99]
```

**Line by line.**

- One flipped spin hops like an electron. Its energies are $J(1-\cos k)$ for spin ½: exact, no approximation.
- The loss of magnetisation grows with the power 1.5, and the small-$T$ formula agrees better the colder it is.
- Monte Carlo loses order near 4.5, mean field only at 6. Mean field also misses the steep drop. Near $T_c$ a small lattice is rounded.
- The junction carries current up to $I_c$ without voltage. With microwaves the voltage sticks at whole multiples of the frequency over ranges of current: Shapiro steps.
:::

**Going further.** Add an antiferromagnetic sign and compute the staggered moment of a small cluster by exact diagonalisation.

## The research frontier

Altermagnets, spin liquids and skyrmions extend the list of magnetic states. Nickelates joined the high-temperature superconductors, whose pairing mechanism is still debated.

**Read next.** Part VII: modern topics.

## Sixteen books, one chapter

:::merge
all: Exchange orders spins, attraction orders phases; mean-field theory gives the first picture of both.
ashcroft 17:32.2; 18:32.4; 26:32.3; 31:32.1; 32:32.2; 33:32.2; 34:32.3,32.4 | ends the book with four chapters on these topics; surfaces and electron interactions prepare them.
feynman 15:32.2; 21:32.3,32.4 | derives spin waves in Volume III, and superconductivity in its final seminar.
ballentine 18:32.3 | gives BCS theory concisely.
cohen 17:32.3 | derives the BCS state in volume III.
weinberg 10:32.3 | discusses flux quantisation.
differ: J with factor 1, 2 or ½ and either sign. Always read the definition.
:::

**Further reading on this topic**

:::books
ashcroft | Chapters 31 to 34 | Clear and complete
feynman | Chapter 21 | A seminar on superconductivity
:::
