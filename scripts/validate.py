"""Run metric fixtures and source/export reconciliations."""

import subprocess, sys
from pathlib import Path

subprocess.run(
    [sys.executable, "-m", "unittest", "discover", "-s", "tests", "-v"],
    cwd=Path(__file__).resolve().parents[1],
    check=True,
)
