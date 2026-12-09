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