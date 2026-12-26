---
title: "The Harmonic Oscillator"
part: Part II · Waves and Motion
focus: ★★★ Core
time: 6 h
summary: The model behind vibrations, light and field theory. Ladder operators and the spectrum without solving a differential equation; wave functions; zero-point motion; coherent states that move like classical particles; squeezed states; thermal averages; anharmonic corrections; and coupled oscillators. Project - coherent and squeezed states in a computer.
tag: Two operators, one commutator, equally spaced levels. Vibrations, photons and fields all start here.
first: 1,2,3,4
---

Near any stable equilibrium a potential is a parabola. So molecules, crystals, circuits and light fields are oscillators to first approximation.

:::start
plain: A swing can have any amount of energy. A quantum swing goes up like a ladder with equal steps, and the lowest step isn't the floor. Even at rest it trembles a little.
can: derive the levels with ladder operators
can: calculate matrix elements in seconds
can: explain coherent states
words: harmonic oscillator, ladder operator, zero-point energy, number state, Hermite polynomial, coherent state, squeezed state, anharmonicity, normal mode
:::

## 7.1 Ladder operators

$H=\frac{p^2}{2m}+\frac12m\omega^2x^2$. With $x_0=\sqrt{\hbar/m\omega}$ define

$$a=\frac1{\sqrt2}\left(\frac x{x_0}+\frac{\ii x_0p}\hbar\right),\qquad[a,a^\dagger]=1,\qquad H=\hbar\omega\left(a^\dagger a+\tfrac12\right).$$

From $[H,a^\dagger]=\hbar\omega a^\dagger$: if $\ket n$ has energy $E$, then $a^\dagger\ket n$ has $E+\hbar\omega$ and $a\ket n$ has $E-\hbar\omega$. Energies can't be negative, so there's a lowest state with $a\ket0=0$. Hence

$$\boxed{E_n=\hbar\omega\left(n+\tfrac12\right)},\qquad a\ket n=\sqrt n\ket{n-1},\quad a^\dagger\ket n=\sqrt{n+1}\ket{n+1}.$$

$x=\frac{x_0}{\sqrt2}(a+a^\dagger)$ and $p=\frac{\hbar}{\ii x_0\sqrt2}(a-a^\dagger)$, so all matrix elements are bookkeeping: $\expval{x^2}_n=x_0^2(n+\frac12)$.

:::exercise Matrix elements by counting
Write `element(m, k, n)` for $\bra m x^k\ket n$ in units $x_0=1$ with matrices large enough to be exact.

```python starter
import numpy as np

def element(m, k, n):
    return float(m == n)
```

```python solution
import numpy as np

def element(m, k, n):
    N = max(m, n) + k + 2
    a = np.diag(np.sqrt(np.arange(1, N)), 1)
    return np.linalg.matrix_power((a + a.T) / np.sqrt(2), k)[m, n]
```

```python tests
import numpy as np
check_close(element(3, 2, 3), 3.5, "<x^2> = n + 1/2")
check_close(element(2, 4, 2), (6 * 4 + 6 * 2 + 3) / 4, "<x^4> = (6n^2 + 6n + 3)/4")
check_close(element(4, 1, 5), np.sqrt(2.5), "neighbours are connected by x")
check_close(element(0, 1, 2), 0.0, "others aren't: selection rule")
```

**Line by line.**

- $x^k$ can climb at most $k$ steps, so `N` beyond that is enough for an exact result.
:::

:::quiz single
What is ⟨(a + a†)²⟩ in the number state n?
- [ ] 0
- [x] 2n + 1
- [ ] n²
- [ ] n
> Only a a† and a† a contribute: (n + 1) + n.
:::

## 7.2 Wave functions

$a\ket0=0$ is a first-order equation: $u_0=(\pi x_0^2)^{-1/4}\ee^{-x^2/2x_0^2}$. The others follow from $a^\dagger$: Gaussians times **Hermite polynomials**. For large $n$ $|u_n|^2$ approaches the classical distribution, largest at the turning points.

**Zero-point energy** $\frac12\hbar\omega$ is the price of confinement: $\Delta x\Delta p=\frac\hbar2$ in the ground state. It shows up in isotope effects: D₂ is bound 0.08 eV more strongly than H₂.

:::widget oscillator
:::

## 7.3 Coherent states

Number states don't move. The states that swing are eigenstates of $a$:

$$a\ket\alpha=\alpha\ket\alpha,\qquad\ket\alpha=\ee^{-|\alpha|^2/2}\sum_n\frac{\alpha^n}{\sqrt{n!}}\ket n,\qquad\alpha(t)=\alpha\,\ee^{-\ii\omega t}.$$

A Gaussian of constant width that follows the classical orbit exactly. The number of quanta is Poisson distributed with mean $|\alpha|^2$. Laser light and a pushed vibration are coherent states. **Squeezed** states have a smaller spread in $x$ at the cost of $p$, and breathe twice per period. LIGO uses squeezed light.

:::quiz single
A coherent state has $\lvert\alpha\rvert^2=100$. The relative uncertainty of its number of quanta is
- [ ] 1 %
- [ ] 100 %
- [x] 10 %
- [ ] 0
> Poisson: $\Delta n=\sqrt{\bar n}=10$. For a laser pulse with $10^{16}$ photons it's $10^{-8}$: classical light.
:::

## 7.4 Heat and anharmonicity

At temperature $T$: $\bar n=\frac{1}{\ee^{\hbar\omega/k_BT}-1}$, $E=\hbar\omega(\bar n+\frac12)$. Classical value $k_BT$ for high $T$, frozen for $k_BT\ll\hbar\omega$. H₂ ($\hbar\omega=0.55$ eV) doesn't vibrate at room temperature.

Real potentials aren't parabolic. A term $\lambda x^4$ shifts levels in first order by $\frac34\lambda x_0^4(2n^2+2n+1)$, so spacings become unequal. That's needed for a qubit: with equal steps one can't address two levels only.

:::quiz single
A vibration has ħω = 25 meV. How many quanta are excited on average at room temperature (25.9 meV)?
- [ ] Exactly 1
- [x] About 0.6
- [ ] About 10
- [ ] None
> 1/(e^{0.965} − 1) = 0.62.
:::

## 7.5 Many oscillators

$N$ coupled oscillators have $N$ **normal modes**: diagonalise the matrix of force constants divided by masses. Each mode is an independent oscillator with its own quanta. In a crystal these are phonons (module 31), in a cavity photons (module 33).

:::exercise Normal modes and zero-point energy
Write `modes(K, m)` returning the frequencies for a symmetric force-constant matrix `K` and masses `m`, from the matrix $K_{ij}/\sqrt{m_im_j}$.

```python starter
import numpy as np

def modes(K, m):
    return np.sqrt(np.diag(K) / np.asarray(m))
```

```python solution
import numpy as np

def modes(K, m):
    m = np.asarray(m, float)
    D = np.asarray(K, float) / np.sqrt(np.outer(m, m))
    return np.sqrt(np.clip(np.linalg.eigvalsh(D), 0, None))
```

```python tests
import numpy as np
k = 1.0
K = np.array([[k, -k, 0], [-k, 2 * k, -k], [0, -k, k]])
w = modes(K, [16, 12, 16])
check_close(w, [0, np.sqrt(k / 16), np.sqrt(k / 16 + 2 * k / 12)], "CO2: translation, symmetric and antisymmetric stretch", tol=1e-7)
check_close(w[2] / w[1], 1.915, "ratio of frequencies (measured: 1.76)", tol=1e-3)
```

**Line by line.**

- The zero mode is free motion of the whole molecule. It has no zero-point energy.
:::

:::quiz multi
Which statements about the oscillator are right?
- [x] $\expval{T}=\expval V$ in every number state
- [x] The operator $a$ isn't Hermitian and not an observable
- [x] $\bra nx\ket n=0$ for all $n$
- [ ] The ground state has $p=0$ exactly
> The virial theorem gives equal shares. In the ground state $\expval p=0$, but $\expval{p^2}\ne0$.
:::

## This module on one page

- $H=\hbar\omega(a^\dagger a+\frac12)$, $[a,a^\dagger]=1$, $E_n=\hbar\omega(n+\frac12)$.
- $a\ket n=\sqrt n\ket{n-1}$, $a^\dagger\ket n=\sqrt{n+1}\ket{n+1}$.
- Coherent state: $a\ket\alpha=\alpha\ket\alpha$, moves classically, Poisson numbers.
- $\bar n=1/(\ee^{\hbar\omega/k_BT}-1)$. Coupled systems: normal modes.

| Common mistake | Better |
|---|---|
| $aa^\dagger=a^\dagger a$ | They differ by 1 |
| Number states oscillate | Only superpositions do |

## Challenge questions

**1.** A charged oscillator is put into a constant field. New levels?

:::answer
$\frac12m\omega^2x^2-qFx=\frac12m\omega^2(x-x_1)^2-\frac{q^2F^2}{2m\omega^2}$: the same spacing, all shifted. If the field is switched on suddenly, the old ground state is a coherent state of the new oscillator. This explains vibrational bands in optical spectra (Franck–Condon).
:::

**2.** Why must levels be exactly equal in spacing for the classical period not to depend on the amplitude?

:::answer
A classical motion at energy $E$ has frequency $\frac{1}{\hbar}\frac{\dd E}{\dd n}$. Independent of amplitude means $\frac{\dd E}{\dd n}$ constant.
:::

## Plan your project: classical motion out of quantum states

In a basis of 80 number states follow a coherent, a squeezed and a number state for one period. Print $\expval x$, $\Delta x$ and the energy. Then add a small $x^4$ term and see the coherent state collapse and revive.

**Plan before you code.** Evolution is a phase per level. Build initial states from their expansion or as ground states of shifted oscillators.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

N = 80
n = np.arange(N)
a = np.diag(np.sqrt(n[1:]), 1)
X, P = (a + a.T) / np.sqrt(2), (a - a.T) / (1j * np.sqrt(2))
H = np.diag(n + 0.5)

def coherent(al):
    c = np.zeros(N, complex); c[0] = np.exp(-abs(al) ** 2 / 2)
    for k in range(1, N): c[k] = c[k - 1] * al / np.sqrt(k)
    return c
def squeezed(al, w):                                        # displaced ground state of an oscillator with frequency w^2
    e, v = np.linalg.eigh((P @ P + w**4 * (X - np.sqrt(2) * al * np.eye(N)) @ (X - np.sqrt(2) * al * np.eye(N))) / 2)
    return v[:, 0]
def stats(c):
    m = np.vdot(c, X @ c).real
    return m, np.sqrt(np.vdot(c, X @ X @ c).real - m * m)

states = {"coherent": coherent(2.0), "squeezed": squeezed(2.0, 1.5), "number n = 4": np.eye(N)[4].astype(complex)}
print("one period:  t/T        " + "        ".join(f"{k:>14s}" for k in states))
for f in (0, 0.125, 0.25, 0.375, 0.5, 1.0):
    row = [stats(np.exp(-2j * np.pi * f * (n + 0.5)) * c) for c in states.values()]
    print(f"           {f:5.3f}   " + "   ".join(f"<x> = {m:+.3f}, width {s:.3f}" for m, s in row))
c = states["coherent"]
print("mean number of quanta", round(np.vdot(c, n * c).real, 4), " variance", round(np.vdot(c, n**2 * c).real - np.vdot(c, n * c).real ** 2, 4))

print("\nwith an anharmonic term 0.01 (n^2): size of the swing sqrt(<x>^2 + <p>^2) / start")
E = n + 0.01 * n**2
s0 = np.hypot(np.vdot(c, X @ c).real, np.vdot(c, P @ c).real)
for t in (0, 10, 25, 50, 100, 157.08, 250, 314.16):
    q = np.exp(-1j * E * t) * c
    print(f"   t = {t:6.1f}   {np.hypot(np.vdot(q, X @ q).real, np.vdot(q, P @ q).real)/s0:.4f}")
```

The program prints:

```text
one period:  t/T              coherent              squeezed          number n = 4
           0.000   <x> = +2.828, width 0.707   <x> = +2.828, width 0.471   <x> = +0.000, width 2.121
           0.125   <x> = +2.000, width 0.707   <x> = +2.000, width 0.821   <x> = +0.000, width 2.121
           0.250   <x> = +0.000, width 0.707   <x> = +0.000, width 1.061   <x> = +0.000, width 2.121
           0.375   <x> = -2.000, width 0.707   <x> = -2.000, width 0.821   <x> = +0.000, width 2.121
           0.500   <x> = -2.828, width 0.707   <x> = -2.828, width 0.471   <x> = +0.000, width 2.121
           1.000   <x> = +2.828, width 0.707   <x> = +2.828, width 0.471   <x> = +0.000, width 2.121
mean number of quanta 4.0  variance 4.0

with an anharmonic term 0.01 (n^2): size of the swing sqrt(<x>^2 + <p>^2) / start
   t =    0.0   1.0000
   t =   10.0   0.9234
   t =   25.0   0.6128
   t =   50.0   0.1590
   t =  100.0   0.0035
   t =  157.1   0.0003
   t =  250.0   0.0570
   t =  314.2   1.0000
```

**Line by line.**

- The coherent state swings with constant width $\frac1{\sqrt2}$. The squeezed one swings too, while its width breathes twice per period. The number state doesn't move at all.
- Mean and variance of the number of quanta are equal: Poisson.
- With unequal level spacing the phases run apart and the swing dies: *collapse*. But since $n^2$ is an integer all phases meet again at $t=\pi/0.01$: *revival*. Such revivals have been seen with atoms in cavities and in optical lattices.
:::

**Going further.** Plot $|\psi(x)|^2$ at half the revival time: two packets at once, a "Schrödinger cat".

## The research frontier

Mechanical oscillators visible to the naked eye have been cooled to their ground state and entangled. Bosonic codes store a logical qubit in one oscillator.

**Read next.** Module 8: time evolution in general.

## Sixteen books, one chapter

:::merge
all: Ladder operators give equally spaced levels, and coherent states link them with classical motion.
griffiths 2:7.1,7.2 | shows the algebraic and the power-series method side by side.
sakurai 2:7.1,7.3 | does it in two pages, then in the Heisenberg picture.
mahan 2:7.1,7.2 | uses it as preparation for phonons and photons.
shankar 7:7.1,7.2 | compares position and energy bases with care.
cohen 5:7.1,7.2,7.3,7.5 | has fifteen complements, from molecules to coupled chains.
ballentine 6:7.1,7.2 | is brief and algebraic.
weinberg 2:7.1 | treats the three-dimensional oscillator with central potentials.
dirac 6:7.1 | contains the original operator solution.
messiah 12:7.1,7.2 | includes the isotropic case in several dimensions.
merzbacher 5:7.2; 10:7.3 | returns to it twice, with coherent and squeezed states.
gottfried 3:7.3 | discusses coherent states among basic tools.
differ: Phase of a (some define it with −i) and x₀ with or without √2.
:::

**Further reading on this topic**

:::books
cohen | Chapter V with complements | Applications of all kinds
merzbacher | Chapter 10 | Coherent and squeezed states
:::
