import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { pool, initDb } from './db.js'
import { sendMail, registrationEmail, loginEmail, passwordResetEmail } from './email.js'
import { journalRoutes } from './routes/journal.js'
import { adminRoutes } from './routes/admin.js'

const app = express()
const PORT = process.env.PORT || 3001
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'
const APP_URL = process.env.APP_URL || 'http://localhost:5173'
const RESET_TOKEN_HOURS = Number(process.env.RESET_TOKEN_HOURS || 1)

app.use(cors({ origin: [APP_URL, 'http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'], credentials: true }))
app.use(express.json())

function signToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email, is_admin: !!user.is_admin },
    JWT_SECRET,
    { expiresIn: '7d' }
  )
}

function toSafeUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    is_admin: !!user.is_admin,
    created_at: user.created_at,
  }
}

async function authMiddleware(req, res, next) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ error: 'Not authenticated' })
  try {
    const decoded = jwt.verify(header.slice(7), JWT_SECRET)
    const result = await pool.query(
      'SELECT id, username, email, is_admin, is_active FROM users WHERE id = $1',
      [decoded.id]
    )
    const user = result.rows[0]
    if (!user) return res.status(401).json({ error: 'Not authenticated' })
    if (!user.is_active) {
      return res.status(403).json({ error: 'Account deactivated. Contact an administrator.' })
    }
    req.user = user
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

function hashResetToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function createResetToken() {
  return crypto.randomBytes(32).toString('hex')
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
      `INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3)
       RETURNING id, username, email, is_admin, created_at`,
      [username.trim(), email.trim().toLowerCase(), passwordHash]
    )
    const user = result.rows[0]
    const token = signToken(user)
    try {
      const mail = registrationEmail({ username: user.username, email: user.email, password, appUrl: APP_URL })
      await sendMail({ to: user.email, ...mail })
    } catch (mailErr) {
      console.error('Registration email failed:', mailErr)
    }
    res.status(201).json({ token, user: toSafeUser(user) })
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
      `SELECT id, username, email, password_hash, is_admin, is_active
       FROM users WHERE LOWER(email) = $1 OR LOWER(username) = $1`,
      [login.trim().toLowerCase()]
    )
    const user = result.rows[0]
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid email/username or password' })
    }
    if (!user.is_active) {
      return res.status(403).json({ error: 'Account deactivated. Contact an administrator.' })
    }
    const token = signToken(user)
    const mail = loginEmail({ username: user.username, email: user.email, appUrl: APP_URL })
    try {
      await sendMail({ to: user.email, ...mail })
    } catch (mailErr) {
      console.error('Login notification email failed:', mailErr)
    }
    res.json({ token, user: toSafeUser(user) })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Login failed' })
  }
})

app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, username, email, is_admin, created_at FROM users WHERE id = $1',
      [req.user.id]
    )
    if (!result.rows[0]) return res.status(404).json({ error: 'User not found' })
    res.json({ user: toSafeUser(result.rows[0]) })
  } catch (err) {
    console.error('Me error:', err)
    res.status(500).json({ error: 'Failed to fetch user' })
  }
})

app.post('/api/auth/change-password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password are required' })
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' })
    }
    if (currentPassword === newPassword) {
      return res.status(400).json({ error: 'New password must be different from current password' })
    }

    const result = await pool.query(
      'SELECT id, password_hash FROM users WHERE id = $1',
      [req.user.id]
    )
    const user = result.rows[0]
    if (!user || !(await bcrypt.compare(currentPassword, user.password_hash))) {
      return res.status(401).json({ error: 'Current password is incorrect' })
    }

    const passwordHash = await bcrypt.hash(newPassword, 10)
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, req.user.id])
    await pool.query('DELETE FROM password_reset_tokens WHERE user_id = $1', [req.user.id])
    res.json({ ok: true, message: 'Password updated successfully' })
  } catch (err) {
    console.error('Change password error:', err)
    res.status(500).json({ error: 'Failed to change password' })
  }
})

app.post('/api/auth/forgot-password', async (req, res) => {
  const genericMessage = 'If that email is registered, we sent a password reset link.'
  try {
    const { email } = req.body
    if (!email?.trim()) {
      return res.status(400).json({ error: 'Email is required' })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Invalid email address' })
    }

    const result = await pool.query(
      'SELECT id, username, email FROM users WHERE LOWER(email) = $1',
      [email.trim().toLowerCase()]
    )
    const user = result.rows[0]

    if (user) {
      const token = createResetToken()
      const tokenHash = hashResetToken(token)
      const expiresAt = new Date(Date.now() + RESET_TOKEN_HOURS * 60 * 60 * 1000)

      await pool.query('DELETE FROM password_reset_tokens WHERE user_id = $1', [user.id])
      await pool.query(
        'INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
        [user.id, tokenHash, expiresAt]
      )

      const resetUrl = `${APP_URL}/reset-password?token=${token}`
      const mail = passwordResetEmail({
        username: user.username,
        resetUrl,
        expiresHours: RESET_TOKEN_HOURS,
      })
      await sendMail({ to: user.email, ...mail })
    }

    res.json({ ok: true, message: genericMessage })
  } catch (err) {
    console.error('Forgot password error:', err)
    res.status(500).json({ error: 'Failed to process password reset request' })
  }
})

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body
    if (!token?.trim() || !newPassword) {
      return res.status(400).json({ error: 'Reset token and new password are required' })
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' })
    }

    const tokenHash = hashResetToken(token.trim())
    const result = await pool.query(
      `SELECT t.user_id, t.expires_at
       FROM password_reset_tokens t
       WHERE t.token_hash = $1`,
      [tokenHash]
    )
    const row = result.rows[0]
    if (!row || new Date(row.expires_at) <= new Date()) {
      return res.status(400).json({ error: 'Invalid or expired reset link. Request a new one.' })
    }

    const passwordHash = await bcrypt.hash(newPassword, 10)
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, row.user_id])
    await pool.query('DELETE FROM password_reset_tokens WHERE user_id = $1', [row.user_id])

    res.json({ ok: true, message: 'Password reset successfully. You can sign in with your new password.' })
  } catch (err) {
    console.error('Reset password error:', err)
    res.status(500).json({ error: 'Failed to reset password' })
  }
})

app.use('/api/journal', journalRoutes(pool, authMiddleware))
app.use('/api/admin', adminRoutes(pool, JWT_SECRET))

async function start() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is required. Copy server/.env.example to server/.env')
    process.exit(1)
  }
  await initDb()
  const server = app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`))
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\nPort ${PORT} is already in use. Stop the other server first:\n  kill $(lsof -t -i :${PORT})\n`)
      process.exit(1)
    }
    throw err
  })
}

start()
