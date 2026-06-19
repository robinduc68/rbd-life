<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUiStore } from '@/stores/ui'
import QuickAddModal from '@/components/QuickAddModal.vue'
import SearchModal from '@/components/SearchModal.vue'
import NotificationBell from '@/components/NotificationBell.vue'

const route = useRoute()
const router = useRouter()
const ui = useUiStore()

// Primary destinations shown in the mobile bottom bar (max 5 for thumb reach).
const primaryNav = [
  { name: 'dashboard', label: 'Hôm nay', icon: 'home' },
  { name: 'tasks', label: 'Việc', icon: 'check' },
  { name: 'finance', label: 'Tiền', icon: 'wallet' },
  { name: 'habits', label: 'Thói quen', icon: 'spark' },
]
// Full set for the desktop rail.
const fullNav = [
  { name: 'dashboard', label: 'Tổng quan', icon: 'home' },
  { name: 'tasks', label: 'Công việc', icon: 'check' },
  { name: 'planner', label: 'Lịch ngày', icon: 'clock' },
  { name: 'finance', label: 'Thu chi', icon: 'wallet' },
  { name: 'budget', label: 'Ngân sách', icon: 'gauge' },
  { name: 'goals', label: 'Mục tiêu', icon: 'target' },
  { name: 'habits', label: 'Thói quen', icon: 'spark' },
  { name: 'analytics', label: 'Thống kê', icon: 'chart' },
  { name: 'settings', label: 'Cài đặt', icon: 'gear' },
]

const title = computed(() => route.meta.title || 'Life OS')

const icons = {
  home: 'M3 11l9-8 9 8M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9',
  check: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  wallet: 'M3 7h18v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7zM3 7l2-3h12l2 3M16 13h.01',
  gauge: 'M12 14l4-4M5 19a9 9 0 1 1 14 0',
  target: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12 12h.01',
  spark: 'M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z',
  chart: 'M4 20V10M10 20V4M16 20v-7M20 20H3',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1l2-1.6-2-3.4-2.4 1a7 7 0 0 0-1.7-1l-.4-2.5H9.6l-.4 2.5a7 7 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.6a7 7 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 1.7 1l.4 2.5h4.8l.4-2.5a7 7 0 0 0 1.7-1l2.4 1 2-3.4-2-1.6a7 7 0 0 0 .1-1z',
  clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
}
</script>

<template>
  <div class="shell">
    <!-- Desktop sidebar -->
    <aside class="rail">
      <div class="brand">
        <div class="brand-mark">◐</div>
        <span class="brand-name">Life OS</span>
      </div>
      <nav class="rail-nav">
        <router-link v-for="n in fullNav" :key="n.name" :to="{ name: n.name }" class="rail-item"
          :class="{ active: route.name === n.name }">
          <svg viewBox="0 0 24 24" width="20" height="20"><path :d="icons[n.icon]" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>{{ n.label }}</span>
        </router-link>
      </nav>
      <button class="btn btn-primary rail-add" @click="ui.openQuickAdd('task')">
        <svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        Thêm nhanh
      </button>
    </aside>

    <!-- Main column -->
    <div class="main">
      <header class="topbar">
        <h1 class="topbar-title">{{ title }}</h1>
        <div class="row gap-8">
          <button class="btn btn-icon btn-ghost" aria-label="Tìm kiếm" @click="ui.toggleSearch(true)">
            <svg viewBox="0 0 24 24" width="20" height="20"><path d="M21 21l-4.3-4.3M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </button>
          <NotificationBell />
        </div>
      </header>

      <main class="content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in"><component :is="Component" /></transition>
        </router-view>
      </main>
    </div>

    <!-- Mobile FAB -->
    <button class="fab" aria-label="Thêm nhanh" @click="ui.openQuickAdd('task')">
      <svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>
    </button>

    <!-- Mobile bottom nav -->
    <nav class="bottom-nav">
      <router-link v-for="n in primaryNav" :key="n.name" :to="{ name: n.name }" class="bn-item"
        :class="{ active: route.name === n.name }">
        <svg viewBox="0 0 24 24" width="22" height="22"><path :d="icons[n.icon]" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span>{{ n.label }}</span>
      </router-link>
      <router-link :to="{ name: 'settings' }" class="bn-item" :class="{ active: route.name === 'settings' }">
        <svg viewBox="0 0 24 24" width="22" height="22"><path :d="icons.gear" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span>Cài đặt</span>
      </router-link>
    </nav>

    <QuickAddModal />
    <SearchModal />
  </div>
</template>

<style scoped>
.shell { min-height: 100%; display: flex; }

/* ---------- desktop rail ---------- */
.rail {
  width: 240px; flex-shrink: 0;
  background: var(--surface);
  border-right: 1px solid var(--line-soft);
  padding: 22px 16px;
  display: flex; flex-direction: column; gap: 8px;
  position: sticky; top: 0; height: 100vh;
}
.brand { display: flex; align-items: center; gap: 10px; padding: 4px 8px 18px; }
.brand-mark { font-size: 22px; color: var(--violet-soft); }
.brand-name { font-family: var(--font-display); font-weight: 700; font-size: 18px; }
.rail-nav { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.rail-item {
  display: flex; align-items: center; gap: 12px;
  padding: 11px 12px; border-radius: var(--radius-sm);
  color: var(--text-dim); font-size: 14px; font-weight: 500;
  transition: background 0.15s, color 0.15s;
}
.rail-item:hover { background: var(--surface-2); color: var(--text); }
.rail-item.active { background: var(--violet-glow); color: var(--violet-soft); }
.rail-add { margin-top: 8px; }

/* ---------- main ---------- */
.main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.topbar {
  position: sticky; top: 0; z-index: 20;
  display: flex; align-items: center; justify-content: space-between;
  padding: calc(14px + var(--safe-top)) 20px 14px;
  background: rgba(14, 16, 20, 0.78);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--line-soft);
}
.topbar-title { font-size: 19px; margin: 0; }
.content { flex: 1; padding-bottom: calc(var(--nav-h) + var(--safe-bottom) + 20px); }

/* ---------- FAB + bottom nav (mobile only) ---------- */
.fab, .bottom-nav { display: none; }

@media (max-width: 860px) {
  .rail { display: none; }
  .bottom-nav {
    display: flex; position: fixed; left: 0; right: 0; bottom: 0; z-index: 30;
    height: calc(var(--nav-h) + var(--safe-bottom));
    padding-bottom: var(--safe-bottom);
    background: rgba(21, 24, 31, 0.92);
    backdrop-filter: blur(16px);
    border-top: 1px solid var(--line-soft);
    justify-content: space-around; align-items: center;
  }
  .bn-item {
    display: flex; flex-direction: column; align-items: center; gap: 3px;
    color: var(--text-faint); font-size: 10.5px; font-weight: 600;
    flex: 1; padding: 6px 0; transition: color 0.15s;
  }
  .bn-item.active { color: var(--violet-soft); }
  .fab {
    display: flex; align-items: center; justify-content: center;
    position: fixed; right: 18px; z-index: 31;
    bottom: calc(var(--nav-h) + var(--safe-bottom) + 16px);
    width: 56px; height: 56px; border-radius: 18px; border: none;
    background: var(--violet); color: #fff;
    box-shadow: 0 10px 30px var(--violet-glow);
    cursor: pointer;
  }
  .fab:active { transform: scale(0.94); }
}
</style>
