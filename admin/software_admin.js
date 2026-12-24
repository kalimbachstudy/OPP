document.addEventListener("DOMContentLoaded", async function() {
    const urlParams = new URLSearchParams(window.location.search);
    const softwareId = urlParams.get('id');
    
    if (!softwareId) {
        alert("Ошибка: не передан ID ПО");
        window.location.href = "home_admin.html";
        return;
    }

    const form = document.getElementById("edit-form");
    const saveBtn = document.querySelector(".action-button[type='submit']");
    const deleteBtn = document.querySelector(".delete-button");
    try {
        const response = await fetch(`/api/software/${softwareId}`);
        if (!response.ok) throw new Error("ПО не найдено");
        
        const sw = await response.json();
        
        document.getElementById("software-name").value = sw.software_name || "";
        document.getElementById("description").value = sw.software_description || "";
        document.getElementById("owner").value = sw.owner_name || "";
        document.getElementById("repository").value = sw.repository_link || "";
        document.getElementById("technical-task").value = sw.ts_link || "";

    } catch (error) {
        console.error(error);
        alert("Не удалось загрузить данные ПО");
    }

    saveBtn.addEventListener("click", async function(e) {
        e.preventDefault();
        
        const data = {
            name: document.getElementById("software-name").value,
            description: document.getElementById("description").value,
            owner: document.getElementById("owner").value,
            repository: document.getElementById("repository").value,
            technical_task: document.getElementById("technical-task").value
        };

        try {
            const response = await fetch(`/api/software/${softwareId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                alert("Изменения сохранены!");
                window.location.href = "home_admin.html";
            } else {
                const err = await response.json();
                alert("Ошибка: " + err.error);
            }
        } catch (error) {
            alert("Ошибка сети!");
        }
    });

    deleteBtn.addEventListener("click", async function() {
        if (!confirm("Вы уверены, что хотите удалить это ПО? Все его тикеты тоже удалятся.")) return;

        try {
            const response = await fetch(`/api/software/${softwareId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                alert("ПО удалено");
                window.location.href = "home_admin.html";
            } else {
                const err = await response.json();
                alert("Ошибка: " + err.error);
            }
        } catch (error) {
            alert("Ошибка сети!");
        }
    });
});