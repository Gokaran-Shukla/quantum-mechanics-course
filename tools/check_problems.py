#!/usr/bin/env python3
"""Run the numerical check of every problem: python3 tools/check_problems.py [module ...]"""
import sys, traceback, warnings
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from problems import load
SETUP = """
import numpy as np
from math import factorial, comb
from scipy.integrate import quad, solve_ivp, dblquad
from scipy.linalg import expm, eigh, eigh_tridiagonal
from scipy.optimize import brentq, minimize, minimize_scalar
from scipy import special
h, hbar, me, e, c, kB, eps0 = 6.62607015e-34, 1.054571817e-34, 9.1093837e-31, 1.602176634e-19, 299792458., 1.380649e-23, 8.8541878e-12
a0, alpha, Ry, muB, mp, amu = 5.29177e-11, 1/137.035999, 13.605693, 9.2740101e-24, 1.67262192e-27, 1.66053907e-27
def near(a, b, tol=1e-6):
    a, b = np.asarray(a), np.asarray(b)
    s = max(np.abs(b).max(), 1e-300) if b.size else 1
    assert a.shape == b.shape or a.ndim == 0 or b.ndim == 0, (a.shape, b.shape)
    d = np.abs(a - b)
    assert (d <= tol * np.where(np.abs(b) > 1e-9 * s, np.abs(b), s) if b.ndim == 0 else d <= tol * s).all(), f"got {a}, expected {b}"
"""
only = [int(a) for a in sys.argv[1:]]
n = bad = unchecked = 0
warnings.simplefilter("ignore")
for num, ps in load(Path(__file__).resolve().parent.parent / "content" / "problems").items():
    if only and num not in only:
        continue
    for p in ps:
        n += 1
        if not p["check"]:
            unchecked += 1
            continue
        ns = {}
        try:
            exec(SETUP, ns)
            exec(p["check"], ns)
        except Exception as ex:
            bad += 1
            print("✗", p["no"], p["title"], "|", type(ex).__name__, str(ex)[:300])
print(f"{n} problems, {n - unchecked} with a numerical check, {bad} failed")
sys.exit(bad > 0)
