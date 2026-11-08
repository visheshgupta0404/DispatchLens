"""Rebuild from checksum-verified local sources; acquire if absent."""

from pathlib import Path
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]


def run(*args):
    subprocess.run([sys.executable, *args], cwd=ROOT, check=True)


manifest = json.loads((ROOT / "docs/source_manifest.json").read_text(encoding="utf-8"))
if any(not (ROOT / "data/raw" / entry["file"]).is_file() for entry in manifest["files"]):
    run("scripts/acquire_data.py")
run("scripts/build_database.py")
run("scripts/export_app_data.py")
run("-m", "unittest", "discover", "-s", "tests", "-v")

subprocess.run(["node", "tests/test_js_parity.cjs"], cwd=ROOT, check=True)

subprocess.run(["node", "tests/test_routes.cjs"], cwd=ROOT, check=True)

subprocess.run(["node", "tests/test_visuals.cjs"], cwd=ROOT, check=True)
