import http.client, json, os, sys, tempfile, threading, unittest
os.environ["DB_PATH"] = os.path.join(tempfile.mkdtemp(), "test.db")
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))
import server

class Client:
    def __init__(self, port): self.port, self.cookie = port, ""
    def call(self, method, path, body=None):
        c = http.client.HTTPConnection("127.0.0.1", self.port)
        headers = {"Cookie": self.cookie, "Content-Type": "application/json"}
        c.request(method, path, json.dumps(body) if body is not None else None, headers)
        r = c.getresponse(); data = r.read()
        if r.getheader("Set-Cookie"): self.cookie = r.getheader("Set-Cookie").split(";")[0]
        c.close()
        return r.status, (json.loads(data) if path.startswith("/api") else data)

class ApiTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        server.Handler.log_message = lambda *a: None
        cls.srv = server.make_server("127.0.0.1", 0)
        threading.Thread(target=cls.srv.serve_forever, daemon=True).start()
    @classmethod
    def tearDownClass(cls): cls.srv.shutdown(); cls.srv.server_close()

    def test_flow_and_isolation(self):
        port = self.srv.server_address[1]
        a, b = Client(port), Client(port)
        self.assertEqual(a.call("GET", "/api/children")[0], 401)
        self.assertEqual(a.call("POST", "/api/register", {"email": "a@x.com", "password": "password1"})[0], 200)
        status, kid = a.call("POST", "/api/children", {"name": "Anu"})
        self.assertEqual(status, 201)
        self.assertEqual(a.call("POST", "/api/children", {"name": "Two"})[0], 403)
        sync = {"day": "2026-12-04", "stars": 2, "seconds": 30, "attempts": [{"game": "count", "ok": True, "lv": 1, "run": 1}]}
        self.assertEqual(a.call("POST", f"/api/children/{kid['id']}/sync", sync)[0], 200)
        got = a.call("GET", "/api/children?day=2026-12-04")[1]["children"][0]
        self.assertEqual((got["stars"], got["secs"], got["skills"]["count"]["ok"]), (2, 30, 1))
        b.call("POST", "/api/register", {"email": "b@x.com", "password": "password2"})
        self.assertEqual(b.call("POST", f"/api/children/{kid['id']}/sync", sync)[0], 404)
        self.assertEqual(a.call("DELETE", f"/api/children/{kid['id']}", {})[0], 403)
        self.assertEqual(a.call("POST", "/api/unlock", {"password": "wrongpass"})[0], 401)
        self.assertEqual(a.call("POST", "/api/unlock", {"password": "password1"})[0], 200)
        self.assertEqual(a.call("DELETE", f"/api/children/{kid['id']}", {})[0], 200)
        a.call("POST", "/api/logout", {})
        self.assertEqual(a.call("GET", "/api/children")[0], 401)

    def test_static_is_confined(self):
        c = Client(self.srv.server_address[1])
        self.assertEqual(c.call("GET", "/")[0], 200)
        for p in ("/../backend/server.py", "/%2e%2e/database/schema.sql"):
            c2 = http.client.HTTPConnection("127.0.0.1", c.port); c2.request("GET", p)
            self.assertEqual(c2.getresponse().status, 404); c2.close()

if __name__ == "__main__":
    unittest.main()
