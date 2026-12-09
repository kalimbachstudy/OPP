function setCurrentRole(role) {
    localStorage.setItem("userRole", role);
}
function getCurrentRole() {
    return localStorage.getItem("userRole");
}
function clearCurrentRole() {
    localStorage.removeItem("userRole");
}
function hasRole(...roles) {
    return roles.includes(getCurrentRole());
}
