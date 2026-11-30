"""Regenerate catalogue previews without editing product data or the source PDF.

Requires Python Pillow + pypdf and Poppler pdftoppm (available in Codex runtime).
Run from the repository root. Original source is never written by this script.
"""
import argparse
import hashlib
import json
import subprocess
import tempfile
from pathlib import Path

from PIL import Image
from pypdf import PdfReader

REPOSITORY = Path(__file__).resolve().parents[3]
CONFIG = REPOSITORY / 'src' / 'features' / 'catalog' / 'catalog.config.json'


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--rendered-dir', type=Path, help='Reuse full-NNN.jpg renders from an analysis pass')
    parser.add_argument('--editorial-only', action='store_true', help='Update crops only; reader pages and thumbnails must already exist')
    args = parser.parse_args()
    config = json.loads(CONFIG.read_text(encoding='utf-8'))
    root = REPOSITORY / 'public' / 'catalog' / config['edition']['id']
    source = root / 'source' / config['edition']['sourceFile']
    reader = PdfReader(source)
    assert len(reader.pages) == config['edition']['pageCount'], 'Review config after a pagination change'
    used_pages = []
    for category in config['categories']:
        assert 1 <= category['start'] <= category['end'] <= len(reader.pages)
        assert category['start'] <= category['coverPage'] <= category['end']
        assert all(category['start'] <= page <= category['end'] for page in category['previewPages'])
        assert all(category['start'] <= chapter['start'] <= chapter['end'] <= category['end'] for chapter in category['chapters'])
        used_pages.extend(range(category['start'], category['end'] + 1))
    assert len(set(used_pages)) == len(used_pages), 'Overlapping category ranges require explicit review'
    assets = root / 'assets'
    for folder in ['pages', 'thumbs', 'editorial']:
        (assets / folder).mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='bello-catalog-') as tmp:
        rendered = args.rendered_dir or Path(tmp)
        if args.rendered_dir is None:
            subprocess.run(['pdftoppm', '-scale-to', '1800', '-jpeg', '-jpegopt', 'quality=90', str(source), str(rendered / 'full')], check=True)
        for page in range(1, len(reader.pages) + 1):
            if args.editorial_only:
                assert (assets / 'pages' / f'{page:03}.webp').exists()
                assert (assets / 'thumbs' / f'{page:03}.webp').exists()
                continue
            image = Image.open(rendered / f'full-{page:03}.jpg').convert('RGB')
            image.save(assets / 'pages' / f'{page:03}.webp', quality=86, method=6)
            image.thumbnail((256, 182))
            image.save(assets / 'thumbs' / f'{page:03}.webp', quality=73, method=6)
        for category in config['categories']:
            image = Image.open(rendered / f"full-{category['coverPage']:03}.jpg").convert('RGB')
            width, height = image.size
            crop = image.crop(tuple(round(value * (width if i % 2 == 0 else height)) for i, value in enumerate(category['crop'])))
            crop.thumbnail((1100, 1100))
            crop.save(assets / 'editorial' / f"{category['id']}.webp", quality=88, method=6)
        image = Image.open(rendered / 'full-001.jpg').convert('RGB')
        image.thumbnail((1000, 710))
        image.save(assets / 'editorial' / 'cover.webp', quality=88, method=6)
    manifest = {
        'edition': config['edition']['id'],
        'sourceSha256': hashlib.sha256(source.read_bytes()).hexdigest(),
        'sourceBytes': source.stat().st_size,
        'pageCount': len(reader.pages),
        'pageWidth': 1800,
        'reader': 'lazy page images; original PDF available on request',
        'editorialImages': [{'id': category['id'], 'sourcePage': category['coverPage'], 'crop': category['crop']} for category in config['categories']],
    }
    (root / 'asset-manifest.json').write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'Generated {len(reader.pages)} reader pages, thumbnails and {len(config["categories"])} editorial images.')


if __name__ == '__main__':
    main()
