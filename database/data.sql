INSERT IGNORE INTO user_role (role_name) VALUES
    ('тестировщик'),
    ('разработчик'),
    ('администратор');

INSERT INTO type_of_change (type_name, type_description)
SELECT v.name, v.descr
FROM (
    SELECT 'создание' AS name, 'Создание тикета' AS descr
    UNION ALL SELECT 'изменение статуса', 'Смена статуса тикета'
    UNION ALL SELECT 'изменение приоритета', 'Смена приоритета тикета'
    UNION ALL SELECT 'редактирование', 'Изменение полей тикета'
    UNION ALL SELECT 'комментарий', 'Добавление комментария'
) AS v
WHERE NOT EXISTS (SELECT 1 FROM type_of_change WHERE type_name = v.name);

INSERT IGNORE INTO notification_event_type (code, title, type_description) VALUES
    ('ticket_updated',          'Изменение тикета',     'Любое изменение полей тикета'),
    ('ticket_status_changed',   'Смена статуса тикета', 'Изменение ticket_status'),
    ('ticket_priority_changed', 'Смена приоритета',     'Изменение ticket_priority'),
    ('comment_added',           'Новый комментарий',    'Добавлен комментарий к тикету');