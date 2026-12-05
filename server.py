#!/usr/bin/env python3
"""
T&C Trend & Comfort — Landing Page + Admin Panel Backend (SQLite + HTTP Server)
Runs on http://localhost:8080
  - /          -> Landing Page (index.html)
  - /admin     -> Admin Panel (admin.html)
  - /api/orders -> Orders CRUD API
"""

import json
import sqlite3
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

BASE_DIR = Path(__file__).parent
DB_PATH = BASE_DIR / "orders.db"


def init_db():
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer_name TEXT NOT NULL,
                phone TEXT NOT NULL,
                address TEXT NOT NULL,
                size TEXT NOT NULL,
                items_json TEXT NOT NULL,
                total_qty INTEGER NOT NULL,
                subtotal INTEGER NOT NULL,
                discount INTEGER NOT NULL,
                delivery INTEGER NOT NULL,
                total INTEGER NOT NULL,
                status TEXT NOT NULL DEFAULT 'Pending',
                created_at TEXT NOT NULL
            )
        """)
        conn.commit()


class TCRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def _send_json(self, data, status=200):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self):
        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/admin":
            self.path = "/admin.html"
            return super().do_GET()

        if parsed.path == "/api/orders":
            with sqlite3.connect(DB_PATH) as conn:
                conn.row_factory = sqlite3.Row
                rows = conn.execute("SELECT * FROM orders ORDER BY id DESC").fetchall()
                orders = [dict(r) for r in rows]
            return self._send_json({"orders": orders})

        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/orders":
            try:
                data = self._read_json()
                now = datetime.now().strftime("%Y-%m-%d %I:%M %p")
                with sqlite3.connect(DB_PATH) as conn:
                    cur = conn.execute(
                        """
                        INSERT INTO orders (
                            customer_name, phone, address, size, items_json,
                            total_qty, subtotal, discount, delivery, total, status, created_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)
                        """,
                        (
                            data["customer_name"],
                            data["phone"],
                            data["address"],
                            data["size"],
                            json.dumps(data["items"], ensure_ascii=False),
                            int(data["total_qty"]),
                            int(data["subtotal"]),
                            int(data["discount"]),
                            int(data["delivery"]),
                            int(data["total"]),
                            now,
                        ),
                    )
                    conn.commit()
                    order_id = cur.lastrowid
                return self._send_json({"ok": True, "id": order_id}, status=201)
            except Exception as e:
                return self._send_json({"ok": False, "error": str(e)}, status=400)

        self.send_error(404)

    def do_PATCH(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/orders/"):
            try:
                order_id = int(parsed.path.split("/")[-1])
                data = self._read_json()
                status = data.get("status", "Pending")
                with sqlite3.connect(DB_PATH) as conn:
                    conn.execute("UPDATE orders SET status = ? WHERE id = ?", (status, order_id))
                    conn.commit()
                return self._send_json({"ok": True})
            except Exception as e:
                return self._send_json({"ok": False, "error": str(e)}, status=400)

        self.send_error(404)

    def do_DELETE(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/orders/"):
            try:
                order_id = int(parsed.path.split("/")[-1])
                with sqlite3.connect(DB_PATH) as conn:
                    conn.execute("DELETE FROM orders WHERE id = ?", (order_id,))
                    conn.commit()
                return self._send_json({"ok": True})
            except Exception as e:
                return self._send_json({"ok": False, "error": str(e)}, status=400)

        self.send_error(404)


if __name__ == "__main__":
    init_db()
    server = ThreadingHTTPServer(("0.0.0.0", 8080), TCRequestHandler)
    print("T&C Server running at http://localhost:8080 (Admin: http://localhost:8080/admin)")
    server.serve_forever()
