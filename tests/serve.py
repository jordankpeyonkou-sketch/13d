#!/usr/bin/env python3
"""
Petit serveur local pour « 20 fragments de toi ».

    python tests/serve.py
    python tests/serve.py 4173

Il sert le dossier du projet et ajoute `Cache-Control: no-store` pour que
les modifications de CSS / JS soient toujours visibles pendant l'atelier.
Pour la mise en ligne, Netlify sert les fichiers statiques normalement.
"""

from __future__ import annotations

import http.server
import os
import socketserver
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()

    def log_message(self, fmt: str, *args) -> None:
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))


def main() -> None:
    port = 4173
    if len(sys.argv) > 1:
        port = int(sys.argv[1])

    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", port), Handler) as httpd:
        print(f"20 fragments de toi -> http://127.0.0.1:{port}/")
        print("Atelier -> http://127.0.0.1:%d/?atelier=1" % port)
        print("Ctrl+C pour arrêter.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServeur arrêté.")


if __name__ == "__main__":
    main()
