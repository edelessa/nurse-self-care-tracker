import { Router } from 'express'

const VALID_CATEGORIES = ['patient', 'colleague', 'personal', 'human-moment']

export function journalRoutes(pool, authMiddleware) {
  const router = Router()

  router.get('/', authMiddleware, async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT id, user_id, category, content,
                entry_date::text AS date, created_at, updated_at
         FROM journal_entries
         WHERE user_id = $1
         ORDER BY created_at DESC`,
        [req.user.id]
      )
      res.json({ entries: result.rows })
    } catch (err) {
      console.error('List journal error:', err)
      res.status(500).json({ error: 'Failed to load entries' })
    }
  })

  router.post('/', authMiddleware, async (req, res) => {
    try {
      const { category, content } = req.body
      if (!content?.trim()) return res.status(400).json({ error: 'Content is required' })
      if (!VALID_CATEGORIES.includes(category)) return res.status(400).json({ error: 'Invalid category' })

      const result = await pool.query(
        `INSERT INTO journal_entries (user_id, category, content)
         VALUES ($1, $2, $3)
         RETURNING id, user_id, category, content, entry_date::text AS date, created_at, updated_at`,
        [req.user.id, category, content.trim()]
      )
      res.status(201).json({ entry: result.rows[0] })
    } catch (err) {
      console.error('Create journal error:', err)
      res.status(500).json({ error: 'Failed to create entry' })
    }
  })

  router.put('/:id', authMiddleware, async (req, res) => {
    try {
      const { category, content } = req.body
      if (!content?.trim()) return res.status(400).json({ error: 'Content is required' })
      if (!VALID_CATEGORIES.includes(category)) return res.status(400).json({ error: 'Invalid category' })

      const result = await pool.query(
        `UPDATE journal_entries
         SET category = $1, content = $2, updated_at = NOW()
         WHERE id = $3 AND user_id = $4
         RETURNING id, user_id, category, content, entry_date::text AS date, created_at, updated_at`,
        [category, content.trim(), req.params.id, req.user.id]
      )
      if (!result.rows[0]) return res.status(404).json({ error: 'Entry not found' })
      res.json({ entry: result.rows[0] })
    } catch (err) {
      console.error('Update journal error:', err)
      res.status(500).json({ error: 'Failed to update entry' })
    }
  })

  router.delete('/:id', authMiddleware, async (req, res) => {
    try {
      const result = await pool.query(
        `DELETE FROM journal_entries WHERE id = $1 AND user_id = $2 RETURNING id`,
        [req.params.id, req.user.id]
      )
      if (!result.rows[0]) return res.status(404).json({ error: 'Entry not found' })
      res.json({ ok: true })
    } catch (err) {
      console.error('Delete journal error:', err)
      res.status(500).json({ error: 'Failed to delete entry' })
    }
  })

  return router
}
