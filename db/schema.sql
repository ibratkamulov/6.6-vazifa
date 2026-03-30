
-- 1. Boardlar jadvali
CREATE TABLE IF NOT EXISTS boards (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Ro'yxatlar (lists) jadvali
CREATE TABLE IF NOT EXISTS lists (
    id         SERIAL PRIMARY KEY,
    board_id   INT NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    name       VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 3. Vazifalar (tasks) jadvali
CREATE TABLE IF NOT EXISTS tasks (
    id           SERIAL PRIMARY KEY,
    list_id      INT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
    title        VARCHAR(200) NOT NULL,
    description  TEXT,
    status       VARCHAR(20) NOT NULL DEFAULT 'Pending'
                 CHECK (status IN ('Pending', 'In Progress', 'Done')),
    completed_at TIMESTAMP,
    created_at   TIMESTAMP DEFAULT NOW()
);


-- 8. Avtomatlashtirish: status = 'Done' bo'lganda completed_at

CREATE OR REPLACE FUNCTION set_completed_at()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'Done' AND OLD.status <> 'Done' THEN
        NEW.completed_at = NOW();
    ELSIF NEW.status <> 'Done' THEN
        NEW.completed_at = NULL;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_completed_at
BEFORE UPDATE ON tasks
FOR EACH ROW
EXECUTE FUNCTION set_completed_at();


-- Namunaviy ma'lumotlar

INSERT INTO boards (name) VALUES ('Loyiha A'), ('Loyiha B');

INSERT INTO lists (board_id, name) VALUES
    (1, 'Backlog'), (1, 'Joriy Sprint'),
    (2, 'Backlog'), (2, 'Bajarilgan');

INSERT INTO tasks (list_id, title, description, status) VALUES
    (1, 'Login sahifasi',   'Foydalanuvchi kirish sahifasi', 'Pending'),
    (1, 'DB loyihalash',    'PostgreSQL schema',             'Done'),
    (2, 'API yozish',       'Express REST API',              'In Progress'),
    (3, 'UI dizayn',        'Figma mockup',                  'Pending'),
    (4, 'Testing',          'Unit testlar',                  'Done');
