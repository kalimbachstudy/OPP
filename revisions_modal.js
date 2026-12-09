const revisionsModalContainer = document.querySelector("#revisions-modal-container");
fetch("revisions_modal.html")
    .then(response => {
        if (!response.ok) {
            throw new Error("HTML модалки правок не найден");
        }
        return response.text();
    })
    .then(html => {
        revisionsModalContainer.innerHTML = html;
        const modal = document.querySelector("#revisions-modal");
        const openButton = document.querySelector("#ticket-fix-statuses");
        lucide.createIcons();
        if (!modal || !openButton) {
            console.error("Не найдены элементы модалки");
            return;
        }
        openButton.addEventListener("click", function() {
            modal.classList.add("active");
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
    .catch(error => {
        console.error("Ошибка загрузки модалки правок:", error);
    });