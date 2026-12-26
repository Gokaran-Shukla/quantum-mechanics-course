---
title: "Free Electrons in Metals"
part: Part VI · Solids
focus: ★★★ Core
time: 5 h
summary: The simplest solid is a box of electrons. Drude's classical successes and failures; the Fermi sea; density of states; heat capacity and Pauli paramagnetism; transport after Sommerfeld; screening; and what the model can't explain. Project - thermodynamics of the electron gas from exact integrals.
tag: Metals are ruled by the few electrons near the Fermi energy. The rest are locked by Pauli.
first: 1,2,3
---

Part VI follows the logic of Ashcroft and Mermin: start with free electrons, collect the failures, then add the crystal.

:::start
plain: Imagine a theatre with all front rows full. If someone wants to move only those at the edge of the crowd can, since the seats next to all others are taken. In a metal the edge is the Fermi energy, and only the electrons there carry heat and current.
can: estimate Fermi energy, speed and temperature of a metal
can: explain the small electronic heat capacity
can: say where the free-electron picture fails
words: Drude model, relaxation time, Fermi energy, Fermi sphere, density of states, Sommerfeld expansion, electronic heat capacity, Pauli paramagnetism, Wiedemann–Franz law, Hall effect, screening
:::

## 27.1 Drude

A gas of charges with collisions every τ on average (1900): $\sigma=\frac{ne^2\tau}m$, Hall coefficient $R_H=-\frac1{ne}$, and the ratio $\frac{\kappa}{\sigma T}=L$, the Lorenz number. Successes: Ohm's law, a good order of magnitude for $L$. Failures: the electronic heat capacity $\frac32nk_B$ isn't there (it's 100 times smaller), some metals have *positive* Hall coefficients, and mean free paths reach thousands of atoms.

## 27.2 The Fermi sea

States in a box: one per $\left(\frac{2\pi}L\right)^3$ of $\mathbf k$ space, times two for spin. $N$ electrons fill a sphere:

$$k_F=(3\pi^2n)^{1/3},\quad E_F=\frac{\hbar^2k_F^2}{2m},\quad g(E)=\frac{3n}{2E_F}\sqrt{\frac E{E_F}},\quad\frac{E_{tot}}N=\frac35E_F .$$

Copper: $n=8.47\times10^{22}$ cm⁻³, $E_F=7.0$ eV, $v_F=1.57\times10^6$ m/s, $T_F=81\,600$ K. Room temperature is *cold* for electrons.

:::exercise Copper
Write `fermi(n)` for $n$ in cm⁻³ returning $E_F$ in eV and $v_F$ in m/s. Use $\frac{\hbar^2}{2m}=3.80998$ eV Å², $\frac\hbar m=1.15768\times10^{-4}$ m²/s.

```python starter
import numpy as np

def fermi(n):
    return 1.0, 1e5
```

```python solution
import numpy as np

def fermi(n):
    k = (3 * np.pi**2 * n * 1e-24) ** (1 / 3)      # 1/angstrom
    return 3.80998 * k * k, 1.15768e-4 * k * 1e10
```

```python tests
E, v = fermi(8.47e22)
check_close(E, 7.03, "copper: 7.0 eV", tol=0.02)
check_close(v / 1e6, 1.573, "1.6 million m/s", tol=0.005)
check_close(fermi(1.40e22)[0], 2.12, "potassium: 2.1 eV", tol=0.01)
```

**Line by line.**

- $1\,\text{cm}^{-3}=10^{-24}$ Å⁻³.
:::

:::widget fermi
:::

:::quiz single
The electron density is made 8 times larger. The Fermi energy grows by a factor
- [x] 4
- [ ] 8
- [ ] 2
- [ ] 64
> E_F ∝ n^{2/3}.
:::

## 27.3 Only the edge counts

At temperature $T$ the step of the Fermi function is smeared over a few $k_BT$. **Sommerfeld expansion**:

$$\int H(\epsilon)f(\epsilon)\dd\epsilon=\int^\mu H\,\dd\epsilon+\frac{\pi^2}6(k_BT)^2H'(\mu)+\dots$$

gives

$$c_v=\frac{\pi^2}3k_B^2T\,g(E_F)=\gamma T,\qquad\chi=\mu_B^2g(E_F),\qquad\mu=E_F\left[1-\frac{\pi^2}{12}\left(\frac{T}{T_F}\right)^2\right].$$

Physical reading: a fraction $\frac{T}{T_F}$ of the electrons gets $k_BT$ each. At low temperature $c=\gamma T+AT^3$: plot $\frac cT$ against $T^2$, and read off electrons and phonons. Measured γ differ from free-electron values by an effective mass: 1.3 for copper, up to 1000 in heavy-fermion compounds.

:::quiz single
Doubling the temperature of a metal at 1 K changes its electronic heat capacity by
- [ ] nothing
- [x] a factor of 2
- [ ] a factor of 8
- [ ] a factor of $\ee$
> Linear in $T$. The lattice part would grow by 8.
:::

:::quiz single
About which share of copper's electrons takes part in its heat capacity at room temperature?
- [ ] Half
- [ ] All
- [x] Less than 1 %
- [ ] 10 %
> Of order T/T_F = 300/81600.
:::

## 27.4 Transport and screening

With Fermi statistics the speed is $v_F$, the heat capacity is small, and both corrections cancel in $L=\frac{\pi^2}3\left(\frac{k_B}e\right)^2=2.44\times10^{-8}$ WΩ/K². Copper's mean free path at room temperature is 390 Å.

A charge in a metal is **screened**: $\frac{\ee^{-k_sr}}r$ with $k_s^2=\frac{e^2g(E_F)}{\varepsilon_0}$, about one atom spacing. With wave effects there remain Friedel oscillations $\frac{\cos2k_Fr}{r^3}$. The gas as a whole oscillates at the **plasma frequency** $\omega_p^2=\frac{ne^2}{\varepsilon_0m}$ (10–15 eV for simple metals): below it metals reflect light.

:::exercise Lorenz number and plasma edge
Write `lorenz()` from $k_B/e=8.61733\times10^{-5}$ V/K, and `plasma(n)` in eV for $n$ in cm⁻³: $\hbar\omega_p=3.7133\times10^{-11}\sqrt{n}$ eV.

```python starter
import numpy as np

def lorenz():
    return 1.5 * (8.61733e-5) ** 2

def plasma(n):
    return 1.0
```

```python solution
import numpy as np

def lorenz():
    return np.pi**2 / 3 * (8.61733e-5) ** 2

def plasma(n):
    return 3.7133e-11 * np.sqrt(n)
```

```python tests
check_close(lorenz() * 1e8, 2.443, "Sommerfeld's value", tol=1e-3)
check_close(plasma(2.65e22), 6.04, "sodium: 6.0 eV, transparent in the ultraviolet", tol=0.02)
check_close(plasma(18.1e22), 15.8, "aluminium: 15.8 eV, a good mirror", tol=0.05)
```

**Line by line.**

- Drude's classical ratio $\frac32$ instead of $\frac{\pi^2}3$ was only a factor 2 off, by luck: two errors of 100 cancelled.
:::

## 27.5 What it can't explain

Why carbon as diamond insulates; why aluminium's Hall coefficient is positive in strong fields; why conductivity depends on direction in crystals; why electrons pass a thousand ions without being scattered. All need the periodic potential: next module.

:::quiz multi
Which quantities are determined by the density of states at $E_F$?
- [x] Electronic heat capacity at low temperature
- [x] Pauli susceptibility
- [ ] The total number of electrons
- [x] Screening length
> The total number is the integral of the density of states up to $E_F$.
:::

## This module on one page

- $k_F=(3\pi^2n)^{1/3}$, $E_F$ some eV, $T_F\sim10^5$ K.
- $c_v=\frac{\pi^2}3k_B^2Tg(E_F)$, $\chi=\mu_B^2g(E_F)$.
- $L=\frac{\pi^2}3(k_B/e)^2$.
- Screening within an atomic distance, plasma edge.

| Common mistake | Better |
|---|---|
| All electrons carry current | Only the edge of the sea can change |
| $\mu=E_F$ at all $T$ | It falls slightly in 3D |

## Challenge questions

**1.** Why does a white dwarf not collapse, and when does it?

:::answer
Pressure of the Fermi sea, $\propto n^{5/3}$. With growing mass electrons become relativistic, $P\propto n^{4/3}$, which scales like gravity. Beyond 1.4 solar masses nothing balances (Chandrasekhar).
:::

**2.** What changes in two dimensions?

:::answer
$g(E)=\frac{m}{\pi\hbar^2}$ is constant. Then $\mu$ changes only exponentially little, and $\mu=k_BT\ln(\ee^{E_F/k_BT}-1)$ exactly.
:::

## Plan your project: exact electron gas

Compute $\mu(T)$, energy, heat capacity and spin susceptibility of the free electron gas at all temperatures, compare with Sommerfeld's formulas and the classical limit, and analyse simulated low-temperature data of copper.

**Plan before you code.** Units $E_F=1$. Solve $\int g f=1$ by bisection, on a substitution $\epsilon=x^2$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np

x = (np.arange(40000) + 0.5) * 9.0 / 40000; e = x * x; w = 2 * x * 9.0 / 40000 * 1.5 * x      # g(e) de with g = 1.5 sqrt(e)
f = lambda mu, T: 1 / (np.exp(np.clip((e - mu) / T, -700, 700)) + 1)
def mu(T):
    lo, hi = -200 * T - 1, 1.5
    for _ in range(80):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if np.sum(w * f(m, T)) < 1 else (lo, m)
    return lo
U = lambda T: np.sum(w * e * f(mu(T), T))
print("  T/TF     mu       Sommerfeld     c/k_B     pi^2/2 T/TF    chi/chi(0)")
for T in (0.01, 0.05, 0.1, 0.2, 0.5, 1.0, 3.0):
    m = mu(T); h = 0.01 * T; c = (U(T + h) - U(T - h)) / 2 / h
    F = f(m, T); chi = np.sum(w * F * (1 - F)) / T / 1.5
    print(f"  {T:4.2f}   {m:7.4f}    {1-np.pi**2/12*T*T:7.4f}      {c:6.4f}      {np.pi**2/2*T:6.4f}        {chi:.4f}")
print("  classical limit: c = 1.5, chi/chi(0) = 2/(3 T/TF) =", round(2 / 9, 4), "at T = 3 TF")

rng = np.random.default_rng(0)
g, A = 0.695, 0.0478                                          # copper: mJ/(mol K^2), mJ/(mol K^4)
T = np.linspace(1, 4.5, 15); C = (g * T + A * T**3) * (1 + 0.005 * rng.normal(size=15))
s, i = np.polyfit(T**2, C / T, 1)
print(f"\ncopper, simulated data: intercept gamma = {i:.3f} mJ/(mol K^2), slope {s:.4f}")
gf = np.pi**2 / 2 * 8.314e3 / 81600
print(f"  free-electron gamma = {gf:.3f}, so m*/m = {i/gf:.2f};  Debye temperature = {(1943.8e3/s)**(1/3):.0f} K")
print(f"  electrons and lattice contribute equally at T = {np.sqrt(i/s):.1f} K")
```

The program prints:

```text
  T/TF     mu       Sommerfeld     c/k_B     pi^2/2 T/TF    chi/chi(0)
  0.01    0.9999     0.9999      0.0493      0.0493        0.9999
  0.05    0.9979     0.9979      0.2449      0.2467        0.9979
  0.10    0.9916     0.9918      0.4772      0.4935        0.9914
  0.20    0.9646     0.9671      0.8399      0.9870        0.9610
  0.50    0.7431     0.7944      1.2576      2.4674        0.7791
  1.00   -0.0215     0.1775      1.4056      4.9348        0.5289
  3.00   -5.6446    -6.4022      1.4810      14.8044        0.2114
  classical limit: c = 1.5, chi/chi(0) = 2/(3 T/TF) = 0.2222 at T = 3 TF

copper, simulated data: intercept gamma = 0.698 mJ/(mol K^2), slope 0.0472
  free-electron gamma = 0.503, so m*/m = 1.39;  Debye temperature = 345 K
  electrons and lattice contribute equally at T = 3.8 K
```

**Line by line.**

- The substitution $\epsilon=x^2$ removes the square root at the bottom of the band.
- Up to $0.1\,T_F$, that's 8000 K for copper, Sommerfeld's formulas are good to a few per cent. All real metals are in this regime.
- Far above $T_F$ the gas is classical: $\frac32k_B$ per particle and Curie's law.
- From a straight line of $\frac CT$ against $T^2$ one gets two properties of the metal: effective mass and Debye temperature. Experimenters do exactly this.
:::

**Going further.** Add the Hall effect with two kinds of carriers and get a positive coefficient.

## The research frontier

Strange metals have a resistance linear in $T$ down to the lowest temperatures, with no theory everybody accepts. Hydrodynamic flow of electrons, like water in a pipe, was imaged in graphene.

**Read next.** Module 28: add the crystal.

## Sixteen books, one chapter

:::merge
all: Fermi statistics lets only electrons near E_F respond, which repairs most failures of the classical model.
ashcroft 1:27.1; 2:27.2,27.3,27.4; 3:27.5 | begins with Drude, then Sommerfeld, then a famous list of failures. This module follows it.
griffiths 5:27.2 | derives the Fermi energy and degeneracy pressure of white dwarfs.
ballentine 17:27.2 | uses the ideal Fermi gas as an example.
mahan 9:27.4 | treats the electron gas and its screening.
bransden 14:27.2,27.3; 16:27.5 | includes the Fermi gas in quantum statistics, then goes on to solids.
differ: Ashcroft and Mermin use Gaussian units, most others SI.
:::

**Further reading on this topic**

:::books
ashcroft | Chapters 1 to 3 | The best introduction to metals
:::
