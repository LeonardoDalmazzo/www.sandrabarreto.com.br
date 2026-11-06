"""Gera AVIF e WebP responsivos sem alterar os JPGs originais.

Ferramenta opcional: requer Pillow 11.3 ou superior com AVIF/WebP habilitados.
Execute `py scripts/optimize-images.py`. O site publicado nao depende de Python.
"""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageOps, features

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / 'assets/images'
DESTINATION = IMAGES / 'responsive'


def widths_for(path):
    if path.stem == 'hero':
        return (480, 800, 1200, 1600)
    if path.stem.startswith('instagram-'):
        return (200, 400)
    if path.stem.startswith('sobre-'):
        return (320, 480, 600)
    return (320, 480, 800, 1200)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--report', type=Path, help='Arquivo JSON opcional com tamanhos e dimensoes')
    args = parser.parse_args()
    for codec in ('webp', 'avif'):
        if not features.check(codec):
            raise SystemExit(f'O Pillow instalado nao oferece suporte a {codec}.')
    DESTINATION.mkdir(exist_ok=True)
    report = {}
    for path in sorted(IMAGES.glob('*.jpg')):
        with Image.open(path) as original:
            image = ImageOps.exif_transpose(original).convert('RGB')
        widths = sorted({min(width, image.width) for width in widths_for(path)})
        variants = []
        for width in widths:
            height = max(1, round(image.height * width / image.width))
            resized = image.resize((width, height), Image.Resampling.LANCZOS)
            for extension, options in (
                ('avif', {'quality': 55, 'speed': 6}),
                ('webp', {'quality': 80, 'method': 6}),
            ):
                destination = DESTINATION / f'{path.stem}-{width}.{extension}'
                resized.save(destination, **options)
                variants.append({'file': destination.relative_to(ROOT).as_posix(),
                                 'width': width, 'height': height,
                                 'bytes': destination.stat().st_size})
        report[path.name] = {'width': image.width, 'height': image.height,
                             'bytes': path.stat().st_size, 'variants': variants}
        print(f'{path.name}: {len(variants)} variantes', flush=True)
    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    print(f'OK: {sum(len(item["variants"]) for item in report.values())} imagens em {DESTINATION}')


if __name__ == '__main__':
    main()
