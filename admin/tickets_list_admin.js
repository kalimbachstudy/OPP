document.addEventListener("DOMContentLoaded", function() {
    const ticketsList = document.querySelector(".tickets-list");
    const emptyState = document.querySelector(".empty-state");

    let ticketsData = [
        {
            id: 1,
            name: "Тикет № 1",
            status: "active",
            updated_at: "2026-12-10T10:00:00"
        },
        {
            id: 2,
            name: "Тикет № 2",
            status: "active",
            updated_at: "2026-12-09T15:30:00"
        },
        {
            id: 3,
            name: "Тикет № 3",
            status: "review",
            updated_at: "2026-12-08T12:00:00"
        },
        {
            id: 4,
            name: "Тикет № 4",
            status: "closed",
            updated_at: "2026-12-07T09:00:00"
        }
    ];

    let currentOrder = "new-first";
    let currentFilter = "all";

    function renderTickets() {
        ticketsList.innerHTML = "";

        let filteredTickets = [...ticketsData];

        if (currentFilter !== "all") {
            filteredTickets = filteredTickets.filter(function(ticket) {
                return ticket.status === currentFilter;
            });
        }
        if (currentOrder === "new-first") {
            filteredTickets.sort(function(a, b) {
                return new Date(b.updated_at) - new Date(a.updated_at);
            });
        }
        if (currentOrder === "old-first") {
            filteredTickets.sort(function(a, b) {
                return new Date(a.updated_at) - new Date(b.updated_at);
            });
        }
        if (filteredTickets.length === 0) {
            emptyState.hidden = false;
            return;
        }
        emptyState.hidden = true;
        filteredTickets.forEach(function(ticket) {
            const row = document.createElement("a");
            row.className = "ticket-row";
            row.href = "ticket_admin.html?id=" + encodeURIComponent(ticket.id);
            const name = document.createElement("span");
            name.className = "ticket-name";
            name.textContent = ticket.name;
            const status = document.createElement("span");
            status.className = "ticket-status";
            if (ticket.status === "active") {
                status.textContent = "Активен";
            }
            if (ticket.status === "review") {
                status.textContent = "На рассмотрении";
            }
            if (ticket.status === "closed") {
                status.textContent = "Закрыт";
            }
            const arrow = document.createElement("span");
            arrow.className = "ticket-arrow";
            arrow.textContent = "--->";
            row.append(name, status, arrow);
            ticketsList.appendChild(row);
        });
    }
    const sortGroups = document.querySelectorAll(".sort, .sort2");
    sortGroups.forEach(function(group) {
        const button = group.querySelector(".sort-button");
        const menu = group.querySelector(".sort-menu");
        if (!button || !menu) return;
        button.addEventListener("click", function(event) {
            event.stopPropagation();
            const isOpen = menu.classList.contains("active");
            document.querySelectorAll(".sort-menu").forEach(function(item) {
                item.classList.remove("active");
            });
            if (!isOpen) {
                menu.classList.add("active");
            }
        });
        menu.addEventListener("click", function(event) {
            const option = event.target.closest("[data-sort]");
            if (!option) return;
            const sortType = option.dataset.sort;
            if (sortType === "new-first" || sortType === "old-first") {
                currentOrder = sortType;
            }
            if (["active", "review", "closed"].includes(sortType)) {
                currentFilter = sortType;
            }
            menu.querySelectorAll("[data-sort]").forEach(function(item) {
                item.classList.remove("selected");
            });
            option.classList.add("selected");
            button.textContent = option.textContent.trim();
            menu.classList.remove("active");
            renderTickets();
        });
    });

    document.addEventListener("click", function(event) {
        if (!event.target.closest(".sort, .sort2")) {
            document.querySelectorAll(".sort-menu").forEach(function(menu) {
                menu.classList.remove("active");
            });
        }
    });

    const createTicketButton = document.getElementById("create-ticket-button");
    if (createTicketButton && hasRole("developer")) {
        createTicketButton.style.display = "none";
    }
    renderTickets();
});