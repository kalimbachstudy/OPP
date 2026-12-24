console.log("home.js подключен");

const softwareList = document.querySelector(".software-list");

let softwareData = [];
let currentOrder = "new-first";
let currentFilter = "all";

function getTicketsListPage() {
    return getCurrentRole() === "tester" ? "tickets_list_tester.html" : "tickets_list_admin.html";
}

function createCell(className, value) {
    const cell = document.createElement("p");
    cell.className = className;
    cell.textContent = value;
    return cell;
}

function renderSoftware() {
    softwareList.innerHTML = "";

    const heading = document.createElement("div");
    heading.className = "software-heading";
    heading.append(
        createCell("", "Название"),
        createCell("", "")
    );
    softwareList.appendChild(heading);

    let filteredSoftware = [...softwareData];

    if (currentFilter === "active") {
        filteredSoftware = filteredSoftware.filter(function(software) {
            return software.status === "active";
        });
    }

    if (currentFilter === "closed") {
        filteredSoftware = filteredSoftware.filter(function(software) {
            return software.status === "closed";
        });
    }

    if (currentFilter === "tikets") {
        filteredSoftware = filteredSoftware.filter(function(software) {
            return software.has_active_tickets;
        });
    }

    if (currentOrder === "new-first") {
        filteredSoftware.sort(function(a, b) {
            return new Date(b.updated_at || 0) - new Date(a.updated_at || 0);
        });
    }

    if (currentOrder === "old-first") {
        filteredSoftware.sort(function(a, b) {
            return new Date(a.updated_at || 0) - new Date(b.updated_at || 0);
        });
    }

    if (filteredSoftware.length === 0) {
        const message = document.createElement("p");
        message.textContent = softwareData.length === 0
            ? "Пока нет добавленного ПО"
            : "ПО по выбранному фильтру не найдено";

        softwareList.appendChild(message);
        return;
    }

    filteredSoftware.forEach(function (software) {
        const row = document.createElement("div");
        row.className = "software-row";
        const name = createCell("software-name", software.software_name || "Без названия");
        const link = document.createElement("a");
        link.className = "software-actions";
        link.textContent = "--->";
        link.href = getTicketsListPage() + "?software_id=" + encodeURIComponent(software.software_id);
        row.append(name, link);
        softwareList.appendChild(row);
    });
}

function loadSoftware() {
    fetch("/api/software", {
        method: "GET",
        credentials: "include"
    })
        .then(function(response) {
            if (!response.ok) {
                throw new Error("Не удалось загрузить список ПО");
            }
            return response.json();
        })
        .then(function(data) {
            if (!Array.isArray(data)) {
                throw new Error("Сервер вернул данные в неправильном формате");
            }
            softwareData = data;
            renderSoftware();
        })
        .catch(function(error) {
            softwareList.innerHTML = "";
            const message = document.createElement("p");
            message.textContent = error instanceof TypeError
                ? "Не удалось связаться с сервером"
                : error.message;
            softwareList.appendChild(message);
        });
}

const sortButtons = document.querySelectorAll(".sort-menu button");
sortButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        const sortType = button.dataset.sort;
        if (sortType === "new-first" || sortType === "old-first") {
            currentOrder = sortType;
        }
        if (["active", "closed", "tikets"].includes(sortType)) {
            currentFilter = sortType;
        }
        document.querySelectorAll(".sort-menu").forEach(function(menu) {
            menu.classList.remove("active");
        });
        renderSoftware();
    });
});

loadSoftware();
const sortMenuButtons = document.querySelectorAll(".sort-button");
sortMenuButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        const menu = button.parentElement.querySelector(".sort-menu");
        menu.classList.toggle("active");
    });
});