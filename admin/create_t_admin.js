document.addEventListener("DOMContentLoaded", function() {
    const fileInput = document.getElementById("ticket-files");
    const linkInput = document.getElementById("ticket-link");
    const addLinkButton = document.getElementById("add-link");
    const attachmentsList = document.getElementById("attachments-list");
    const form = document.getElementById("create-ticket-form");
    let attachments = [];
    function renderAttachments() {
        attachmentsList.innerHTML = "";
        if (attachments.length === 0) {
            attachmentsList.innerHTML = '<span class="attachments-empty">Нет прикреплённых файлов</span>';
            return;
        }
        attachments.forEach(function(attachment, index) {
            const item = document.createElement("div");
            item.className = "attachment-item";
            const name = document.createElement("span");
            name.textContent = attachment.name;
            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.className = "remove-attachment";
            removeButton.setAttribute("aria-label", "Удалить вложение");
            removeButton.innerHTML = '<i data-lucide="x"></i>';
            removeButton.addEventListener("click", function() {
                attachments.splice(index, 1);
                renderAttachments();
            });
            item.append(name, removeButton);
            attachmentsList.appendChild(item);
        });
        lucide.createIcons();
    }
    fileInput.addEventListener("change", function() {
        Array.from(fileInput.files).forEach(function(file) {
            attachments.push({
                name: file.name,
                file: file
            });
        });
        fileInput.value = "";
        renderAttachments();
    });
    addLinkButton.addEventListener("click", function() {
        const value = linkInput.value.trim();
        if (!value) return;
        try {
            const url = new URL(value);
            if (!["http:", "https:"].includes(url.protocol)) return;
            attachments.push({
                name: url.href,
                url: url.href
            });
            linkInput.value = "";
            renderAttachments();
        } catch {
            linkInput.focus();
        }
    });
    form.addEventListener("submit", function(event) {
        event.preventDefault();
        if (!form.reportValidity()) return;
    });
    lucide.createIcons();
});
const currentRole = sessionStorage.getItem("userRole");

if (currentRole === "tester") {
    document.getElementById("assign-responsible").hidden = true;
    document.getElementById("assign-deadline").hidden = true;
}
const attachButton = document.getElementById("attach-file");
const fileInput = document.getElementById("ticket-files");

attachButton.addEventListener("click", function() {
    fileInput.click();
});
let selectedResponsible = [];

document.addEventListener("employeesSelected", function(event) {
    if (event.detail.triggerId !== "assign-responsible") {
        return;
    }

    selectedResponsible = event.detail.employees;

    console.log("Выбранные ответственные:", selectedResponsible);
});