const role = getCurrentRole();
const footers = document.querySelectorAll(".ticket-footer");
footers.forEach(function(footer) {
    footer.style.display = "none";
});
const footer = document.getElementById(`${role}-footer`);
if (footer) {
    footer.style.display = "flex";
}