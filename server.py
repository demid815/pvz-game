import json
import os
import re
import socket
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

SITE_DIR = os.path.dirname(os.path.abspath(__file__))
SAVE_DIR = os.path.join(os.path.expanduser("~"), "Documents", "PvZ_Saves")
os.makedirs(SAVE_DIR, exist_ok=True)
AUTO_SAVE_FILE = os.path.join(SAVE_DIR, "current_account.txt")
UID_RE = re.compile(r"^\d{8}$")


def get_lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


class PvZHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=SITE_DIR, **kwargs)

    def _send_json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self):
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0 or length > 65536:
            return None
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/ping":
            curr = ""
            if os.path.exists(AUTO_SAVE_FILE):
                try:
                    with open(AUTO_SAVE_FILE, "r", encoding="utf-8") as f:
                        curr = f.read().strip()
                except Exception:
                    curr = ""
            return self._send_json(200, {"ok": True, "current_account": curr})

        if path.startswith("/api/account/"):
            uid = path.split("/")[-1]
            if not UID_RE.match(uid):
                return self._send_json(400, {"ok": False})
            fp = os.path.join(SAVE_DIR, f"{uid}.json")
            if not os.path.exists(fp):
                return self._send_json(200, {"exists": False})
            with open(fp, "r", encoding="utf-8") as f:
                return self._send_json(200, {"exists": True, "data": json.load(f)})

        if path.startswith("/api/settings/"):
            uid = path.split("/")[-1]
            if not UID_RE.match(uid):
                return self._send_json(400, {"ok": False})
            fp = os.path.join(SAVE_DIR, f"settings_{uid}.json")
            if not os.path.exists(fp):
                return self._send_json(200, {"exists": False})
            with open(fp, "r", encoding="utf-8") as f:
                return self._send_json(200, {"exists": True, "data": json.load(f)})

        return super().do_GET()

    def do_POST(self):
        path = urlparse(self.path).path
        try:
            body = self._read_json_body()
        except Exception:
            return self._send_json(400, {"ok": False})
        if body is None:
            return self._send_json(400, {"ok": False})

        if path == "/api/current_account":
            uid = str(body.get("uid", "")).strip()
            if uid and not UID_RE.match(uid):
                return self._send_json(400, {"ok": False})
            with open(AUTO_SAVE_FILE, "w", encoding="utf-8") as f:
                f.write(uid)
            return self._send_json(200, {"ok": True})

        if path.startswith("/api/account/"):
            uid = path.split("/")[-1]
            if not UID_RE.match(uid):
                return self._send_json(400, {"ok": False})
            with open(os.path.join(SAVE_DIR, f"{uid}.json"), "w", encoding="utf-8") as f:
                json.dump(body, f, indent=4, ensure_ascii=False)
            return self._send_json(200, {"ok": True})

        if path.startswith("/api/settings/"):
            uid = path.split("/")[-1]
            if not UID_RE.match(uid):
                return self._send_json(400, {"ok": False})
            with open(os.path.join(SAVE_DIR, f"settings_{uid}.json"), "w", encoding="utf-8") as f:
                json.dump(body, f, indent=4, ensure_ascii=False)
            return self._send_json(200, {"ok": True})

        return self._send_json(404, {"ok": False})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8080"))
    lan = get_lan_ip()
    print(f"PvZ Site & Save Sync Server running:")
    print(f"  PC:    http://127.0.0.1:{port}/")
    print(f"  Phone: http://{lan}:{port}/")
    print(f"  Saves: {SAVE_DIR}")
    ThreadingHTTPServer(("0.0.0.0", port), PvZHandler).serve_forever()
