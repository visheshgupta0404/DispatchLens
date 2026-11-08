import hashlib
import json
import urllib.request
import zipfile
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data/raw"
MANIFEST = ROOT / "docs/source_manifest.json"


def main():
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    RAW.mkdir(parents=True, exist_ok=True)
    archive = RAW / "olist-v2.zip"

    with TemporaryDirectory(dir=RAW) as temporary:
        candidate = archive
        if not archive.exists():
            candidate = Path(temporary) / archive.name
            with urllib.request.urlopen(manifest["download_url"], timeout=90) as response:
                candidate.write_bytes(response.read())
        if hashlib.sha256(candidate.read_bytes()).hexdigest() != manifest["archive_sha256"]:
            raise ValueError(f"Archive checksum mismatch: {candidate.name}. Obtain the pinned Olist v2 ZIP.")

        pending = []
        with zipfile.ZipFile(candidate) as source:
            for entry in manifest["files"]:
                name = entry["file"]
                content = source.read(name)
                if hashlib.sha256(content).hexdigest() != entry["sha256"]:
                    raise ValueError(f"Source checksum mismatch: {name}")
                destination = RAW / name
                if destination.exists():
                    if destination.read_bytes() != content:
                        raise ValueError(f"Existing source differs: {destination}")
                else:
                    staged = Path(temporary) / name
                    staged.write_bytes(content)
                    pending.append((staged, destination))

        if candidate != archive:
            candidate.replace(archive)
        for staged, destination in pending:
            staged.replace(destination)

    print(f"Verified {len(manifest['files'])} files against the committed Olist v2 manifest.")


if __name__ == "__main__":
    main()
