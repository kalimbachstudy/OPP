const revisionsModalContainer = document.querySelector("#revisions-modal-container");

function loadRevisionsModal() {
    if (!revisionsModalContainer) return;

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
            const list = document.querySelector("#revisions-list");
            lucide.createIcons();

            if (!modal || !openButton) {
                console.error("Не найдены элементы модалки");
                return;
            }

            function renderRevisions(revisions) {
                list.innerHTML = "";
                if (!revisions || revisions.length === 0) {
                    list.innerHTML = '<p style="text-align:center;">Правок пока нет</p>';
                    return;
                }
                revisions.forEach(function (rev) {
                    const item = document.createElement("article");
                    item.className = "revision-item";

                    const info = document.createElement("div");
                    info.className = "revision-info";

                    const name = document.createElement("a");
                    name.className = "revision-name";
                    name.href = `../revision.html?id=${encodeURIComponent(rev.revision_id)}`;
                    name.textContent = rev.revision_title || ("Правка #" + rev.revision_id);

                    const status = document.createElement("span");
                    status.className = "revision-status";
                    if (rev.status === "принято") {
                        status.classList.add("revision-accepted");
                        status.textContent = "статус: принято";
                    } else if (rev.status === "отклонено") {
                        status.classList.add("revision-rejected");
                        status.textContent = "статус: отклонено";
                    } else {
                        status.textContent = "статус: " + (rev.status || "на проверке");
                    }

                    info.append(name, status);
                    item.append(info);
                    list.appendChild(item);
                });
            }

            function fetchRevisions() {
                const urlParams = new URLSearchParams(window.location.search);
                const ticketId = urlParams.get("id");
                if (!ticketId) {
                    renderRevisions([]);
                    return;
                }
                fetch(`/api/tickets/${ticketId}/revisions`)
                    .then(r => r.json())
                    .then(data => renderRevisions(data))
                    .catch(() => renderRevisions([]));
            }

            openButton.addEventListener("click", function() {
                fetchRevisions();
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
}

loadRevisionsModal();