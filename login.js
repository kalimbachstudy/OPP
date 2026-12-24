const loginForm = document.getElementById("login-form");
const loginButton = document.getElementById("login-button");
const loginMessage = document.getElementById("login-message");
loginForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const login = document.getElementById("login").value.trim();
    const password = document.getElementById("password").value;
    loginMessage.textContent = "";
    loginButton.disabled = true;
    fetch("/api/auth/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
            login: login,
            password: password
        })
    })
        .then(function(response) {
            if (response.status === 401) {
                throw new Error("Неверный логин или пароль");
            }
            if (response.status === 403) {
                throw new Error("У вас нет доступа к системе");
            }
            if (response.status >= 500) {
                throw new Error("Ошибка сервера. Попробуйте позже");
            }
            if (!response.ok) {
                throw new Error("Не удалось выполнить вход");
            }
            return response.json();
        })
        .then(function (data) {
            localStorage.setItem("userRole", data.role);
            if (data.role === 'admin') {
                window.location.href = "admin/home_admin.html";
            } else if (data.role === 'tester') {
                window.location.href = "tester/home_tester.html";
            } else {
                window.location.href = "admin/home_admin.html";
            }
        })
        .catch(function(error) {
            if (error instanceof TypeError) {
                loginMessage.textContent = "Не удалось связаться с сервером";
            } else {
                loginMessage.textContent = error.message;
            }
        })
        .finally(function() {
            loginButton.disabled = false;
        });
});