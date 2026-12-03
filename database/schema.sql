CREATE TABLE IF NOT EXISTS user_role(
    role_id SERIAL PRIMARY KEY,
    role_name VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS users(
    user_id SERIAL PRIMARY KEY,
    user_name VARCHAR(50) NOT NULL,
    user_surname VARCHAR(50) NOT NULL,
    user_patronymic VARCHAR(50),
    role_id INT,
    sex VARCHAR(10) CHECK (sex IN ('женский', 'мужской')),
    FOREIGN KEY (role_id) REFERENCES user_role(role_id)
);

CREATE TABLE IF NOT EXISTS ticket(
    ticket_id SERIAL PRIMARY KEY,
    ticket_name VARCHAR(50),
    ticket_description TEXT,
    product_owner VARCHAR(100),
    repository_link VARCHAR(100),
    ts_link VARCHAR(100),
    playback_steps VARCHAR(500),
    attachments TEXT,
    ticket_priority INT,
    ticket_status VARCHAR(20) CHECK (ticket_status IN ('активен', 'закрыт', 'на рассмотрении')),
    software VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS tester_ticket(
    ticket_id INT,
    tester_id INT,
    FOREIGN KEY (ticket_id) REFERENCES ticket(ticket_id),
    FOREIGN KEY (tester_id) REFERENCES users(user_id),
    PRIMARY KEY (ticket_id, tester_id)
);

CREATE TABLE IF NOT EXISTS dev_ticket(
    ticket_id INT,
    dev_id INT,
    FOREIGN KEY (ticket_id) REFERENCES ticket(ticket_id),
    FOREIGN KEY (dev_id) REFERENCES users(user_id),
    PRIMARY KEY (ticket_id, dev_id)
);

CREATE TABLE IF NOT EXISTS  type_of_change(
    type_id SERIAL PRIMARY KEY,
    type_name VARCHAR(50),
    type_description TEXT
);

CREATE TABLE IF NOT EXISTS ticket_changes(
    ticket_changes_id SERIAL PRIMARY KEY,
    ticket_id INT,
    type_id INT,
    content_of_change TEXT,
    author_of_change INT,
    FOREIGN KEY (ticket_id) REFERENCES ticket(ticket_id),
    FOREIGN KEY (type_id) REFERENCES type_of_change(type_id),
    FOREIGN KEY (author_of_change) REFERENCES users(user_id)
);
