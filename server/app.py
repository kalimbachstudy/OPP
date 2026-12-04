import os
from flask import Flask, send_from_directory

app = Flask(__name__)

FRONT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "фронт"))

MAIN_PAGE = "home_admin.html"

@app.route("/")
def index():
    return send_from_directory(FRONT_DIR, MAIN_PAGE)

@app.route("/<path:path>")
def static_files(path):
    return send_from_directory(FRONT_DIR, path)

if __name__ == "__main__":
    print(f"Раздаю файлы из: {FRONT_DIR}")
    print(f"Главная страница: {FRONT_DIR}/{MAIN_PAGE}")
    app.run(host="0.0.0.0", port=5000, debug=True)