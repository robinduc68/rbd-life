import { defineStore } from 'pinia'
import { api } from '@/api/client'

function curMonth() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` }

export const useFinanceStore = defineStore('finance', {
  state: () => ({ expenses: [], incomes: [], month: curMonth(), loading: false }),
  getters: {
    totalExpense: (s) => s.expenses.reduce((a, e) => a + e.amount, 0),
    totalIncome: (s) => s.incomes.reduce((a, e) => a + e.amount, 0),
  },
  actions: {
    async fetch() {
      this.loading = true
      try {
        const [ex, inc] = await Promise.all([
          api.get(`/api/expenses?month=${this.month}`),
          api.get(`/api/incomes?month=${this.month}`),
        ])
        this.expenses = ex.items; this.incomes = inc.items
      } finally { this.loading = false }
    },
    async addExpense(p) { const { item } = await api.post('/api/expenses', p); if (item.entry_date.startsWith(this.month)) this.expenses.unshift(item) },
    async updateExpense(id, p) { const { item } = await api.put(`/api/expenses/${id}`, p); this.expenses = this.expenses.map((e) => e.id === id ? item : e) },
    async removeExpense(id) { await api.del(`/api/expenses/${id}`); this.expenses = this.expenses.filter((e) => e.id !== id) },
    async addIncome(p) { const { item } = await api.post('/api/incomes', p); if (item.entry_date.startsWith(this.month)) this.incomes.unshift(item) },
    async updateIncome(id, p) { const { item } = await api.put(`/api/incomes/${id}`, p); this.incomes = this.incomes.map((e) => e.id === id ? item : e) },
    async removeIncome(id) { await api.del(`/api/incomes/${id}`); this.incomes = this.incomes.filter((e) => e.id !== id) },
  },
})
