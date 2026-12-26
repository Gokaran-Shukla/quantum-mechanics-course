# Cheat sheet

## Numbers

| | |
|---|---|
| $\hbar$ | $1.0546\times10^{-34}$ J s $=6.582\times10^{-16}$ eV s |
| $\hbar c$, $\ \hbar^2/m_e$ | 197.327 eV nm, 7.620 eV Å² |
| $e^2/4\pi\varepsilon_0$ | 14.400 eV Å |
| $a_0$, Ry, Hartree | 0.52918 Å, 13.6057 eV, 27.2114 eV |
| $\alpha$ | 1/137.036 |
| $\mu_B$ | 57.88 μeV/T (14.00 GHz/T) |
| $k_BT$ at 300 K | 25.85 meV |
| $h/e$, $\ h/e^2$ | $4.136\times10^{-15}$ T m², 25 812.8 Ω |
| 1 eV | 241.8 THz, 1.2398 μm, 11 604 K, 8065.5 cm⁻¹ |

## Rules

| | |
|---|---|
| Probability | $P(a)=\lvert\braket a\psi\rvert^2$ |
| Average | $\expval A=\bra\psi A\ket\psi=\operatorname{Tr}\rho A$ |
| Motion | $\ii\hbar\partial_t\ket\psi=H\ket\psi$, $\ \dot A_H=\frac{\ii}{\hbar}[H,A_H]$ |
| Uncertainty | $\Delta A\Delta B\ge\frac12\lvert\expval{[A,B]}\rvert$ |
| Basic commutators | $[x,p]=\ii\hbar$, $[J_x,J_y]=\ii\hbar J_z$, $[a,a^\dagger]=1$, $\{c,c^\dagger\}=1$ |
| Completeness | $\sum_n\ket n\bra n=1$ |

## Two states

| | |
|---|---|
| $H=\begin{pmatrix}a&c\\c^*&b\end{pmatrix}$ | $E=\frac{a+b}2\pm\sqrt{\left(\frac{a-b}2\right)^2+\lvert c\rvert^2}$ |
| Rabi | $P=\frac{\Omega^2}{\Omega^2+\delta^2}\sin^2\frac{\sqrt{\Omega^2+\delta^2}\,t}2$ |
| Pauli | $\sigma_i\sigma_j=\delta_{ij}+\ii\epsilon_{ijk}\sigma_k$, $\ \ee^{-\ii\theta\mathbf n\cdot\boldsymbol\sigma/2}=\cos\frac\theta2-\ii\mathbf n\cdot\boldsymbol\sigma\sin\frac\theta2$ |

## Exact levels

| | |
|---|---|
| Box | $\frac{\hbar^2\pi^2n^2}{2mL^2}$ |
| Oscillator | $\hbar\omega(n+\frac12)$ |
| Hydrogen | $-\frac{Z^2\,\mathrm{Ry}}{n^2}$ |
| Rotor | $\frac{\hbar^2l(l+1)}{2I}$ |
| Landau | $\hbar\omega_c(n+\frac12)$ |
| Morse | $\hbar\omega(n+\frac12)-\frac{(\hbar\omega)^2}{4D}(n+\frac12)^2$ |

## Approximations

| | |
|---|---|
| Perturbation | $E=E_0+V_{nn}+\sum_m\frac{\lvert V_{mn}\rvert^2}{E_n-E_m}$ |
| Variation | $\bra\phi H\ket\phi\ge E_0$ |
| WKB | $\int p\,\dd x=(n+\frac12)\pi\hbar$, $\ T\approx\ee^{-2\int\kappa\dd x}$ |
| Golden rule | $\Gamma=\frac{2\pi}\hbar\lvert V\rvert^2\rho$ |
| Landau–Zener | $P=\ee^{-2\pi V^2/\hbar v}$ |
| Born | $f=-\frac{m}{2\pi\hbar^2}\int V\ee^{-\ii\mathbf q\cdot\mathbf r}\dd^3r$ |
| Partial waves | $\sigma=\frac{4\pi}{k^2}\sum(2l+1)\sin^2\delta_l$ |

## Many particles and solids

| | |
|---|---|
| Occupation | $\frac{1}{\ee^{(\epsilon-\mu)/k_BT}\pm1}$ |
| Fermi gas | $k_F=(3\pi^2n)^{1/3}$, $\ g(E_F)=\frac{3n}{2E_F}$, $\ c=\frac{\pi^2}3k_B^2Tg(E_F)$ |
| Bloch | $\psi=\ee^{\ii\mathbf k\cdot\mathbf r}u_{\mathbf k}$, $\ \mathbf v=\frac1\hbar\nabla E$, $\ \frac1{m^*}=\frac{E''}{\hbar^2}$ |
| Tight binding | $E=\epsilon_0-t\sum_\delta\ee^{\ii\mathbf k\cdot\boldsymbol\delta}$ |
| Phonons | $\omega=2\sqrt{K/M}\lvert\sin\frac{ka}2\rvert$; Debye $c\propto T^3$ |
| BCS | $E=\sqrt{\xi^2+\Delta^2}$, $\ \Delta=1.76k_BT_c$ |
| Josephson | $I=I_c\sin\varphi$, $\ \hbar\dot\varphi=2eV$ |

## Light, relativity, information

| | |
|---|---|
| Spontaneous emission | $A=\frac{\omega^3d^2}{3\pi\varepsilon_0\hbar c^3}$ |
| Dirac | $H=c\boldsymbol\alpha\cdot\mathbf p+\beta mc^2$ |
| Entropy | $S=-\operatorname{Tr}\rho\log_2\rho$ |
| CHSH | classical ≤ 2, quantum ≤ $2\sqrt2$ |
