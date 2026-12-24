document.addEventListener("DOMContentLoaded", async function() {
    const searchInput = document.getElementById("employee-search");
    const employeeList = document.getElementById("employee-list");
    const emptyState = document.getElementById("empty-state");
    
    let employees = [];

    function renderEmployees(list) {
        employeeList.replaceChildren();
        emptyState.hidden = list.length !== 0;
        
        list.forEach(function(employee) {
            const link = document.createElement("a");
            link.className = "employee-item";
            
            link.href = "../admin/profile.html?id=" + employee.user_id; 
            
            const info = document.createElement("div");
            info.className = "employee-info";
            
            const name = document.createElement("div");
            name.className = "employee-name";
            name.textContent = employee.full_name;
            
            const position = document.createElement("div");
            position.className = "employee-position";
            position.textContent = employee.role || "Без роли";
            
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

    async function loadEmployees() {
        try {
            const response = await fetch('/api/users');
            employees = await response.json();
            
            if (employees.length === 0) {
                employeeList.innerHTML = "<p style='text-align:center;'>В базе пока нет сотрудников.</p>";
            } else {
                renderEmployees(employees);
            }
        } catch (error) {
            console.error("Ошибка загрузки сотрудников:", error);
            employeeList.innerHTML = "<p style='text-align:center; color:red;'>Ошибка подключения к серверу</p>";
        }
    }

    function searchEmployees() {
        const query = searchInput.value.trim().toLowerCase();
        const filteredEmployees = employees.filter(function(employee) {
            return employee.full_name.toLowerCase().includes(query) ||
                   (employee.role && employee.role.toLowerCase().includes(query));
        });
        renderEmployees(filteredEmployees);
    }

    const createBtn = document.querySelector(".create-employee-button");
    if (createBtn) {
        createBtn.href = "../admin/profile.html?mode=create";
    }

    searchInput.addEventListener("input", searchEmployees);
    
    await loadEmployees();
});