function getTicketPage() {
    return getCurrentRole() === "tester" ? "../ticket_edited.html" : "ticket_admin.html";
}

document.addEventListener("DOMContentLoaded", async function () {
    const ticketsList = document.querySelector(".tickets-list");
    const emptyState = document.querySelector(".empty-state");

    let ticketsData = [];
    let currentOrder = "new-first";
    let currentFilter = "all";

    async function loadTickets() {
        const urlParams = new URLSearchParams(window.location.search);
        const softwareId = urlParams.get('software_id');

        const createBtn = document.getElementById("create-ticket-button");
        if (createBtn && softwareId) {
            createBtn.href = `create_t_admin.html?software_id=${softwareId}`;
        }

        try {
            const apiUrl = softwareId ? `/api/tickets?software_id=${softwareId}` : '/api/tickets';
            const response = await fetch(apiUrl);
            ticketsData = await response.json();
            renderTickets();
        } catch (error) {
            console.error("Ошибка загрузки тикетов:", error);
            emptyState.textContent = "Ошибка подключения к серверу";
            emptyState.hidden = false;
        }
    }

    function renderTickets() {
        ticketsList.innerHTML = "";

        let filteredTickets = [...ticketsData];

        if (currentFilter !== "all") {
            filteredTickets = filteredTickets.filter(function (ticket) {
                return ticket.ticket_status === currentFilter;
            });
        }

        if (filteredTickets.length === 0) {
            emptyState.hidden = false;
            return;
        }
        emptyState.hidden = true;

        filteredTickets.forEach(function (ticket) {
            const row = document.createElement("a");
            row.className = "ticket-row";
            row.href = getTicketPage() + "?id=" + encodeURIComponent(ticket.ticket_id);

            const name = document.createElement("span");
            name.className = "ticket-name";
            name.textContent = ticket.ticket_name;

            const status = document.createElement("span");
            status.className = "ticket-status";
            if (ticket.ticket_status === "активен") status.textContent = "Активен";
            else if (ticket.ticket_status === "на рассмотрении") status.textContent = "На рассмотрении";
            else if (ticket.ticket_status === "закрыт") status.textContent = "Закрыт";
            else status.textContent = ticket.ticket_status;

            const arrow = document.createElement("span");
            arrow.className = "ticket-arrow";
            arrow.textContent = "--->";
            row.append(name, status, arrow);
            ticketsList.appendChild(row);
        });
    }

    const sortGroups = document.querySelectorAll(".sort, .sort2");
    sortGroups.forEach(function (group) {
        const button = group.querySelector(".sort-button");
        const menu = group.querySelector(".sort-menu");
        if (!button || !menu) return;
        button.addEventListener("click", function (event) {
            event.stopPropagation();
            const isOpen = menu.classList.contains("active");
            document.querySelectorAll(".sort-menu").forEach(function (item) {
                item.classList.remove("active");
            });
            if (!isOpen) menu.classList.add("active");
        });
        menu.addEventListener("click", function (event) {
            const option = event.target.closest("[data-sort]");
            if (!option) return;
            const sortType = option.dataset.sort;
            if (["active", "review", "closed"].includes(sortType)) {
                if (sortType === "active") currentFilter = "активен";
                if (sortType === "review") currentFilter = "на рассмотрении";
                if (sortType === "closed") currentFilter = "закрыт";
            }
            menu.querySelectorAll("[data-sort]").forEach(function (item) {
                item.classList.remove("selected");
            });
            option.classList.add("selected");
            button.textContent = option.textContent.trim();
            menu.classList.remove("active");
            renderTickets();
        });
    });

    document.addEventListener("click", function (event) {
        if (!event.target.closest(".sort, .sort2")) {
            document.querySelectorAll(".sort-menu").forEach(function (menu) {
                menu.classList.remove("active");
            });
        }
    });

    const createTicketButton = document.getElementById("create-ticket-button");
    if (createTicketButton && typeof hasRole === 'function' && hasRole("developer")) {
        createTicketButton.style.display = "none";
    }

    loadTickets();
});