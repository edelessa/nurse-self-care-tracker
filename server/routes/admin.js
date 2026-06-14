import { Router } from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

export function adminRoutes(pool, jwtSecret) {
  const router = Router()

  async function adminMiddleware(req, res, next) {
    const legacyPassword = req.headers['x-admin-password']
    if (legacyPassword === (process.env.ADMIN_PASSWORD || 'admin123')) {
      req.adminVia = 'password'
      return next()
    }

    const header = req.headers.authorization
    if (header?.startsWith('Bearer ')) {
      try {
        const decoded = jwt.verify(header.slice(7), jwtSecret)
        const result = await pool.query(
          'SELECT id, username, email, is_admin, is_active FROM users WHERE id = $1',
          [decoded.id]
        )
        const row = result.rows[0]
        if (row?.is_admin && row.is_active) {
          req.user = row
          req.adminVia = 'user'
          return next()
        }
      } catch {
        // fall through
      }
    }

    return res.status(401).json({ error: 'Admin access required' })
  }

  router.post('/verify', (req, res) => {
    const { password } = req.body
    const expected = process.env.ADMIN_PASSWORD || 'admin123'
    if (password !== expected) {
      return res.status(401).json({ error: 'Invalid admin password' })
    }
    res.json({ ok: true })
  })

  router.get('/tables', adminMiddleware, async (_req, res) => {
    try {
      const [users, journal, checkIns, stats] = await Promise.all([
        pool.query(
          `SELECT id, username, email, is_admin, is_active, created_at FROM users ORDER BY id`
        ),
        pool.query(
          `SELECT j.id, j.user_id, u.username, u.email, j.category, j.content,
                  j.entry_date, j.created_at, j.updated_at
           FROM journal_entries j
           JOIN users u ON u.id = j.user_id
           ORDER BY j.created_at DESC`
        ),
        pool.query(
          `SELECT c.id, c.user_id, u.username, c.check_in_type, c.energy_level,
                  c.feeling_word, c.carrying_from_last_shift, c.created_at
           FROM check_ins c
           JOIN users u ON u.id = c.user_id
           ORDER BY c.created_at DESC`
        ),
        pool.query(`
          SELECT
            (SELECT COUNT(*) FROM users)::int AS user_count,
            (SELECT COUNT(*) FROM journal_entries)::int AS journal_count,
            (SELECT COUNT(*) FROM check_ins)::int AS check_in_count
        `),
      ])

      res.json({
        stats: stats.rows[0],
        tables: {
          users: {
            name: 'users',
            columns: ['id', 'username', 'email', 'is_admin', 'is_active', 'created_at'],
            rows: users.rows,
          },
          journal_entries: {
            name: 'journal_entries',
            columns: ['id', 'user_id', 'username', 'email', 'category', 'content', 'entry_date', 'created_at', 'updated_at'],
            rows: journal.rows,
          },
          check_ins: {
            name: 'check_ins',
            columns: ['id', 'user_id', 'username', 'check_in_type', 'energy_level', 'feeling_word', 'carrying_from_last_shift', 'created_at'],
            rows: checkIns.rows,
          },
        },
      })
    } catch (err) {
      console.error('Admin tables error:', err)
      res.status(500).json({ error: 'Failed to load database tables' })
    }
  })

  router.delete('/journal/:id', adminMiddleware, async (req, res) => {
    try {
      const result = await pool.query(
        'DELETE FROM journal_entries WHERE id = $1 RETURNING id',
        [req.params.id]
      )
      if (!result.rows[0]) return res.status(404).json({ error: 'Entry not found' })
      res.json({ ok: true })
    } catch (err) {
      console.error('Admin delete journal error:', err)
      res.status(500).json({ error: 'Failed to delete entry' })
    }
  })

  router.delete('/users/:id', adminMiddleware, async (req, res) => {
    try {
      const targetId = Number(req.params.id)
      if (req.user?.id === targetId) {
        return res.status(400).json({ error: 'Cannot delete your own admin account' })
      }
      const result = await pool.query(
        'DELETE FROM users WHERE id = $1 AND is_admin = false RETURNING id',
        [targetId]
      )
      if (!result.rows[0]) {
        return res.status(404).json({ error: 'User not found or is protected admin' })
      }
      res.json({ ok: true })
    } catch (err) {
      console.error('Admin delete user error:', err)
      res.status(500).json({ error: 'Failed to delete user' })
    }
  })

  router.patch('/users/:id/active', adminMiddleware, async (req, res) => {
    try {
      const targetId = Number(req.params.id)
      const { active } = req.body
      if (typeof active !== 'boolean') {
        return res.status(400).json({ error: 'active must be true or false' })
      }
      if (req.user?.id === targetId) {
        return res.status(400).json({ error: 'Cannot change your own account status' })
      }

      const existing = await pool.query(
        'SELECT id, username, is_admin FROM users WHERE id = $1',
        [targetId]
      )
      if (!existing.rows[0]) {
        return res.status(404).json({ error: 'User not found' })
      }
      if (existing.rows[0].is_admin) {
        return res.status(400).json({ error: 'Admin accounts cannot be deactivated' })
      }

      await pool.query('UPDATE users SET is_active = $1 WHERE id = $2', [active, targetId])
      res.json({
        ok: true,
        message: active
          ? `Account reactivated for ${existing.rows[0].username}`
          : `Account deactivated for ${existing.rows[0].username}`,
      })
    } catch (err) {
      console.error('Admin set active error:', err)
      res.status(500).json({ error: 'Failed to update account status' })
    }
  })

  router.put('/users/:id/password', adminMiddleware, async (req, res) => {
    try {
      const targetId = Number(req.params.id)
      const { newPassword } = req.body
      if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters' })
      }

      const existing = await pool.query('SELECT id, username FROM users WHERE id = $1', [targetId])
      if (!existing.rows[0]) {
        return res.status(404).json({ error: 'User not found' })
      }

      const passwordHash = await bcrypt.hash(newPassword, 10)
      await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, targetId])
      await pool.query('DELETE FROM password_reset_tokens WHERE user_id = $1', [targetId])
      res.json({ ok: true, message: `Password updated for ${existing.rows[0].username}` })
    } catch (err) {
      console.error('Admin reset password error:', err)
      res.status(500).json({ error: 'Failed to reset password' })
    }
  })

  return router
}
