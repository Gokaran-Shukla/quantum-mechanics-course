---
title: "Density Matrix, Decoherence, Phase Space"
part: Part VII · Modern Topics
focus: ★★ Important
time: 6 h
summary: Quantum mechanics with incomplete knowledge. Pure and mixed states; reduced density matrices; thermal states; entropy; the master equation; decoherence and pointer states; what it says about measurement; the Wigner function; state tomography. Project - watch a Schrödinger cat lose its interference.
tag: When a system talks to its surroundings, superpositions turn into ordinary alternatives.
first: 1,2,3
---

No system is perfectly isolated, and no beam perfectly prepared. The density matrix handles both, and shows why the world looks classical.

:::start
plain: A secret stays a secret only until someone else knows it. A particle in two places at once stays so only until its surroundings know where it is. For a dust grain every air molecule is a gossip.
can: use density matrices
can: solve a master equation
can: explain decoherence with numbers
words: density matrix, pure state, mixed state, partial trace, von Neumann entropy, master equation, decoherence, pointer state, Wigner function, quantum tomography
:::

## 35.1 Density matrix

A mixture of states $\ket{\psi_i}$ with probabilities $p_i$:

$$\rho=\sum_ip_i\ket{\psi_i}\bra{\psi_i},\qquad\expval A=\operatorname{Tr}\rho A,\qquad\operatorname{Tr}\rho=1,\ \rho\ge0 .$$

$\operatorname{Tr}\rho^2=1$ for a **pure** state, less for a **mixed** one. Diagonal elements: probabilities. Off-diagonal: **coherences**, the ability to interfere. For a qubit $\rho=\frac12(1+\mathbf r\cdot\boldsymbol\sigma)$, $|\mathbf r|\le1$: the *inside* of the Bloch sphere. $\ii\hbar\dot\rho=[H,\rho]$. Different mixtures can have the same ρ, and then no experiment tells them apart.

**Part of a system**: $\rho_A=\operatorname{Tr}_B\rho$. For an entangled pure state the part is mixed: the whole is known perfectly, the part not at all.

Thermal: $\rho=\frac{\ee^{-\beta H}}Z$. Entropy $S=-\operatorname{Tr}\rho\ln\rho$.

:::exercise Purity of half a pair
For $\ket\psi=\cos\theta\ket{00}+\sin\theta\ket{11}$ write `purity(theta)` of one qubit, with `qm.ptrace`.

```python starter
import numpy as np, qm

def purity(theta):
    return 1.0
```

```python solution
import numpy as np, qm

def purity(theta):
    psi = np.array([np.cos(theta), 0, 0, np.sin(theta)], complex)
    r = qm.ptrace(np.outer(psi, psi.conj()), (2, 2), 0)
    return np.trace(r @ r).real
```

```python tests
import numpy as np
check_close(purity(0.0), 1.0, "product state: pure parts")
check_close(purity(np.pi / 4), 0.5, "Bell state: completely mixed parts")
check_close(purity(0.3), np.cos(0.3) ** 4 + np.sin(0.3) ** 4, "between")
```

**Line by line.**

- `ptrace(rho, dims, keep)` sums over the index of the other qubit.
:::

:::quiz single
A beam contains half $\ket\uparrow$ and half $\ket\downarrow$. Another contains half $\ket{+x}$ and half $\ket{-x}$. How do you tell them apart?
- [ ] Measure $S_z$
- [ ] Measure $S_x$
- [x] You can't: both have $\rho=\frac12$
- [ ] Measure both one after the other
> All predictions depend on ρ only.
:::

:::quiz single
For which state is Tr ρ² = ½ for a qubit?
- [ ] Any pure one
- [ ] No state
- [x] The completely mixed one
- [ ] Spin up
> ρ = ½·1.
:::

## 35.2 Master equation

A system coupled weakly to a large environment without memory (Gorini, Kossakowski, Sudarshan, Lindblad 1976):

$$\dot\rho=-\frac\ii\hbar[H,\rho]+\sum_k\gamma_k\left(L_k\rho L_k^\dagger-\tfrac12\{L_k^\dagger L_k,\rho\}\right).$$

$L=\sigma_-$: decay with rate γ, coherences decay with $\frac\gamma2$. $L=\sigma_z$: pure dephasing, populations stay. This gives $T_1,T_2$ and $T_2\le2T_1$ (module 14). $L=a$: a cavity losing photons.

## 35.3 Decoherence

Environment states that differ for different system states: $\sum c_i\ket i\ket{E_i}$. The coherence between $i,j$ is multiplied by $\braket{E_j}{E_i}$, which falls exponentially. For a superposition of two places at distance $\Delta x$, in the presence of thermal scattering

$$\frac1{\tau_D}=\Lambda(\Delta x)^2,\qquad\tau_D\approx\tau_R\left(\frac{\lambda_T}{\Delta x}\right)^2 .$$

A dust grain of 10 μm in air, two positions 10 μm apart: about $10^{-30}$ s or less. Even cosmic background radiation suffices in a second for larger bodies. States that survive, **pointer states**, are those the environment monitors: positions, coherent states.

What it explains: why we never see interference of large things, and in which basis. What it doesn't: which outcome occurs.

:::widget decoherence
:::

:::exercise Dephasing
For $H=\frac\omega2\sigma_z$, $L=\sigma_z$, rate γ, coherence obeys $\rho_{01}(t)=\rho_{01}(0)\ee^{-\ii\omega t-2\gamma t}$. Write `rhs(rho, H, Ls)` for a master equation (rates inside `Ls` as $\sqrt\gamma L$) and `run(rho, H, Ls, t, n)` with RK4.

```python starter
import numpy as np

def rhs(rho, H, Ls):
    return -1j * (H @ rho - rho @ H)

def run(rho, H, Ls, t, n=200):
    return rho
```

```python solution
import numpy as np

def rhs(rho, H, Ls):
    d = -1j * (H @ rho - rho @ H)
    for L in Ls:
        K = L.conj().T @ L
        d = d + L @ rho @ L.conj().T - (K @ rho + rho @ K) / 2
    return d

def run(rho, H, Ls, t, n=200):
    h = t / n
    for _ in range(n):
        a = rhs(rho, H, Ls); b = rhs(rho + h / 2 * a, H, Ls); c = rhs(rho + h / 2 * b, H, Ls); d = rhs(rho + h * c, H, Ls)
        rho = rho + h / 6 * (a + 2 * b + 2 * c + d)
    return rho
```

```python tests
import numpy as np, qm
r0 = np.array([[0.5, 0.5], [0.5, 0.5]], complex)
r = run(r0, 0.65 * qm.sz, [np.sqrt(0.2) * qm.sz], 1.5)
check_close(r[0, 1], 0.5 * np.exp(-1.3j * 1.5 - 0.4 * 1.5), "coherence turns and shrinks", tol=1e-6)
check_close(r[0, 0], 0.5, "populations unchanged")
s = run(r0, 0 * qm.sz, [np.array([[0, 0], [1, 0]], complex)], 2.0)
check_close([s[0, 0].real, abs(s[0, 1])], [0.5 * np.exp(-2), 0.5 * np.exp(-1)], "decay: T2 = 2 T1", tol=1e-6)
```

**Line by line.**

- Trace is conserved for any `L`, positivity as well. That's what the special form guarantees.
:::

:::quiz single
A superposition is made ten times wider. Its decoherence by scattering is
- [ ] 10 times slower
- [ ] the same
- [x] 100 times faster
- [ ] 10 times faster
> The rate grows with the square of the distance (while it's small against the wavelength of the surroundings).
:::

## 35.4 Wigner function

$$W(x,p)=\frac1{\pi\hbar}\int\psi^*(x+y)\psi(x-y)\,\ee^{2\ii py/\hbar}\dd y .$$

Its integrals over $p$ or $x$ are the correct distributions. It's a density in phase space except that it can be **negative**: a mark of non-classical states. Gaussians have $W>0$. The first excited oscillator state has $W(0,0)=-\frac1{\pi\hbar}$. A cat state shows two hills with rapid ripples between them; decoherence wipes out the ripples first. For quadratic $H$ it moves exactly along classical orbits.

## 35.5 Finding an unknown state

One copy can't be read out. With many copies measure $\expval{\sigma_x},\expval{\sigma_y},\expval{\sigma_z}$: $\rho=\frac12(1+\sum r_i\sigma_i)$. For $n$ qubits $4^n-1$ numbers: **tomography** becomes impossible beyond about ten.

:::quiz multi
Which statements are right?
- [ ] Decoherence needs energy exchange
- [x] The larger the separation of a cat, the faster it decoheres
- [x] A negative Wigner function shows non-classical behaviour
- [x] Evolution of an isolated system can't change $\operatorname{Tr}\rho^2$
> Pure dephasing costs no energy.
:::

## This module on one page

- $\expval A=\operatorname{Tr}\rho A$; purity $\operatorname{Tr}\rho^2$; part: partial trace.
- Lindblad equation; $T_2\le2T_1$.
- Decoherence rate $\propto(\Delta x)^2$.
- Wigner function: phase space with negative regions.

| Common mistake | Better |
|---|---|
| Mixture = superposition | Off-diagonal elements tell |
| Decoherence solves the measurement problem | It explains the loss of interference, not the single outcome |

## Challenge questions

**1.** Show that $\operatorname{Tr}\rho_A^2=\operatorname{Tr}\rho_B^2$ for a pure total state.

:::answer
Schmidt decomposition $\ket\psi=\sum_k\lambda_k\ket{a_k}\ket{b_k}$: both have eigenvalues $\lambda_k^2$.
:::

**2.** How do superconducting qubits live 100 μs although they have $10^{10}$ electrons?

:::answer
The gap Δ removes low-energy excitations, only one collective variable is left, and it's shielded at 10 mK. The transmon design makes levels insensitive to charge noise.
:::

## Plan your project: the death of a cat

Prepare a cat state $\ket\alpha+\ket{-\alpha}$ in an oscillator, let it lose quanta, follow parity, purity and Wigner function, and compare the rate of decoherence with $2|\alpha|^2\gamma$. Reconstruct a qubit state by tomography from finite data.

**Plan before you code.** Exact solution of the loss: Kraus operators $\sqrt{\frac{(1-\eta)^k}{k!}}\,\eta^{n/2}a^k$, $\eta=\ee^{-\gamma t}$. Wigner: $W(\beta)=\frac2\pi\operatorname{Tr}[\rho D(\beta)(-1)^nD^\dagger(\beta)]$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
import qm

N = 50; n = np.arange(N); a = np.diag(np.sqrt(n[1:]), 1).astype(complex)
fact = np.cumsum(np.concatenate([[0], np.log(n[1:])]))
coh = lambda z: np.exp(-abs(z) ** 2 / 2 - fact / 2) * (z + 0j) ** n
cat = lambda z: (lambda c: c / np.linalg.norm(c))(coh(z) + coh(-z))
def lose(rho, eta):                                            # photon loss, share eta survives
    out, ak = np.zeros_like(rho), np.diag(eta ** (n / 2)).astype(complex); lf = 0.0
    for k in range(40):
        K = np.exp((k * np.log(1 - eta) - lf) / 2) * ak if eta < 1 else ak * (k == 0); out += K @ rho @ K.conj().T
        ak = ak @ a; lf += np.log(k + 1)
    return out
par = (-1.0) ** n
X, P = (a + a.conj().T) / np.sqrt(2), (a - a.conj().T) / (1j * np.sqrt(2))
def wigner(rho, x, p):
    D = qm.expm_h(x * P - p * X, 1.0)                           # displacement by (x, p)
    return np.trace(rho @ D @ np.diag(par) @ D.conj().T).real / np.pi
z = 2.0; rho = np.outer(cat(z), cat(z).conj())
print("cat state with |alpha|^2 = 4 losing quanta")
print("  gamma t   mean n   parity   exp(-2|a|^2 (1-e^-gt))   purity   W(0,0)")
for gt in (0, 0.02, 0.05, 0.1, 0.2, 0.5):
    r = lose(rho, np.exp(-gt)); d = np.diag(r).real
    print(f"   {gt:4.2f}     {n@d:5.3f}   {par@d:6.3f}          {np.exp(-2*z*z*(1-np.exp(-gt))):6.3f}              {np.trace(r@r).real:5.3f}   {wigner(r, 0, 0):+.3f}")
print("  time for the interference to fall to 1/e: gamma t =", round(-np.log(1 - 1 / 2 / z**2), 3), "; for the energy: 1")
def picture(r):
    for p in np.linspace(2.4, -2.4, 13): print("     " + "".join(" .:-=+*#"[min(7, int(w * 26))] if w > 0.02 else "o" if w < -0.02 else " " for w in [wigner(r, x, p) for x in np.linspace(-4.4, 4.4, 45)]))
print("\nWigner function of the cat ('o' = negative)"); picture(rho)
print("after losing 30 % of its quanta"); picture(lose(rho, 0.7))

rng = np.random.default_rng(8)
true = 0.5 * (np.eye(2) + 0.5 * qm.sx - 0.3 * qm.sy + 0.6 * qm.sz)
print("\ntomography of a qubit: distance between reconstructed and true state")
for shots in (100, 10000, 1000000):
    r = [2 * rng.binomial(shots, (1 + np.trace(true @ s).real) / 2) / shots - 1 for s in (qm.sx, qm.sy, qm.sz)]
    est = 0.5 * (np.eye(2) + sum(x * s for x, s in zip(r, (qm.sx, qm.sy, qm.sz))))
    print(f"   {shots:8d} measurements per axis: {abs(np.linalg.eigvalsh(est - true)).max():.5f}")
```

The program prints:

```text
cat state with |alpha|^2 = 4 losing quanta
  gamma t   mean n   parity   exp(-2|a|^2 (1-e^-gt))   purity   W(0,0)
   0.00     3.997    1.000           1.000              1.000   +0.318
   0.02     3.918    0.854           0.853              0.864   +0.272
   0.05     3.802    0.677           0.677              0.729   +0.216
   0.10     3.617    0.468           0.467              0.609   +0.149
   0.20     3.273    0.236           0.235              0.528   +0.075
   0.50     2.424    0.051           0.043              0.501   +0.016
  time for the interference to fall to 1/e: gamma t = 0.134 ; for the energy: 1

Wigner function of the cat ('o' = negative)
                                                  
                                                  
                          ooo                     
                        .......                   
         ...:::...      ooooooo      ...:::...    
        ..:----::..  ooooooooooooo  ..::----:..   
       ..::-==--::...:-=+#####+=-:...::--==-::..  
        ..:----::..  ooooooooooooo  ..::----:..   
         ...:::...      ooooooo      ...:::...    
                        .......                   
                          ooo                     
                                                  
                                                  
after losing 30 % of its quanta
                                                  
                                                  
                                                  
                                                  
           ...:::...               ...:::...      
          ..::----:..             ..:----::..     
          .::--==--:..           ..:--==--::.     
          ..::----:..             ..:----::..     
           ...:::...               ...:::...      
                                                  
                                                  
                                                  
                                                  

tomography of a qubit: distance between reconstructed and true state
        100 measurements per axis: 0.04583
      10000 measurements per axis: 0.00322
    1000000 measurements per axis: 0.00050
```

**Line by line.**

- `lose` applies the exact effect of an environment that takes $k$ quanta, summed over $k$.
- The parity of the cat dies about eight times faster than its energy: rate $2|\alpha|^2\gamma$. For a cat with $10^{20}$ quanta it's instantaneous.
- In the pictures the two hills stay, the ripples with negative parts between them disappear. What's left is an ordinary "either–or".
- $W(0,0)$ equals parity divided by π. Haroche's group measured this decay in 2008.
- Tomography errors fall as $\frac1{\sqrt{shots}}$.
:::

**Going further.** Correct one lost photon with a four-component cat code.

## The research frontier

"Erasure" qubits and cat codes make errors rare or easy to spot. Experiments in free fall aim at superpositions of nanoparticles that test gravity's role.

**Read next.** Module 36: entanglement.

## Sixteen books, one chapter

:::merge
all: Density matrices describe parts and mixtures, and an environment destroys coherences first.
sakurai 3:35.1 | introduces density operators and ensembles.
ballentine 8:35.5; 9:35.3; 15:35.4 | treats state determination, environment and phase space: the best of the sixteen on this topic.
cohen 3:35.1 | explains the density operator in a complement.
weinberg 3:35.1 | uses the density matrix to discuss interpretation.
gottfried 2:35.1; 12:35.3 | includes mixtures in the framework.
merzbacher 15:35.1 | introduces it in dynamics.
griffiths 12:35.1,35.3 | adds density matrix and decoherence in the afterword of the third edition.
messiah 8:35.1 | treats statistical mixtures.
differ: Definition of T₂ against rates, and factors 2 in Lindblad operators.
:::

**Further reading on this topic**

:::books
ballentine | Chapters 8, 9 and 15 | States and phase space
:::
