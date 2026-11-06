"""Mede a versao local em Chrome com viewport, rede e CPU de celular emulados.

Ferramenta opcional de desenvolvimento: requer `py -m pip install playwright`
e Chrome instalado. Nao instala dependencias nem altera a publicacao do site.
"""
import argparse
import functools
import http.server
import json
import os
from pathlib import Path
import shutil
import statistics
import threading
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PAGES = ('/', '/pages/brooklin.html', '/pages/manicure.html', '/pages/blog/post-1.html')
OBSERVERS = """() => {
  window.siteMetrics = {lcp: null, cls: 0, clsWindow: 0, clsStart: 0, clsLast: 0};
  new PerformanceObserver(list => {
    const entries = list.getEntries();
    window.siteMetrics.lcp = entries[entries.length - 1].startTime;
  }).observe({type: 'largest-contentful-paint', buffered: true});
  new PerformanceObserver(list => {
    for (const entry of list.getEntries()) {
      if (entry.hadRecentInput) continue;
      const m = window.siteMetrics;
      if (entry.startTime - m.clsLast > 1000 || entry.startTime - m.clsStart > 5000) {
        m.clsStart = entry.startTime;
        m.clsWindow = 0;
      }
      m.clsWindow += entry.value;
      m.clsLast = entry.startTime;
      m.cls = Math.max(m.cls, m.clsWindow);
    }
  }).observe({type: 'layout-shift', buffered: true});
}"""


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def chrome_path():
    candidates = [
        os.environ.get('CHROME_PATH'),
        shutil.which('google-chrome'),
        shutil.which('chromium'),
        'C:/Program Files/Google/Chrome/Application/chrome.exe',
        'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    ]
    return next((p for p in candidates if p and Path(p).is_file()), None)


def measure(browser, base_url, path):
    context = browser.new_context(
        viewport={'width': 390, 'height': 844}, device_scale_factor=3,
        is_mobile=True, has_touch=True,
        user_agent='Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 '
                   '(KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36',
        reduced_motion='reduce',
    )
    try:
        page = context.new_page()
        page.add_init_script(f'({OBSERVERS})();')
        session = context.new_cdp_session(page)
        session.send('Network.enable')
        session.send('Network.setCacheDisabled', {'cacheDisabled': True})
        session.send('Network.emulateNetworkConditions', {
            'offline': False, 'latency': 150,
            'downloadThroughput': 1_600_000 / 8, 'uploadThroughput': 750_000 / 8,
        })
        session.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        response = page.goto(base_url + path, wait_until='load', timeout=60000)
        page.wait_for_timeout(1500)
        metrics = page.evaluate("""() => {
          const resources = performance.getEntriesByType('resource');
          return {
            status: null,
            fcp_ms: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
            lcp_ms: window.siteMetrics.lcp,
            cls: window.siteMetrics.cls,
            resource_bytes: resources.reduce((sum, r) => sum + r.transferSize, 0),
            image_bytes: resources.filter(r => /\\.(jpe?g|webp|avif)(?:\\?|$)/.test(r.name))
              .reduce((sum, r) => sum + r.transferSize, 0),
            images: Array.from(document.images).filter(i => i.currentSrc).map(i => ({
              source: new URL(i.currentSrc).pathname,
              rendered_width: Math.round(i.getBoundingClientRect().width),
              loaded: i.complete && i.naturalWidth > 0,
            })),
          };
        }""")
        metrics['status'] = response.status
        return metrics
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', required=True, type=Path)
    parser.add_argument('--runs', type=int, default=3)
    parser.add_argument('--pages', nargs='+', default=list(PAGES))
    args = parser.parse_args()
    if args.runs < 1:
        parser.error('--runs deve ser maior que zero')
    for path in args.pages:
        if not path.startswith('/') or path.startswith('//') or urlsplit(path).scheme:
            parser.error('--pages aceita apenas caminhos locais iniciados com /')
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    result = {'conditions': {
        'viewport': '390x844', 'dpr': 3, 'latency_ms': 150,
        'download_mbps': 1.6, 'upload_mbps': 0.75, 'cpu_slowdown': 4,
        'cache': 'disabled; isolated context per navigation',
        'reduced_motion': True, 'settle_after_load_ms': 1500,
        'scope': 'initial viewport; local HTTP server; no scroll or interactions',
        'runs': args.runs,
    }, 'pages': {}}
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path=chrome_path(), headless=True)
            try:
                result['conditions']['browser'] = browser.version
                for path in args.pages:
                    runs = [measure(browser, f'http://127.0.0.1:{server.server_port}', path)
                            for _ in range(args.runs)]
                    median = {key: round(statistics.median(r[key] for r in runs), 3)
                              for key in ('fcp_ms', 'lcp_ms', 'cls', 'resource_bytes', 'image_bytes')}
                    result['pages'][path] = {'median': median, 'runs': runs}
                    print(path, json.dumps(median), flush=True)
            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
