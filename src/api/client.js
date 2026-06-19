// Lightweight fetch wrapper. Attaches JWT, normalises errors.
const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '')

let token = localStorage.getItem('los_token') || ''
export function setToken(t) {
  token = t || ''
  if (t) localStorage.setItem('los_token', t)
  else localStorage.removeItem('los_token')
}
export function getToken() { return token }

async function request(method, path, body, isRaw = false) {
  const headers = {}
  if (token) headers['Authorization'] = `Bearer ${token}`
  let init = { method, headers }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body)
  }
  const res = await fetch(`${BASE}${path}`, init)
  if (isRaw) return res
  let payload = null
  try { payload = await res.json() } catch { payload = null }
  if (res.status === 401) {
    setToken('')
    window.dispatchEvent(new CustomEvent('los:unauthorized'))
  }
  if (!res.ok || (payload && payload.ok === false)) {
    const msg = (payload && payload.error) || `Request failed (${res.status})`
    throw new Error(msg)
  }
  return payload ? payload.data : null
}

export const api = {
  get: (p) => request('GET', p),
  post: (p, b) => request('POST', p, b ?? {}),
  put: (p, b) => request('PUT', p, b ?? {}),
  del: (p) => request('DELETE', p),
  raw: (p) => request('GET', p, undefined, true),
  base: BASE,
}
