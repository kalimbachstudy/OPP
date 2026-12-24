from functools import wraps
from flask import Blueprint, jsonify, request, session
from database import get_db
import random
import string

def transliterate(text):
    trans_dict = {
        'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e',
        'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
        'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
        'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch',
        'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya'
    }
    return "".join(trans_dict.get(char.lower(), char) for char in text)

def generate_password(length=8):
    chars = string.ascii_letters + string.digits
    return ''.join(random.choice(chars) for _ in range(length))

def role_required(*roles):
    def decorator(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            user_role = session.get("role")
            if user_role not in roles:
                return jsonify({"error": "Доступ запрещён"}), 403
            return f(*args, **kwargs)
        return wrapper
    return decorator

bp = Blueprint('common', __name__)

def get_current_user_id():
    return session.get("user_id", 1)

# вход
@bp.route("/auth/login", methods=["POST"])
def login():
    data = request.json
    login_val = data.get("login")
    password_val = data.get("password")

    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT u.user_id, u.user_name, r.role_name 
        FROM user_auth ua
        JOIN users u ON ua.user_id = u.user_id
        LEFT JOIN user_role r ON u.role_id = r.role_id
        WHERE ua.user_login = %s AND ua.user_password = %s
    """, (login_val, password_val))
    user = cur.fetchone()
    cur.close(); conn.close()

    if user:
        role_map = {
            "администратор": "admin",
            "разработчик": "developer",
            "тестировщик": "tester",
        }
        role = role_map.get(user["role_name"], "admin")
        session["user_id"] = user["user_id"]
        session["role"] = role
        return jsonify({"status": "ok", "role": role})
    return jsonify({"error": "Неверный логин или пароль"}), 401

# ПО — чтение (доступно всем залогиненным)
@bp.route("/software", methods=["GET"])
def get_all_software():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT s.*, po.owner_name 
        FROM software s
        LEFT JOIN product_owner po ON s.product_owner_id = po.product_owner_id
        ORDER BY s.software_id DESC
    """)
    res = cur.fetchall()
    cur.close(); conn.close()
    return jsonify(res)

@bp.route("/software/<int:sw_id>", methods=["GET"])
def get_software_by_id(sw_id):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT s.*, po.owner_name 
        FROM software s
        LEFT JOIN product_owner po ON s.product_owner_id = po.product_owner_id
        WHERE s.software_id = %s
    """, (sw_id,))
    sw = cur.fetchone()
    cur.close(); conn.close()
    if sw:
        return jsonify(sw)
    return jsonify({"error": "ПО не найдено"}), 404

# тикеты
@bp.route("/tickets", methods=["GET"])
def get_tickets():
    sw_id = request.args.get("software_id")
    conn = get_db()
    cur = conn.cursor()
    if sw_id:
        cur.execute("SELECT * FROM ticket WHERE software_id = %s ORDER BY ticket_id DESC", (sw_id,))
    else:
        cur.execute("SELECT * FROM ticket ORDER BY ticket_id DESC")
    tickets = cur.fetchall()
    cur.close(); conn.close()
    return jsonify(tickets)

@bp.route("/tickets/<int:ticket_id>", methods=["GET"])
def get_ticket_by_id(ticket_id):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT t.*, s.software_name 
        FROM ticket t
        LEFT JOIN software s ON t.software_id = s.software_id
        WHERE t.ticket_id = %s
    """, (ticket_id,))
    ticket = cur.fetchone()
    cur.close(); conn.close()

    if ticket:
        return jsonify(ticket)
    return jsonify({"error": "Тикет не найден"}), 404

@bp.route("/tickets", methods=["POST"])
@role_required("admin", "tester")
def create_ticket():
    data = request.json
    name = data.get("name")
    desc = data.get("description", "")
    steps = data.get("steps", "")
    priority_str = data.get("priority", "medium")
    sw_id = data.get("software_id", 1)

    priority_map = {"low": 1, "medium": 2, "high": 3, "critical": 4}
    priority = priority_map.get(priority_str, 2)
    user_id = get_current_user_id()

    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("""
            INSERT INTO ticket (ticket_name, ticket_description, playback_steps, ticket_priority, ticket_status, software_id)
            VALUES (%s, %s, %s, %s, 'активен', %s)
        """, (name, desc, steps, priority, sw_id))
        ticket_id = cur.lastrowid

        cur.execute("""
            INSERT INTO ticket_changes (ticket_id, type_id, content_of_change, author_of_change)
            VALUES (%s, 1, 'Создание тикета', %s)
        """, (ticket_id, user_id))
        change_id = cur.lastrowid

        cur.execute("SELECT tester_id as uid FROM software_tester WHERE software_id = %s UNION SELECT dev_id FROM software_dev WHERE software_id = %s", (sw_id, sw_id))
        recipients = cur.fetchall()

        for r in recipients:
            if r["uid"] != user_id:
                cur.execute("""
                    INSERT INTO notification_history (ticket_changes_id, recipient_id, event_type_id, channel, subject_, message_, link_url)
                    VALUES (%s, %s, 1, 'in_app', 'Новый тикет', %s, '/admin/ticket_admin.html?id=%s')
                """, (change_id, r["uid"], f"Создан новый тикет: {name}", ticket_id))

        conn.commit()
        return jsonify({"status": "ok", "ticket_id": ticket_id}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cur.close(); conn.close()

# уведомления
@bp.route("/notifications", methods=["GET"])
def get_notifications():
    user_id = get_current_user_id()
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT n.notification_id, n.subject_, n.message_, n.is_read, n.link_url, net.title as event_title
        FROM notification_history n
        JOIN notification_event_type net ON n.event_type_id = net.event_type_id
        WHERE n.recipient_id = %s
        ORDER BY n.notification_id DESC
    """, (user_id,))
    notifs = cur.fetchall()
    cur.close(); conn.close()
    return jsonify(notifs)

@bp.route("/notifications/<int:notif_id>/read", methods=["PATCH"])
def read_notification(notif_id):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("UPDATE notification_history SET is_read = 1, read_at = CURRENT_TIMESTAMP WHERE notification_id = %s", (notif_id,))
    conn.commit()
    cur.close(); conn.close()
    return jsonify({"status": "ok"})

@bp.route("/notifications/read-all", methods=["POST"])
def read_all_notifications():
    user_id = get_current_user_id()
    conn = get_db()
    cur = conn.cursor()
    cur.execute("UPDATE notification_history SET is_read = 1, read_at = CURRENT_TIMESTAMP WHERE recipient_id = %s AND is_read = 0", (user_id,))
    conn.commit()
    cur.close(); conn.close()
    return jsonify({"status": "ok"})

# пользователи — чтение
@bp.route("/users", methods=["GET"])
def get_users():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT u.user_id, u.user_name, u.user_surname, u.user_patronymic, r.role_name
        FROM users u LEFT JOIN user_role r ON u.role_id = r.role_id
        ORDER BY u.user_surname
    """)
    users = cur.fetchall()
    res = []
    for u in users:
        fio = f"{u['user_surname']} {u['user_name']} {u['user_patronymic'] or ''}".strip()
        res.append({"user_id": u["user_id"], "full_name": fio, "role": u["role_name"]})
    cur.close(); conn.close()
    return jsonify(res)

@bp.route("/users/<int:user_id>", methods=["GET"])
def get_user_by_id(user_id):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT u.user_id, u.user_name, u.user_surname, u.user_patronymic, u.sex, u.email, r.role_name 
        FROM users u
        LEFT JOIN user_role r ON u.role_id = r.role_id
        WHERE u.user_id = %s
    """, (user_id,))
    user = cur.fetchone()
    cur.close(); conn.close()

    if user:
        return jsonify(user)
    return jsonify({"error": "Пользователь не найден"}), 404

# профиль
@bp.route("/profile", methods=["GET"])
def get_my_profile():
    user_id = get_current_user_id()
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT u.user_id, u.user_name, u.user_surname, u.user_patronymic, u.sex, u.email, r.role_name 
        FROM users u
        LEFT JOIN user_role r ON u.role_id = r.role_id
        WHERE u.user_id = %s
    """, (user_id,))
    user = cur.fetchone()
    cur.close(); conn.close()

    if user:
        return jsonify(user)
    return jsonify({"error": "Пользователь не найден"}), 404

@bp.route("/profile", methods=["PUT"])
def update_my_profile():
    user_id = get_current_user_id()
    data = request.json

    full_name = data.get("full_name", "").strip()
    sex = data.get("sex")
    email = data.get("email", "")

    parts = full_name.split()
    surname = parts[0] if len(parts) > 0 else ""
    name = parts[1] if len(parts) > 1 else ""
    patronymic = parts[2] if len(parts) > 2 else None

    sex_db = "мужской" if sex == "male" else ("женский" if sex == "female" else None)

    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("""
            UPDATE users 
            SET user_surname = %s, user_name = %s, user_patronymic = %s, sex = %s, email = %s
            WHERE user_id = %s
        """, (surname, name, patronymic, sex_db, email, user_id))
        conn.commit()
        return jsonify({"status": "ok"})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cur.close(); conn.close()