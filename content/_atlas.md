<p class="lede">Every solvable problem and every method of the course on one page: the formula, when to trust it, one line of code, and where it's derived. Keep it open while you work.</p>

**How to read it.** Part one lists problems with exact solutions. Test your programs against them. Part two lists methods for everything else. Code lines use NumPy (`np`) and the course library `qm`, with $\hbar=m=1$ unless a unit is given.

:::note Which one do I need?
Solvable? Use part one. Close to a solvable one? Perturbation theory. Short wavelength? WKB. Neither? Variational or numerical. A continuum of final states? Golden rule. Many particles? Mean field first, then ask what it misses.
:::


## Exact: one dimension

### Infinite well

$$E_n=\frac{\hbar^2\pi^2n^2}{2mL^2},\qquad u_n=\sqrt{\tfrac2L}\sin\frac{n\pi x}L$$

| | |
|---|---|
| **Describes** | quantum wells, boxes, first estimates of confinement |
| **Trust it when** | walls are much higher than the level |
| **Code** | `E = np.pi**2 * n**2 / 2 / L**2` |
| **Learn it** | [[6.2]] · [[5.5]] |

### Finite well

$$kL=n\pi-2\arcsin\frac{\hbar k}{\sqrt{2mV_0}}$$

| | |
|---|---|
| **Describes** | semiconductor layers, the deuteron |
| **Trust it when** | always, for a flat well. In 1D there's at least one state |
| **Code** | `E, psi = qm.solve1d(V, x)` |
| **Learn it** | [[6.2]] · [[37.1]] |

### Delta potential

$$E=-\frac{m\alpha^2}{2\hbar^2},\qquad\psi\propto\ee^{-m\alpha\lvert x\rvert/\hbar^2}$$

| | |
|---|---|
| **Describes** | any well much narrower than the wavelength |
| **Trust it when** | $kR\ll1$ |
| **Code** | `E = -alpha**2 / 2` |
| **Learn it** | [[6.2]] |

### Barrier

$$T=\left[1+\frac{V_0^2\sinh^2\kappa a}{4E(V_0-E)}\right]^{-1}\approx\frac{16E(V_0-E)}{V_0^2}\ee^{-2\kappa a}$$

| | |
|---|---|
| **Describes** | tunnel junctions, microscopes |
| **Trust it when** | sharp edges. For smooth barriers use WKB |
| **Code** | `T = 1 / (1 + V0**2 * np.sinh(kap*a)**2 / 4 / E / (V0 - E))` |
| **Learn it** | [[6.3]] · [[6.5]] |

### Harmonic oscillator

$$E_n=\hbar\omega\left(n+\tfrac12\right),\qquad a\ket n=\sqrt n\ket{n-1}$$

| | |
|---|---|
| **Describes** | vibrations, light modes, anything near equilibrium |
| **Trust it when** | the amplitude is small |
| **Code** | `a = np.diag(np.sqrt(np.arange(1, N)), 1)` |
| **Learn it** | [[7.1]] · [[7.3]] · [[33.1]] |

### Linear potential

$$E_n=\left(\frac{\hbar^2F^2}{2m}\right)^{1/3}\lvert a_n\rvert,\qquad a_n=-2.338,-4.088,-5.521,\dots$$

| | |
|---|---|
| **Describes** | electrons at an interface, bouncing neutrons (wall at $x=0$) |
| **Trust it when** | the field is uniform. $a_n$: zeros of the Airy function |
| **Code** | `E = np.array([2.33811, 4.08795, 5.52056]) * (F**2 / 2)**(1/3)` |
| **Learn it** | [[10.2]] |

### Morse potential

$$E_n=\hbar\omega(n+\tfrac12)-\frac{(\hbar\omega)^2}{4D}(n+\tfrac12)^2$$

| | |
|---|---|
| **Describes** | molecular vibrations up to the breaking point |
| **Trust it when** | $n<\frac{2D}{\hbar\omega}-\frac12$ |
| **Code** | `E = w*(n+.5) - (w*(n+.5))**2 / 4 / D` |
| **Learn it** | [[25.4]] |

### Free packet

$$\Delta x(t)=\Delta x_0\sqrt{1+\left(\frac{\hbar t}{2m\Delta x_0^2}\right)^2}$$

| | |
|---|---|
| **Describes** | particle beams, time of flight of cold atoms |
| **Trust it when** | Gaussian, no forces |
| **Code** | `psi = qm.packet(x, x0, k0, s)` |
| **Learn it** | [[5.3]] · [[8.3]] |


## Exact: two states and spin

### Two coupled levels

$$E_\pm=\frac{E_1+E_2}2\pm\sqrt{\left(\frac{E_1-E_2}2\right)^2+\lvert V\rvert^2}$$

| | |
|---|---|
| **Describes** | ammonia, bonds, neutrinos, avoided crossings |
| **Trust it when** | other levels are far away |
| **Code** | `np.linalg.eigvalsh([[E1, V], [V, E2]])` |
| **Learn it** | [[4.3]] · [[4.5]] |

### Driven two-level system

$$P(t)=\frac{\Omega^2}{\Omega^2+\delta^2}\sin^2\frac{\sqrt{\Omega^2+\delta^2}\,t}2$$

| | |
|---|---|
| **Describes** | qubits, magnetic resonance, clocks |
| **Trust it when** | $\Omega\ll\omega_0$; exact for a rotating field |
| **Code** | `W = np.hypot(O, d); P = (O/W)**2 * np.sin(W*t/2)**2` |
| **Learn it** | [[4.4]] · [[14.2]] |

### Two spins

$$J\,\mathbf S_1\cdot\mathbf S_2=\tfrac J2\left[S(S+1)-s_1(s_1+1)-s_2(s_2+1)\right]\hbar^2$$

| | |
|---|---|
| **Describes** | exchange, hyperfine structure, spin–orbit coupling |
| **Trust it when** | no field. With a field: Breit–Rabi |
| **Code** | `H = sum(np.kron(a, b) for a, b in zip(qm.spin(s1), qm.spin(s2)))` |
| **Learn it** | [[15.1]] · [[17.3]] · [[17.4]] |


## Exact: three dimensions

### Hydrogen and its relatives

$$E_n=-\frac{\mu Z^2}{\varepsilon^2n^2}\,13.606\text{ eV},\qquad\text{size}\ \frac{\varepsilon n^2}{\mu Z}\,0.529\text{ Å}$$

| | |
|---|---|
| **Describes** | hydrogen-like ions, positronium, donors, excitons |
| **Trust it when** | $Z\alpha\ll1$. In solids: orbit much larger than the cell |
| **Code** | `R = qm.hydrogen_R(n, l, r, Z)` |
| **Learn it** | [[13.2]] · [[13.4]] |

### Dirac hydrogen

$$E=mc^2\left[1+\left(\frac{Z\alpha}{n-j-\frac12+\sqrt{(j+\frac12)^2-Z^2\alpha^2}}\right)^2\right]^{-1/2}$$

| | |
|---|---|
| **Describes** | fine structure, heavy ions |
| **Trust it when** | $Z<137$, without Lamb shift and nuclear size |
| **Code** | `E = 510998.95 * (1/np.sqrt(1 + x*x) - 1)` |
| **Learn it** | [[34.4]] · [[17.2]] |

### Spherical box and spherical well

$$E_{nl}=\frac{\hbar^2z_{nl}^2}{2mR^2},\quad z=3.142,\,4.493,\,5.763,\,6.283;\qquad\text{well binds if }V_0R^2>\frac{\pi^2\hbar^2}{8m}$$

| | |
|---|---|
| **Describes** | quantum dots, metal clusters, nuclei |
| **Trust it when** | round and smooth |
| **Code** | `u = solution of the radial equation` |
| **Learn it** | [[13.5]] · [[13.1]] |

### Rigid rotor

$$E_l=\frac{\hbar^2l(l+1)}{2I},\quad\text{degeneracy }2l+1$$

| | |
|---|---|
| **Describes** | molecules, deformed nuclei |
| **Trust it when** | rotation doesn't stretch the body |
| **Code** | `E = B * l * (l + 1)` |
| **Learn it** | [[12.4]] |

### Landau levels

$$E=\hbar\frac{eB}m\left(n+\tfrac12\right)+\frac{\hbar^2k_z^2}{2m},\quad\text{one state per }\frac he$$

| | |
|---|---|
| **Describes** | electrons in fields, quantum Hall effect |
| **Trust it when** | orbits are larger than the lattice cell |
| **Code** | `E = 0.11577 / m * B * (n + 0.5)  # meV` |
| **Learn it** | [[22.3]] · [[22.4]] |


## Exact: lattices

### Tight-binding band

$$E(\mathbf k)=\epsilon_0-t\sum_{\boldsymbol\delta}\ee^{\ii\mathbf k\cdot\boldsymbol\delta}$$

| | |
|---|---|
| **Describes** | bands near the Fermi level |
| **Trust it when** | orbitals overlap little; add more hoppings otherwise |
| **Code** | `E = -2*t*(np.cos(kx) + np.cos(ky))` |
| **Learn it** | [[29.1]] · [[29.2]] |

### Graphene

$$E=\pm t\left\lvert1+\ee^{\ii\mathbf k\cdot\mathbf a_1}+\ee^{\ii\mathbf k\cdot\mathbf a_2}\right\rvert$$

| | |
|---|---|
| **Describes** | graphene; massless Dirac electrons near K |
| **Trust it when** | $\lvert E\rvert<1$ eV |
| **Code** | `E = t * abs(1 + np.exp(1j*k@a1) + np.exp(1j*k@a2))` |
| **Learn it** | [[29.3]] · [[34.5]] |

### Kronig–Penney

$$\cos ka=\cos qa+\frac Pq\sin qa,\qquad E=\frac{\hbar^2q^2}{2m}$$

| | |
|---|---|
| **Describes** | superlattices, the origin of gaps |
| **Trust it when** | 1D, sharp barriers |
| **Code** | `allowed = abs(np.cos(q) + P*np.sin(q)/q) <= 1` |
| **Learn it** | [[28.3]] · [[28.4]] |

### Vibrating chain

$$\omega=2\sqrt{\frac KM}\left\lvert\sin\frac{ka}2\right\rvert$$

| | |
|---|---|
| **Describes** | phonons; two atoms per cell give an optical branch |
| **Trust it when** | small amplitudes |
| **Code** | `w = np.sqrt(np.linalg.eigvalsh(D))` |
| **Learn it** | [[31.2]] |

### Spin waves

$$\hbar\omega=zJS(1-\gamma_{\mathbf k})$$

| | |
|---|---|
| **Describes** | the lowest excitations of a ferromagnet |
| **Trust it when** | one magnon: exact. Many: low temperature |
| **Code** | `w = 2*J*S*(1 - np.cos(k))  # chain` |
| **Learn it** | [[32.2]] |


## Methods: small or slow

### Perturbation theory

$$E_n\approx E_n^{(0)}+V_{nn}+\sum_{m\ne n}\frac{\lvert V_{mn}\rvert^2}{E_n^{(0)}-E_m^{(0)}}$$

| | |
|---|---|
| **Use it for** | weak fields, corrections, effective interactions |
| **Trust it when** | $\lvert V_{mn}\rvert\ll\lvert E_n-E_m\rvert$; equal levels: diagonalise first |
| **Code** | `E2 = np.sum(abs(V[m, n])**2 / (E[n] - E[m]))` |
| **Learn it** | [[16.1]] · [[16.2]] · [[16.3]] |

### WKB

$$\int_{x_1}^{x_2}p\,\dd x=\left(n+\tfrac12\right)\pi\hbar,\qquad T\approx\exp\left(-\frac2\hbar\int\sqrt{2m(V-E)}\,\dd x\right)$$

| | |
|---|---|
| **Use it for** | high levels, tunnelling rates, alpha decay, field emission |
| **Trust it when** | the potential changes little within a wavelength |
| **Code** | `T = np.exp(-2 * np.sum(np.sqrt(2*(V - E))) * dx)` |
| **Learn it** | [[10.2]] · [[10.3]] |

### Golden rule

$$\Gamma=\frac{2\pi}\hbar\lvert V_{fi}\rvert^2\rho(E_f)$$

| | |
|---|---|
| **Use it for** | decay, absorption, scattering rates, lifetimes |
| **Trust it when** | a continuum of final states, $\Gamma\ll$ its width |
| **Code** | `G = 2*np.pi * V**2 * rho` |
| **Learn it** | [[19.2]] · [[19.3]] |

### Sudden, adiabatic, between

$$P_n=\lvert\braket{n'}\psi\rvert^2,\qquad P_{\text{jump}}=\ee^{-2\pi V^2/\hbar v},\qquad\gamma=\oint\ii\braket n{\nabla n}\cdot\dd\mathbf R$$

| | |
|---|---|
| **Use it for** | switched fields, level crossings, geometric phases |
| **Trust it when** | compare the time of the change with $\hbar/\Delta E$ |
| **Code** | `P = np.exp(-2*np.pi*V**2 / v)` |
| **Learn it** | [[19.4]] · [[19.5]] |


## Methods: scattering

### Born approximation

$$f(\mathbf q)=-\frac{m}{2\pi\hbar^2}\int V(\mathbf r)\ee^{-\ii\mathbf q\cdot\mathbf r}\dd^3r$$

| | |
|---|---|
| **Use it for** | fast particles, X rays, neutrons |
| **Trust it when** | $\lvert V\rvert R/\hbar v\ll1$ |
| **Code** | `f = -2/q * np.sum(r*V*np.sin(q*r)) * dr` |
| **Learn it** | [[20.2]] · [[28.1]] |

### Partial waves

$$\sigma=\frac{4\pi}{k^2}\sum_l(2l+1)\sin^2\delta_l\ \xrightarrow{k\to0}\ 4\pi a^2$$

| | |
|---|---|
| **Use it for** | slow particles, resonances, cold gases |
| **Trust it when** | always for central forces; needs about $kR$ waves |
| **Code** | `sig = 4*np.pi/k**2 * np.sum((2*l+1)*np.sin(d)**2)` |
| **Learn it** | [[20.3]] · [[20.4]] · [[20.5]] |


## Methods: no small parameter

### Variational

$$E_0\le\frac{\bra\phi H\ket\phi}{\braket\phi\phi},\qquad H\mathbf c=ES\mathbf c$$

| | |
|---|---|
| **Use it for** | ground states of anything |
| **Trust it when** | larger bases no longer change the result; the variance is small |
| **Code** | `E = np.linalg.eigvalsh(X.T @ H @ X)[0]` |
| **Learn it** | [[18.1]] · [[18.3]] · [[18.4]] |

### Grid and matrix

$$-\tfrac12\psi''+V\psi=E\psi\ \to\ \text{eigenvalues of a matrix}$$

| | |
|---|---|
| **Use it for** | any potential in one dimension or for one radius |
| **Trust it when** | halving the step and doubling the box change nothing |
| **Code** | `E, psi = qm.solve1d(lambda x: x**4, x)` |
| **Learn it** | [[6.5]] · [[38.1]] · [[38.2]] |

### Split-operator evolution

$$\ee^{-\ii H\Delta t}\approx\ee^{-\ii V\Delta t/2}\,\ee^{-\ii T\Delta t}\,\ee^{-\ii V\Delta t/2}$$

| | |
|---|---|
| **Use it for** | motion of packets, also with time-dependent potentials |
| **Trust it when** | $\frac{k_{\max}^2}2\Delta t<\pi$ and the energy stays constant |
| **Code** | `psi = qm.evolve(psi, V, x, dt, steps)` |
| **Learn it** | [[8.4]] · [[5.3]] |

### Path-integral Monte Carlo

$$\expval A=\frac{\oint\mathcal D[x]\,A\,\ee^{-S_E/\hbar}}{\oint\mathcal D[x]\,\ee^{-S_E/\hbar}}$$

| | |
|---|---|
| **Use it for** | bosons and distinguishable particles at a temperature |
| **Trust it when** | time step and error bars are checked; fermions have a sign problem |
| **Code** | `accept = rng.random() < np.exp(-dS)` |
| **Learn it** | [[9.3]] · [[38.3]] |

### Mean field

$$\text{density}\to\text{potential}\to\text{orbitals}\to\text{density}$$

| | |
|---|---|
| **Use it for** | atoms, molecules, solids, magnets, pairing |
| **Trust it when** | fluctuations are weak: many neighbours, high density |
| **Code** | `V = V + 0.4 * (V_new - V)  # repeat` |
| **Learn it** | [[24.1]] · [[26.2]] · [[32.2]] |

### Master equation

$$\dot\rho=-\frac\ii\hbar[H,\rho]+\sum_k\left(L_k\rho L_k^\dagger-\tfrac12\{L_k^\dagger L_k,\rho\}\right)$$

| | |
|---|---|
| **Use it for** | decay, dephasing, driven open systems |
| **Trust it when** | the surroundings forget quickly and couple weakly |
| **Code** | `d = -1j*(H@r - r@H) + L@r@L.conj().T - (K@r + r@K)/2` |
| **Learn it** | [[35.2]] · [[35.3]] |
