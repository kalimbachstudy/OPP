from flask import Blueprint, jsonify, request, session
from database import get_db
from .common import role_required, get_current_user_id

bp = Blueprint('tester', __name__)

# вспомогательная функция: разослать уведомления по изменению тикета
def _notify_ticket_change(cur, ticket_id, change_id, author_id, event_code, subject, message):
    # получатели: тестеры и разработчики ПО + закреплённые за тикетом
    cur.execute("""
        SELECT tester_id AS uid FROM tester_ticket WHERE ticket_id = %s
        UNION
        SELECT dev_id AS uid FROM dev_ticket WHERE ticket_id = %s
        UNION
        SELECT st.tester_id AS uid FROM software_tester st
            JOIN ticket t ON t.software_id = st.software_id WHERE t.ticket_id = %s
        UNION
        SELECT sd.dev_id AS uid FROM software_dev sd
            JOIN ticket t ON t.software_id = sd.software_id WHERE t.ticket_id = %s
    """, (ticket_id, ticket_id, ticket_id, ticket_id))
    recipients = cur.fetchall()

    cur.execute("SELECT event_type_id FROM notification_event_type WHERE code = %s", (event_code,))
    et = cur.fetchone()
    event_type_id = et["event_type_id"] if et else None
    if not event_type_id:
        return

    link_url = f"/ticket_edited.html?id={ticket_id}"
    for r in recipients:
        if r["uid"] == author_id:
            continue
        cur.execute("""
            INSERT INTO notification_history
                (ticket_changes_id, recipient_id, event_type_id, channel, subject_, message_, link_url)
            VALUES (%s, %s, %s, 'in_app', %s, %s, %s)
        """, (change_id, r["uid"], event_type_id, subject, message, link_url))


# Сохранить изменения тикета
@bp.route("/tickets/<int:ticket_id>", methods=["PUT"])
@role_required("tester", "admin")
def update_ticket(ticket_id):
    data = request.json
    name = data.get("name")
    desc = data.get("description", "")
    steps = data.get("steps", "")
    priority_str = data.get("priority")
    links = data.get("links", "")

    priority_map = {"low": 1, "medium": 2, "high": 3, "critical": 4}
    priority = priority_map.get(priority_str) if priority_str else None

    user_id = get_current_user_id()
    conn = get_db()
    cur = conn.cursor()
    try:
        # текущие значения — чтобы записать «было → стало»
        cur.execute("SELECT * FROM ticket WHERE ticket_id = %s", (ticket_id,))
        old = cur.fetchone()
        if not old:
            return jsonify({"error": "Тикет не найден"}), 404

        cur.execute("""
            UPDATE ticket
            SET ticket_name = %s,
                ticket_description = %s,
                playback_steps = %s,
                ticket_priority = COALESCE(%s, ticket_priority),
                attachments = %s
            WHERE ticket_id = %s
        """, (name, desc, steps, priority, links, ticket_id))

        # история изменений
        changed = []
        if name != old["ticket_name"]:
            changed.append(f"название: «{old['ticket_name']}» → «{name}»")
        if desc != old["ticket_description"]:
            changed.append("описание")
        if steps != old["playback_steps"]:
            changed.append("шаги воспроизведения")
        if priority is not None and priority != old["ticket_priority"]:
            changed.append(f"приоритет: {old['ticket_priority']} → {priority}")
        if links != (old["attachments"] or ""):
            changed.append("вложения/ссылки")

        if not changed:
            conn.commit()
            return jsonify({"status": "ok", "changed": False})

        content = "Изменено: " + ", ".join(changed)
        cur.execute("""
            INSERT INTO ticket_changes (ticket_id, type_id, content_of_change, author_of_change)
            VALUES (%s, 4, %s, %s)
        """, (ticket_id, content, user_id))
        change_id = cur.lastrowid

        # уведомления
        event_code = "ticket_priority_changed" if (priority is not None and priority != old["ticket_priority"]) else "ticket_updated"
        subject = "Изменение тикета" if event_code == "ticket_updated" else "Смена приоритета"
        message = f"Тикет «{name}» изменён: {content}"
        _notify_ticket_change(cur, ticket_id, change_id, user_id, event_code, subject, message)

        conn.commit()
        return jsonify({"status": "ok", "changed": True, "ticket_changes_id": change_id})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cur.close(); conn.close()


# Закрыть тикет (смена статуса)
@bp.route("/tickets/<int:ticket_id>/status", methods=["PATCH"])
@role_required("tester", "admin")
def change_ticket_status(ticket_id):
    data = request.json
    new_status = data.get("status")
    if new_status not in ("активен", "закрыт", "на рассмотрении"):
        return jsonify({"error": "Недопустимый статус"}), 400

    user_id = get_current_user_id()
    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("SELECT ticket_status, ticket_name FROM ticket WHERE ticket_id = %s", (ticket_id,))
        old = cur.fetchone()
        if not old:
            return jsonify({"error": "Тикет не найден"}), 404
        if old["ticket_status"] == new_status:
            return jsonify({"status": "ok", "changed": False})

        cur.execute("UPDATE ticket SET ticket_status = %s WHERE ticket_id = %s", (new_status, ticket_id))

        content = f"Статус: «{old['ticket_status']}» → «{new_status}»"
        cur.execute("""
            INSERT INTO ticket_changes (ticket_id, type_id, content_of_change, author_of_change)
            VALUES (%s, 2, %s, %s)
        """, (ticket_id, content, user_id))
        change_id = cur.lastrowid

        message = f"Тикет «{old['ticket_name']}»: {content}"
        _notify_ticket_change(cur, ticket_id, change_id, user_id, "ticket_status_changed", "Смена статуса тикета", message)

        conn.commit()
        return jsonify({"status": "ok", "changed": True})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        cur.close(); conn.close()


# История изменений тикета (кнопка «Статусы изменений» / «Статусы исправлений» — история)
@bp.route("/tickets/<int:ticket_id>/changes", methods=["GET"])
def get_ticket_changes(ticket_id):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT tc.ticket_changes_id, tc.type_id, tot.type_name,
               tc.content_of_change,
               CONCAT_WS(' ', u.user_surname, u.user_name, u.user_patronymic) AS author
        FROM ticket_changes tc
        LEFT JOIN type_of_change tot ON tc.type_id = tot.type_id
        LEFT JOIN users u ON tc.author_of_change = u.user_id
        WHERE tc.ticket_id = %s
        ORDER BY tc.ticket_changes_id DESC
    """, (ticket_id,))
    rows = cur.fetchall()
    cur.close(); conn.close()
    return jsonify(rows)