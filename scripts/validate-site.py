"""Valida HTML, links, recursos locais e tokens, usando apenas Python 3."""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.ids = set()
        self.links = []
        self.errors = []
        self.h1 = 0
        self.main = 0
        self.title = 0
        self.viewport = False
        self.structured = None
        self.feed(path.read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'h1': self.h1 += 1
        if tag == 'main': self.main += 1
        if tag == 'title': self.title += 1
        if attrs.get('name') == 'viewport': self.viewport = 'width=device-width' in attrs.get('content', '')
        if 'id' in attrs:
            if attrs['id'] in self.ids: self.errors.append('ID duplicado: ' + attrs['id'])
            self.ids.add(attrs['id'])
        if tag == 'img':
            if not attrs.get('alt'): self.errors.append('Imagem sem texto alternativo')
            for dimension in ('width', 'height'):
                if not re.fullmatch(r'[1-9]\d*', attrs.get(dimension, '')):
                    self.errors.append('Imagem sem dimensao valida: ' + dimension)
        if tag in ('img', 'source') and 'srcset' in attrs:
            widths = []
            for candidate in attrs['srcset'].split(','):
                parts = candidate.strip().split()
                if len(parts) != 2 or not re.fullmatch(r'[1-9]\d*w', parts[1]):
                    self.errors.append('Candidato srcset invalido: ' + candidate)
                    continue
                self.links.append(parts[0])
                widths.append(int(parts[1][:-1]))
            if widths != sorted(set(widths)):
                self.errors.append('Larguras srcset devem ser unicas e crescentes')
            if not attrs.get('sizes'): self.errors.append('Srcset sem sizes')
        if tag == 'script' and attrs.get('type') == 'application/ld+json': self.structured = ''
        for key in ('href', 'src'):
            if key in attrs: self.links.append(attrs[key])

    def handle_data(self, data):
        if self.structured is not None: self.structured += data

    def handle_endtag(self, tag):
        if tag == 'script' and self.structured is not None:
            try: json.loads(self.structured)
            except ValueError: self.errors.append('JSON-LD invalido')
            self.structured = None


def main():
    files = [ROOT / 'index.html', *sorted((ROOT / 'pages').rglob('*.html'))]
    pages = {path.resolve(): Page(path) for path in files}
    failures = []
    for path, page in pages.items():
        errors = page.errors
        if (page.h1, page.main, page.title) != (1, 1, 1): errors.append('A pagina deve ter um h1, um main e um title')
        if not page.viewport: errors.append('Viewport ausente ou invalido')
        for link in page.links:
            url = urlsplit(link)
            if url.scheme or url.netloc: continue
            destination = (path.parent / unquote(url.path)).resolve() if url.path else path
            if not destination.exists(): errors.append('Arquivo ausente: ' + link)
            elif url.fragment and destination in pages and unquote(url.fragment) not in pages[destination].ids:
                errors.append('Ancora ausente: ' + link)
        if errors: failures.extend(str(path.relative_to(ROOT)) + ': ' + error for error in errors)
    css = '\n'.join(path.read_text(encoding='utf-8') for path in (ROOT / 'assets/css').glob('*.css'))
    defined = set(re.findall(r'(--[\w-]+)\s*:', css))
    used = set(re.findall(r'var\((--[\w-]+)', css))
    # Esta medida vem do ResizeObserver, com fallback no CSS.
    for missing in used - defined - {'--cookie-height'}: failures.append('Token CSS ausente: ' + missing)
    for forbidden in ('package.json', 'package-lock.json', 'tsconfig.json', 'vite.config.ts', 'src'):
        if (ROOT / forbidden).exists(): failures.append('Arquivo da stack antiga: ' + forbidden)
    for path in files:
        content = path.read_text(encoding='utf-8')
        if re.search(r'cdn\.tailwindcss|aistudiocdn|className=|/src/|type="importmap"', content): failures.append('Dependencia antiga em ' + str(path))
    if failures:
        print('\n'.join(failures))
        return 1
    print(f'OK: {len(pages)} paginas; links, imagens, ancoras, JSON-LD, tokens e stack estatica validados.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
