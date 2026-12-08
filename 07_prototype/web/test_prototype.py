"""
Legacy entry point: run the full E2E suite.

Starts a local server on 127.0.0.1:8123 when needed, then runs:
  tests/browser_smoke.py
  tests/feature_smoke.py
  tests/playthrough_smoke.py
  tests/offline_smoke.py

Usage:
  python test_prototype.py
"""

from __future__ import annotations

import functools
import http.server
import os
import socket
import subprocess
import sys
import threading
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
HOST = "127.0.0.1"
PORT = 8123

TESTS = [
    "tests/browser_smoke.py",
    "tests/feature_smoke.py",
    "tests/systems_smoke.py",
    "tests/playthrough_smoke.py",
    "tests/offline_smoke.py",
]


def port_open(port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.35)
        return s.connect_ex((HOST, port)) == 0


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):  # noqa: A003
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    httpd = http.server.ThreadingHTTPServer((HOST, PORT), handler)
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd


def main() -> int:
    httpd = None
    if not port_open(PORT):
        httpd = start_server()
        for _ in range(30):
            if port_open(PORT):
                break
            time.sleep(0.1)

    env = dict(os.environ)
    env.setdefault("PYTHONIOENCODING", "utf-8")

    try:
        for test in TESTS:
            path = ROOT / test
            print("\n=== %s ===" % test, flush=True)
            result = subprocess.run([sys.executable, str(path)], cwd=str(ROOT), env=env)
            if result.returncode != 0:
                print("\nFAILED: %s" % test)
                return result.returncode
    finally:
        if httpd:
            httpd.shutdown()

    print("\nALL E2E TESTS PASSED")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
