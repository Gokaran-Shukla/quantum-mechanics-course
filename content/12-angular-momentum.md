---
title: "Angular Momentum"
part: Part III · Symmetry and Spin
focus: ★★★ Core
time: 6 h
summary: Rotations and their generators. The commutation relations; the spectrum from ladder operators; orbital angular momentum and spherical harmonics; matrices for any j; rotation matrices and why a full turn isn't always the identity; the rigid rotor and molecular spectra. Project - rotate any state, and check the theory with spherical harmonics.
tag: Three commutators fix everything. The rest is a ladder.
first: 1,2,3
---

Angular momentum runs through atoms, molecules, nuclei and particles. One algebraic derivation covers them all.

:::start
plain: Turn a book by 90° about one edge and then another. In the other order it ends up differently. Because of this, a quantum object can't have sharp spin along two axes. It has a length and one projection, and both come in steps.
can: derive the values of $J^2$ and $J_z$
can: use spherical harmonics
can: rotate states
words: angular momentum, ladder operator, magnetic quantum number, spherical harmonics, rotation matrix, rigid rotor, spinor, centrifugal barrier
:::

## 12.1 The algebra

$\mathbf L=\mathbf r\times\mathbf p$ gives, and any generator of rotations must obey,

$$[J_x,J_y]=\ii\hbar J_z\ \text{(cyclic)},\qquad[J^2,J_i]=0 .$$

So $J^2$ and *one* component can be sharp. With $J_\pm=J_x\pm\ii J_y$: $[J_z,J_\pm]=\pm\hbar J_\pm$, and climbing must stop at both ends. Result:

$$J^2\ket{jm}=\hbar^2j(j+1)\ket{jm},\quad J_z\ket{jm}=\hbar m\ket{jm},\quad j=0,\tfrac12,1,\tfrac32,\dots,\ m=-j,\dots,j$$

$$J_\pm\ket{jm}=\hbar\sqrt{j(j+1)-m(m\pm1)}\,\ket{j,m\pm1}.$$

The length $\hbar\sqrt{j(j+1)}$ is always larger than the largest projection $\hbar j$: otherwise $J_x=J_y=0$ would be sharp too.

:::exercise Build the matrices
Write `jmat(j)` that returns $J_x,J_y,J_z$ ($\hbar=1$, basis $m=j,\dots,-j$) without using `qm.spin`.

```python starter
import numpy as np

def jmat(j):
    n = int(2 * j + 1)
    return [np.eye(n, dtype=complex)] * 3
```

```python solution
import numpy as np

def jmat(j):
    m = np.arange(j, -j - 1, -1)
    up = np.diag(np.sqrt(j * (j + 1) - m[1:] * (m[1:] + 1)), 1).astype(complex)
    return (up + up.T) / 2, (up - up.T) / 2j, np.diag(m).astype(complex)
```

```python tests
import numpy as np
for j in (0.5, 1, 1.5, 3):
    x, y, z = jmat(j)
    check(np.allclose(x @ y - y @ x, 1j * z), f"j = {j}: [Jx, Jy] = i Jz")
    check(np.allclose(x @ x + y @ y + z @ z, j * (j + 1) * np.eye(int(2 * j + 1))), f"j = {j}: J^2 = j(j+1)")
```

**Line by line.**

- `m[1:]` are the states that can be raised. The element sits one place above the diagonal.
:::

:::quiz single
What are the possible results of measuring L_z for l = 2, in units of ħ?
- [ ] −√6 to √6
- [ ] 0, 1, 2
- [x] −2, −1, 0, 1, 2
- [ ] 2 only
> 2l + 1 = 5 values.
:::

## 12.2 Orbital angular momentum

In space $L_z=-\ii\hbar\partial_\phi$, so $\psi\propto\ee^{\ii m\phi}$, and a single-valued function needs integer $m$. The eigenfunctions are **spherical harmonics** $Y_{lm}(\theta,\phi)$ with parity $(-1)^l$:

$$Y_{00}=\sqrt{\tfrac1{4\pi}},\quad Y_{10}=\sqrt{\tfrac3{4\pi}}\cos\theta,\quad Y_{1\pm1}=\mp\sqrt{\tfrac3{8\pi}}\sin\theta\,\ee^{\pm\ii\phi}.$$

$l=0,1,2,3$ are called s, p, d, f. Chemists use real combinations $p_x,p_y,p_z,d_{xy},\dots$

:::widget rotor
:::

:::quiz single
A particle has $l=1$ and $L_z=0$. What can a measurement of $L_x$ give?
- [ ] $\sqrt2\hbar$
- [ ] $+\hbar,0,-\hbar$ equally
- [ ] Only 0
- [x] $+\hbar$ or $-\hbar$, each with probability ½
> $\ket{1,0}_z=\frac{1}{\sqrt2}(\ket{-1}_x-\ket{+1}_x)$: it's the $p_z$ orbital, which has no $m_x=0$ part.
:::

## 12.3 Rotations

$R(\mathbf n,\theta)=\ee^{-\ii\theta\,\mathbf n\cdot\mathbf J/\hbar}$. In Euler angles the matrix elements are Wigner's $D^j_{m'm}(\alpha\beta\gamma)=\ee^{-\ii m'\alpha}d^j_{m'm}(\beta)\ee^{-\ii m\gamma}$. For spin ½ $d=\begin{pmatrix}\cos\frac\beta2&-\sin\frac\beta2\\\sin\frac\beta2&\cos\frac\beta2\end{pmatrix}$.

A full turn gives $(-1)^{2j}$. Half-integer objects, **spinors**, change sign. They need 720° to return. Rotations in space and in spin space are related two to one.

:::exercise A rotated magnet
Write `prob(j, m, mp, beta)`: the probability that a state $\ket{jm}$ along $z$ is found with projection `mp` along an axis tilted by `beta`.

```python starter
import numpy as np, qm

def prob(j, m, mp, beta):
    return float(m == mp)
```

```python solution
import numpy as np, qm

def prob(j, m, mp, beta):
    Jy = qm.spin(j)[1]
    d = qm.expm_h(Jy, beta)
    return abs(d[int(round(j - m)), int(round(j - mp))]) ** 2
```

```python tests
import numpy as np
b = 0.7
check_close(prob(0.5, 0.5, 0.5, b), np.cos(b / 2) ** 2, "spin 1/2")
check_close([prob(1, 0, k, np.pi / 2) for k in (1, 0, -1)], [0.5, 0, 0.5], "spin 1, m = 0, at right angles", tol=1e-9)
check_close(sum(k * prob(2, 2, k, b) for k in range(-2, 3)), 2 * np.cos(b), "the average turns like a vector")
```

**Line by line.**

- `expm_h(Jy, beta)` is $\ee^{-\ii\beta J_y}$, whose elements are $d^j_{m'm}(\beta)$.
:::

## 12.4 Rotors and spectra

A rigid linear molecule: $H=\frac{L^2}{2I}=BL^2/\hbar^2$, $E_l=Bl(l+1)$, degeneracy $2l+1$. Light changes $l$ by 1, so lines lie at $2B(l+1)$: equally spaced. For CO: 115.27 GHz, 230.5, 345.8 … Astronomers map cold gas in galaxies with them, and the spacing gives the bond length: 1.13 Å.

:::quiz single
The spacing of rotational lines of a molecule becomes smaller if one uses
- [ ] a lighter isotope
- [ ] a stronger field
- [ ] a higher temperature
- [x] a heavier isotope
> B = ħ²/2I falls with the moment of inertia.
:::

## 12.5 Central motion

$p^2=p_r^2+\frac{L^2}{r^2}$, so angular momentum adds a **centrifugal barrier** $\frac{\hbar^2l(l+1)}{2mr^2}$. Near the origin $\psi\sim r^l$. It keeps slow particles with $l>0$ away from a small target: why low-energy scattering is s wave (module 20).

:::quiz multi
Which statements are right?
- [x] $Y_{lm}$ has parity $(-1)^l$
- [x] $\Delta J_x\Delta J_y\ge\frac\hbar2\lvert\expval{J_z}\rvert$
- [ ] Orbital angular momentum can be $\frac12\hbar$
- [x] For $j=0$ all components are sharp and zero
> $j=0$ is the one exception where all three components are known. Half-integers occur only for spin.
:::

## This module on one page

- $[J_x,J_y]=\ii\hbar J_z$ → $j(j+1)$, $m=-j\dots j$, integer or half-integer.
- $J_\pm$ elements $\sqrt{j(j+1)-m(m\pm1)}$.
- $Y_{lm}$: integer $l$, parity $(-1)^l$.
- $R=\ee^{-\ii\theta\mathbf n\cdot\mathbf J/\hbar}$; 360° gives $(-1)^{2j}$.
- Rotor: $Bl(l+1)$.

| Common mistake | Better |
|---|---|
| "The vector precesses on a cone" | The components $J_x,J_y$ aren't sharp at all |
| $\lvert\mathbf L\rvert=\hbar l$ | $\hbar\sqrt{l(l+1)}$ |

## Challenge questions

**1.** Show that $\expval{J_x}=0$ and $\expval{J_x^2}=\frac{\hbar^2}2[j(j+1)-m^2]$ in $\ket{jm}$.

:::answer
$J_x=\frac12(J_++J_-)$ changes $m$, so the mean vanishes. By symmetry about $z$ $\expval{J_x^2}=\expval{J_y^2}=\frac12\expval{J^2-J_z^2}$.
:::

**2.** Hydrogen molecules H₂ exist as "ortho" and "para". Why?

:::answer
Protons are fermions (module 23): with nuclear spin 0 (para) only even $l$ are allowed, with spin 1 (ortho) only odd. Conversion is slow, so freshly liquefied hydrogen releases heat for days. Tanks need a catalyst.
:::

## Plan your project: rotations tested

Build spherical harmonics numerically from the ladder, verify orthonormality by integration, rotate $Y_{lm}$ with Wigner matrices and compare with the function evaluated at rotated points; compute the rotational spectrum of CO at two temperatures.

**Plan before you code.** Start from $Y_{ll}\propto\sin^l\theta\,\ee^{\ii l\phi}$. Rotation: $Y_{lm}(R^{-1}\mathbf n)=\sum_{m'}D^l_{m'm}Y_{lm'}(\mathbf n)$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
from math import factorial, pi
import qm

def legendre(l, m, x):                                       # associated Legendre functions, m >= 0, with (-1)^m
    p = (-1.0) ** m * np.prod(np.arange(2 * m - 1, 0, -2.0)) * (1 - x * x) ** (m / 2)
    if l == m: return p
    q = x * (2 * m + 1) * p
    for k in range(m + 2, l + 1): p, q = q, ((2 * k - 1) * x * q - (k + m - 1) * p) / (k - m)
    return q
def Y(l, m, th, ph):
    a = abs(m)
    y = np.sqrt((2 * l + 1) / 4 / pi * factorial(l - a) / factorial(l + a)) * legendre(l, a, np.cos(th)) * np.exp(1j * a * ph)
    return y if m >= 0 else (-1) ** a * y.conj()

z, wz = np.polynomial.legendre.leggauss(20); ph = 2 * pi * np.arange(40) / 40
TH, PH = np.meshgrid(np.arccos(z), ph, indexing="ij"); W = np.outer(wz, np.full(40, 2 * pi / 40))
lm = [(l, m) for l in range(6) for m in range(-l, l + 1)]
B = np.array([(Y(l, m, TH, PH)).ravel() for l, m in lm])
S = (B.conj() * W.ravel()) @ B.T
print("orthonormality of 36 functions, largest error:", f"{abs(S - np.eye(36)).max():.1e}")
n = np.array([np.sin(TH) * np.cos(PH), np.sin(TH) * np.sin(PH), np.cos(TH)]).reshape(3, -1)

def rot(axis, a):
    k = np.array([[0, -axis[2], axis[1]], [axis[2], 0, -axis[0]], [-axis[1], axis[0], 0]])
    return np.eye(3) + np.sin(a) * k + (1 - np.cos(a)) * k @ k
axis = np.array([1, 2, 2]) / 3.0; angle = 1.1
q = rot(axis, angle).T @ n; t2, p2 = np.arccos(np.clip(q[2], -1, 1)), np.arctan2(q[1], q[0])
for l in (1, 2, 5):
    J = qm.spin(l); D = qm.expm_h(sum(a * j for a, j in zip(axis, J)), angle)     # order m = l ... -l
    base = np.array([Y(l, m, TH, PH).ravel() for m in range(l, -l - 1, -1)])
    turned = np.array([Y(l, m, t2, p2) for m in range(l, -l - 1, -1)])
    print(f"l = {l}: rotated function against Wigner matrix, error {abs(turned - D.T @ base).max():.1e}")
for j in (0.5, 1, 1.5): print(f"full turn for j = {j}: ", np.round(np.diag(qm.expm_h(qm.spin(j)[1], 2 * pi)).real, 6))

Bcm, k = 1.9225, 0.695                                          # CO: rotational constant and k_B in 1/cm
print("\nCO: line   frequency (GHz)   relative strength at 10 K and 300 K")
f = lambda T: np.array([(l + 1) * (np.exp(-Bcm * l * (l + 1) / k / T) - np.exp(-Bcm * (l + 1) * (l + 2) / k / T)) * (l + 1) for l in range(12)])
s10, s300 = f(10), f(300)
for l in range(0, 8): print(f"   {l}-{l+1}        {2*Bcm*(l+1)*29.9792:7.1f}          {s10[l]/s10.max():.3f}          {s300[l]/s300.max():.3f}")
I = 1.0546e-34 / (4 * pi * 2.99792e10 * Bcm); mu = 12 * 15.9949 / 27.9949 * 1.66054e-27
print(f"bond length from the spacing: {np.sqrt(I/mu)*1e10:.4f} angstrom")
```

The program prints:

```text
orthonormality of 36 functions, largest error: 1.2e-14
l = 1: rotated function against Wigner matrix, error 5.0e-16
l = 2: rotated function against Wigner matrix, error 9.1e-16
l = 5: rotated function against Wigner matrix, error 2.4e-15
full turn for j = 0.5:  [-1. -1.]
full turn for j = 1:  [1. 1. 1.]
full turn for j = 1.5:  [-1. -1. -1. -1.]

CO: line   frequency (GHz)   relative strength at 10 K and 300 K
   0-1          115.3          0.276          0.002
   1-2          230.5          1.000          0.017
   2-3          345.8          0.900          0.054
   3-4          461.1          0.335          0.120
   4-5          576.4          0.060          0.216
   5-6          691.6          0.006          0.338
   6-7          806.9          0.000          0.476
   7-8          922.2          0.000          0.619
bond length from the spacing: 1.1309 angstrom
```

**Line by line.**

- Gauss points in $\cos\theta$ and equal steps in $\phi$ integrate products of spherical harmonics exactly.
- `D.T` appears because each rotated function is a sum over the *first* index of $D$.
- Rotation matrices of space (3×3) and of the quantum states ($2l+1$) agree for all $l$. For half-integer $j$ a full turn gives −1.
- In cold clouds only the lowest CO lines are seen, at room temperature the higher ones dominate. Their ratio is a thermometer. The spacing gives the bond length to a fraction of a per cent.
:::

**Going further.** Add centrifugal stretching $-Dl^2(l+1)^2$ and fit measured lines.

## The research frontier

Ultracold polar molecules use rotational levels as qubits. Electron beams with hundreds of units of orbital angular momentum probe magnetic materials.

**Read next.** Module 13: atoms.

## Sixteen books, one chapter

:::merge
all: The commutation relations alone fix the spectrum; wave functions in space are spherical harmonics.
griffiths 4:12.1,12.2,12.5 | derives ladder and harmonics in the three-dimensional chapter.
sakurai 3:12.1,12.2,12.3 | begins with rotations, then derives everything.
mahan 4:12.1,12.2 | does it with matrices and applications to spin.
shankar 12:12.1,12.2,12.3 | builds up from two dimensions to three.
cohen 6:12.1,12.2,12.4 | includes the rotor and molecular rotation in complements.
landau 4:12.1,12.2 | is compact and uses matrix elements of vectors.
ballentine 7:12.1,12.3 | treats rotations of any kind, spinors included.
weinberg 2:12.2; 4:12.1,12.3 | explains why orbital values are integers.
feynman 18:12.1,12.3 | rotates light and spins in examples.
messiah 13:12.1,12.3 | is a full treatise.
merzbacher 11:12.1,12.2 | has all details on spherical harmonics.
zettili 5:12.1,12.2 | solves many problems step by step.
bransden 6:12.1,12.2,12.4 | includes the rigid rotator.
differ: Phase of Y₁₁ (Condon–Shortley sign used here) and sign of the rotation angle.
:::

**Further reading on this topic**

:::books
sakurai | Chapter 3 | Rotations first
messiah | Chapter XIII | The complete theory
:::
