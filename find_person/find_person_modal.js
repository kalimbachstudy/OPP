
const modalContainer = document.querySelector("#modal-container");

let selectedModalTrigger = null;

fetch("../find_person/find_person_modal.html")
    .then(response => {
        if (!response.ok) {
            throw new Error("HTML модалки не найден");
        }
        return response.text();
    })
    .then(html => {
        modalContainer.innerHTML = html;

        const modal = document.querySelector("#employee-modal");
        const employeeList = document.querySelector("#employee-list");
        const employeeSearch = document.querySelector("#employee-search");
        const confirmButton = document.querySelector("#confirm-employees");

        const openButtons = document.querySelectorAll("[data-open-employee-modal], #open-employee-modal, #assign-responsible");

        lucide.createIcons();

        if (!modal || !employeeList || !confirmButton) {
            console.error("Не найдены элементы модального окна");
            return;
        }

        function openModal(button) {
            selectedModalTrigger = button;
            modal.classList.add("active");
        }

        function closeModal() {
            modal.classList.remove("active");
        }

        openButtons.forEach(button => {
            button.addEventListener("click", function() {
                openModal(button);
            });
        });

        modal.addEventListener("click", function(event) {
            if (event.target === modal) {
                closeModal();
            }
        });

        document.addEventListener("keydown", function(event) {
            if (event.key === "Escape") {
                closeModal();
            }
        });

        employeeSearch.addEventListener("input", function() {
            const searchValue = employeeSearch.value.trim().toLowerCase();
            const employees = employeeList.querySelectorAll(".employee-item");

            employees.forEach(employee => {
                employee.hidden = !employee.textContent.toLowerCase().includes(searchValue);
            });
        });

        confirmButton.addEventListener("click", function() {
            const checkedEmployees = employeeList.querySelectorAll(
                'input[type="checkbox"]:checked'
            );

            const selectedEmployees = Array.from(checkedEmployees).map(input => {
                const label = input.closest("label");
                const employeeItem = input.closest(".employee-item");

                return {
                    id: input.value,
                    name: input.dataset.name || label?.textContent.trim() || employeeItem?.textContent.trim()
                };
            });

            document.dispatchEvent(new CustomEvent("employeesSelected", {
                detail: {
                    employees: selectedEmployees,
                    triggerId: selectedModalTrigger?.id || null
                }
            }));

            closeModal();
        });
    })
    .catch(error => {
        console.error("Ошибка загрузки модалки:", error);
    });
