SELECT u.user_id, u.user_surname, u.user_name, ua.user_login
FROM users u
LEFT JOIN user_auth ua ON u.user_id = ua.user_id
ORDER BY u.user_id;