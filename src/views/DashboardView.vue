<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDashboardStore } from '@/stores/dashboard'
import { useUiStore } from '@/stores/ui'
import { useFormat } from '@/composables/useFormat'

const dash = useDashboardStore()
const ui = useUiStore()
const router = useRouter()
const { money, date } = useFormat()

onMounted(() => dash.fetch())

const d = computed(() => dash.data)
const taskPct = computed(() => {
  const t = d.value?.tasks; if (!t || !t.total) return 0
  return Math.round((t.done / t.total) * 100)
})
const todayDate = computed(() => {
  const dt = d.value ? new Date(d.value.date) : new Date()
  return dt.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: 'long' })
})
const statusColor = { green: 'var(--mint)', yellow: 'var(--amber)', red: 'var(--coral)' }

const doneSet = computed(() => {
  const today = d.value?.date
  const set = new Set()
  for (const l of (d.value?.habitLogs || [])) if (l.log_date === today) set.add(l.habit_id)
  return set
})

const priColor = (p) => `var(--p-${p})`

const quick = [
  { kind: 'task', label: 'Công việc', icon: '✓' },
  { kind: 'expense', label: 'Chi tiêu', icon: '↓' },
  { kind: 'income', label: 'Thu nhập', icon: '↑' },
  { kind: 'habit', label: 'Thói quen', icon: '✦' },
]
</script>

<template>
  <div class="page stack" v-if="d">
    <!-- Hôm nay + Tài chính -->
    <div class="grid top-grid">
      <div class="card card-pad-lg">
        <div class="eyebrow">Hôm nay</div>
        <div class="today-date">{{ todayDate }}</div>
        <div class="row between" style="margin-top:18px">
          <div>
            <div class="big num">{{ d.tasks.done }}<span class="faint">/{{ d.tasks.total }}</span></div>
            <div class="muted" style="font-size:13px">công việc hoàn thành</div>
          </div>
          <div class="ring" :style="{ '--pct': taskPct }">
            <span class="num">{{ taskPct }}%</span>
          </div>
        </div>
      </div>

      <div class="card card-pad-lg">
        <div class="row between">
          <div class="eyebrow">Tài chính tháng</div>
          <span class="dot" :style="{ background: statusColor[d.budget.status] }"></span>
        </div>
        <div class="big num" style="margin-top:8px" :style="{ color: d.budget.remaining < 0 ? 'var(--coral)' : 'var(--text)' }">
          {{ money(d.budget.remaining) }}
        </div>
        <div class="muted" style="font-size:13px">còn lại / ngân sách {{ money(d.budget.budget) }}</div>
        <div class="progress" style="margin-top:14px">
          <span :style="{ width: Math.min(100, d.budget.spentRatio) + '%', background: statusColor[d.budget.status] }"></span>
        </div>
        <div class="row between" style="margin-top:10px; font-size:12.5px">
          <span class="text-mint">Thu {{ money(d.budget.totalIncome) }}</span>
          <span class="text-coral">Chi {{ money(d.budget.totalExpense) }}</span>
        </div>
      </div>
    </div>

    <!-- Quick actions -->
    <div class="qa-grid">
      <button v-for="q in quick" :key="q.kind" class="qa-btn card" @click="ui.openQuickAdd(q.kind)">
        <span class="qa-ic">{{ q.icon }}</span>
        <span>{{ q.label }}</span>
      </button>
    </div>

    <!-- Widgets -->
    <div class="grid widget-grid">
      <!-- Today tasks -->
      <div class="card card-pad-lg">
        <div class="row between"><h3 class="section-title">Công việc hôm nay</h3>
          <a class="link" @click="router.push({ name: 'tasks' })">Xem tất cả</a></div>
        <div v-if="!d.tasks.items.length" class="muted empty">Chưa có công việc nào hôm nay.</div>
        <ul v-else class="list">
          <li v-for="t in d.tasks.items" :key="t.id" class="li">
            <span class="dot" :style="{ background: priColor(t.priority) }"></span>
            <span class="li-main" :class="{ done: t.status === 'done' }">{{ t.title }}</span>
            <span class="faint mini">{{ t.status === 'done' ? '✓' : t.status === 'in_progress' ? '◐' : '○' }}</span>
          </li>
        </ul>
      </div>

      <!-- Recent expenses -->
      <div class="card card-pad-lg">
        <div class="row between"><h3 class="section-title">Chi tiêu gần đây</h3>
          <a class="link" @click="router.push({ name: 'finance' })">Xem tất cả</a></div>
        <div v-if="!d.recentExpenses.length" class="muted empty">Chưa ghi nhận chi tiêu.</div>
        <ul v-else class="list">
          <li v-for="e in d.recentExpenses" :key="e.id" class="li">
            <span class="li-main">{{ e.note || e.category }}</span>
            <span class="faint mini">{{ date(e.entry_date) }}</span>
            <span class="text-coral num">−{{ money(e.amount) }}</span>
          </li>
        </ul>
      </div>

      <!-- Active goals -->
      <div class="card card-pad-lg">
        <div class="row between"><h3 class="section-title">Mục tiêu đang thực hiện</h3>
          <a class="link" @click="router.push({ name: 'goals' })">Xem tất cả</a></div>
        <div v-if="!d.goals.length" class="muted empty">Chưa có mục tiêu nào.</div>
        <div v-else class="stack">
          <div v-for="g in d.goals" :key="g.id">
            <div class="row between" style="font-size:13.5px"><span>{{ g.title }}</span><span class="faint num">{{ g.progress }}%</span></div>
            <div class="progress" style="margin-top:6px"><span :style="{ width: g.progress + '%', background: 'var(--violet)' }"></span></div>
          </div>
        </div>
      </div>

      <!-- Habit streaks -->
      <div class="card card-pad-lg">
        <div class="row between"><h3 class="section-title">Thói quen</h3>
          <a class="link" @click="router.push({ name: 'habits' })">Xem tất cả</a></div>
        <div v-if="!d.habits.length" class="muted empty">Chưa có thói quen nào.</div>
        <div v-else class="habit-row">
          <div v-for="h in d.habits" :key="h.id" class="habit-chip" :class="{ on: doneSet.has(h.id) }">
            <span class="hc-ic">{{ h.icon }}</span>
            <span class="hc-name">{{ h.name }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="page"><div class="muted">Đang tải bảng điều khiển…</div></div>
</template>

<style scoped>
.top-grid { grid-template-columns: 1fr 1fr; }
.widget-grid { grid-template-columns: 1fr 1fr; }
.today-date { font-family: var(--font-display); font-size: 22px; font-weight: 600; text-transform: capitalize; margin-top: 6px; }
.big { font-family: var(--font-display); font-size: 32px; font-weight: 700; }
.ring {
  --pct: 0; width: 64px; height: 64px; border-radius: 50%; display: grid; place-items: center;
  background: radial-gradient(closest-side, var(--surface) 70%, transparent 71%),
    conic-gradient(var(--violet) calc(var(--pct) * 1%), var(--line) 0);
  font-size: 13px; font-weight: 700;
}
.qa-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.qa-btn { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px; cursor: pointer; border: 1px solid var(--line-soft); transition: border-color .15s, transform .1s; }
.qa-btn:hover { border-color: var(--violet); }
.qa-btn:active { transform: scale(.97); }
.qa-ic { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; background: var(--violet-glow); color: var(--violet-soft); font-size: 16px; }
.qa-btn span:last-child { font-size: 13px; font-weight: 600; }

.section-title { margin: 0; }
.link { color: var(--violet-soft); font-size: 13px; cursor: pointer; }
.empty { padding: 14px 0; font-size: 14px; }
.list { list-style: none; margin: 12px 0 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.li { display: flex; align-items: center; gap: 10px; font-size: 14px; }
.li-main { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.li-main.done { text-decoration: line-through; color: var(--text-faint); }
.mini { font-size: 12px; }
.habit-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.habit-chip { display: flex; align-items: center; gap: 7px; padding: 7px 11px; border-radius: 999px; background: var(--surface-2); font-size: 13px; }
.habit-chip.on { background: rgba(74, 222, 158, 0.14); color: var(--mint); }
.hc-ic { font-size: 14px; }

@media (max-width: 720px) {
  .top-grid, .widget-grid { grid-template-columns: 1fr; }
  .qa-grid { grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .qa-btn { padding: 12px 6px; }
  .qa-btn span:last-child { font-size: 11.5px; }
}
</style>
