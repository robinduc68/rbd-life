import { defineStore } from 'pinia'
import { api } from '@/api/client'

export const useDashboardStore = defineStore('dashboard', {
  state: () => ({ data: null, loading: false }),
  actions: {
    async fetch() { this.loading = true; try { this.data = await api.get('/api/dashboard') } finally { this.loading = false } },
  },
})
