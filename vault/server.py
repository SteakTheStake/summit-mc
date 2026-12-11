"""Loopback HTTP service for custom Limitless Prism downloads (Python 3.11+)."""
import argparse
import json
import logging
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit
from packs import Library


class VaultRequest(BaseHTTPRequestHandler):
    timeout = 45
    server_version = "SummitVault/1"

    def do_GET(self):
        self.serve(True)

    def do_HEAD(self):
        self.serve(False)

    def payload(self, status, body, body_type, send):
        self.send_response(status)
        self.send_header("Content-Type", body_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "public, max-age=300" if status == 200 else "no-store")
        self.end_headers()
        if send:
            self.wfile.write(body)

    def serve(self, send):
        path = urlsplit(self.path)
        if path.path == "/api/vault/catalog":
            self.payload(200, self.server.catalog, "application/json; charset=utf-8", send)
            return
        if path.path != "/api/vault/download":
            self.send_error(404)
            return
        try:
            if len(path.query) > 4096:
                raise ValueError("Too many download options.")
            recipe = self.server.library.selection(parse_qs(path.query, keep_blank_values=True, max_num_fields=5))
        except ValueError as error:
            self.payload(400, str(error).encode(), "text/plain; charset=utf-8", send)
            return
        if not self.server.slots.acquire(blocking=False):
            self.send_response(503)
            self.send_header("Retry-After", "8")
            self.end_headers()
            if send:
                self.wfile.write(b"All builders are busy. Try your download again in a few seconds.")
            return
        try:
            name, archive = self.server.library.download(recipe)
            self.send_response(200)
            self.send_header("Content-Type", "application/zip")
            self.send_header("Content-Length", str(archive.size))
            self.send_header("Content-Disposition", f'attachment; filename="{name}"')
            self.send_header("Cache-Control", "private, no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.end_headers()
            if send:
                archive.write(self.wfile)
        except (BrokenPipeError, ConnectionResetError, TimeoutError):
            pass
        except Exception:
            logging.exception("Vault build failed")
            self.close_connection = True
            if not getattr(self, "response_started", False):
                self.send_error(500, "Could not build this pack")
        finally:
            self.server.slots.release()

    def end_headers(self):
        self.response_started = True
        super().end_headers()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", required=True)
    parser.add_argument("--port", type=int, default=8898)
    args = parser.parse_args()
    library = Library(args.data)
    server = ThreadingHTTPServer(("127.0.0.1", args.port), VaultRequest)
    server.library = library
    server.catalog = json.dumps(library.catalog).encode()
    server.slots = threading.BoundedSemaphore(4)
    server.serve_forever()

