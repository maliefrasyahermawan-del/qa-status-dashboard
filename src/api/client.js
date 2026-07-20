const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

const TOKEN_KEY = 'qa_dashboard_token'
const USER_KEY = 'qa_dashboard_user'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY)
  return raw ? JSON.parse(raw) : null
}

export function storeSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (auth) {
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  const isJson = res.headers.get('content-type')?.includes('application/json')
  const payload = isJson ? await res.json() : null

  if (!res.ok) {
    throw new ApiError(payload?.error || `Request failed (${res.status})`, res.status)
  }
  return payload
}

export const api = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  me: () => request('/auth/me'),
  createUser: (data) => request('/auth/users', { method: 'POST', body: data }),

  listBatches: () => request('/batches'),
  createBatch: (data) => request('/batches', { method: 'POST', body: data }),
  updateBatch: (id, data) => request(`/batches/${id}`, { method: 'PATCH', body: data }),
  decideBatch: (id, data) => request(`/batches/${id}/decide`, { method: 'POST', body: data }),
  getAudit: (id) => request(`/batches/${id}/audit`),
  importBatches: (rows) => request('/batches/import', { method: 'POST', body: { rows } }),
}

export { ApiError }
