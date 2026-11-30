"""Erzeugt die Bilder der fertigen Visitenkarten nach assets/img/cards/:
NAME.png (Querformat) und NAME-square.png (Quadrat),
für Leisten (layout: 'badge') NAME.png (dunkel) und NAME-light.png (hell).

Benötigt: Python 3 und Microsoft Edge oder Google Chrome.
Aufruf (im Repo-Ordner):   python tools/cards/make_cards.py
Optional einzelne Karten:  python tools/cards/make_cards.py profil opencue

Die Karten stehen in assets/business-card/config.js unter publicCards.
"""
import base64
import functools
import http.server
import os
import re
import struct
import subprocess
import sys
import threading
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONFIG = ROOT / "assets" / "business-card" / "config.js"
OUT_DIR = ROOT / "assets" / "img" / "cards"

BROWSERS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
]


def with_credit(png):
    """Trägt die Herkunft als unsichtbaren Textblock hinter dem PNG-Kopf (IHDR) ein."""
    data = b"Copyright\x00\xa9 TheCraftedTech - https://thecraftedtech.github.io/"
    chunk = struct.pack(">I", len(data)) + b"tEXt" + data + struct.pack(">I", zlib.crc32(b"tEXt" + data))
    return png[:33] + chunk + png[33:]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def find_browser():
    for browser in BROWSERS:
        if os.path.exists(browser):
            return browser
    sys.exit("Kein Edge/Chrome gefunden – Pfad in BROWSERS ergänzen.")


def card_names():
    """Liest die Schlüssel direkt unter publicCards (6 Leerzeichen Einrückung)."""
    text = CONFIG.read_text(encoding="utf-8")
    block = text[text.index("publicCards:"):]
    return re.findall(r"^    ([A-Za-z0-9_-]+): \{\s*$", block, re.MULTILINE)


def variants(name):
    """Dateiendung und URL-Zusatz je Bild einer Karte."""
    text = CONFIG.read_text(encoding="utf-8")
    entry = re.search(rf"^    {re.escape(name)}: \{{\s*$(.*?)^    \}}", text, re.MULTILINE | re.DOTALL)
    if entry and re.search(r"layout:\s*'badge'", entry.group(1)):
        return (("", ""), ("-light", "&theme=light"))
    return (("", ""), ("-square", "&layout=square"))


def main():
    names = sys.argv[1:] or card_names()
    if not names:
        sys.exit("Keine fertigen Karten in config.js gefunden.")
    browser = find_browser()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    # Ein lokaler Server ist nötig, weil der Browser Bilder aus Dateien nicht exportieren lässt.
    server = http.server.ThreadingHTTPServer(
        ("127.0.0.1", 0), functools.partial(QuietHandler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    failed = False
    try:
        for name in names:
            for suffix, extra in variants(name):
                url = f"http://127.0.0.1:{server.server_address[1]}/business-card.html?card={name}{extra}&image=card"
                dom = subprocess.run(
                    [browser, "--headless", "--disable-gpu", "--virtual-time-budget=10000", "--dump-dom", url],
                    capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=120,
                ).stdout
                match = re.search(r'src="data:image/png;base64,([A-Za-z0-9+/=]+)"', dom)
                if not match:
                    print(f"{name}{suffix}: kein Bild erzeugt – gibt es die Karte in config.js?")
                    failed = True
                    continue
                target = OUT_DIR / f"{name}{suffix}.png"
                target.write_bytes(with_credit(base64.b64decode(match.group(1))))
                print(f"{target.relative_to(ROOT)}  {target.stat().st_size // 1024} KB")
    finally:
        server.shutdown()
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
