---
title: "Time Evolution, Pictures and Propagators"
part: Part II · Waves and Motion
focus: ★★★ Core
time: 5 h
summary: How states and operators move. The evolution operator; time-ordered products; Schrödinger, Heisenberg and interaction pictures; the propagator and its link to energies; numerical integrators and their errors; and the quantum Zeno effect. Project - compare five ways to integrate the Schrödinger equation.
tag: One unitary operator contains all dynamics. You may let it act on states or on observables.
first: 1,2,3
---

Everything that moves in quantum mechanics is moved by $U=\ee^{-\ii Ht/\hbar}$. This module looks at it from several sides, and prepares path integrals, perturbation theory and simulations.

:::start
plain: You can film a dancer from a fixed seat, or from a turning platform that follows her. The dance is the same. In one picture the dancer turns, in the other the room. Physicists switch between such views to make a problem easy.
can: work in all three pictures
can: compute a propagator
can: choose a numerical method for time evolution
words: evolution operator, Schrödinger picture, Heisenberg picture, interaction picture, propagator, time ordering, Zeno effect, unitary operator
:::

## 8.1 The evolution operator

$\ket{\psi(t)}=U(t)\ket{\psi(0)}$, with $\ii\hbar\dot U=HU$. For constant $H$: $U=\ee^{-\ii Ht/\hbar}=\sum_n\ee^{-\ii E_nt/\hbar}\ket n\bra n$. If $H$ depends on time and $[H(t),H(t')]\ne0$ order matters:

$$U=\mathcal T\exp\left[-\frac\ii\hbar\int_0^tH(t')\dd t'\right]=1-\frac\ii\hbar\int_0^t\!H(t_1)\dd t_1+\left(\frac{-\ii}\hbar\right)^2\!\!\int_0^t\!\!\dd t_1\int_0^{t_1}\!\!\dd t_2\,H(t_1)H(t_2)+\cdots$$

Later times stand to the left. $U$ is unitary at all times, so probability is conserved.

## 8.2 Three pictures

| Picture | States | Operators |
|---|---|---|
| Schrödinger | move with $H$ | fixed |
| Heisenberg | fixed | $A_H(t)=U^\dagger AU$ |
| Interaction | move with $V$ only | move with $H_0$ |

All give the same $\bra\psi A\ket\psi$. **Heisenberg's equation**

$$\frac{\dd A_H}{\dd t}=\frac\ii\hbar[H,A_H]$$

looks classical: replace the commutator by $\ii\hbar$ times the Poisson bracket. An operator that commutes with $H$ is conserved. For the oscillator $x_H(t)=x\cos\omega t+\frac{p}{m\omega}\sin\omega t$, the classical solution with operators.

The **interaction picture** splits $H=H_0+V$ and removes the known fast motion. Use it when $V$ is small (module 19).

:::exercise Two pictures, one result
Write `schroedinger(psi, A, H, t)` and `heisenberg(psi, A, H, t)`, both returning the expectation value at time $t$.

```python starter
import numpy as np, qm

def schroedinger(psi, A, H, t):
    return np.vdot(psi, A @ psi).real

def heisenberg(psi, A, H, t):
    return np.vdot(psi, A @ psi).real
```

```python solution
import numpy as np, qm

def schroedinger(psi, A, H, t):
    q = qm.expm_h(H, t) @ psi
    return np.vdot(q, A @ q).real

def heisenberg(psi, A, H, t):
    U = qm.expm_h(H, t)
    return np.vdot(psi, U.conj().T @ A @ U @ psi).real
```

```python tests
import numpy as np, qm
N = 40; a = np.diag(np.sqrt(np.arange(1, N)), 1); X = (a + a.T) / np.sqrt(2); P = (a - a.T) / (1j * np.sqrt(2))
H = np.diag(np.arange(N) + 0.5)
psi = np.zeros(N, complex); psi[:3] = [0.6, 0.48j, 0.64]
t = 0.9
x0, p0 = np.vdot(psi, X @ psi).real, np.vdot(psi, P @ psi).real
check_close(schroedinger(psi, X, H, t), heisenberg(psi, X, H, t), "same number")
check_close(schroedinger(psi, X, H, t), x0 * np.cos(t) + p0 * np.sin(t), "and the classical formula")
```

**Line by line.**

- For many times and one operator the Heisenberg form is handy, for many operators and one state the Schrödinger form.
:::

:::quiz single
In the interaction picture, what moves the states?
- [ ] The full H
- [x] Only the perturbation V
- [ ] Nothing
- [ ] Only H₀
> H₀ is put into the operators. That keeps states slow when V is small.
:::

## 8.3 The propagator

$$K(x,t;x',0)=\bra x\ee^{-\ii Ht/\hbar}\ket{x'}=\sum_nu_n(x)u_n^*(x')\ee^{-\ii E_nt/\hbar},\qquad\psi(x,t)=\int K\psi(x',0)\dd x'.$$

The amplitude to go from $x'$ to $x$. Free particle: $K=\sqrt{\frac{m}{2\pi\ii\hbar t}}\;\ee^{\ii m(x-x')^2/2\hbar t}$: the phase is the classical action divided by $\hbar$. Its trace $\int K(x,t;x,0)\dd x=\sum\ee^{-\ii E_nt/\hbar}$ contains all levels, and with $t=-\ii\hbar\beta$ the partition function.

:::widget wellmotion
:::

:::quiz single
For which operators does the Heisenberg-picture operator not change in time?
- [x] For those that commute with $H$
- [ ] For none
- [ ] For position
- [ ] For all Hermitian ones
> $\dot A_H=\frac\ii\hbar[H,A_H]$. Such quantities are conserved: probabilities of their values never change.
:::

## 8.4 Integrators

| Method | Idea | Error per time | Unitary |
|---|---|---|---|
| exact diagonalisation | phases of eigenstates | none | yes |
| split operator | $\ee^{V/2}\ee^T\ee^{V/2}$ | $\Delta t^2$ | yes |
| Crank–Nicolson | $\frac{1-\ii H\Delta t/2}{1+\ii H\Delta t/2}$ | $\Delta t^2$ | yes |
| Runge–Kutta 4 | Taylor | $\Delta t^4$ | no |
| Chebyshev, Krylov | polynomials of $H$ | tiny | nearly |

Never use the explicit Euler step $1-\ii H\Delta t$: the norm grows without limit.

:::exercise Crank–Nicolson
Write `cn_step(psi, H, dt)` by solving a linear system, and check its properties.

```python starter
import numpy as np

def cn_step(psi, H, dt):
    return psi - 1j * dt * (H @ psi)
```

```python solution
import numpy as np

def cn_step(psi, H, dt):
    I = np.eye(len(H))
    return np.linalg.solve(I + 0.5j * dt * H, (I - 0.5j * dt * H) @ psi)
```

```python tests
import numpy as np, qm
rng = np.random.default_rng(0)
H = rng.normal(size=(5, 5)); H = H + H.T
p0 = np.eye(5)[0].astype(complex)
def err(n):
    p = p0
    for _ in range(n): p = cn_step(p, H, 1.0 / n)
    return np.linalg.norm(p - qm.expm_h(H, 1.0) @ p0), np.linalg.norm(p)
check_close(err(50)[1], 1, "norm exactly conserved", tol=1e-10)
check_close(err(100)[0] / err(200)[0], 4, "half the step, a quarter of the error", tol=0.3)
```

**Line by line.**

- The fraction $\frac{1-\ii a}{1+\ii a}$ has modulus 1 for real $a$. That is why it's unitary.
:::

:::quiz single
You double the resolution of a grid (half the spacing). For an explicit method the largest stable time step becomes
- [ ] two times smaller
- [x] four times smaller
- [ ] two times larger
- [ ] the same
> The largest kinetic energy on the grid grows as 1/h².
:::

## 8.5 Watching a system

Between measurements spaced by $\delta t$ the survival probability is $1-(\Delta E\,\delta t/\hbar)^2$, *quadratic* in time. $N$ measurements in time $t$: $\left[1-(\Delta E\,t/N\hbar)^2\right]^N\to1$. Continuous observation freezes the motion: **Zeno effect**, seen with trapped ions in 1990. Exponential decay, linear at short times, isn't frozen, except at extremely short times.

:::quiz multi
Which properties does $U(t)=\ee^{-\ii Ht/\hbar}$ have for constant $H$?
- [ ] $U(t)$ is Hermitian
- [x] It commutes with $H$
- [x] $U^\dagger(t)=U(-t)$
- [x] $U(t_1)U(t_2)=U(t_1+t_2)$
> It's unitary, not Hermitian.
:::

## This module on one page

- $U=\ee^{-\ii Ht/\hbar}$, or time-ordered for changing $H$.
- $\dot A_H=\frac\ii\hbar[H,A_H]$.
- Interaction picture: remove $H_0$.
- $K=\sum u_nu_n^*\ee^{-\ii E_nt/\hbar}$. Free: phase = action$/\hbar$.
- Use unitary integrators.

| Common mistake | Better |
|---|---|
| $\exp(-\ii\int H\dd t)$ without ordering | Only if $H(t)$ commutes at different times |
| $\Delta t$ chosen by the slow physics | It must resolve the largest energy on the grid |

## Challenge questions

**1.** Use Heisenberg's equations to find the spreading of a free packet.

:::answer
$x(t)=x+\frac{p}{m}t$. So $(\Delta x)^2(t)=(\Delta x)^2+\frac{t}{m}\left(\expval{xp+px}-2\expval x\expval p\right)+\frac{t^2}{m^2}(\Delta p)^2$. No wave function needed.
:::

**2.** Why do $x(t)$ and $x(0)$ not commute for a free particle?

:::answer
$[x(t),x(0)]=\frac tm[p,x]=-\frac{\ii\hbar t}m$. So $\Delta x(0)\Delta x(t)\ge\frac{\hbar t}{2m}$: a precise position now makes a later one uncertain. This is the "standard quantum limit" of repeated position measurements.
:::

## Plan your project: a race of integrators

Propagate a particle in an anharmonic well with Euler, Crank–Nicolson, split operator, Runge–Kutta 4 and Chebyshev. Print the error against the exact result and the number of matrix–vector products.

**Plan before you code.** Reference: diagonalisation. Chebyshev: $\ee^{-\ii\tilde Ht}=\sum_k(2-\delta_{k0})(-\ii)^kJ_k(Rt)T_k(\tilde H/R)$; get the Bessel functions from an FFT of $\ee^{-\ii Rt\cos\theta}$.

:::answer Full solution with line-by-line explanation
```python
import numpy as np
import qm

x = np.linspace(-7, 7, 128); V = x**2 / 2 + 0.05 * x**4
T0 = qm.kinetic(x); H = T0 + np.diag(V)
psi0 = qm.packet(x, 1.5, 0.0, 0.7) * np.sqrt(x[1] - x[0])
t = 5.0
exact = qm.expm_h(H, t) @ psi0
e = np.linalg.eigvalsh(H); print(f"spectral range of H on the grid: {e[0]:.2f} ... {e[-1]:.1f}")

def euler(n):
    p, dt = psi0, t / n
    for _ in range(n): p = p - 1j * dt * (H @ p)
    return p, n
def crank(n):
    dt = t / n; I = np.eye(len(x)); S = np.linalg.solve(I + 0.5j * dt * H, I - 0.5j * dt * H); p = psi0
    for _ in range(n): p = S @ p
    return p, n
def split(n):
    dt = t / n; a = np.exp(-0.5j * V * dt); B = qm.expm_h(T0, dt); p = psi0
    for _ in range(n): p = a * (B @ (a * p))
    return p, n
def rk4(n):
    dt = t / n; f = lambda q: -1j * (H @ q); p = psi0
    for _ in range(n):
        a = f(p); b = f(p + dt / 2 * a); c = f(p + dt / 2 * b); d = f(p + dt * c)
        p = p + dt / 6 * (a + 2 * b + 2 * c + d)
    return p, 4 * n
def cheb(n):
    c0, R = (e[-1] + e[0]) / 2, (e[-1] - e[0]) / 2 * 1.01
    th = 2 * np.pi * np.arange(8192) / 8192
    J = np.fft.fft(np.exp(-1j * R * t * np.cos(th)))[: n + 1] / 8192          # (-i)^k J_k(Rt)
    A = lambda q: (H @ q - c0 * q) / R
    a, b = psi0.astype(complex), A(psi0); s = J[0] * a + 2 * J[1] * b
    for k in range(2, n + 1): a, b = b, 2 * A(b) - a; s = s + 2 * J[k] * b
    return s * np.exp(-1j * c0 * t), n

print("\nmethod              products    error        norm")
for name, f, ns in (("Euler", euler, (2000, 20000)), ("Crank-Nicolson", crank, (200, 2000)), ("split operator", split, (200, 2000)),
                    ("Runge-Kutta 4", rk4, (500, 1000, 4000)), ("Chebyshev", cheb, (int(1.0 * 1.01 * (e[-1]-e[0]) / 2 * t), int(1.1 * (e[-1]-e[0]) / 2 * t)))):
    for n in ns:
        with np.errstate(all="ignore"): p, c = f(n); er = np.linalg.norm(p - exact)
        print(f"{name:18s} {c:8d}     {er:9.2e}    {np.linalg.norm(p):.6g}" if np.isfinite(er) else f"{name:18s} {c:8d}     blows up")
```

The program prints:

```text
spectral range of H on the grid: 0.53 ... 475.6

method              products    error        norm
Euler                  2000     blows up
Euler                 20000      1.81e+52    1.81155e+52
Crank-Nicolson          200      5.95e-02    1
Crank-Nicolson         2000      7.66e-04    1
split operator          200      9.17e-04    1
split operator         2000      9.17e-06    1
Runge-Kutta 4          2000     blows up
Runge-Kutta 4          4000      5.64e-06    1
Runge-Kutta 4         16000      2.26e-08    1
Chebyshev              1199      4.63e-02    0.991336
Chebyshev              1306      2.94e-13    1
```

**Line by line.**

- The spectral range of $H$ on the grid sets the largest stable step, although the packet itself has much lower energy.
- Euler explodes or is poor even with many steps. Runge–Kutta blows up when $\Delta t\,E_{\max}>2.8$ and is excellent below.
- Crank–Nicolson and the split operator always conserve the norm. Their error falls as $\Delta t^2$.
- Chebyshev: once the number of terms exceeds $R\,t$ the error drops to machine precision. It's the method of choice for long times with constant $H$.
:::

**Going further.** Replace the dense matrix by FFTs for $T$ and go to $10^5$ points.

## The research frontier

Simulating time evolution is the natural task of quantum computers. Trotter errors, randomised products and "qubitisation" are the same questions as in the table above.

**Read next.** Module 9: the propagator as a sum over paths.

## Sixteen books, one chapter

:::merge
all: A unitary operator generates all time dependence, which can be put into states, operators or both.
griffiths 11:8.1 | meets time evolution mainly in quantum dynamics at the end.
sakurai 2:8.1,8.2,8.3 | is the standard text on pictures and propagators.
shankar 4:8.1; 5:8.3 | defines propagators as the way to solve dynamics.
cohen 3:8.1,8.2 | puts pictures and the evolution operator into complements.
ballentine 3:8.2 | derives dynamics from space-time symmetry.
weinberg 9:8.2 | develops the canonical formalism and constrained systems.
dirac 5:8.1,8.2 | introduced the pictures, with the link to Hamilton's theory.
messiah 8:8.1,8.2 | treats all three pictures in general.
merzbacher 14:8.1,8.2; 15:8.3 | gives two full chapters on quantum dynamics.
gottfried 2:8.1,8.2 | has a compact treatment with propagators.
feynman 7:8.1; 8:8.1 | explains why energy is the rate of phase change.
differ: K with or without a factor θ(t) and i.
:::

**Further reading on this topic**

:::books
sakurai | Chapter 2 | Pictures and propagators
merzbacher | Chapters 14 and 15 | More detail
:::
