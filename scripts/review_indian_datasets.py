"""Recheck the candidate download evidence without changing DispatchLens's data model.

Uses pinned versions/hashes from the documented research manifest. ZIP entries are
read as data only; no archive paths are extracted and no included code is run.
"""
import csv
import hashlib
import io
import json
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / 'data/raw/candidate_review'
MANIFEST = ROOT / 'docs/india_dataset_review_manifest.json'


def csv_records(raw):
    try:
        text = raw.decode('utf-8-sig')
    except UnicodeDecodeError:
        text = raw.decode('cp1252')
    return csv.DictReader(io.StringIO(text))


def main():
    manifest = json.loads(MANIFEST.read_text(encoding='utf-8'))
    RAW.mkdir(parents=True, exist_ok=True)
    for candidate in manifest['candidates']:
        path = RAW / (candidate['ref'].replace('/', '__') + '.zip')
        if not path.exists():
            urllib.request.urlretrieve(candidate['download_url'], path)
        checked = []
        with zipfile.ZipFile(path) as archive:
            for expected in candidate['files']:
                raw = archive.read(expected['file'])
                digest = hashlib.sha256(raw).hexdigest()
                if digest != expected['sha256']:
                    raise ValueError('Candidate source changed: ' + candidate['ref'] + '/' + expected['file'])
                reader = csv_records(raw)
                if reader.fieldnames != expected['columns']:
                    raise ValueError('Schema differs: ' + expected['file'])
                count = sum(1 for _ in reader)
                if count != expected['rows']:
                    raise ValueError('Row count differs: ' + expected['file'])
                checked.append({'file': expected['file'], 'rows': count})
        print(json.dumps({'candidate': candidate['ref'], 'verified_csvs': checked}))
    path = RAW / 'santanukundu__delhivery-dataset.zip'
    with zipfile.ZipFile(path) as archive:
        rows = list(csv_records(archive.read('delhivery_data.csv')))
    nulls = {'', 'nan', 'null', 'none', 'na'}
    profile = {
        'rows': len(rows),
        'unique_trips': len({r['trip_uuid'] for r in rows}),
        'unique_trip_od_start': len({(r['trip_uuid'], r['source_center'], r['destination_center'], r['od_start_time']) for r in rows}),
        'trip_creation_min': min(r['trip_creation_time'] for r in rows),
        'trip_creation_max': max(r['trip_creation_time'] for r in rows),
        'missing_source_name': sum(r['source_name'].strip().lower() in nulls for r in rows),
        'missing_destination_name': sum(r['destination_name'].strip().lower() in nulls for r in rows),
        'negative_segment_actual_time': sum(float(r['segment_actual_time']) < 0 for r in rows),
        'zero_segment_osrm_time': sum(float(r['segment_osrm_time']) == 0 for r in rows),
    }
    for field, value in profile.items():
        if value != manifest['delhivery_profile'][field]:
            raise ValueError('Profile differs: ' + field)
    print(json.dumps({'verified_delhivery_profile': profile}))


if __name__ == '__main__':
    main()
