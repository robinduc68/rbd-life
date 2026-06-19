import { defineStore } from 'pinia'
import { api } from '@/api/client'

function curMonth() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` }

export const useBudgetStore = defineStore('budget', {
  state: () => ({ month: curMonth(), summary: null, loading: false }),
  actions: {
    async fetch(month) {
      this.month = month || this.month
      this.loading = true
      try { this.summary = await api.get(`/api/budget?month=${this.month}`) }
      finally { this.loading = false }
    },
    async set(amount) { this.summary = await api.put('/api/budget', { month: this.month, amount }) },
  },
})
