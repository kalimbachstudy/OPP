const attachButton = document.getElementById("ticket-attach-file");
const fileInput = document.getElementById("ticket-files");
const attachmentsList = document.getElementById("ticket-attachments-list");
let selectedFiles = [];
attachButton.addEventListener("click", function() {
    fileInput.click();
});
fileInput.addEventListener("change", function() {
    const newFiles = Array.from(fileInput.files);
    newFiles.forEach(function(file) {
        const alreadyExists = selectedFiles.some(function(existingFile) {
            return existingFile.name === file.name &&
                existingFile.size === file.size &&
                existingFile.lastModified === file.lastModified;
        });
        if (!alreadyExists) {
            selectedFiles.push(file);
        }
    });
    updateFileInput();
    renderAttachments();
});

function updateFileInput() {
    const dataTransfer = new DataTransfer();
    selectedFiles.forEach(function(file) {
        dataTransfer.items.add(file);
    });
    fileInput.files = dataTransfer.files;
}

function renderAttachments() {
    attachmentsList.innerHTML = "";
    if (selectedFiles.length === 0) {
        const emptyMessage = document.createElement("span");
        emptyMessage.className = "ticket-attachments-empty";
        emptyMessage.textContent = "Нет прикреплённых файлов";
        attachmentsList.appendChild(emptyMessage);
        return;
    }
    selectedFiles.forEach(function(file, index) {
        const item = document.createElement("div");
        item.className = "ticket-attachment-item";
        const fileName = document.createElement("span");
        fileName.textContent = file.name;
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "ticket-remove-attachment";
        removeButton.setAttribute("aria-label", "Удалить файл");
        removeButton.innerHTML = '<i data-lucide="x"></i>';
        removeButton.addEventListener("click", function() {
            selectedFiles.splice(index, 1);
            updateFileInput();
            renderAttachments();
        });
        item.append(fileName, removeButton);
        attachmentsList.appendChild(item);
    });
    lucide.createIcons();
}

// --- роль и скрытие кнопок для тестера ---
const currentRole = getCurrentRole();
if (currentRole === "tester") {
    const assignResponsible = document.getElementById("assign-responsible");
    const assignDeadline = document.getElementById("assign-deadline");
    if (assignResponsible) assignResponsible.hidden = true;
    if (assignDeadline) assignDeadline.hidden = true;
}

// --- загрузка тикета по ?id= ---
const urlParams = new URLSearchParams(window.location.search);
const ticketId = urlParams.get("id");

async function loadTicket() {
    if (!ticketId) {
        console.warn("ID тикета не передан в URL");
        return;
    }
    try {
        const response = await fetch(`/api/tickets/${ticketId}`);
        if (!response.ok) throw new Error("Тикет не найден");
        const ticket = await response.json();

        document.getElementById("ticket-name").value = ticket.ticket_name || "";
        document.getElementById("ticket-description").value = ticket.ticket_description || "";
        document.getElementById("ticket-steps").value = ticket.playback_steps || "";
        document.getElementById("ticket-links").value = ticket.attachments || "";

        const priorityMap = { 1: "low", 2: "medium", 3: "high", 4: "critical" };
        document.getElementById("ticket-priority").value = priorityMap[ticket.ticket_priority] || "";
    } catch (error) {
        console.error("Ошибка загрузки тикета:", error);
    }
}
loadTicket();

// --- сохранение изменений ---
const ticketForm = document.getElementById("ticket-form");
ticketForm.addEventListener("submit", async function(event) {
    event.preventDefault();
    if (!ticketId) {
        alert("ID тикета не передан");
        return;
    }

    const data = {
        name: document.getElementById("ticket-name").value,
        description: document.getElementById("ticket-description").value,
        steps: document.getElementById("ticket-steps").value,
        priority: document.getElementById("ticket-priority").value,
        links: document.getElementById("ticket-links").value
    };

    try {
        const response = await fetch(`/api/tickets/${ticketId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        if (response.ok) {
            alert(result.changed ? "Изменения сохранены!" : "Изменений нет");
        } else {
            alert("Ошибка: " + (result.error || "не удалось сохранить"));
        }
    } catch (error) {
        alert("Ошибка сети!");
    }
});

// --- закрытие тикета ---
const closeButton = document.getElementById("ticket-close");
closeButton.addEventListener("click", async function() {
    if (!ticketId) {
        alert("ID тикета не передан");
        return;
    }
    if (!confirm("Закрыть тикет?")) return;

    try {
        const response = await fetch(`/api/tickets/${ticketId}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "закрыт" })
        });
        const result = await response.json();
        if (response.ok) {
            alert(result.changed ? "Тикет закрыт!" : "Тикет уже закрыт");
        } else {
            alert("Ошибка: " + (result.error || "не удалось закрыть"));
        }
    } catch (error) {
        alert("Ошибка сети!");
    }
});