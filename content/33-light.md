---
title: "Quantised Light"
part: Part VII · Modern Topics
focus: ★★ Important
time: 6 h
summary: The electromagnetic field as a set of oscillators. Modes and photons; field operators and vacuum fluctuations; spontaneous emission from first principles; blackbody radiation; coherent, thermal and number states; antibunching; the Casimir force; atoms in cavities; scattering of light. Project - Jaynes–Cummings revivals and photon statistics.
tag: Each mode of light is a harmonic oscillator. Photons are its steps, and the vacuum is its ground state.
first: 1,2,3,4
---

So far light was a classical wave acting on atoms. That can't explain why an excited atom in the dark emits.

:::start
plain: A silent organ still has pipes. Each pipe is a possible note. In quantum theory each pipe, even when silent, hums very softly, and that hum can shake an atom into giving its energy to the pipe.
can: quantise the field in a box
can: derive the spontaneous emission rate
can: tell a laser from a lamp from a single atom by counting photons
words: photon, vacuum fluctuation, spontaneous emission, blackbody radiation, coherent state, antibunching, Casimir effect, cavity quantum electrodynamics, Jaynes–Cummings model, Rayleigh scattering
:::

## 33.1 Oscillators of the field

In a box each wave $(\mathbf k,\lambda)$ with polarisation $\lambda=1,2$ has energy like an oscillator of frequency $\omega=ck$:

$$H=\sum_{\mathbf k\lambda}\hbar\omega_k\left(a^\dagger_{\mathbf k\lambda}a_{\mathbf k\lambda}+\tfrac12\right),\qquad\mathbf E=\ii\sum\sqrt{\frac{\hbar\omega}{2\varepsilon_0V}}\,\boldsymbol\epsilon\left(a\,\ee^{\ii\mathbf k\cdot\mathbf r}-a^\dagger\ee^{-\ii\mathbf k\cdot\mathbf r}\right).$$

Momentum $\hbar\mathbf k$ per photon, spin projection ±ħ along $\mathbf k$ only. In the vacuum $\expval{\mathbf E}=0$ but $\expval{E^2}\ne0$: **vacuum fluctuations**.

## 33.2 Emission and absorption

$V=-\mathbf d\cdot\mathbf E$. Emission has $\bra{n+1}a^\dagger\ket n=\sqrt{n+1}$, absorption $\sqrt n$:

$$\text{rate}_{em}\propto n+1,\qquad\text{rate}_{abs}\propto n .$$

The "1" is spontaneous emission. With the golden rule and the density of modes $\frac{V\omega^2}{\pi^2c^3}$ (both polarisations): $A=\frac{\omega^3d^2}{3\pi\varepsilon_0\hbar c^3}$, as used in module 19. In thermal equilibrium the ratio of rates gives $\bar n=\frac{1}{\ee^{\hbar\omega/kT}-1}$: **Planck's law**

$$u(\omega)=\frac{\hbar\omega^3}{\pi^2c^3}\frac{1}{\ee^{\hbar\omega/k_BT}-1}.$$

:::widget planck
:::

:::exercise Planck in numbers
Write `peak_wavelength(T)` in μm by maximising $\frac{x^5}{\ee^x-1}$ ($x=\frac{hc}{\lambda k_BT}$, $\frac{hc}{k_B}=14387.77$ μm K) and `photons_per_cm3(T)` $=\frac{2.40411}{\pi^2}\left(\frac{k_BT}{\hbar c}\right)^3$, with $\frac{k_B}{\hbar c}=4.36703$ cm⁻¹/K.

```python starter
import numpy as np

def peak_wavelength(T):
    return 1.0

def photons_per_cm3(T):
    return 1.0
```

```python solution
import numpy as np

def peak_wavelength(T):
    x = np.linspace(4, 6, 2000001)
    return 14387.77 / T / x[np.argmax(x**5 / np.expm1(x))]

def photons_per_cm3(T):
    return 2.40411 / np.pi**2 * (4.36703 * T) ** 3
```

```python tests
check_close(peak_wavelength(5772), 0.502, "the Sun: 0.50 micrometres, green", tol=1e-3)
check_close(peak_wavelength(310), 9.35, "you: 9.3 micrometres", tol=0.02)
check_close(photons_per_cm3(2.725), 410.5, "cosmic background: 411 photons in each cm^3", tol=1.0)
```

**Line by line.**

- The number 2.40411 is $2\zeta(3)$, from the integral of $\frac{x^2}{\ee^x-1}$.
:::

:::quiz single
An excited atom sits between two mirrors so close that no mode of its frequency and polarisation fits. What happens?
- [ ] It emits as usual
- [ ] The atom ionises
- [x] It stays excited for much longer
- [ ] It emits twice as fast
> Spontaneous emission needs modes. It isn't a property of the atom alone (Purcell). Seen with Rydberg atoms in 1985.
:::

:::quiz single
A mode contains 9 photons. How much faster does an excited atom emit into it than into the empty mode?
- [ ] 9 times
- [ ] 81 times
- [ ] 3 times
- [x] 10 times
> The rate goes as n + 1.
:::

## 33.3 Kinds of light

| State | Numbers | $g^{(2)}(0)$ |
|---|---|---|
| Coherent (laser) | Poisson, $\Delta n^2=\bar n$ | 1 |
| Thermal (lamp) | $\Delta n^2=\bar n+\bar n^2$ | 2, bunching |
| Number state $n$ | exact | $1-\frac1n$ |
| Single atom | one at a time | 0, **antibunching** |

$g^{(2)}(0)=\frac{\expval{a^\dagger a^\dagger aa}}{\expval{a^\dagger a}^2}$ is the chance of two photons together. Values below 1 are impossible for classical waves. Hanbury Brown and Twiss used bunching to measure star sizes.

:::quiz single
A light source has g⁽²⁾(0) = 0.05. It's most likely
- [x] a single atom or quantum dot
- [ ] a laser
- [ ] a lamp
- [ ] sunlight
> Photons come one at a time.
:::

## 33.4 The vacuum pulls

Two mirrors at distance $d$ allow fewer modes between them than outside. The zero-point energy depends on $d$:

$$\frac EA=-\frac{\pi^2\hbar c}{720d^3},\qquad\frac FA=-\frac{\pi^2\hbar c}{240d^4}.$$

**Casimir** (1948): 1.3 mPa at 1 μm, one atmosphere at 10 nm. Measured to a per cent. It's the van der Waals force between metal plates at large distance.

:::exercise Casimir by a cut-off
In one dimension modes have $\omega_n=\frac{\pi n}{d}$ ($\hbar=c=1$). Write `energy(d, eps)`: $\frac12\sum_n\omega_n\ee^{-\epsilon\omega_n}$ minus the same with the sum replaced by an integral, $\frac{d}{2\pi\epsilon^2}$.

```python starter
import numpy as np

def energy(d, eps=0.01):
    return 0.0
```

```python solution
import numpy as np

def energy(d, eps=0.01):
    w = np.pi * np.arange(1, 200001) / d
    return 0.5 * np.sum(w * np.exp(-eps * w)) - d / (2 * np.pi * eps**2)
```

```python tests
import numpy as np
check_close(energy(1.0), -np.pi / 24, "-pi/24d: finite, although both parts are huge", tol=1e-4)
check_close(energy(1.0, 0.02), energy(1.0, 0.01), "independent of the cut-off", tol=1e-4)
check_close(energy(2.0) / energy(1.0), 0.5, "falls as 1/d", tol=1e-3)
```

**Line by line.**

- Real mirrors are transparent for high frequencies, which gives the cut-off a physical meaning. It drops out of the force.
:::

## 33.5 One atom, one mode

**Jaynes–Cummings**: $H=\hbar\omega a^\dagger a+\frac{\hbar\omega_0}2\sigma_z+\hbar g(a\sigma_++a^\dagger\sigma_-)$. The states $\ket{e,n},\ket{g,n+1}$ form pairs with splitting $2g\sqrt{n+1}$. Even for $n=0$: **vacuum Rabi oscillations**. The square root shows that light is quantised. Realised with atoms in cavities (Haroche) and with superconducting circuits, where it's how qubits are read out.

**Scattering**: Rayleigh ($\sigma\propto\omega^4$, blue sky), Thomson at high frequency ($\frac{8\pi}3r_e^2=0.665$ barn), Raman with energy left in the molecule.

:::quiz multi
Which statements are right?
- [x] The Casimir force grows steeply at short distance
- [x] Antibunching can't be explained by classical waves
- [x] Stimulated emission makes copies of a photon because bosons add $\sqrt{n+1}$
- [ ] A photon has three spin states
> A massless particle of spin 1 has only two helicities.
:::

## This module on one page

- $H=\sum\hbar\omega(a^\dagger a+\frac12)$.
- Emission $n+1$, absorption $n$; $A=\frac{\omega^3d^2}{3\pi\varepsilon_0\hbar c^3}$.
- $g^{(2)}$: 1 laser, 2 lamp, 0 single emitter.
- Casimir $-\frac{\pi^2\hbar c}{240d^4}$.
- Jaynes–Cummings $2g\sqrt{n+1}$.

| Common mistake | Better |
|---|---|
| The photoelectric effect proves photons | Antibunching does |
| Number states look like waves | $\expval{\mathbf E}=0$; coherent states do |

## Challenge questions

**1.** Why is the vacuum energy not simply dropped as a constant?

:::answer
Only differences matter, and with boundaries or atoms present the sum changes. Hence Casimir and Lamb. How the total acts on gravity is an open problem.
:::

**2.** How can one send a secret key with single photons?

:::answer
A photon in one of two non-orthogonal polarisations can't be copied (module 36). Eavesdropping leaves errors. That's the BB84 protocol.
:::

## Plan your project: one atom and a field

Simulate an atom in a cavity: with vacuum, with 10 quanta exactly, and with a coherent field of mean 10. See collapse and revival. Compute $g^{(2)}(0)$ for four kinds of light, and the light of a driven single atom with a Monte Carlo wave function.

**Plan before you code.** In resonance $P_e(t)=\frac12\left[1+\sum_np_n\cos2g\sqrt{n+1}t\right]$ as a check of the matrix solution.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
rng = np.random.default_rng(4)

N, g = 60, 1.0
a = np.diag(np.sqrt(np.arange(1, N)), 1); up = np.array([[0, 1], [0, 0]])           # basis (excited, ground)
H = g * (np.kron(up, a) + np.kron(up.T, a.T))                                       # interaction picture, resonance
w, U = np.linalg.eigh(H)
fact = np.cumsum(np.concatenate([[0], np.log(np.arange(1, N))]))
coh = lambda nb: np.exp(-nb / 2 + 0.5 * np.arange(N) * np.log(nb) - 0.5 * fact)
fields = {"vacuum": np.eye(N)[0], "n = 10": np.eye(N)[10], "coherent, mean 10": coh(10.0)}
print("probability that the atom is excited")
ts = np.array([0, 0.25, 0.5, 1.0, 2.0, 5.0, 10.0, 19.9, 20.4])
print("   g t =              " + "".join(f"{t:7.2f}" for t in ts))
for name, f in fields.items():
    c = U.T @ np.kron([1, 0], f)
    print(f"   {name:18s} " + "".join(f"{np.sum(abs(U @ (np.exp(-1j*w*t)*c))[:N]**2):7.3f}" for t in ts))
c = U.T @ np.kron([1, 0], fields["coherent, mean 10"]); t = np.linspace(0, 30, 3001)
P = np.array([np.sum(abs(U @ (np.exp(-1j * w * x) * c))[:N] ** 2) for x in t]); amp = [abs(P[i : i + 150] - 0.5).max() for i in range(0, 3000, 150)]
print("   coherent field, size of the oscillation in steps of 1.5:", np.round(amp, 2), f"\n   revival expected at 2 pi sqrt(nbar) = {2*np.pi*np.sqrt(10):.1f}")

n = np.arange(N); g2 = lambda p: np.sum(p * n * (n - 1)) / np.sum(p * n) ** 2
print("\ng2(0): laser", round(g2(coh(3.0) ** 2), 3), " lamp", round(g2((2 / 3.) ** n / 3.), 3), " two photons", round(g2(np.eye(N)[2]), 3), " one photon", round(g2(np.eye(N)[1]), 3))

G, W, dt, T = 1.0, 2.0, 0.01, 4000.0                          # driven atom: decay rate, Rabi frequency; quantum jumps
A = np.array([[-G / 2, -1j * W / 2], [-1j * W / 2, 0]]) * dt; M = np.eye(2) + A + A @ A / 2 + A @ A @ A / 6
m00, m01, m10, m11 = M.ravel(); R = rng.random(int(T / dt)); e, gr, clicks = 0j, 1 + 0j, []
for k in range(len(R)):
    if R[k] < G * dt * abs(e) ** 2: clicks.append(k * dt); e, gr = 0j, 1 + 0j
    else:
        e, gr = m00 * e + m01 * gr, m10 * e + m11 * gr; s = (abs(e) ** 2 + abs(gr) ** 2) ** -0.5; e *= s; gr *= s
clicks = np.array(clicks); rate = len(clicks) / T
d = np.concatenate([clicks[j:] - clicks[:-j] for j in range(1, 12)]); h = np.histogram(d, np.arange(0, 6.1, 0.5))[0] / len(clicks) / 0.5 / rate
print(f"\nfluorescence of one atom: rate {rate:.3f} (theory {W*W/(G*G+2*W*W):.3f})\n   g2 against delay (steps of 0.5):", np.round(h, 2))
```

The program prints:

```text
probability that the atom is excited
   g t =                 0.00   0.25   0.50   1.00   2.00   5.00  10.00  19.90  20.40
   vacuum               1.000  0.939  0.770  0.292  0.173  0.080  0.704  0.247  0.000
   n = 10               1.000  0.456  0.008  0.970  0.882  0.411  0.032  0.999  0.013
   coherent, mean 10    1.000  0.466  0.060  0.800  0.561  0.500  0.500  0.749  0.236
   coherent field, size of the oscillation in steps of 1.5: [0.5  0.16 0.   0.   0.   0.   0.   0.01 0.02 0.06 0.11 0.19 0.26 0.28
 0.28 0.23 0.16 0.08 0.04 0.04] 
   revival expected at 2 pi sqrt(nbar) = 19.9

g2(0): laser 1.0  lamp 2.0  two photons 0.5  one photon 0.0

fluorescence of one atom: rate 0.442 (theory 0.444)
   g2 against delay (steps of 0.5): [0.14 0.72 1.18 1.29 1.16 0.96 0.95 0.94 1.02 1.09 1.   1.  ]
```

**Line by line.**

- In the vacuum the atom gives its quantum to the cavity and gets it back: energy goes to and fro with frequency $2g$.
- With a coherent field each $n$ oscillates with its own frequency $2g\sqrt{n+1}$. They run apart (collapse) and, since $n$ is discrete, come together again (revival) near $gt=20$. A classical field would never do that.
- The quantum-jump simulation: between clicks the state evolves with a non-Hermitian Hamiltonian, at a click the atom falls to the ground state.
- Right after a click the atom can't emit: $g^{(2)}$ starts near zero, then shows Rabi oscillations. This antibunching (Kimble, Dagenais, Mandel, 1977) is the proof that light comes in photons.
:::

**Going further.** Let the cavity lose photons and find the spectrum with two peaks.

## The research frontier

Squeezed vacuum improves gravitational-wave detectors every day. Matter coupled strongly to cavity vacuum may change its chemistry or its phase.

**Read next.** Module 34: relativity.

## Sixteen books, one chapter

:::merge
all: Field modes are oscillators; photons are their quanta; the vacuum acts on atoms.
mahan 8:33.1,33.2,33.5 | is a full chapter on photons, optical absorption and scattering.
cohen 18:33.1; 19:33.1,33.2; 20:33.2,33.5 | develops the field from classical electrodynamics in three chapters.
griffiths 11:33.2 | treats spontaneous emission with Einstein's argument.
shankar 18:33.1,33.2 | quantises the field in a few pages and computes a decay rate.
sakurai 7:33.1,33.4 | includes quantisation and the Casimir effect in the later editions.
ballentine 19:33.1,33.3,33.4 | covers field states, coherence and Casimir. A highlight.
weinberg 11:33.1,33.2 | derives everything from the canonical formalism.
dirac 10:33.1,33.2 | is the original theory of radiation.
messiah 21:33.1,33.2 | quantises fields, then treats radiation.
merzbacher 23:33.1,33.2,33.3 | includes coherence and photon correlations.
gottfried 10:33.1,33.2,33.3 | covers quantum electrodynamics and quantum optics.
bransden 11:33.2 | works with the semiclassical theory of radiation.
feynman 4:33.2 | derives Planck's law from the n+1 rule.
differ: Gaussian or SI units, and box or continuum normalisation.
:::

**Further reading on this topic**

:::books
cohen | Chapters XVIII to XX | Full derivations
ballentine | Chapter 19 | Quantum optics for theorists
:::
