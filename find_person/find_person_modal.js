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
        function renderEmployees(employees) {
            employeeList.innerHTML = "";
            employees.sort((a, b) => a.name.localeCompare(b.name, "ru"));
            employees.forEach(employee => {
                const item = document.createElement("label");
                item.className = "employee-item";
                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.value = employee.id;
                checkbox.dataset.name = employee.name;
                const name = document.createElement("span");
                name.className = "employee-name";
                name.textContent = employee.name;
                checkbox.dataset.role = employee.role || "Роль не указана";
                const role = document.createElement("span");
                role.className = "employee-role";
                role.textContent = employee.role || "Роль не указана";
                item.append(checkbox, name, role);
                employeeList.appendChild(item);
            });
        }
        async function loadEmployees() {
            employeeList.innerHTML = "Загрузка пользователей...";
            try {
                const response = await fetch("/api/users", {
                    method: "GET",
                    credentials: "include"
                });
                if (!response.ok) {
                    throw new Error("Не удалось загрузить пользователей");
                }
                const employees = await response.json();
                if (!Array.isArray(employees)) {
                    throw new Error("Сервер вернул данные в неправильном формате");
                }
                renderEmployees(employees);
            } catch (error) {
                employeeList.textContent = error.message;
                console.error(error);
            }
        }

        function openModal(button) {
            selectedModalTrigger = button;
            modal.classList.add("active");
            employeeSearch.value = "";
            loadEmployees();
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
                    name: input.dataset.name,
                    role: input.dataset.role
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
