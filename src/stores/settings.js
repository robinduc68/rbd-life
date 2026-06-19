import { defineStore } from 'pinia'
import { api } from '@/api/client'

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    theme: 'dark', currency: 'VND', week_start: 1, default_budget: 0, locale: 'vi',
    profile: null, loaded: false,
  }),
  actions: {
    async load() {
      const { settings, profile } = await api.get('/api/settings')
      Object.assign(this, settings); this.profile = profile; this.loaded = true
    },
    async save(patch) {
      const { settings, profile } = await api.put('/api/settings', patch)
      Object.assign(this, settings); this.profile = profile
    },
  },
})
