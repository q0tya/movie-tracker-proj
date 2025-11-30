-- Добавление недостающих колонок в таблицу tracker
ALTER TABLE tracker 
ADD COLUMN IF NOT EXISTS overview TEXT,
ADD COLUMN IF NOT EXISTS backdrop_path VARCHAR(500),
ADD COLUMN IF NOT EXISTS original_language VARCHAR(10);
