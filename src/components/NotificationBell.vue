<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { api } from '@/api/client'

const open = ref(false)
const items = ref([])
const count = ref(0)
const loading = ref(false)
let timer = null

const meta = {
  task_due: { icon: '⏰', color: 'var(--amber)' },
  budget_alert: { icon: '⚠️', color: 'var(--coral)' },
  habit_pending: { icon: '○', color: 'var(--violet-soft)' },
}

async function load() {
  loading.value = true
  try {
    const r = await api.get('/api/notifications')
    items.value = r.items
    count.value = r.count
  } catch { /* silent */ } finally { loading.value = false }
}

function toggle() {
  open.value = !open.value
  if (open.value) load()
}
function onDocClick(e) {
  if (!e.target.closest('.bell-wrap')) open.value = false
}

onMounted(() => {
  load()
  timer = setInterval(load, 60000) // refresh every minute
  document.addEventListener('click', onDocClick)
})
onBeforeUnmount(() => {
  clearInterval(timer)
  document.removeEventListener('click', onDocClick)
})
</script>

<template>
  <div class="bell-wrap">
    <button class="btn btn-icon btn-ghost bell-btn" aria-label="Thông báo" @click.stop="toggle">
      <svg viewBox="0 0 24 24" width="20" height="20">
        <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"
          fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <span v-if="count" class="badge">{{ count > 9 ? '9+' : count }}</span>
    </button>

    <transition name="fade">
      <div v-if="open" class="popover card" @click.stop>
        <div class="po-head between row">
          <strong>Thông báo</strong>
          <span class="faint" style="font-size:12px">{{ count }} mục</span>
        </div>
        <div v-if="loading" class="po-empty muted">Đang tải…</div>
        <div v-else-if="!items.length" class="po-empty muted">Không có thông báo nào 🎉</div>
        <ul v-else class="po-list">
          <li v-for="(n, i) in items" :key="i" class="po-item">
            <span class="po-icon" :style="{ color: (meta[n.type] || {}).color }">{{ (meta[n.type] || {}).icon }}</span>
            <div class="po-text">
              <div class="po-title">{{ n.title }}</div>
              <div class="po-body muted">{{ n.body }}</div>
            </div>
          </li>
        </ul>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.bell-wrap { position: relative; }
.bell-btn { position: relative; }
.badge {
  position: absolute; top: 2px; right: 2px;
  min-width: 16px; height: 16px; padding: 0 4px;
  background: var(--coral); color: #fff;
  font-size: 10px; font-weight: 700; line-height: 16px;
  border-radius: 999px; text-align: center;
}
.popover {
  position: absolute; right: 0; top: calc(100% + 10px);
  width: min(340px, 86vw); padding: 0; overflow: hidden;
  box-shadow: var(--shadow); z-index: 50;
}
.po-head { padding: 14px 16px; border-bottom: 1px solid var(--line-soft); }
.po-empty { padding: 28px 16px; text-align: center; font-size: 14px; }
.po-list { list-style: none; margin: 0; padding: 6px; max-height: 360px; overflow-y: auto; }
.po-item { display: flex; gap: 10px; padding: 10px; border-radius: var(--radius-sm); }
.po-item:hover { background: var(--surface-2); }
.po-icon { font-size: 16px; flex-shrink: 0; }
.po-title { font-size: 13.5px; font-weight: 600; }
.po-body { font-size: 12.5px; margin-top: 2px; }
</style>
