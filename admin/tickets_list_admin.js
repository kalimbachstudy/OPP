document.addEventListener("DOMContentLoaded", function() {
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
            menu.querySelectorAll("[data-sort]").forEach(function(item) {
                item.classList.remove("selected");
            });
            option.classList.add("selected");
            button.textContent = option.textContent.trim();
            menu.classList.remove("active");
        });
    });
    
    document.addEventListener("click", function(event) {
        if (!event.target.closest(".sort, .sort2")) {
            document.querySelectorAll(".sort-menu").forEach(function(menu) {
                menu.classList.remove("active");
            });
        }
    });
});
const createTicketButton = document.getElementById("create-ticket-button");
if (hasRole("developer")) {
    createTicketButton.style.display = "none";
}