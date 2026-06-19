import { defineStore } from 'pinia'
import { api } from '@/api/client'

export const useTasksStore = defineStore('tasks', {
  state: () => ({ items: [], loading: false, query: '', filterPriority: '', sort: 'position' }),
  getters: {
    byStatus: (s) => (status) => s.items.filter((t) => t.status === status).sort((a, b) => a.position - b.position),
    counts: (s) => ({
      todo: s.items.filter((t) => t.status === 'todo').length,
      in_progress: s.items.filter((t) => t.status === 'in_progress').length,
      done: s.items.filter((t) => t.status === 'done').length,
    }),
  },
  actions: {
    async fetch() {
      this.loading = true
      try {
        const params = new URLSearchParams()
        if (this.query) params.set('q', this.query)
        if (this.filterPriority) params.set('priority', this.filterPriority)
        params.set('sort', this.sort)
        const { tasks } = await api.get(`/api/tasks?${params}`)
        this.items = tasks
      } finally { this.loading = false }
    },
    async create(payload) { const { task } = await api.post('/api/tasks', payload); this.items.push(task); return task },
    async update(id, patch) { const { task } = await api.put(`/api/tasks/${id}`, patch); this.items = this.items.map((t) => (t.id === id ? task : t)) },
    async remove(id) { await api.del(`/api/tasks/${id}`); this.items = this.items.filter((t) => t.id !== id) },
    async move(id, status, position) {
      const t = this.items.find((x) => x.id === id); if (t) { t.status = status; t.position = position }
      await api.post('/api/tasks/reorder', { items: [{ id, status, position }] })
    },
  },
})
