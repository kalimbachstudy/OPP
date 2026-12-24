document.addEventListener("DOMContentLoaded", async function () {
    const urlParams = new URLSearchParams(window.location.search);
    const revisionId = urlParams.get("id");
    let currentRevision = null;

    if (!revisionId) {
        console.warn("ID правки не передан");
        return;
    }

    try {
        const response = await fetch(`/api/revisions/${revisionId}`);
        if (!response.ok) throw new Error("Правка не найдена");
        currentRevision = await response.json();

        document.getElementById("revision-heading").textContent =
            currentRevision.revision_title || ("Правка #" + currentRevision.revision_id);
        document.getElementById("revision-title").value = currentRevision.revision_title || "";
        document.getElementById("revision-description").value = currentRevision.revision_description || "";
        document.getElementById("revision-fix-description").value = currentRevision.fix_description || "";
        document.getElementById("revision-release").value = currentRevision.release_version || "";

        const list = document.getElementById("revision-attachments-list");
        list.innerHTML = "";
        if (currentRevision.attachments) {
            currentRevision.attachments.split(",").forEach(function (name) {
                const item = document.createElement("div");
                item.className = "revision-attachment-item";
                item.textContent = name.trim();
                list.appendChild(item);
            });
        } else {
            list.innerHTML = '<span class="revision-attachments-empty">Нет прикреплённых файлов</span>';
        }
    } catch (error) {
        console.error("Ошибка загрузки правки:", error);
        alert("Не удалось загрузить правку");
    }

    const rejectButton = document.getElementById("revision-reject");
    rejectButton.addEventListener("click", async function () {
        if (!currentRevision) return;
        try {
            const response = await fetch(`/api/revisions/${revisionId}/status`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "отклонено" })
            });
            if (response.ok) {
                alert("Правка отклонена");
            } else {
                const err = await response.json();
                alert("Ошибка: " + err.error);
            }
        } catch (e) {
            alert("Ошибка сети!");
        }
    });

    const closeButton = document.getElementById("revision-close-ticket");
    closeButton.addEventListener("click", async function () {
        if (!currentRevision) return;
        if (!confirm("Закрыть тикет?")) return;
        try {
            const response = await fetch(`/api/tickets/${currentRevision.ticket_id}/status`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "закрыт" })
            });
            if (response.ok) {
                alert("Тикет закрыт");
            } else {
                const err = await response.json();
                alert("Ошибка: " + err.error);
            }
        } catch (e) {
            alert("Ошибка сети!");
        }
    });
});