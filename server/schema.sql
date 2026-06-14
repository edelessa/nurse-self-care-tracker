-- After the Shift — PostgreSQL schema
-- Database name: nurse_self_care
--
-- Postico setup:
--   1. Connect to localhost (user: your Mac username, database: postgres)
--   2. Run: CREATE DATABASE nurse_self_care;
--   3. Connect to database nurse_self_care
--   4. Run this entire file (Query → Execute All)
--
-- Or from terminal: createdb nurse_self_care && psql nurse_self_care -f server/schema.sql

-- Users (accounts)
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  is_admin      BOOLEAN      NOT NULL DEFAULT false,
  is_active     BOOLEAN      NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Journal / gratitude posts (saved per user)
CREATE TABLE IF NOT EXISTS journal_entries (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category    VARCHAR(50) NOT NULL,
  content     TEXT NOT NULL,
  entry_date  DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Shift check-ins
CREATE TABLE IF NOT EXISTS check_ins (
  id                       SERIAL PRIMARY KEY,
  user_id                  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  check_in_type            VARCHAR(10) NOT NULL,
  energy_level             INTEGER NOT NULL,
  feeling_word             VARCHAR(100) NOT NULL,
  carrying_from_last_shift TEXT,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users (username);
CREATE INDEX IF NOT EXISTS idx_journal_user ON journal_entries (user_id);
CREATE INDEX IF NOT EXISTS idx_check_ins_user ON check_ins (user_id);

-- Password reset tokens (one-time links emailed to users)
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_user ON password_reset_tokens (user_id);
CREATE INDEX IF NOT EXISTS idx_password_reset_expires ON password_reset_tokens (expires_at);

-- Admin account (login: admin / test)
INSERT INTO users (username, email, password_hash, is_admin)
VALUES (
  'admin',
  'admin@test.local',
  '$2a$10$ixSzYDnUFdLfviLe8Q6csuPSxg.3NILBpJwkT6koYUPW3MbOEP1xK',
  true
)
ON CONFLICT (username) DO UPDATE SET
  password_hash = EXCLUDED.password_hash,
  is_admin = true,
  email = EXCLUDED.email;

-- View all journal posts with usernames:
-- SELECT j.id, u.username, u.email, j.category, j.content, j.entry_date, j.created_at
-- FROM journal_entries j
-- JOIN users u ON u.id = j.user_id
-- ORDER BY j.created_at DESC;
