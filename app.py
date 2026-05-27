import json
import os
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

# Ruta del archivo donde se persisten los temas
THEMES_FILE = os.path.join(os.path.dirname(__file__), "data", "themes.json")

# Tema por defecto
DEFAULT_THEME = {
    "name": "Oscuro (default)",
    "vars": {
        "--bg":       "#0a0a0f",
        "--surface":  "#111118",
        "--border":   "#1e1e2e",
        "--border-hi":"#2e2e4e",
        "--text":     "#e8e8f0",
        "--muted":    "#5a5a7a",
        "--accent":   "#7c6af0",
        "--accent-2": "#f06a9c",
        "--accent-3": "#6af0c8",
        "--accent-4": "#F0C46A",
    }
}

def load_data():
    """Carga themes.json o devuelve la estructura vacía."""
    if os.path.exists(THEMES_FILE):
        try:
            with open(THEMES_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except (json.JSONDecodeError, IOError):
            pass
    return {"active": DEFAULT_THEME["vars"], "library": []}


def save_data(data):
    """Persiste el estado en themes.json."""
    os.makedirs(os.path.dirname(THEMES_FILE), exist_ok=True)
    with open(THEMES_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


@app.route("/")
def index():
    data = load_data()
    return render_template("index.html", active_theme=json.dumps(data["active"]))


# ── API ─────────────────────────────────────────────────────────

@app.route("/api/theme/active", methods=["GET"])
def get_active():
    data = load_data()
    return jsonify(data["active"])


@app.route("/api/theme/active", methods=["POST"])
def set_active():
    body = request.get_json(force=True)
    vars_ = body.get("vars", {})
    data = load_data()
    data["active"] = vars_
    save_data(data)
    return jsonify({"ok": True, "active": vars_})


@app.route("/api/theme/library", methods=["GET"])
def get_library():
    data = load_data()
    return jsonify(data.get("library", []))


@app.route("/api/theme/library", methods=["POST"])
def save_to_library():
    body = request.get_json(force=True)
    name = body.get("name", "Sin nombre")
    vars_ = body.get("vars", {})
    data = load_data()
    # Evitar duplicados por nombre
    data["library"] = [t for t in data.get("library", []) if t["name"] != name]
    data["library"].append({"name": name, "vars": vars_})
    save_data(data)
    return jsonify({"ok": True})


@app.route("/api/theme/library/<path:name>", methods=["DELETE"])
def delete_from_library(name):
    data = load_data()
    data["library"] = [t for t in data.get("library", []) if t["name"] != name]
    save_data(data)
    return jsonify({"ok": True})


@app.route("/api/theme/reset", methods=["POST"])
def reset_theme():
    data = load_data()
    data["active"] = DEFAULT_THEME["vars"]
    save_data(data)
    return jsonify({"ok": True, "active": DEFAULT_THEME["vars"]})


if __name__ == "__main__":
    app.run(debug=True)
