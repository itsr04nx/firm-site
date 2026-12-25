#!/usr/bin/env python3
"""Static + safe live telemetry server for firm.rohan.run.place."""
import json
import mimetypes
import os
import subprocess
import time
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
BIND = os.getenv("FIRM_SITE_BIND", "172.18.0.1")
PORT = int(os.getenv("FIRM_SITE_PORT", "17180"))

_CACHE = {"ts": 0.0, "data": None}
CACHE_TTL = 25.0

mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("font/woff2", ".woff2")
mimetypes.add_type("application/manifest+json", ".webmanifest")
mimetypes.add_type("application/xml", ".xml")
mimetypes.add_type("text/plain; charset=utf-8", ".txt")


def _probe_json(url: str, timeout: float = 1.8):
    try:
        with urllib.request.urlopen(url, timeout=timeout) as r:
            if 200 <= r.status < 300:
                return json.loads(r.read().decode("utf-8", "replace"))
    except Exception:
        return None
    return None


def _count_containers() -> int:
    try:
        out = subprocess.check_output(
            ["docker", "ps", "-q"],
            stderr=subprocess.DEVNULL,
            timeout=2.5,
            text=True,
        )
        return len([ln for ln in out.splitlines() if ln.strip()])
    except Exception:
        return 16


def _get_live_status() -> dict:
    now = time.time()
    if _CACHE["data"] is not None and (now - _CACHE["ts"]) < CACHE_TTL:
        return _CACHE["data"]

    gw = _probe_json("http://100.100.224.19:4000/health")
    pc = _probe_json("http://172.30.0.7:3100/api/health")
    agy = _probe_json("http://100.72.142.64:4100/health")

    data = {
        "timestamp": int(now),
        "nodes": 3,
        "containers_a1": _count_containers(),
        "agy_models": 8,
        "services": {
            "gateway": "ok" if (gw and str(gw.get("status", "ok")).lower() in ("ok", "healthy")) else "degraded",
            "paperclip": "ok" if (pc and str(pc.get("status", "")).lower() == "ok") else "degraded",
            "agy_bridge": "ok" if (agy and str(agy.get("status", "")).lower() == "ok") else "degraded",
        },
        "region": "OCI · Tailscale Mesh",
        "domain": "rohan.run.place",
    }
    _CACHE["ts"] = now
    _CACHE["data"] = data
    return data


class FirmSiteHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, fmt, *args):
        pass

    def end_headers(self):
        host = (self.headers.get("Host") or "").split(":")[0].lower()
        path = self.path.split("?", 1)[0]
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        if path in ("/", "/index.html"):
            self.send_header("Link", '<https://firm.rohan.run.place/>; rel="canonical"')
        if host == "studio.rohan.run.place":
            self.send_header("X-Robots-Tag", "noindex, follow")
        elif not path.startswith("/api/") and path != "/health":
            self.send_header("X-Robots-Tag", "index, follow, max-image-preview:large, max-snippet:-1")
        if path.startswith("/assets/") or path.startswith("/og-image") or path.endswith((".png", ".ico", ".svg", ".webp")):
            self.send_header("Cache-Control", "public, max-age=86400")
        elif path.startswith("/api/"):
            self.send_header("Cache-Control", "no-store")
        elif path in ("/robots.txt", "/sitemap.xml", "/llms.txt"):
            self.send_header("Cache-Control", "public, max-age=3600")
        else:
            self.send_header("Cache-Control", "public, max-age=120")
        super().end_headers()

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/health":
            body = b'{"status":"ok","service":"firm-site"}'
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if path == "/api/status":
            body = json.dumps(_get_live_status()).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if path in ("/server.py",) or ("/." in path and path != "/.well-known/security.txt"):
            self.send_error(403, "Forbidden")
            return
        return super().do_GET()


def main():
    srv = ThreadingHTTPServer((BIND, PORT), FirmSiteHandler)
    print(f"firm-site listening on http://{BIND}:{PORT} serving {ROOT}", flush=True)
    srv.serve_forever()


if __name__ == "__main__":
    main()
