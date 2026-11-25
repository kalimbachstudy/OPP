
document.addEventListener("DOMContentLoaded", async function() {
    const trigger = document.getElementById("notification-trigger");
    const count = document.getElementById("notification-count");

    if (!trigger) return;

    try {
        const response = await fetch("../notifications/notifications.html");

        if (!response.ok) {
            throw new Error("Не удалось загрузить notifications.html: " + response.status);
        }

        const html = await response.text();
        document.body.insertAdjacentHTML("beforeend", html);

        if (window.lucide) {
            lucide.createIcons();
        }

        const panel = document.getElementById("notification-panel");
        const list = document.getElementById("notification-list");
        const markAllButton = document.getElementById("mark-all-read");
        const deleteButton = document.getElementById("delete-selected");

        if (!panel || !list || !markAllButton || !deleteButton) {
            throw new Error("Не найдены необходимые элементы панели уведомлений");
        }

        function updateCount() {
            const unread = list.querySelectorAll(".notification-item.unread").length;
            const total = panel.querySelector(".notification-total");

            if (count) {
                count.textContent = unread;
                count.style.display = unread > 0 ? "flex" : "none";
            }

            if (total) {
                total.textContent = unread + " новых";
            }

            updateDeleteButton();
        }

        function updateDeleteButton() {
            const selected = list.querySelectorAll(".notification-checkbox:checked").length;
            deleteButton.disabled = selected === 0;
        }

        trigger.addEventListener("click", function(event) {
            if (event.target.closest(".notification-panel")) return;

            panel.classList.toggle("active");

            console.log("Клик сработал");
            console.log("Панель открыта:", panel.classList.contains("active"));
        });

        panel.addEventListener("change", function(event) {
            if (event.target.classList.contains("notification-checkbox")) {
                updateDeleteButton();
            }
        });

        panel.addEventListener("click", function(event) {
            const markButton = event.target.closest(".mark-read");

            if (markButton) {
                const item = markButton.closest(".notification-item");

                if (item) {
                    item.classList.remove("unread");
                    updateCount();
                }
            }
        });

        markAllButton.addEventListener("click", function() {
            list.querySelectorAll(".notification-item").forEach(function(item) {
                item.classList.remove("unread");
            });

            updateCount();
        });

        deleteButton.addEventListener("click", function() {
            const selected = list.querySelectorAll(".notification-checkbox:checked");

            selected.forEach(function(checkbox) {
                checkbox.closest(".notification-item").remove();
            });

            updateCount();
        });
        document.addEventListener("click", function(event) {
            if (!trigger.contains(event.target) && !panel.contains(event.target)) {
                panel.classList.remove("active");
            }
        });

        updateCount();

    } catch (error) {
        console.error("Ошибка уведомлений:", error);
    }
    
});
