import { defineStore } from 'pinia'
import { api } from '@/api/client'

export const useHabitsStore = defineStore('habits', {
  state: () => ({ items: [], loading: false }),
  actions: {
    async fetch() { this.loading = true; try { const { habits } = await api.get('/api/habits'); this.items = habits } finally { this.loading = false } },
    async create(p) { const { habit } = await api.post('/api/habits', p); this.items.push(habit) },
    async update(id, p) { const { habit } = await api.put(`/api/habits/${id}`, p); this.items = this.items.map((h) => h.id === id ? { ...h, ...habit } : h) },
    async remove(id) { await api.del(`/api/habits/${id}`); this.items = this.items.filter((h) => h.id !== id) },
    async toggle(id, date) {
      const r = await api.post(`/api/habits/${id}/toggle`, date ? { date } : {})
      this.items = this.items.map((h) => h.id === id
        ? { ...h, dates: r.dates, current_streak: r.current_streak, longest_streak: r.longest_streak, done_today: r.dates.includes(new Date().toISOString().slice(0,10)) }
        : h)
    },
  },
})
