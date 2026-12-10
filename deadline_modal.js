const deadlineContainer = document.querySelector("#deadline-modal-container");
fetch("deadline_modal.html")
    .then(response => {
        if (!response.ok) {
            throw new Error("HTML модалки дедлайна не найден");
        }
        return response.text();
    })
    .then(html => {
        deadlineContainer.innerHTML = html;
        const modal = document.querySelector("#deadline-modal");
        const confirmButton = document.querySelector("#confirm-deadline");
        const deadlineInput = document.querySelector("#ticket-deadline");
        const openButton = document.querySelector("#assign-deadline");
        lucide.createIcons();
        openButton.addEventListener("click", function() {
            modal.classList.add("active");
        });
        confirmButton.addEventListener("click", function() {
            if (!deadlineInput.value) {
                deadlineInput.focus();
                return;
            }
            document.dispatchEvent(new CustomEvent("deadlineSelected", {
                detail: {
                    deadline: deadlineInput.value
                }
            }));
            modal.classList.remove("active");
        });
        modal.addEventListener("click", function(event) {
            if (event.target === modal) {
                modal.classList.remove("active");
            }
        });
        document.addEventListener("keydown", function(event) {
            if (event.key === "Escape") {
                modal.classList.remove("active");
            }
        });
    })
    .catch(error => console.error(error));