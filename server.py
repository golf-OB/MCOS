import os
import json
from http.server import HTTPServer, SimpleHTTPRequestHandler
import generate_repo_data

PORT = 8080
DASHBOARD_DIR = os.path.abspath("dashboard")

class CustomHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DASHBOARD_DIR, **kwargs)

    def do_GET(self):
        if self.path == "/api/runtime":
            try:
                generate_repo_data.scan_repository()
                with open(os.path.join(DASHBOARD_DIR, "repo_data.json"), "r", encoding="utf-8") as f:
                    data = json.load(f)
                self._send_json(data.get("runtime", {}))
            except Exception as e:
                self._send_json({"error": str(e)}, status=500)
        else:
            super().do_GET()

    def do_POST(self):
        if self.path == "/api/save":
            content_length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(content_length)
            try:
                data = json.loads(body.decode("utf-8"))
                rel_path = data.get("path")
                new_content = data.get("content")

                if not rel_path or new_content is None:
                    self._send_json({"status": "error", "message": "Dados inválidos"}, status=400)
                    return

                safe_filepath = os.path.abspath(os.path.join(".", rel_path))
                root_dir = os.path.abspath(".")
                if not safe_filepath.startswith(root_dir):
                    self._send_json({"status": "error", "message": "Acesso não autorizado"}, status=403)
                    return

                os.makedirs(os.path.dirname(safe_filepath), exist_ok=True)
                with open(safe_filepath, "w", encoding="utf-8") as f:
                    f.write(new_content)

                generate_repo_data.scan_repository()
                self._send_json({"status": "success", "message": f"Arquivo {rel_path} salvo com sucesso!"})
            except Exception as e:
                self._send_json({"status": "error", "message": str(e)}, status=500)

        elif self.path == "/api/explain":
            content_length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(content_length)
            try:
                data = json.loads(body.decode("utf-8"))
                node_id = data.get("node_id")

                with open(os.path.join(DASHBOARD_DIR, "repo_data.json"), "r", encoding="utf-8") as f:
                    repo_json = json.load(f)

                nodes = repo_json.get("mindmap", {}).get("nodes", [])
                target_node = next((n for n in nodes if n["id"] == node_id or n.get("label") == node_id), None)

                if target_node:
                    self._send_json({"status": "success", "explanation": target_node.get("explanation", {})})
                else:
                    self._send_json({"status": "error", "message": "Nó não encontrado"}, status=404)
            except Exception as e:
                self._send_json({"status": "error", "message": str(e)}, status=500)
        else:
            self.send_error(404, "Endpoint não encontrado")

    def _send_json(self, response_data, status=200):
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.end_headers()
        self.wfile.write(json.dumps(response_data, ensure_ascii=False).encode("utf-8"))

def run():
    print("Iniciando varredura inicial do repositório...")
    generate_repo_data.scan_repository()
    server_address = ("", PORT)
    httpd = HTTPServer(server_address, CustomHandler)
    print(f"Servidor Organismo Cognitivo rodando em http://localhost:{PORT}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor encerrado.")

if __name__ == "__main__":
    run()
