import { defineStore } from 'pinia'
import { api } from '@/api/client'

export const useGoalsStore = defineStore('goals', {
  state: () => ({ items: [], loading: false }),
  actions: {
    async fetch() { this.loading = true; try { const { goals } = await api.get('/api/goals'); this.items = goals } finally { this.loading = false } },
    async create(p) { const { goal } = await api.post('/api/goals', p); this.items.unshift(goal) },
    async update(id, p) { const { goal } = await api.put(`/api/goals/${id}`, p); this.items = this.items.map((g) => g.id === id ? goal : g) },
    async remove(id) { await api.del(`/api/goals/${id}`); this.items = this.items.filter((g) => g.id !== id) },
  },
})
