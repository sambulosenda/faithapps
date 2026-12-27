CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY,
  created TEXT NOT NULL DEFAULT (datetime('now')),
  kind TEXT NOT NULL CHECK (kind IN ('suggest', 'mistake')),
  app TEXT NOT NULL,
  message TEXT NOT NULL,
  email TEXT,
  done INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS messages_created ON messages (created);
