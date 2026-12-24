document.addEventListener("DOMContentLoaded", async function () {
    const trigger = document.getElementById("notification-trigger");
    if (!trigger) return;

    const panelHTML = `
        <div class="notification-panel" id="notification-panel">
            <div class="notification-header">
                <div class="notification-title">
                    <h2>Уведомления</h2>
                    <span class="notification-total">0 новых</span>
                </div>
                <button class="mark-all-read" id="mark-all-read">Отметить все прочитанными</button>
                <button class="delete-selected" id="delete-selected" disabled>
                    <i data-lucide="trash-2"></i> Удалить выбранные
                </button>
            </div>
            <div class="notification-list" id="notification-list"></div>
        </div>
    `;
    document.body.insertAdjacentHTML("beforeend", panelHTML);

    const panel = document.getElementById("notification-panel");
    const list = document.getElementById("notification-list");
    const markAllButton = document.getElementById("mark-all-read");
    const deleteButton = document.getElementById("delete-selected");
    const totalLabel = panel.querySelector(".notification-total");

    let countBadge = document.querySelector(".notification-count");
    if (!countBadge) {
        countBadge = document.createElement("span");
        countBadge.className = "notification-count";
        trigger.appendChild(countBadge);
    }

    if (window.lucide) lucide.createIcons();

    function updateCounters() {
        const unread = list.querySelectorAll(".notification-item.unread").length;

        if (countBadge) {
            countBadge.textContent = unread;
            countBadge.style.display = unread > 0 ? "flex" : "none";
        }
        if (totalLabel) {
            totalLabel.textContent = unread + " новых";
        }

        const selected = list.querySelectorAll(".notification-checkbox:checked").length;
        if (deleteButton) deleteButton.disabled = selected === 0;
    }

    async function loadNotifications() {
        try {
            const response = await fetch('/api/notifications');
            const notifs = await response.json();

            list.innerHTML = "";

            if (notifs.length === 0) {
                list.innerHTML = "<p style='text-align:center; padding: 10px; font-size:12px;'>Нет уведомлений</p>";
                updateCounters();
                return;
            }

            notifs.forEach(n => {
                const isUnread = !n.is_read;
                const item = document.createElement("div");
                item.className = `notification-item ${isUnread ? 'unread' : ''}`;
                item.dataset.id = n.notification_id;

                const title = n.event_title || "Уведомление";
                const msg = n.message_ || "Без текста";
                const link = n.link_url || "#";

                item.innerHTML = `
                    <input type="checkbox" class="notification-checkbox">
                    <div class="notification-content">
                        <a href="${link}" class="notification-link">
                            <div class="notification-item-header">
                                <strong>${title}</strong>
                                ${isUnread ? '<span class="unread-dot"></span>' : ''}
                            </div>
                            <p>${msg}</p>
                        </a>
                        <button class="mark-read">Отметить прочитанным</button>
                    </div>
                `;
                list.appendChild(item);
            });

            updateCounters();
            if (window.lucide) lucide.createIcons();

        } catch (error) {
            console.error("Ошибка загрузки уведомлений:", error);
            list.innerHTML = "<p style='color:red; text-align:center;'>Ошибка загрузки</p>";
        }
    }

    trigger.addEventListener("click", function (event) {
        if (event.target.closest(".notification-panel")) return;
        panel.classList.toggle("active");
        if (panel.classList.contains("active")) {
            loadNotifications();
        }
    });

    list.addEventListener("click", async function (event) {
        const markButton = event.target.closest(".mark-read");
        if (!markButton) return;

        const item = markButton.closest(".notification-item");
        const notifId = item.dataset.id;

        try {
            await fetch(`/api/notifications/${notifId}/read`, { method: 'PATCH' });
            item.classList.remove("unread");
            item.querySelector(".unread-dot")?.remove();
            updateCounters();
        } catch (err) {
            console.error("Ошибка отметки:", err);
        }
    });

    markAllButton.addEventListener("click", async function () {
        try {
            await fetch('/api/notifications/read-all', { method: 'POST' });
            list.querySelectorAll(".notification-item").forEach(item => {
                item.classList.remove("unread");
                item.querySelector(".unread-dot")?.remove();
            });
            updateCounters();
        } catch (err) {
            console.error("Ошибка отметки всех:", err);
        }
    });

    panel.addEventListener("change", function (event) {
        if (event.target.classList.contains("notification-checkbox")) {
            updateCounters();
        }
    });

    deleteButton.addEventListener("click", function () {
        const selected = list.querySelectorAll(".notification-checkbox:checked");
        selected.forEach(cb => cb.closest(".notification-item").remove());
        updateCounters();
    });

    document.addEventListener("click", function (event) {
        if (!trigger.contains(event.target) && !panel.contains(event.target)) {
            panel.classList.remove("active");
        }
    });

    loadNotifications();
});