<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { NModal } from 'naive-ui'
import { useRouter } from 'vue-router'
import { useUiStore } from '@/stores/ui'
import { api } from '@/api/client'

const ui = useUiStore()
const router = useRouter()

const q = ref('')
const results = ref([])
const loading = ref(false)
const inputEl = ref(null)
let seq = 0

const open = computed({
  get: () => ui.searchOpen,
  set: (v) => ui.toggleSearch(v),
})

const typeMeta = {
  task: { label: 'Công việc', route: 'tasks', icon: '✓' },
  expense: { label: 'Chi tiêu', route: 'finance', icon: '↓' },
  income: { label: 'Thu nhập', route: 'finance', icon: '↑' },
  goal: { label: 'Mục tiêu', route: 'goals', icon: '◎' },
  habit: { label: 'Thói quen', route: 'habits', icon: '✦' },
}

const grouped = computed(() => {
  const g = {}
  for (const r of results.value) (g[r.type] ||= []).push(r)
  return g
})

let debounce = null
watch(q, (val) => {
  clearTimeout(debounce)
  if (!val.trim()) { results.value = []; return }
  debounce = setTimeout(runSearch, 220)
})

async function runSearch() {
  const mine = ++seq
  loading.value = true
  try {
    const r = await api.get(`/api/search?q=${encodeURIComponent(q.value.trim())}`)
    if (mine === seq) results.value = r.results
  } catch { /* silent */ } finally { if (mine === seq) loading.value = false }
}

function goto(item) {
  ui.toggleSearch(false)
  router.push({ name: typeMeta[item.type].route })
}

watch(open, async (v) => {
  if (v) { q.value = ''; results.value = []; await nextTick(); inputEl.value?.focus() }
})
</script>

<template>
  <n-modal v-model:show="open" :auto-focus="false">
    <div class="search card">
      <div class="search-head">
        <svg viewBox="0 0 24 24" width="18" height="18" class="muted">
          <path d="M21 21l-4.3-4.3M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
        <input ref="inputEl" v-model="q" class="search-input" placeholder="Tìm công việc, chi tiêu, mục tiêu…" />
        <kbd class="esc" @click="ui.toggleSearch(false)">Esc</kbd>
      </div>

      <div class="search-body">
        <div v-if="loading" class="hint muted">Đang tìm…</div>
        <div v-else-if="q && !results.length" class="hint muted">Không tìm thấy kết quả cho “{{ q }}”.</div>
        <div v-else-if="!q" class="hint faint">Gõ để tìm trên toàn bộ dữ liệu của bạn.</div>

        <template v-for="(group, type) in grouped" :key="type">
          <div class="grp-label">{{ typeMeta[type].label }}</div>
          <button v-for="r in group" :key="type + r.id" class="res" @click="goto(r)">
            <span class="res-icon">{{ typeMeta[type].icon }}</span>
            <span class="res-label">{{ r.label }}</span>
            <span class="res-sub faint">{{ r.sub }}</span>
          </button>
        </template>
      </div>
    </div>
  </n-modal>
</template>

<style scoped>
.search { width: min(560px, 94vw); padding: 0; overflow: hidden; }
.search-head { display: flex; align-items: center; gap: 10px; padding: 16px 18px; border-bottom: 1px solid var(--line-soft); }
.search-input { flex: 1; background: transparent; border: none; outline: none; color: var(--text); font-size: 16px; font-family: var(--font-body); }
.esc { font-size: 11px; color: var(--text-faint); border: 1px solid var(--line); border-radius: 6px; padding: 2px 6px; cursor: pointer; }
.search-body { max-height: 56vh; overflow-y: auto; padding: 8px; }
.hint { padding: 28px 16px; text-align: center; font-size: 14px; }
.grp-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-faint); padding: 10px 12px 4px; }
.res { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; padding: 10px 12px; border: none; background: transparent; border-radius: var(--radius-sm); cursor: pointer; color: var(--text); }
.res:hover { background: var(--surface-2); }
.res-icon { color: var(--violet-soft); width: 18px; text-align: center; }
.res-label { flex: 1; font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.res-sub { font-size: 12px; flex-shrink: 0; }
</style>
