const roleButtons = document.querySelectorAll(".role-button");
roleButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        const role = button.dataset.role;
        setCurrentRole(role);
        window.location.href = "../admin/home_admin.html";
    });
});
