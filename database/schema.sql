CREATE TABLE IF NOT EXISTS product_owner (
    product_owner_id INT AUTO_INCREMENT PRIMARY KEY,
    owner_name VARCHAR(255) NOT NULL UNIQUE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS software (
    software_id INT AUTO_INCREMENT PRIMARY KEY,
    software_name VARCHAR(255) NOT NULL UNIQUE,
    software_description TEXT,
    product_owner_id INT,
    repository_link VARCHAR(255),
    ts_link VARCHAR(255),
    FOREIGN KEY (product_owner_id) REFERENCES product_owner(product_owner_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_role (
    role_id INT AUTO_INCREMENT PRIMARY KEY,
    role_name VARCHAR(50)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    user_name VARCHAR(50) NOT NULL,
    user_surname VARCHAR(50) NOT NULL,
    user_patronymic VARCHAR(50),
    role_id INT,
    sex VARCHAR(10) CHECK (sex IN ('женский', 'мужской')),
    email VARCHAR(100),
    FOREIGN KEY (role_id) REFERENCES user_role(role_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_auth (
    user_id INT PRIMARY KEY,
    user_login VARCHAR(50) NOT NULL UNIQUE,
    user_password VARCHAR(100) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ticket (
    ticket_id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_name VARCHAR(50),
    ticket_description TEXT,
    repository_link VARCHAR(100),
    ts_link VARCHAR(100),
    playback_steps VARCHAR(500),
    attachments TEXT,
    ticket_priority INT,
    ticket_status VARCHAR(20) CHECK (ticket_status IN ('активен', 'закрыт', 'на рассмотрении')),
    software_id INT,
    FOREIGN KEY (software_id) REFERENCES software(software_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tester_ticket (
    ticket_id INT,
    tester_id INT,
    FOREIGN KEY (ticket_id) REFERENCES ticket(ticket_id),
    FOREIGN KEY (tester_id) REFERENCES users(user_id),
    PRIMARY KEY (ticket_id, tester_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS dev_ticket (
    ticket_id INT,
    dev_id INT,
    FOREIGN KEY (ticket_id) REFERENCES ticket(ticket_id),
    FOREIGN KEY (dev_id) REFERENCES users(user_id),
    PRIMARY KEY (ticket_id, dev_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS type_of_change (
    type_id INT AUTO_INCREMENT PRIMARY KEY,
    type_name VARCHAR(50),
    type_description TEXT
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ticket_changes (
    ticket_changes_id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_id INT,
    type_id INT,
    content_of_change TEXT,
    author_of_change INT,
    FOREIGN KEY (ticket_id) REFERENCES ticket(ticket_id),
    FOREIGN KEY (type_id) REFERENCES type_of_change(type_id),
    FOREIGN KEY (author_of_change) REFERENCES users(user_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notification_event_type (
    event_type_id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(100) NOT NULL,
    type_description TEXT,
    is_active TINYINT(1) NOT NULL DEFAULT 1
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notification_history (
    notification_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ticket_changes_id INT NOT NULL,
    recipient_id INT NOT NULL,
    channel VARCHAR(20) NOT NULL DEFAULT 'in_app' CHECK (channel IN ('in_app', 'email', 'push')),
    subject_ VARCHAR(255),
    message_ TEXT,
    link_url VARCHAR(500),
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    read_at TIMESTAMP NULL,
    event_type_id INT NOT NULL,
    FOREIGN KEY (ticket_changes_id) REFERENCES ticket_changes(ticket_changes_id) ON DELETE CASCADE,
    FOREIGN KEY (recipient_id) REFERENCES users(user_id),
    FOREIGN KEY (event_type_id) REFERENCES notification_event_type(event_type_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE INDEX idx_notif_recipient_unread ON notification_history (recipient_id, notification_id DESC);
CREATE INDEX idx_notif_recipient_created ON notification_history (recipient_id, notification_id DESC);

CREATE INDEX idx_ticket_software ON ticket (software_id);
CREATE INDEX idx_ticket_changes_ticket ON ticket_changes (ticket_id);

CREATE INDEX idx_tester_ticket_tester ON tester_ticket (tester_id);
CREATE INDEX idx_dev_ticket_dev ON dev_ticket (dev_id);

CREATE TABLE IF NOT EXISTS software_tester (
    software_id INT,
    tester_id INT,
    FOREIGN KEY (software_id) REFERENCES software(software_id) ON DELETE CASCADE,
    FOREIGN KEY (tester_id) REFERENCES users(user_id) ON DELETE CASCADE,
    PRIMARY KEY (software_id, tester_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS software_dev (
    software_id INT,
    dev_id INT,
    FOREIGN KEY (software_id) REFERENCES software(software_id) ON DELETE CASCADE,
    FOREIGN KEY (dev_id) REFERENCES users(user_id) ON DELETE CASCADE,
    PRIMARY KEY (software_id, dev_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS revision (
    revision_id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_id INT NOT NULL,
    dev_id INT NOT NULL,
    revision_title VARCHAR(255),
    revision_description TEXT,
    fix_description TEXT,
    release_version VARCHAR(50),
    attachments TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'на проверке'
        CHECK (status IN ('на проверке', 'принято', 'отклонено')),
    FOREIGN KEY (ticket_id) REFERENCES ticket(ticket_id) ON DELETE CASCADE,
    FOREIGN KEY (dev_id) REFERENCES users(user_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;