const API_BASE = import.meta.env.VITE_API_URL || '/api'

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message)
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
  adminPassword?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) headers.Authorization = `Bearer ${token}`
  if (adminPassword) headers['X-Admin-Password'] = adminPassword

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw new ApiError(data.error || 'Something went wrong', res.status)
  }
  return data as T
}

export interface AuthUser {
  id: number
  username: string
  email: string
  is_admin?: boolean
  created_at?: string
}

export interface AdminStats {
  user_count: number
  journal_count: number
  check_in_count: number
}

export interface JournalEntry {
  id: number
  user_id: number
  category: 'patient' | 'colleague' | 'personal' | 'human-moment'
  content: string
  date: string
  created_at: string
  updated_at: string
  username?: string
  email?: string
}

export interface DbTable {
  name: string
  columns: string[]
  rows: Record<string, unknown>[]
}

export const api = {
  register(body: { username: string; email: string; password: string }) {
    return request<{ token: string; user: AuthUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    })
  },

  login(body: { login: string; password: string }) {
    return request<{ token: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    })
  },

  me(token: string) {
    return request<{ user: AuthUser }>('/auth/me', {}, token)
  },

  changePassword(token: string, body: { currentPassword: string; newPassword: string }) {
    return request<{ ok: boolean; message: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(body),
    }, token)
  },

  forgotPassword(email: string) {
    return request<{ ok: boolean; message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    })
  },

  resetPassword(body: { token: string; newPassword: string }) {
    return request<{ ok: boolean; message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(body),
    })
  },

  getJournal(token: string) {
    return request<{ entries: JournalEntry[] }>('/journal', {}, token)
  },

  createJournal(token: string, body: { category: string; content: string }) {
    return request<{ entry: JournalEntry }>('/journal', {
      method: 'POST',
      body: JSON.stringify(body),
    }, token)
  },

  updateJournal(token: string, id: number, body: { category: string; content: string }) {
    return request<{ entry: JournalEntry }>(`/journal/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }, token)
  },

  deleteJournal(token: string, id: number) {
    return request<{ ok: boolean }>(`/journal/${id}`, { method: 'DELETE' }, token)
  },

  verifyAdmin(password: string) {
    return request<{ ok: boolean }>('/admin/verify', {
      method: 'POST',
      body: JSON.stringify({ password }),
    })
  },

  getAdminTables(tokenOrPassword: string, viaToken = false) {
    if (viaToken) {
      return request<{ stats: AdminStats; tables: Record<string, DbTable> }>('/admin/tables', {}, tokenOrPassword)
    }
    return request<{ stats: AdminStats; tables: Record<string, DbTable> }>('/admin/tables', {}, null, tokenOrPassword)
  },

  adminDeleteJournal(auth: { token?: string; adminPassword?: string }, id: number) {
    if (auth.token) {
      return request<{ ok: boolean }>(`/admin/journal/${id}`, { method: 'DELETE' }, auth.token)
    }
    return request<{ ok: boolean }>(`/admin/journal/${id}`, { method: 'DELETE' }, null, auth.adminPassword)
  },

  adminDeleteUser(auth: { token?: string; adminPassword?: string }, id: number) {
    if (auth.token) {
      return request<{ ok: boolean }>(`/admin/users/${id}`, { method: 'DELETE' }, auth.token)
    }
    return request<{ ok: boolean }>(`/admin/users/${id}`, { method: 'DELETE' }, null, auth.adminPassword)
  },

  adminResetPassword(auth: { token?: string; adminPassword?: string }, userId: number, newPassword: string) {
    const body = JSON.stringify({ newPassword })
    if (auth.token) {
      return request<{ ok: boolean; message: string }>(`/admin/users/${userId}/password`, {
        method: 'PUT',
        body,
      }, auth.token)
    }
    return request<{ ok: boolean; message: string }>(`/admin/users/${userId}/password`, {
      method: 'PUT',
      body,
    }, null, auth.adminPassword)
  },

  adminSetUserActive(auth: { token?: string; adminPassword?: string }, userId: number, active: boolean) {
    const body = JSON.stringify({ active })
    if (auth.token) {
      return request<{ ok: boolean; message: string }>(`/admin/users/${userId}/active`, {
        method: 'PATCH',
        body,
      }, auth.token)
    }
    return request<{ ok: boolean; message: string }>(`/admin/users/${userId}/active`, {
      method: 'PATCH',
      body,
    }, null, auth.adminPassword)
  },
}
