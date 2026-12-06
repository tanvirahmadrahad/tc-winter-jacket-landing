#!/usr/bin/env python3
"""
T&C Trend & Comfort — Landing Page + Admin Panel Backend (SQLite + HTTP Server)
Runs on http://localhost:8080
  - /          -> Landing Page (index.html)
  - /admin     -> Admin Panel (admin.html)
  - /api/orders -> Orders CRUD API
"""

import hashlib
import json
import re
import secrets
import sqlite3
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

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
        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                phone TEXT NOT NULL,
                address TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                verified INTEGER NOT NULL DEFAULT 0,
                verify_token TEXT,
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
        if parsed.path == "/account":
            self.path = "/account.html"
            return super().do_GET()
        if parsed.path == "/api/auth/verify":
            qs = parse_qs(parsed.query)
            token = (qs.get("token") or [""])[0]
            with sqlite3.connect(DB_PATH) as conn:
                cur = conn.execute("UPDATE users SET verified = 1, verify_token = NULL WHERE verify_token = ?", (token,))
                conn.commit()
                ok = cur.rowcount > 0
            self.send_response(302)
            self.send_header("Location", "/account?verified=1" if ok else "/account?verified=0")
            self.end_headers()
            return

        if parsed.path == "/api/orders":
            with sqlite3.connect(DB_PATH) as conn:
                conn.row_factory = sqlite3.Row
                rows = conn.execute("SELECT * FROM orders ORDER BY id DESC").fetchall()
                orders = [dict(r) for r in rows]
            return self._send_json({"orders": orders})

        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/auth/register":
            try:
                data = self._read_json()
                name = data.get("name", "").strip()
                email = data.get("email", "").strip().lower()
                phone = data.get("phone", "").strip()
                address = data.get("address", "").strip()
                password = data.get("password", "")

                if not email.endswith("@gmail.com"):
                    return self._send_json({"ok": False, "error": "শুধুমাত্র @gmail.com ইমেইল ব্যবহার করা যাবে।"}, 400)
                if not re.match(r"^01\d{9}$", phone):
                    return self._send_json({"ok": False, "error": "মোবাইল নম্বর অবশ্যই 01 দিয়ে শুরু এবং ১১ ডিজিটের হতে হবে।"}, 400)
                if not address or not re.match(r"^[a-zA-Z0-9\u0980-\u09FF\s,\-/]+$", address):
                    return self._send_json({"ok": False, "error": "ঠিকানায় + , . বা কোনো স্পেশাল চিহ্ন ব্যবহার করা যাবে না।"}, 400)
                if len(password) < 6:
                    return self._send_json({"ok": False, "error": "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।"}, 400)

                token = secrets.token_urlsafe(24)
                pw_hash = hashlib.sha256(password.encode()).hexdigest()
                now = datetime.now().strftime("%Y-%m-%d %I:%M %p")
                with sqlite3.connect(DB_PATH) as conn:
                    conn.execute(
                        "INSERT INTO users (name, email, phone, address, password_hash, verified, verify_token, created_at) VALUES (?, ?, ?, ?, ?, 0, ?, ?)",
                        (name, email, phone, address, pw_hash, token, now),
                    )
                    conn.commit()
                verify_url = f"http://localhost:8080/api/auth/verify?token={token}"
                return self._send_json({"ok": True, "verify_url": verify_url, "message": "অ্যাকাউন্ট তৈরি হয়েছে! ইমেইল ভেরিফাই করে লগইন করুন।"}, 201)
            except sqlite3.IntegrityError:
                return self._send_json({"ok": False, "error": "এই @gmail.com দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে।"}, 400)
            except Exception as e:
                return self._send_json({"ok": False, "error": str(e)}, 400)

        if parsed.path == "/api/auth/resend":
            data = self._read_json()
            email = data.get("email", "").strip().lower()
            token = secrets.token_urlsafe(24)
            with sqlite3.connect(DB_PATH) as conn:
                cur = conn.execute("UPDATE users SET verify_token = ? WHERE email = ? AND verified = 0", (token, email))
                conn.commit()
                if cur.rowcount == 0:
                    return self._send_json({"ok": False, "error": "অ্যাকাউন্ট পাওয়া যায়নি অথবা ইতিমধ্যে ভেরিফাইড।"}, 400)
            return self._send_json({"ok": True, "verify_url": f"http://localhost:8080/api/auth/verify?token={token}"})

        if parsed.path == "/api/auth/login":
            data = self._read_json()
            email = data.get("email", "").strip().lower()
            pw_hash = hashlib.sha256(data.get("password", "").encode()).hexdigest()
            with sqlite3.connect(DB_PATH) as conn:
                conn.row_factory = sqlite3.Row
                user = conn.execute("SELECT * FROM users WHERE email = ? AND password_hash = ?", (email, pw_hash)).fetchone()
                if not user:
                    return self._send_json({"ok": False, "error": "ইমেইল বা পাসওয়ার্ড ভুল।"}, 401)
                if user["verified"] == 0:
                    return self._send_json({"ok": False, "unverified": True, "error": "অ্যাকাউন্ট এখনো ভেরিফাই করা হয়নি! ভেরিফাই করে লগইন করুন।"}, 403)
                return self._send_json({"ok": True, "user": {"name": user["name"], "email": user["email"], "phone": user["phone"], "address": user["address"]}})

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
