INSERT INTO user_role (role_name) VALUES
    ('тестировщик'),
    ('разработчик'),
    ('администратор')
ON CONFLICT DO NOTHING;

INSERT INTO type_of_change (type_name, type_description)
SELECT v.name, v.descr
FROM (VALUES
    ('создание',             'Создание тикета'),
    ('изменение статуса',    'Смена статуса тикета'),
    ('изменение приоритета', 'Смена приоритета тикета'),
    ('редактирование',       'Изменение полей тикета'),
    ('комментарий',          'Добавление комментария')
) AS v(name, descr)
WHERE NOT EXISTS (SELECT 1 FROM type_of_change WHERE type_name = v.name);

INSERT INTO notification_event_type (code, title, type_description) VALUES
    ('ticket_updated',          'Изменение тикета',     'Любое изменение полей тикета'),
    ('ticket_status_changed',   'Смена статуса тикета', 'Изменение ticket_status'),
    ('ticket_priority_changed', 'Смена приоритета',     'Изменение ticket_priority'),
    ('comment_added',           'Новый комментарий',    'Добавлен комментарий к тикету')
ON CONFLICT (code) DO NOTHING;