import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', {
  state: () => ({
    quickAdd: null,      // null | 'task' | 'expense' | 'income' | 'habit'
    searchOpen: false,
  }),
  actions: {
    openQuickAdd(kind) { this.quickAdd = kind },
    closeQuickAdd() { this.quickAdd = null },
    toggleSearch(v) { this.searchOpen = v ?? !this.searchOpen },
  },
})
