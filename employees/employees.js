document.addEventListener("DOMContentLoaded", function() {
    const searchInput = document.getElementById("employee-search");
    const employeeList = document.getElementById("employee-list");
    const emptyState = document.getElementById("empty-state");
    const employees = [
        {
            id: 1,
            name: "Иванов Иван Иванович",
            position: "Администратор"
        },
        {
            id: 2,
            name: "Петрова Анна Сергеевна",
            position: "Тестировщик"
        },
        {
            id: 3,
            name: "Смирнов Алексей Олегович",
            position: "Разработчик"
        },
        {
            id: 4,
            name: "Кузнецова Мария Андреевна",
            position: "Тестировщик"
        },
        {
            id: 5,
            name: "Соколов Дмитрий Павлович",
            position: "Разработчик"
        }
    ];
    function renderEmployees(list) {
        employeeList.replaceChildren();
        emptyState.hidden = list.length !== 0;
        list.forEach(function(employee) {
            const link = document.createElement("a");
            link.className = "employee-item";
            link.href = "employee_profile_admin.html?id=" + employee.id;
            const info = document.createElement("div");
            info.className = "employee-info";
            const name = document.createElement("div");
            name.className = "employee-name";
            name.textContent = employee.name;
            const position = document.createElement("div");
            position.className = "employee-position";
            position.textContent = employee.position;
            const icon = document.createElement("i");
            icon.setAttribute("data-lucide", "chevron-right");
            info.append(name, position);
            link.append(info, icon);
            employeeList.append(link);
        });
        if (window.lucide) {
            lucide.createIcons();
        }
    }
    function searchEmployees() {
        const query = searchInput.value.trim().toLowerCase();
        const filteredEmployees = employees.filter(function(employee) {
            return employee.name.toLowerCase().includes(query) ||
                employee.position.toLowerCase().includes(query);
        });
        renderEmployees(filteredEmployees);
    }
    searchInput.addEventListener("input", searchEmployees);
    renderEmployees(employees);
    if (window.lucide) {
        lucide.createIcons();
    }
});