<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useBudgetStore } from '@/stores/budget'
import { useToast } from '@/composables/useToast'
import { useFormat } from '@/composables/useFormat'

const budget = useBudgetStore()
const toast = useToast()
const { money } = useFormat()

const amountInput = ref('')

onMounted(load)
async function load() {
  await budget.fetch()
  amountInput.value = budget.summary?.budget || ''
}

const s = computed(() => budget.summary)
const statusColor = { green: 'var(--mint)', yellow: 'var(--amber)', red: 'var(--coral)' }
const statusText = { green: 'Tốt', yellow: 'Cần chú ý', red: 'Vượt mức' }

function shiftMonth(n) {
  const [y, m] = budget.month.split('-').map(Number)
  const d = new Date(y, m - 1 + n, 1)
  budget.month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  load()
}
const monthLabel = computed(() => {
  const [y, m] = budget.month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })
})

async function saveBudget() {
  const v = Number(amountInput.value)
  if (!v || v < 0) return toast.err('Nhập số ngân sách hợp lệ')
  try { await budget.set(v); toast.ok('Đã đặt ngân sách') }
  catch (e) { toast.err(e.message) }
}

// ring geometry
const R = 52
const C = 2 * Math.PI * R
const dash = computed(() => {
  const h = s.value?.health ?? 0
  return `${(h / 100) * C} ${C}`
})
</script>

<template>
  <div class="page stack" v-if="s">
    <div class="row between">
      <button class="btn btn-ghost btn-icon" @click="shiftMonth(-1)">‹</button>
      <div class="month-label">{{ monthLabel }}</div>
      <button class="btn btn-ghost btn-icon" @click="shiftMonth(1)">›</button>
    </div>

    <!-- set budget -->
    <div class="card card-pad-lg">
      <div class="eyebrow">Ngân sách tháng</div>
      <div class="row gap-12" style="margin-top:10px">
        <input v-model="amountInput" type="number" inputmode="decimal" class="input" placeholder="VD: 10000000" @keyup.enter="saveBudget" />
        <button class="btn btn-primary" @click="saveBudget">Lưu</button>
      </div>
    </div>

    <!-- health + daily limit -->
    <div class="grid main-grid">
      <div class="card card-pad-lg health">
        <div class="eyebrow">Sức khoẻ ngân sách</div>
        <div class="ring-wrap">
          <svg viewBox="0 0 120 120" width="132" height="132">
            <circle cx="60" cy="60" :r="R" fill="none" stroke="var(--line)" stroke-width="10" />
            <circle cx="60" cy="60" :r="R" fill="none" :stroke="statusColor[s.status]" stroke-width="10"
              stroke-linecap="round" :stroke-dasharray="dash" transform="rotate(-90 60 60)" class="ring-fg" />
          </svg>
          <div class="ring-center">
            <div class="ring-num num">{{ s.health }}</div>
            <div class="faint" style="font-size:11px">điểm</div>
          </div>
        </div>
        <div class="status-pill" :style="{ color: statusColor[s.status], background: `color-mix(in srgb, ${statusColor[s.status]} 16%, transparent)` }">
          {{ statusText[s.status] }}
        </div>
      </div>

      <div class="card card-pad-lg">
        <div class="eyebrow">Hạn mức mỗi ngày</div>
        <div class="daily num" :style="{ color: statusColor[s.status] }">{{ money(s.dailyLimit) }}</div>
        <div class="muted" style="font-size:13px">cho {{ s.daysLeft }} ngày còn lại trong tháng</div>

        <div class="progress" style="margin-top:20px">
          <span :style="{ width: Math.min(100, s.spentRatio) + '%', background: statusColor[s.status] }"></span>
        </div>
        <div class="row between" style="margin-top:8px; font-size:12.5px">
          <span class="muted">Đã dùng {{ s.spentRatio }}%</span>
          <span class="muted">{{ money(s.totalExpense) }} / {{ money(s.budget) }}</span>
        </div>
      </div>
    </div>

    <!-- breakdown -->
    <div class="grid stat-grid">
      <div class="card card-pad stat"><div class="faint">Ngân sách</div><div class="stat-v num">{{ money(s.budget) }}</div></div>
      <div class="card card-pad stat"><div class="faint">Tổng thu</div><div class="stat-v num text-mint">{{ money(s.totalIncome) }}</div></div>
      <div class="card card-pad stat"><div class="faint">Tổng chi</div><div class="stat-v num text-coral">{{ money(s.totalExpense) }}</div></div>
      <div class="card card-pad stat"><div class="faint">Còn lại</div>
        <div class="stat-v num" :class="s.remaining < 0 ? 'text-coral' : 'text-mint'">{{ money(s.remaining) }}</div></div>
    </div>

    <p class="muted note" v-if="s.budget === 0">
      Chưa đặt ngân sách cho tháng này. Nhập một con số phía trên để hệ thống tính hạn mức chi tiêu mỗi ngày và điểm sức khoẻ tài chính.
    </p>
  </div>
  <div v-else class="page"><div class="muted">Đang tải ngân sách…</div></div>
</template>

<style scoped>
.month-label { font-weight: 600; text-transform: capitalize; }
.main-grid { grid-template-columns: 1fr 1.4fr; }
.health { display: flex; flex-direction: column; align-items: center; }
.ring-wrap { position: relative; margin: 12px 0; }
.ring-fg { transition: stroke-dasharray .6s ease; }
.ring-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.ring-num { font-family: var(--font-display); font-size: 30px; font-weight: 700; }
.status-pill { padding: 5px 14px; border-radius: 999px; font-size: 13px; font-weight: 600; }
.daily { font-family: var(--font-display); font-size: 34px; font-weight: 700; margin: 8px 0 2px; }
.stat-grid { grid-template-columns: repeat(4, 1fr); }
.card-pad { padding: 16px; }
.stat-v { font-family: var(--font-display); font-weight: 700; font-size: 18px; margin-top: 6px; }
.note { font-size: 13.5px; }

@media (max-width: 760px) {
  .main-grid { grid-template-columns: 1fr; }
  .stat-grid { grid-template-columns: 1fr 1fr; }
}
</style>
