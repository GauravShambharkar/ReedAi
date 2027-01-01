import json
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from model_manager import (
    configure_storage,
    get_available_packages,
    get_installed_languages,
    install_package,
    uninstall_package,
)
from translator import translate_text


class TranslationHandler(BaseHTTPRequestHandler):
    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(raw.decode("utf-8"))

    def log_message(self, format: str, *args) -> None:
        # Keep stdout/stderr clean for Electron.
        return

    def do_GET(self) -> None:
        try:
            if self.path == "/health":
                self._send_json(200, {"ok": True, "engine": "argostranslate"})
                return
            if self.path == "/languages":
                self._send_json(
                    200,
                    {
                        "ok": True,
                        "installed": get_installed_languages(),
                        "available": get_available_packages(),
                    },
                )
                return
            self._send_json(404, {"ok": False, "error": "Not found"})
        except Exception as exc:
            self._send_json(500, {"ok": False, "error": str(exc)})

    def do_POST(self) -> None:
        try:
            body = self._read_json()
            if self.path == "/translate":
                text = str(body.get("text", "")).strip()
                from_code = str(body.get("fromCode", "auto")).strip()
                to_code = str(body.get("toCode", "en")).strip()
                if not text:
                    self._send_json(400, {"ok": False, "error": "Empty text"})
                    return
                result = translate_text(text, from_code, to_code)
                self._send_json(200, {"ok": True, **result})
                return

            if self.path == "/install-language":
                from_code = str(body.get("fromCode", "")).strip()
                to_code = str(body.get("toCode", "")).strip()
                result = install_package(from_code, to_code)
                self._send_json(200, result)
                return

            if self.path == "/uninstall-language":
                from_code = str(body.get("fromCode", "")).strip()
                to_code = str(body.get("toCode", "")).strip()
                result = uninstall_package(from_code, to_code)
                self._send_json(200, result)
                return

            self._send_json(404, {"ok": False, "error": "Not found"})
        except Exception as exc:
            self._send_json(400, {"ok": False, "error": str(exc)})


def main() -> None:
    host = os.environ.get("REEDAI_TRANSLATION_HOST", "127.0.0.1")
    port = int(os.environ.get("REEDAI_TRANSLATION_PORT", "8890"))
    models_dir = os.environ.get("REEDAI_TRANSLATION_DIR", os.path.join(os.getcwd(), "translation-models"))
    configure_storage(models_dir)
    server = ThreadingHTTPServer((host, port), TranslationHandler)
    print(f"ReedAi Translation Server listening on http://{host}:{port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    sys.exit(main())
