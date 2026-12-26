---
title: "Why Quantum Mechanics?"
part: Part I · Foundations
focus: ★★★ Core
time: 5 h
summary: The experiments that broke classical physics. Heat radiation, the photoelectric effect, atomic spectra and Bohr's atom, matter waves; the double slit one particle at a time; probability amplitudes and the rules for adding them; and the sizes at which quantum effects matter. Project - build up an interference pattern particle by particle, and destroy it by watching.
tag: Particles arrive one by one, and yet they interfere. Everything else follows from taking this seriously.
first: 1,2,3,4
---

Around 1900 physics could predict eclipses, engines and radio waves. It couldn't say why a hot oven doesn't glow in the ultraviolet, why atoms exist at all, or why each element shines in its own colours. The repair took 25 years and changed what a physical theory is.

:::start
plain: Throw stones at a fence with two gaps and you get two heaps behind it. Send ripples through and you get stripes. Send electrons, one at a time, and each lands like a stone, but after thousands of them you see stripes. Nature uses a rule that is neither stone nor ripple.
can: explain four experiments that classical physics can't
can: add probability amplitudes and get interference
can: estimate when quantum effects matter
words: photon, Planck constant, photoelectric effect, matter wave, de Broglie wavelength, probability amplitude, interference, double slit, Bohr model
:::

## 1.1 Light comes in lumps

**Heat radiation.** Classical physics gives each wave in an oven the average energy $k_BT$. There are more and more waves at high frequency, so the total is infinite. Planck (1900) supposed that a wave of frequency $\nu$ takes energy only in portions $h\nu$. The average becomes

$$\langle E\rangle=\frac{h\nu}{\ee^{h\nu/k_BT}-1},\qquad h=6.626\times10^{-34}\ \text{J s}.$$

If $h\nu\gg k_BT$ a portion is too expensive and the wave stays dark.

**Photoelectric effect.** Light knocks electrons out of a metal. Their energy depends on the *colour*, not on the brightness: $E_{\max}=h\nu-W$ (Einstein, 1905). Light is absorbed in lumps, **photons**, with energy $E=h\nu=\hbar\omega$ and momentum $p=h/\lambda=\hbar k$, where $\hbar=h/2\pi$.

:::exercise The average energy of a mode
Write `mode_energy(x)` that returns $\langle E\rangle/k_BT$ for $x=h\nu/k_BT$ by summing over portions $n=0\dots N$ with Boltzmann weights $\ee^{-nx}$, and `total(n)` that integrates $x^2\langle E\rangle$ over $x$ (the total radiation is proportional to it).

```python starter
import numpy as np

def mode_energy(x, N=2000):
    return 1.0

def total(n=200000, top=60.0):
    x = (np.arange(n) + 0.5) * top / n
    return np.sum(x**2 * 1.0) * top / n
```

```python solution
import numpy as np

def mode_energy(x, N=2000):
    k = np.arange(N)
    w = np.exp(-k * x)
    return np.sum(k * x * w) / np.sum(w)

def total(n=200000, top=60.0):
    x = (np.arange(n) + 0.5) * top / n
    return np.sum(x**2 * x / np.expm1(x)) * top / n
```

```python tests
import numpy as np
check_close(mode_energy(0.02), 0.99, "low frequency: the classical value", tol=0.005)
check_close(mode_energy(5.0), 5 / (np.exp(5) - 1), "Planck's formula", tol=1e-9)
check_close(total(), np.pi**4 / 15, "finite total: pi^4/15, the law of Stefan and Boltzmann", tol=1e-4)
```

**Line by line.**

- Energies are $nh\nu$, so the sum runs over whole numbers. That is Planck's entire assumption.
- With the classical value 1 the integral grows without limit: the ultraviolet catastrophe.
:::

:::quiz single
A lamp emits 1 W of green light (2.3 eV). Roughly how many photons per second is that?
- [ ] 3·10²⁸
- [x] 3·10¹⁸
- [ ] 230
- [ ] 3·10⁸
> One watt is 6.24·10¹⁸ eV per second. So many lumps look like a smooth stream.
:::

## 1.2 Atoms and matter waves

A circling electron should radiate and fall into the nucleus within $10^{-11}$ s. Atoms don't. And hydrogen emits only sharp lines, $\frac1\lambda=R\left(\frac1{n^2}-\frac1{m^2}\right)$. Bohr (1913) allowed only orbits with $L=n\hbar$, which gives

$$E_n=-\frac{13.6\text{ eV}}{n^2},\qquad r_n=n^2a_0,\quad a_0=0.529\ \text{Å}.$$

The numbers are right, the picture is wrong, and nobody knew why. De Broglie (1924) had the clue: if light waves are particles, then particles are waves, $\lambda=\frac hp$. A standing wave that closes on itself around an orbit, $2\pi r=n\lambda$, is Bohr's rule. Davisson and Germer saw electrons diffract from nickel in 1927.

For an electron, $\lambda=\frac{12.3\,\text{Å}}{\sqrt{E/\text{eV}}}$. For a ball of 100 g at 10 m/s it is $10^{-33}$ m. **Quantum effects matter when λ is comparable with the size of the things a particle meets.**

:::quiz single
Neutrons for studying crystals should have a wavelength near 1.8 Å. Which energy is that? ($\lambda=9.04\,\text{Å}/\sqrt{E/\text{meV}}$)
- [ ] 25 MeV
- [ ] 25 eV
- [x] 25 meV, the energy of thermal motion at room temperature
- [ ] 1.8 meV
> $(9.04/1.8)^2=25$. That's why neutrons cooled in a water tank fit crystals so well.
:::

:::quiz single
An electron and a proton have the same kinetic energy. Which has the longer wavelength?
- [x] The electron
- [ ] The proton
- [ ] Both the same
- [ ] Neither has one
> λ = h/√(2mE): the lighter particle has the smaller momentum and the longer wave.
:::

## 1.3 The double slit

Send electrons one at a time towards two slits. Each makes *one* dot on the screen. After many, the dots form stripes. With one slit closed the stripes vanish. So:

- An electron arrives whole.
- Where it arrives is random.
- The *probability* shows interference, so something passes both slits.
- If you detect which slit it took, the stripes disappear.

:::widget doubleslit
:::

## 1.4 The rule

Feynman's version of the theory in three lines:

1. The probability of an event is $P=|\psi|^2$, where $\psi$ is a complex number, the **probability amplitude**.
2. If the event can happen in several ways that *can't be told apart*, add amplitudes: $\psi=\psi_1+\psi_2$.
3. If the ways *can* be told apart, even in principle, add probabilities: $P=P_1+P_2$.

$$|\psi_1+\psi_2|^2=|\psi_1|^2+|\psi_2|^2+2\Re\psi_1^*\psi_2 .$$

The last term is interference. No ordinary probability can do that: opening a second way can make an event *less* likely.

:::exercise Two slits
Slits at $\pm d/2$, screen at distance $L$, wave number $k$. Each amplitude is $\ee^{\ii kr}/r$ with the distance $r$ to the point $x$. Write `intensity(x, d, L, k, which_way)`, normalised so that a single slit gives 1 in the middle.

```python starter
import numpy as np

def intensity(x, d, L, k, which_way=False):
    r1, r2 = np.hypot(L, x - d / 2), np.hypot(L, x + d / 2)
    return (L / r1) ** 2 + (L / r2) ** 2
```

```python solution
import numpy as np

def intensity(x, d, L, k, which_way=False):
    r1, r2 = np.hypot(L, x - d / 2), np.hypot(L, x + d / 2)
    a, b = L * np.exp(1j * k * r1) / r1, L * np.exp(1j * k * r2) / r2
    return abs(a) ** 2 + abs(b) ** 2 if which_way else abs(a + b) ** 2
```

```python tests
import numpy as np
d, L, k = 10.0, 5000.0, 2 * np.pi
check_close(intensity(0.0, d, L, k), 4.0, "in the middle: four times one slit, not twice", tol=1e-3)
x_dark = L * 0.05                                     # path difference of half a wavelength
check(intensity(x_dark, d, L, k) < 0.02, "a dark stripe where both slits are open")
check_close(intensity(x_dark, d, L, k, True), 2.0, "watching the slits: the stripe is gone", tol=0.01)
```

**Line by line.**

- The complex exponential carries the phase, the clock hand that turns once per wavelength.
- The stripes are separated by $\lambda L/d$: here 500 units.
:::

## 1.5 Orders of magnitude

Combine $\hbar,m,e^2$ and you get the scales of atoms without solving anything. A confined electron has $p\sim\hbar/r$. Its energy $\frac{\hbar^2}{2mr^2}-\frac{e^2}{4\pi\varepsilon_0r}$ is lowest at $r=a_0$, with $E=-13.6$ eV. **Atoms have a size because confinement costs energy.**

| Quantity | Value |
|---|---|
| $\hbar c$ | 197.3 eV nm |
| $\hbar^2/m_e$ | 7.62 eV Å² |
| $e^2/4\pi\varepsilon_0$ | 14.40 eV Å |
| $\alpha=e^2/4\pi\varepsilon_0\hbar c$ | 1/137.04 |
| $k_B\cdot300$ K | 25.9 meV |

:::quiz multi
Which statements about photons and electrons are right?
- [x] Both arrive as whole units
- [x] Both show interference
- [ ] An electron splits, and half of it goes through each slit
- [x] A brighter lamp of the same colour gives more photoelectrons, not faster ones
> No detector ever finds half an electron. What passes both slits is the amplitude.
:::

## This module on one page

- $E=\hbar\omega$, $p=\hbar k$ for light and for matter.
- $E_n=-13.6\text{ eV}/n^2$, $a_0=0.529$ Å.
- $P=|\text{sum of amplitudes}|^2$ for ways that can't be told apart.
- Which-way information destroys interference.

| Common mistake | Better |
|---|---|
| "The electron is a wave" or "is a particle" | It's described by amplitudes, and detected whole |
| Interference needs many particles | One at a time gives the same pattern |

## Challenge questions

**1.** Large molecules such as C₆₀ show interference. Why not cats?

:::answer
Two reasons. The wavelength is tiny. More important, warm air and light continuously carry away information about the cat's position. By rule 3 that removes interference. Section 35 calls this decoherence.
:::

**2.** Find the size of an atom in which the electron is replaced by a muon, 207 times heavier.

:::answer
$a\propto\frac1m$: 0.0026 Å with a proton (reduced mass makes it 0.0028 Å), and the binding energy is about 2.5 keV. Muonic atoms probe the size of the nucleus.
:::

## Plan your project: one electron at a time

Simulate a double-slit experiment by drawing random arrival positions from $|\psi|^2$. Print histograms after 20, 200 and 20 000 electrons. Add a detector that notices the slit with probability $q$, and measure the contrast of the stripes.

**Plan before you code.** If the slit was noticed, draw from the sum of probabilities, otherwise from the interference pattern. Contrast $=\frac{\max-\min}{\max+\min}$ near the centre.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
rng = np.random.default_rng(1)

d, a, L, lam = 8.0, 2.0, 4000.0, 1.0                    # slit distance, slit width, screen, wavelength
x = np.linspace(-1500, 1500, 3001)
s = np.sinc(a * x / (lam * L))                          # diffraction of one slit
both = 2 * s**2 * (1 + np.cos(2 * np.pi * d * x / (lam * L)))      # amplitudes added
seen = 2 * s**2                                          # probabilities added
both, seen = both / both.sum(), seen / seen.sum()

def arrivals(n, q):                                      # q: chance that the slit was noticed
    noticed = rng.random(n) < q
    return np.where(noticed, rng.choice(x, n, p=seen), rng.choice(x, n, p=both))

bins = np.linspace(-1000, 1000, 41)
for n in (20, 200, 20000):
    h = np.histogram(arrivals(n, 0), bins)[0]
    print(f"{n:6d} electrons  " + "".join(" .:-=+*#%@"[min(9, int(9.99 * v / h.max()))] for v in h))
print("\n  q     contrast (simulation)   1 - q")
for q in (0.0, 0.3, 0.7, 1.0):
    h = np.histogram(arrivals(400000, q), np.linspace(-250, 750, 41))[0].astype(float)
    env = np.sinc(a * np.linspace(-237.5, 737.5, 40) / (lam * L)) ** 2
    h /= env
    print(f" {q:3.1f}         {(h.max()-h.min())/(h.max()+h.min()):.3f}            {1-q:.1f}")
```

The program prints:

```text
    20 electrons  -      -* -        -*-   -  --*-@-   -  
   200 electrons  =-..  . =@=+::. =-#*@=::   .=%#*..  ::+:
 20000 electrons  ==:.  .-+%%#=.  :+%@@%=:  :=#%%*-.  .:==

  q     contrast (simulation)   1 - q
 0.0         0.987            1.0
 0.3         0.698            0.7
 0.7         0.313            0.3
 1.0         0.028            0.0
```

**Line by line.**

- `rng.choice(x, n, p=...)` draws positions with the given probabilities: that's all the theory predicts about one electron.
- Twenty dots look random. The stripes grow with the number of dots.
- `env` divides out the diffraction of a single slit, so that only the interference is compared.
- The contrast falls as $1-q$: partial knowledge gives partial interference.
:::

**Going further.** Let the detector be imperfect in another way: it gives the *wrong* slit sometimes. What matters is the information that exists, not whether you read it.

## The research frontier

Interference has been seen with molecules of more than 25 000 atomic mass units. Experiments with nanoparticles in free fall test whether quantum mechanics holds for ever larger objects.

**Read next.** Module 2: the mathematics that amplitudes need.

## Sixteen books, one chapter

:::merge
all: Experiments force us to use probability amplitudes that interfere.
griffiths 1:1.3 | starts directly with the wave function and its statistical meaning.
feynman 1:1.3,1.4; 2:1.2,1.5; 3:1.4 | gives the famous double-slit chapter and the rules for amplitudes. It's the model for this module.
cohen 1:1.1,1.2,1.3 | goes from photons to matter waves with many worked estimates in its complements.
shankar 3:1.1,1.3 | shows step by step where classical mechanics fails.
weinberg 1:1.1,1.2 | tells the history with calculations.
dirac 1:1.4 | opens with superposition, explained by the polarisation of a single photon.
messiah 1:1.1,1.2 | gives the most careful account of the origins.
merzbacher 1:1.4 | introduces amplitudes on the first pages.
zettili 1:1.1,1.2,1.3 | works out all early experiments as solved problems.
bransden 1:1.1,1.2 | is a thorough undergraduate history with data.
differ: Some books start with waves (Griffiths, Cohen-Tannoudji), others with two-state systems (Sakurai, Feynman later). Both ways meet in module 5.
:::

**Further reading on this topic**

:::books
feynman | Chapters 1 to 3 | The clearest account of the mystery, free online
weinberg | Chapter 1 | The history done properly
:::
