from flask import Blueprint, jsonify, request
from database import get_db
from .common import role_required, get_current_user_id

bp = Blueprint('developer', __name__)


def _notify(cur, recipients, author_id, event_code, subject, message, link_url):
    cur.execute("SELECT event_type_id FROM notification_event_type WHERE code = %s", (event_code,))
    et = cur.fetchone()
    if not et:
        return
    event_type_id = et["event_type_id"]

    for r in recipients:
        uid = r["uid"]
        if uid == author_id:
            continue
        cur.execute("""
            INSERT INTO notification_history
                (ticket_changes_id, recipient_id, event_type_id, channel, subject_, message_, link_url)
            VALUES (%s, %s, %s, 'in_app', %s, %s, %s)
        """, (r["change_id"], uid, event_type_id, subject, message, link_url))


# Создать правку (разработчик)
@bp.route("/tickets/<int:ticket_id>/revisions", methods=["POST"])
@role_required("developer")
def create_revision(ticket_id):
    data = request.json
    title = data.get("title", "")
    description = data.get("description", "")
    fix_description = data.get("fix_description", "")
    release_version = data.get("release_version", "")
    attachments = data.get("attachments", "")

    user_id = get_current_user_id()
    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("SELECT ticket_name FROM ticket WHERE ticket_id = %s", (ticket_id,))
        ticket = cur.fetchone()
        if not ticket:
            return jsonify({"error": "Тикет не найден"}), 404

        cur.execute("""
            INSERT INTO revision
                (ticket_id, dev_id, revision_title, revision_description, fix_description, release_version, attachments, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, 'на проверке')
        """, (ticket_id, user_id, title, description, fix_description, release_version, attachments))
        revision_id = cur.lastrowid

        # запись в историю изменений тикета
        content = f"Отправлена правка на проверку: {title or ('Правка #' + str(revision_id))}"
        cur.execute("""
            INSERT INTO ticket_changes (ticket_id, type_id, content_of_change, author_of_change)
            VALUES (%s, 5, %s, %s)
        """, (ticket_id, content, user_id))
        change_id = cur.lastrowid

        # уведомить тестеров и админов ПО
        cur.execute("""
            SELECT st.tester_id AS uid FROM software_tester st
                JOIN ticket t ON t.software_id = st.software_id WHERE t.ticket_id = %s
            UNION
            SELECT tt.tester_id AS uid FROM tester_ticket tt WHERE tt.ticket_id = %s
        """, (ticket_id, ticket_id))
        recipients = [{"uid": r["uid"], "change_id": change_id} for r in cur.fetchall()]

        _notify(
            cur, recipients, user_id,
            "comment_added",  # ближайший по смыслу тип, пока нет отдельного для правок
            "Правка на проверке",
            f"Разработчик отправил правку к тикету «{ticket['ticket_name']}»",
            f"/revision.html?id={revision_id}"
        )

        conn.commit()
        return jsonify({"status": "ok", "revision_id": revision_id}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cur.close(); conn.close()


# Список правок по тикету
@bp.route("/tickets/<int:ticket_id>/revisions", methods=["GET"])
def get_ticket_revisions(ticket_id):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT r.revision_id, r.ticket_id, r.dev_id, r.revision_title, r.status,
               r.release_version,
               CONCAT_WS(' ', u.user_surname, u.user_name, u.user_patronymic) AS author
        FROM revision r
        LEFT JOIN users u ON r.dev_id = u.user_id
        WHERE r.ticket_id = %s
        ORDER BY r.revision_id DESC
    """, (ticket_id,))
    rows = cur.fetchall()
    cur.close(); conn.close()
    return jsonify(rows)


# Одна правка (для revision.html)
@bp.route("/revisions/<int:revision_id>", methods=["GET"])
def get_revision(revision_id):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT r.*,
               CONCAT_WS(' ', u.user_surname, u.user_name, u.user_patronymic) AS author,
               t.ticket_name, t.ticket_id
        FROM revision r
        LEFT JOIN users u ON r.dev_id = u.user_id
        LEFT JOIN ticket t ON r.ticket_id = t.ticket_id
        WHERE r.revision_id = %s
    """, (revision_id,))
    rev = cur.fetchone()
    cur.close(); conn.close()
    if rev:
        return jsonify(rev)
    return jsonify({"error": "Правка не найдена"}), 404


# Принять/отклонить правку (тестер/админ)
@bp.route("/revisions/<int:revision_id>/status", methods=["PATCH"])
@role_required("tester", "admin")
def change_revision_status(revision_id):
    data = request.json
    new_status = data.get("status")
    if new_status not in ("на проверке", "принято", "отклонено"):
        return jsonify({"error": "Недопустимый статус"}), 400

    user_id = get_current_user_id()
    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("""
            SELECT r.status, r.ticket_id, r.dev_id, r.revision_title, t.ticket_name
            FROM revision r
            JOIN ticket t ON r.ticket_id = t.ticket_id
            WHERE r.revision_id = %s
        """, (revision_id,))
        rev = cur.fetchone()
        if not rev:
            return jsonify({"error": "Правка не найдена"}), 404
        if rev["status"] == new_status:
            return jsonify({"status": "ok", "changed": False})

        cur.execute("UPDATE revision SET status = %s WHERE revision_id = %s", (new_status, revision_id))

        # история тикета
        content = f"Правка «{rev['revision_title'] or ('#' + str(revision_id))}»: статус «{rev['status']}» → «{new_status}»"
        cur.execute("""
            INSERT INTO ticket_changes (ticket_id, type_id, content_of_change, author_of_change)
            VALUES (%s, 2, %s, %s)
        """, (rev["ticket_id"], content, user_id))
        change_id = cur.lastrowid

        # уведомить разработчика
        recipients = [{"uid": rev["dev_id"], "change_id": change_id}]
        _notify(
            cur, recipients, user_id,
            "ticket_status_changed",
            "Статус правки изменён",
            f"Правка к тикету «{rev['ticket_name']}»: {new_status}",
            f"/ticket_edited.html?id={rev['ticket_id']}"
        )

        conn.commit()
        return jsonify({"status": "ok", "changed": True})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cur.close(); conn.close()