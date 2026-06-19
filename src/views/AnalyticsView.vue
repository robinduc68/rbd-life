<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import Chart from 'chart.js/auto'
import { api } from '@/api/client'
import { useToast } from '@/composables/useToast'
import { useFormat } from '@/composables/useFormat'

const toast = useToast()
const { compact } = useFormat()

const months = ref(6)
const data = ref(null)
const loading = ref(false)
const charts = []

const C = {
  violet: '#7C6CFF', mint: '#4ADE9E', coral: '#FF6B6B', amber: '#FBBF24', sky: '#5AB8FF',
  grid: 'rgba(255,255,255,0.06)', text: '#9AA0AB',
}
const PALETTE = [C.violet, C.mint, C.amber, C.sky, C.coral, '#B084FF', '#34D399', '#F472B6']

const refMonthly = ref(null)
const refTrend = ref(null)
const refCat = ref(null)
const refHabit = ref(null)
const taskRate = ref(0)

function destroyAll() { while (charts.length) charts.pop().destroy() }

const baseOpts = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { labels: { color: C.text, boxWidth: 12, font: { size: 11 } } } },
  scales: {
    x: { ticks: { color: C.text, font: { size: 10 } }, grid: { color: C.grid } },
    y: { ticks: { color: C.text, font: { size: 10 }, callback: (v) => compact(v) }, grid: { color: C.grid } },
  },
}

async function load() {
  loading.value = true
  try {
    data.value = await api.get(`/api/analytics?months=${months.value}`)
    taskRate.value = data.value.taskCompletion.rate
    await nextTick()
    render()
  } catch (e) { toast.err(e.message) } finally { loading.value = false }
}

function render() {
  destroyAll()
  const d = data.value
  if (!d) return

  // Monthly income vs expense (bars)
  charts.push(new Chart(refMonthly.value, {
    type: 'bar',
    data: {
      labels: d.labels,
      datasets: [
        { label: 'Thu', data: d.incomeByMonth, backgroundColor: C.mint, borderRadius: 6 },
        { label: 'Chi', data: d.expenseByMonth, backgroundColor: C.coral, borderRadius: 6 },
      ],
    },
    options: baseOpts,
  }))

  // Budget vs spending trend (lines)
  charts.push(new Chart(refTrend.value, {
    type: 'line',
    data: {
      labels: d.labels,
      datasets: [
        { label: 'Ngân sách', data: d.budgetTrend, borderColor: C.violet, backgroundColor: 'transparent', tension: 0.35, borderWidth: 2, pointRadius: 3 },
        { label: 'Chi tiêu', data: d.expenseByMonth, borderColor: C.amber, backgroundColor: 'transparent', tension: 0.35, borderWidth: 2, pointRadius: 3 },
      ],
    },
    options: baseOpts,
  }))

  // Expense by category (doughnut)
  if (d.expenseByCategory.length) {
    charts.push(new Chart(refCat.value, {
      type: 'doughnut',
      data: {
        labels: d.expenseByCategory.map((r) => r.category),
        datasets: [{ data: d.expenseByCategory.map((r) => r.total), backgroundColor: PALETTE, borderWidth: 0 }],
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '62%',
        plugins: { legend: { position: 'right', labels: { color: C.text, boxWidth: 12, font: { size: 11 } } } },
      },
    }))
  }

  // Habit completion (horizontal bars)
  if (d.habitCompletion.length) {
    charts.push(new Chart(refHabit.value, {
      type: 'bar',
      data: {
        labels: d.habitCompletion.map((r) => r.name),
        datasets: [{ label: '% trong 30 ngày', data: d.habitCompletion.map((r) => r.rate), backgroundColor: C.violet, borderRadius: 6 }],
      },
      options: {
        ...baseOpts, indexAxis: 'y',
        scales: {
          x: { max: 100, ticks: { color: C.text, callback: (v) => v + '%' }, grid: { color: C.grid } },
          y: { ticks: { color: C.text, font: { size: 11 } }, grid: { display: false } },
        },
        plugins: { legend: { display: false } },
      },
    }))
  }
}

onMounted(load)
onBeforeUnmount(destroyAll)
</script>

<template>
  <div class="page stack">
    <div class="row between">
      <span class="muted">Khoảng thời gian</span>
      <select v-model.number="months" class="select mini" @change="load">
        <option :value="3">3 tháng</option><option :value="6">6 tháng</option><option :value="12">12 tháng</option>
      </select>
    </div>

    <!-- KPI -->
    <div class="kpi-grid" v-if="data">
      <div class="card card-pad kpi"><div class="faint">Tỉ lệ hoàn thành việc</div><div class="kpi-v num text-violet">{{ taskRate }}%</div>
        <div class="faint mini">{{ data.taskCompletion.done }}/{{ data.taskCompletion.total }} công việc</div></div>
      <div class="card card-pad kpi"><div class="faint">Tổng chi ({{ months }} tháng)</div>
        <div class="kpi-v num text-coral">{{ compact(data.expenseByMonth.reduce((a,b)=>a+b,0)) }}</div></div>
      <div class="card card-pad kpi"><div class="faint">Tổng thu ({{ months }} tháng)</div>
        <div class="kpi-v num text-mint">{{ compact(data.incomeByMonth.reduce((a,b)=>a+b,0)) }}</div></div>
    </div>

    <div class="chart-grid">
      <div class="card card-pad-lg chart-card">
        <h3 class="section-title">Thu & Chi theo tháng</h3>
        <div class="canvas-wrap"><canvas ref="refMonthly"></canvas></div>
      </div>
      <div class="card card-pad-lg chart-card">
        <h3 class="section-title">Ngân sách vs Chi tiêu</h3>
        <div class="canvas-wrap"><canvas ref="refTrend"></canvas></div>
      </div>
      <div class="card card-pad-lg chart-card">
        <h3 class="section-title">Chi tiêu theo hạng mục</h3>
        <div class="canvas-wrap" v-show="data && data.expenseByCategory.length"><canvas ref="refCat"></canvas></div>
        <div v-if="data && !data.expenseByCategory.length" class="muted empty">Chưa có dữ liệu chi tiêu.</div>
      </div>
      <div class="card card-pad-lg chart-card">
        <h3 class="section-title">Hoàn thành thói quen</h3>
        <div class="canvas-wrap" v-show="data && data.habitCompletion.length"><canvas ref="refHabit"></canvas></div>
        <div v-if="data && !data.habitCompletion.length" class="muted empty">Chưa có thói quen nào.</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.select.mini { width: auto; padding: 8px 10px; font-size: 13px; }
.kpi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.card-pad { padding: 16px; }
.kpi-v { font-family: var(--font-display); font-weight: 700; font-size: 24px; margin: 6px 0 2px; }
.mini { font-size: 11.5px; }
.chart-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.chart-card { display: flex; flex-direction: column; }
.canvas-wrap { position: relative; height: 260px; margin-top: 8px; }
.empty { padding: 40px 0; text-align: center; }
@media (max-width: 820px) {
  .kpi-grid { grid-template-columns: 1fr; }
  .chart-grid { grid-template-columns: 1fr; }
}
</style>
