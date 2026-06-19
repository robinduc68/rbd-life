import { defineStore } from 'pinia'
import { api, setToken, getToken } from '@/api/client'

export const useAuthStore = defineStore('auth', {
  state: () => ({ user: null, ready: false, loading: false }),
  getters: {
    isAuthed: (s) => !!s.user,
  },
  actions: {
    async bootstrap() {
      if (!getToken()) { this.ready = true; return }
      try {
        const { user } = await api.get('/api/auth/me')
        this.user = user
      } catch { setToken('') }
      this.ready = true
    },
    async register(payload) {
      this.loading = true
      try {
        const { token, user } = await api.post('/api/auth/register', payload)
        setToken(token); this.user = user
      } finally { this.loading = false }
    },
    async login(payload) {
      this.loading = true
      try {
        const { token, user } = await api.post('/api/auth/login', payload)
        setToken(token); this.user = user
      } finally { this.loading = false }
    },
    async loginGoogle(credential) {
      const { token, user } = await api.post('/api/auth/google', { credential })
      setToken(token); this.user = user
    },
    logout() { setToken(''); this.user = null },
  },
})
