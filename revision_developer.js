const attachButton = document.getElementById("attach-file");
const fileInput = document.getElementById("ticket-files");
const attachmentsList = document.getElementById("attachments-list");
let selectedFiles = [];
attachButton.addEventListener("click", function() {
    fileInput.click();
});
fileInput.addEventListener("change", function() {
    const newFiles = Array.from(fileInput.files);
    newFiles.forEach(function(file) {
        const alreadyExists = selectedFiles.some(function(existingFile) {
            return existingFile.name === file.name && existingFile.size === file.size && existingFile.lastModified === file.lastModified;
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
        emptyMessage.className = "attachments-empty";
        emptyMessage.textContent = "Нет прикреплённых файлов";
        attachmentsList.appendChild(emptyMessage);
        return;
    }
    selectedFiles.forEach(function(file, index) {
        const item = document.createElement("div");
        item.className = "attachments-item";
        const fileName = document.createElement("span");
        fileName.textContent = file.name;
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-attachment";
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

//отправка правки
const revisionForm = document.getElementById("revision-form");
const urlParams = new URLSearchParams(window.location.search);
const ticketId = urlParams.get("ticket_id");

revisionForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!ticketId) {
        alert("ID тикета не передан");
        return;
    }

    const data = {
        title: document.getElementById("revision-title").value,
        description: document.getElementById("revision-description").value,
        fix_description: document.getElementById("revision-fix-description").value,
        release_version: document.getElementById("revision-release").value,
        attachments: selectedFiles.map(f => f.name).join(", ")
    };

    try {
        const response = await fetch(`/api/tickets/${ticketId}/revisions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        if (response.ok) {
            alert("Правка отправлена на проверку!");
            window.location.href = `ticket_edited.html?id=${ticketId}`;
        } else {
            alert("Ошибка: " + (result.error || "не удалось отправить"));
        }
    } catch (error) {
        alert("Ошибка сети!");
    }
});