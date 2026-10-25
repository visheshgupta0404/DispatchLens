"""Rebuild from checksum-verified local sources; acquire if absent."""

from pathlib import Path
import subprocess, sys

ROOT = Path(__file__).resolve().parents[1]


def run(*args):
    subprocess.run([sys.executable, *args], cwd=ROOT, check=True)


if (
    not (ROOT / "docs/source_manifest.json").exists()
    or not (ROOT / "data/raw/olist_orders_dataset.csv").exists()
):
    run("scripts/acquire_data.py")
run("scripts/build_database.py")
run("scripts/export_app_data.py")
run("-m", "unittest", "discover", "-s", "tests", "-v")

subprocess.run(["node", "tests/test_js_parity.cjs"], cwd=ROOT, check=True)

subprocess.run(["node", "tests/test_routes.cjs"], cwd=ROOT, check=True)

subprocess.run(["node", "tests/test_visuals.cjs"], cwd=ROOT, check=True)
