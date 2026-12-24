import os
from flask import Flask, send_from_directory
from flask_cors import CORS
from routes import common, admin, tester, developer

app = Flask(__name__)
app.secret_key = "super_secret_key_for_lab"
CORS(app, supports_credentials=True)

app.register_blueprint(common.bp, url_prefix='/api')
app.register_blueprint(admin.bp, url_prefix='/api')
app.register_blueprint(tester.bp, url_prefix='/api')
app.register_blueprint(developer.bp, url_prefix='/api')

FRONT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "фронт"))
MAIN_PAGE = "welcome_page.html"

@app.route("/")
def index():
    return send_from_directory(FRONT_DIR, MAIN_PAGE)

@app.route("/<path:path>")
def static_files(path):
    return send_from_directory(FRONT_DIR, path)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)