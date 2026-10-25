import csv, hashlib, json, urllib.request, zipfile
from pathlib import Path
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data/raw"
URL = "https://www.kaggle.com/api/v1/datasets/download/olistbr/brazilian-ecommerce?datasetVersionNumber=2"


def main():
    RAW.mkdir(parents=True, exist_ok=True)
    archive = RAW / "olist-v2.zip"
    if not archive.exists():
        urllib.request.urlretrieve(URL, archive)
    metadata = json.load(
        urllib.request.urlopen(
            "https://www.kaggle.com/api/v1/datasets/list?search=brazilian-ecommerce"
        )
    )
    source = next(x for x in metadata if x["ref"] == "olistbr/brazilian-ecommerce")
    if source["licenseName"] != "CC BY-NC-SA 4.0":
        raise ValueError("Dataset license changed; review before proceeding")
    files = []
    with zipfile.ZipFile(archive) as z:
        for name in z.namelist():
            if not name.endswith(".csv"):
                continue
            if Path(name).name != name:
                raise ValueError("Unexpected archive path")
            dest = RAW / name
            content = z.read(name)
            if dest.exists() and dest.read_bytes() != content:
                raise ValueError("Existing source differs: " + name)
            if not dest.exists():
                dest.write_bytes(content)
            with dest.open(encoding="utf-8", newline="") as f:
                r = csv.reader(f)
                columns = next(r)
                count = sum(1 for _ in r)
            files.append(
                dict(
                    file=name,
                    bytes=len(content),
                    sha256=hashlib.sha256(content).hexdigest(),
                    rows=count,
                    columns=columns,
                )
            )
    manifest = dict(
        source=source["url"],
        download_url=URL,
        version=2,
        retrieved_utc=datetime.now(timezone.utc).isoformat(),
        license=source["licenseName"],
        license_url="https://creativecommons.org/licenses/by-nc-sa/4.0/",
        archive_sha256=hashlib.sha256(archive.read_bytes()).hexdigest(),
        files=files,
    )
    target = ROOT / "docs/source_manifest.json"
    if target.exists():
        manifest["retrieved_utc"] = json.loads(target.read_text(encoding="utf-8"))[
            "retrieved_utc"
        ]
    target.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print("Verified official archive:", [(x["file"], x["rows"]) for x in files])


if __name__ == "__main__":
    main()
