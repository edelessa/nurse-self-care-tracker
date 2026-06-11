import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool, initDb } from './db.js'
import { sendMail, registrationEmail, loginEmail } from './email.js'

const app = express()
const PORT = process.env.PORT || 3001
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'
const APP_URL = process.env.APP_URL || 'http://localhost:5173'

app.use(cors({ origin: [APP_URL, 'http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'], credentials: true }))
app.use(express.json())

function signToken(user) {
  return jwt.sign({ id: user.id, username: user.username, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ error: 'Not authenticated' })
  try {
    req.user = jwt.verify(header.slice(7), JWT_SECRET)
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

app.get('/api/health', (_req, res) => res.json({ ok: true }))

app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body
    if (!username?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' })
    }
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' })
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Invalid email address' })
    if (!/^[a-zA-Z0-9_]{3,50}$/.test(username)) {
      return res.status(400).json({ error: 'Username must be 3–50 characters (letters, numbers, underscore)' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email, created_at`,
      [username.trim(), email.trim().toLowerCase(), passwordHash]
    )
    const user = result.rows[0]
    const token = signToken(user)
    const mail = registrationEmail({ username: user.username, email: user.email, password, appUrl: APP_URL })
    await sendMail({ to: user.email, ...mail })
    res.status(201).json({ token, user })
  } catch (err) {
    if (err.code === '23505') {
      const field = err.detail?.includes('email') ? 'Email' : 'Username'
      return res.status(409).json({ error: `${field} already in use` })
    }
    if (err.code === 'ECONNREFUSED' || err.code === '3D000') {
      return res.status(503).json({ error: 'Database unavailable. Is PostgreSQL running and nurse_self_care created?' })
    }
    console.error('Register error:', err)
    res.status(500).json({ error: 'Registration failed' })
  }
})

app.post('/api/auth/login', async (req, res) => {
  try {
    const { login, password } = req.body
    if (!login?.trim() || !password) return res.status(400).json({ error: 'Email/username and password are required' })

    const result = await pool.query(
      `SELECT id, username, email, password_hash FROM users WHERE email = $1 OR LOWER(username) = $1`,
      [login.trim().toLowerCase()]
    )
    const user = result.rows[0]
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid email/username or password' })
    }
    const token = signToken(user)
    const safeUser = { id: user.id, username: user.username, email: user.email }
    const mail = loginEmail({ username: user.username, email: user.email, appUrl: APP_URL })
    await sendMail({ to: user.email, ...mail })
    res.json({ token, user: safeUser })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Login failed' })
  }
})

app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, username, email, created_at FROM users WHERE id = $1', [req.user.id])
    if (!result.rows[0]) return res.status(404).json({ error: 'User not found' })
    res.json({ user: result.rows[0] })
  } catch (err) {
    console.error('Me error:', err)
    res.status(500).json({ error: 'Failed to fetch user' })
  }
})

async function start() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is required. Copy server/.env.example to server/.env')
    process.exit(1)
  }
  await initDb()
  app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`))
}

start()
