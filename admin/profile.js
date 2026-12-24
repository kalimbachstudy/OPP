document.addEventListener("DOMContentLoaded", async function() {
    const fullNameInput = document.getElementById("full-name");
    const emailInput = document.getElementById("email");
    const roleSelect = document.getElementById("role");
    const saveButton = document.querySelector(".create-button");
    const pageTitle = document.querySelector(".page-header h1");

    const urlParams = new URLSearchParams(window.location.search);
    const profileId = urlParams.get('id');
    const isCreateMode = urlParams.get('mode') === 'create';

    if (isCreateMode) {
        pageTitle.textContent = "Новый сотрудник";
        saveButton.textContent = "Создать профиль";
        
        fullNameInput.value = "";
        emailInput.value = "";
        roleSelect.value = "1";

        saveButton.addEventListener("click", async function(e) {
            e.preventDefault();
            
            const fioParts = fullNameInput.value.trim().split(/\s+/);
            if (fioParts.length < 2) {
                alert("Введите хотя бы Фамилию и Имя!");
                return;
            }

            const selectedGender = document.querySelector('input[name="gender"]:checked');
            
            const data = {
                surname: fioParts[0],
                name: fioParts[1],
                patronymic: fioParts[2] || "",
                email: emailInput.value,
                sex: selectedGender ? (selectedGender.value === 'male' ? 'мужской' : 'женский') : null,
                role_id: Number(roleSelect.value)
            };

            try {
                const response = await fetch('/api/users', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                const resData = await response.json();

                if (response.ok) {
                    alert(`Сотрудник успешно создан!\n\nЛогин: ${resData.login}\nПароль: ${resData.password}\n\nОбязательно передайте их сотруднику.`);
                    window.location.href = "../employees/employees.html";
                } else {
                    alert("Ошибка: " + resData.error);
                }
            } catch (error) {
                alert("Ошибка сети!");
            }
        });
        return; 
    }

    const isMyProfile = !profileId;

    try {
        const apiUrl = isMyProfile ? '/api/profile' : `/api/users/${profileId}`;
        const response = await fetch(apiUrl);
        
        if (!response.ok) throw new Error("Не удалось загрузить профиль");
        const user = await response.json();
        
        const fio = `${user.user_surname || ''} ${user.user_name || ''} ${user.user_patronymic || ''}`.trim();
        fullNameInput.value = fio;
        emailInput.value = user.email || "";

        if (user.role_name === "тестировщик") roleSelect.value = "1";
        else if (user.role_name === "разработчик") roleSelect.value = "2";
        else if (user.role_name === "администратор") roleSelect.value = "3";

        if (user.sex === "мужской") {
            document.querySelector('input[value="male"]').checked = true;
        } else if (user.sex === "женский") {
            document.querySelector('input[value="female"]').checked = true;
        }

        if (!isMyProfile) {
            pageTitle.textContent = "Профиль сотрудника";
            fullNameInput.disabled = true;
            emailInput.disabled = true;
            roleSelect.disabled = true;
            document.querySelectorAll('input[name="gender"]').forEach(radio => radio.disabled = true);

            saveButton.textContent = "Это чужой профиль";
            saveButton.style.backgroundColor = "#999";
            saveButton.style.borderColor = "#666";
            saveButton.style.cursor = "not-allowed";
            
            saveButton.addEventListener("click", function(e) {
                e.preventDefault();
                alert("Вы не можете редактировать чужой профиль!");
            });
        } else {
            roleSelect.disabled = true; 

            saveButton.addEventListener("click", async function(e) {
                e.preventDefault();
                const selectedGender = document.querySelector('input[name="gender"]:checked');
                
                const data = {
                    full_name: fullNameInput.value,
                    email: emailInput.value,
                    sex: selectedGender ? selectedGender.value : null
                };

                try {
                    const response = await fetch('/api/profile', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data)
                    });

                    if (response.ok) {
                        alert("Профиль успешно сохранен!");
                    } else {
                        const err = await response.json();
                        alert("Ошибка: " + err.error);
                    }
                } catch (error) {
                    alert("Ошибка сети!");
                }
            });
        }
    } catch (error) {
        console.error(error);
        alert("Ошибка при загрузке профиля");
    }
});

document.getElementById('leave-button').addEventListener('click',()=>{
    window.location.href='../welcome_page.html';
});