
const modalContainer = document.querySelector("#modal-container");
const openButton = document.querySelector("#open-employee-modal");

console.log("Кнопка:", openButton);
console.log("Контейнер:", modalContainer);

fetch("find_person_modal.html")
    .then(response => {
        if (!response.ok) {
            throw new Error("HTML модалки не найден");
        }
        return response.text();
    })
    .then(html => {
        modalContainer.innerHTML = html;

        const modal = document.querySelector("#employee-modal");

        console.log("Модальное окно:", modal);

        lucide.createIcons();

        if (!openButton || !modal) {
            console.error("Не найдена кнопка или модальное окно");
            return;
        }

        openButton.addEventListener("click", () => {
            modal.classList.add("active");
            console.log("Модалка открыта");
        });

        modal.addEventListener("click", event => {
            if (event.target === modal) {
                modal.classList.remove("active");
            }
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                modal.classList.remove("active");
            }
        });
    })
    .catch(error => {
        console.error("Ошибка:", error);
    });
