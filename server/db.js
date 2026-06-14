import pg from 'pg'
import bcrypt from 'bcryptjs'

const { Pool } = pg

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

export async function seedAdminUser(client) {
  const passwordHash = await bcrypt.hash('test', 10)
  await client.query(
    `INSERT INTO users (username, email, password_hash, is_admin)
     VALUES ('admin', 'admin@test.local', $1, true)
     ON CONFLICT (username) DO UPDATE SET
       password_hash = EXCLUDED.password_hash,
       is_admin = true,
       email = EXCLUDED.email`,
    [passwordHash]
  )
  console.log('Admin user ready: username admin, password test')
}

export async function initDb() {
  const client = await pool.connect()
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id            SERIAL PRIMARY KEY,
        username      VARCHAR(50)  NOT NULL UNIQUE,
        email         VARCHAR(255) NOT NULL UNIQUE,
        password_hash TEXT         NOT NULL,
        is_admin      BOOLEAN      NOT NULL DEFAULT false,
        created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
      )
    `)
    await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT false`)
    await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true`)
    await client.query(`CREATE INDEX IF NOT EXISTS idx_users_email ON users (email)`)
    await client.query(`CREATE INDEX IF NOT EXISTS idx_users_username ON users (username)`)

    await client.query(`
      CREATE TABLE IF NOT EXISTS journal_entries (
        id          SERIAL PRIMARY KEY,
        user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        category    VARCHAR(50) NOT NULL,
        content     TEXT NOT NULL,
        entry_date  DATE NOT NULL DEFAULT CURRENT_DATE,
        created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)
    await client.query(`CREATE INDEX IF NOT EXISTS idx_journal_user ON journal_entries (user_id)`)

    await client.query(`
      CREATE TABLE IF NOT EXISTS check_ins (
        id                      SERIAL PRIMARY KEY,
        user_id                 INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        check_in_type           VARCHAR(10) NOT NULL,
        energy_level            INTEGER NOT NULL,
        feeling_word            VARCHAR(100) NOT NULL,
        carrying_from_last_shift TEXT,
        created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)
    await client.query(`CREATE INDEX IF NOT EXISTS idx_check_ins_user ON check_ins (user_id)`)

    await client.query(`
      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id         SERIAL PRIMARY KEY,
        user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash TEXT NOT NULL UNIQUE,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)
    await client.query(`CREATE INDEX IF NOT EXISTS idx_password_reset_user ON password_reset_tokens (user_id)`)
    await client.query(`CREATE INDEX IF NOT EXISTS idx_password_reset_expires ON password_reset_tokens (expires_at)`)

    await seedAdminUser(client)
  } finally {
    client.release()
  }
}
