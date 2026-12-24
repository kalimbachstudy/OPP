from flask import Blueprint, jsonify, request
from database import get_db
from .common import role_required, transliterate, generate_password

bp = Blueprint('admin', __name__)

@bp.route("/software", methods=["POST"])
@role_required("admin")
def create_software():
    data = request.json
    name = data.get("name")
    desc = data.get("description", "")
    owner_name = data.get("owner", "").strip()
    repo_link = data.get("repository", "")
    ts_link = data.get("technical_task", "")
    users_text = data.get("developers", "")

    conn = get_db()
    cur = conn.cursor()
    try:
        owner_id = None
        if owner_name:
            cur.execute("""
                INSERT INTO product_owner (owner_name) VALUES (%s)
                ON DUPLICATE KEY UPDATE owner_name = VALUES(owner_name)
            """, (owner_name,))
            cur.execute("SELECT product_owner_id FROM product_owner WHERE owner_name = %s", (owner_name,))
            owner_id = cur.fetchone()["product_owner_id"]

        cur.execute("""
            INSERT INTO software (software_name, software_description, product_owner_id, repository_link, ts_link)
            VALUES (%s, %s, %s, %s, %s)
        """, (name, desc, owner_id, repo_link, ts_link))
        software_id = cur.lastrowid

        if users_text:
            names = [n.strip() for n in users_text.replace('\n', ',').split(',') if n.strip()]
            for full_name in names:
                parts = full_name.split()
                if len(parts) >= 2:
                    surname, name_part = parts[0], parts[1]
                    cur.execute("SELECT user_id, role_id FROM users WHERE user_surname LIKE %s AND user_name LIKE %s", (surname, name_part))
                    user = cur.fetchone()
                    if user:
                        uid = user["user_id"]
                        if user["role_id"] == 1:
                            cur.execute("INSERT IGNORE INTO software_tester (software_id, tester_id) VALUES (%s, %s)", (software_id, uid))
                        elif user["role_id"] == 2:
                            cur.execute("INSERT IGNORE INTO software_dev (software_id, dev_id) VALUES (%s, %s)", (software_id, uid))

        conn.commit()
        return jsonify({"status": "ok", "software_id": software_id}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cur.close(); conn.close()

@bp.route("/software/<int:sw_id>", methods=["PUT"])
@role_required("admin")
def update_software(sw_id):
    data = request.json
    name = data.get("name")
    desc = data.get("description", "")
    owner_name = data.get("owner", "").strip()
    repo_link = data.get("repository", "")
    ts_link = data.get("technical_task", "")

    conn = get_db()
    cur = conn.cursor()
    try:
        owner_id = None
        if owner_name:
            cur.execute("""
                INSERT INTO product_owner (owner_name) VALUES (%s)
                ON DUPLICATE KEY UPDATE owner_name = VALUES(owner_name)
            """, (owner_name,))
            cur.execute("SELECT product_owner_id FROM product_owner WHERE owner_name = %s", (owner_name,))
            owner_id = cur.fetchone()["product_owner_id"]

        cur.execute("""
            UPDATE software 
            SET software_name = %s, software_description = %s, product_owner_id = %s, repository_link = %s, ts_link = %s
            WHERE software_id = %s
        """, (name, desc, owner_id, repo_link, ts_link, sw_id))

        conn.commit()
        return jsonify({"status": "ok"})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cur.close(); conn.close()

@bp.route("/software/<int:sw_id>", methods=["DELETE"])
@role_required("admin")
def delete_software(sw_id):
    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("DELETE FROM software_tester WHERE software_id = %s", (sw_id,))
        cur.execute("DELETE FROM software_dev WHERE software_id = %s", (sw_id,))
        cur.execute("DELETE FROM software WHERE software_id = %s", (sw_id,))
        conn.commit()
        return jsonify({"status": "ok"})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cur.close(); conn.close()

@bp.route("/users", methods=["POST"])
@role_required("admin")
def create_new_user():
    data = request.json
    name = data.get("name", "").strip()
    surname = data.get("surname", "").strip()
    patronymic = data.get("patronymic", "").strip()
    role_id = data.get("role_id")
    sex = data.get("sex")
    email = data.get("email", "")

    if not name or not surname or not role_id:
        return jsonify({"error": "Заполните обязательные поля"}), 400

    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("""
            INSERT INTO users (user_name, user_surname, user_patronymic, role_id, sex, email) 
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (name, surname, patronymic, role_id, sex, email))
        user_id = cur.lastrowid

        login_base = f"{transliterate(surname)}_{transliterate(name)}"
        login = f"{login_base}_{user_id}".lower().replace(" ", "")

        password = generate_password(8)

        cur.execute("""
            INSERT INTO user_auth (user_id, user_login, user_password) 
            VALUES (%s, %s, %s)
        """, (user_id, login, password))

        conn.commit()

        return jsonify({
            "status": "ok", 
            "user_id": user_id,
            "login": login,
            "password": password
        }), 201

    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cur.close(); conn.close()