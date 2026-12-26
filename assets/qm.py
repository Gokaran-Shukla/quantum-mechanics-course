"""qm.py - the small library of the Quantum Mechanics Mastery course. NumPy only. Units: hbar = m = 1 unless a mass is given."""
import numpy as np
from math import factorial, sqrt

s0 = np.eye(2, dtype=complex)
sx = np.array([[0, 1], [1, 0]], complex)
sy = np.array([[0, -1j], [1j, 0]])
sz = np.array([[1, 0], [0, -1]], complex)


def dag(A):
    """Hermitian conjugate."""
    return np.conj(np.swapaxes(A, -1, -2)) if np.ndim(A) > 1 else np.conj(A)


def kron(*ops):
    out = np.eye(1)
    for o in ops:
        out = np.kron(out, o)
    return out


def expect(psi, A):
    return np.vdot(psi, A @ psi).real


def expm_h(H, t):
    """exp(-i H t) for a Hermitian matrix."""
    e, v = np.linalg.eigh(H)
    return (v * np.exp(-1j * e * t)) @ v.conj().T


def kinetic(x, m=1.0):
    """Kinetic energy matrix on an even grid (sinc basis, Colbert and Miller 1992): converges exponentially."""
    n, h = len(x), x[1] - x[0]
    d = np.arange(n)[:, None] - np.arange(n)
    with np.errstate(divide="ignore"):
        T = np.where(d == 0, np.pi**2 / 3, 2 * (-1.0) ** (d % 2) / np.where(d == 0, 1, d) ** 2)
    return T / (2 * m * h * h)


def solve1d(V, x, k=6, m=1.0):
    """Lowest k levels and normalised wave functions (columns) of -psi''/2m + V psi on the grid x."""
    v = V(x) if callable(V) else np.asarray(V, float)
    e, u = np.linalg.eigh(kinetic(x, m) + np.diag(v))
    u = u[:, :k] / np.sqrt(x[1] - x[0])
    return e[:k], u * np.where(u[np.argmax(abs(u) > 0.1 * abs(u).max(0), axis=0), np.arange(k)] < 0, -1, 1)


def packet(x, x0, k0, s):
    """Gaussian wave packet of width s (standard deviation of |psi|^2)."""
    return (2 * np.pi * s * s) ** -0.25 * np.exp(-(x - x0) ** 2 / (4 * s * s) + 1j * k0 * x)


def evolve(psi, V, x, dt, steps, m=1.0):
    """Split-operator time evolution."""
    k = 2 * np.pi * np.fft.fftfreq(len(x), x[1] - x[0])
    v = V(x) if callable(V) else np.asarray(V)
    a, b = np.exp(-0.5j * v * dt), np.exp(-0.5j * k * k / m * dt)
    for _ in range(steps):
        psi = a * np.fft.ifft(b * np.fft.fft(a * psi))
    return psi


def spin(j):
    """Matrices Jx, Jy, Jz for spin j, basis m = j, j-1, ..., -j."""
    m = j - np.arange(int(2 * j + 1))
    up = np.diag(np.sqrt(j * (j + 1) - m[1:] * (m[1:] + 1)), 1).astype(complex)
    return (up + up.T) / 2, (up - up.T) / 2j, np.diag(m).astype(complex)


def cg(j1, m1, j2, m2, J, M):
    """Clebsch-Gordan coefficient <j1 m1 j2 m2 | J M> (Condon-Shortley phases)."""
    if abs(m1 + m2 - M) > 1e-9 or J < abs(j1 - j2) - 1e-9 or J > j1 + j2 + 1e-9 or abs(m1) > j1 or abs(m2) > j2 or abs(M) > J:
        return 0.0
    f = lambda a: factorial(int(round(a)))
    pre = sqrt((2 * J + 1) * f(J + j1 - j2) * f(J - j1 + j2) * f(j1 + j2 - J) / f(j1 + j2 + J + 1))
    pre *= sqrt(f(J + M) * f(J - M) * f(j1 - m1) * f(j1 + m1) * f(j2 - m2) * f(j2 + m2))
    s = 0.0
    for k in range(int(round(j1 + j2 - J)) + 1):
        a = [k, j1 + j2 - J - k, j1 - m1 - k, j2 + m2 - k, J - j2 + m1 + k, J - j1 - m2 + k]
        if min(a) < -1e-9:
            continue
        d = 1
        for q in a:
            d *= f(q)
        s += (-1) ** k / d
    return pre * s


def hydrogen_R(n, l, r, Z=1.0):
    """Normalised radial function R_nl(r) in atomic units."""
    x = 2 * Z * np.asarray(r, float) / n
    p, a = n - l - 1, 2 * l + 1
    L = sum((-1) ** k * factorial(p + a) / (factorial(p - k) * factorial(a + k) * factorial(k)) * x**k for k in range(p + 1))
    return sqrt((2 * Z / n) ** 3 * factorial(p) / (2 * n * factorial(n + l))) * np.exp(-x / 2) * x**l * L


def ptrace(rho, dims, keep):
    """Partial trace: keep one subsystem of a product space with the given dimensions."""
    k = len(dims)
    r = np.asarray(rho).reshape(list(dims) * 2)
    for i in reversed(range(k)):
        if i != keep:
            r = np.trace(r, axis1=i, axis2=i + r.ndim // 2)
    return r


def entropy(rho):
    """von Neumann entropy in bits."""
    p = np.linalg.eigvalsh(rho)
    p = p[p > 1e-14]
    return float(-(p * np.log2(p)).sum())


def simpson(y, h):
    """Simpson rule along the last axis; an odd number of points."""
    return h / 3 * (y[..., 0] + y[..., -1] + 4 * y[..., 1:-1:2].sum(-1) + 2 * y[..., 2:-1:2].sum(-1))
