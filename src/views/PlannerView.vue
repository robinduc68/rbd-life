<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { NModal } from 'naive-ui'
import { api } from '@/api/client'
import { useToast } from '@/composables/useToast'

const toast = useToast()
const today = () => new Date().toISOString().slice(0, 10)

const day = ref(today())
const plans = ref([])
const loading = ref(false)

const HOURS = Array.from({ length: 24 }, (_, h) => h) // 0..23
const colors = ['violet', 'mint', 'amber', 'sky', 'coral']
const colorVar = (c) => `var(--${c || 'violet'})`

const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }
const toHHMM = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`

async function load() {
  loading.value = true
  try { const r = await api.get(`/api/plans?date=${day.value}`); plans.value = r.plans }
  catch (e) { toast.err(e.message) } finally { loading.value = false }
}
onMounted(load)

// position blocks: 1 minute = (60/60)px → use 1px per min, hour row = 60px
const PX_PER_MIN = 1
function blockStyle(p) {
  return {
    top: p.start_min * PX_PER_MIN + 'px',
    height: Math.max(22, (p.end_min - p.start_min) * PX_PER_MIN) + 'px',
    borderLeftColor: colorVar(p.color),
    background: `color-mix(in srgb, ${colorVar(p.color)} 14%, var(--surface))`,
  }
}

// editor
const editing = ref(false)
const form = reactive({ id: null, title: '', start: '09:00', end: '10:00', color: 'violet', note: '' })

function openNew(hour = 9) {
  Object.assign(form, { id: null, title: '', start: toHHMM(hour * 60), end: toHHMM(hour * 60 + 60), color: 'violet', note: '' })
  editing.value = true
}
function openEdit(p) {
  Object.assign(form, { id: p.id, title: p.title, start: toHHMM(p.start_min), end: toHHMM(p.end_min), color: p.color, note: p.note || '' })
  editing.value = true
}
async function save() {
  if (!form.title.trim()) return toast.err('Nhập tên hoạt động')
  const s = toMin(form.start), e = toMin(form.end)
  if (e <= s) return toast.err('Giờ kết thúc phải sau giờ bắt đầu')
  const payload = { plan_date: day.value, title: form.title, start_min: s, end_min: e, color: form.color, note: form.note }
  try {
    if (form.id) await api.put(`/api/plans/${form.id}`, payload)
    else await api.post('/api/plans', payload)
    editing.value = false; await load(); toast.ok('Đã lưu')
  } catch (err) { toast.err(err.message) }
}
async function remove() {
  try { await api.del(`/api/plans/${form.id}`); editing.value = false; await load(); toast.ok('Đã xoá') }
  catch (e) { toast.err(e.message) }
}

const dayLabel = computed(() => new Date(day.value).toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: 'long' }))
function shift(n) { const d = new Date(day.value); d.setDate(d.getDate() + n); day.value = d.toISOString().slice(0, 10); load() }
</script>

<template>
  <div class="page">
    <div class="toolbar card">
      <button class="btn btn-ghost btn-icon" @click="shift(-1)">‹</button>
      <div class="day-label">{{ dayLabel }}</div>
      <button class="btn btn-ghost btn-icon" @click="shift(1)">›</button>
      <input type="date" v-model="day" class="select mini" @change="load" />
      <button class="btn btn-primary" @click="openNew()">+ Hoạt động</button>
    </div>

    <div class="timeline card">
      <div class="grid-hours">
        <div v-for="h in HOURS" :key="h" class="hour" @click="openNew(h)">
          <span class="hour-label">{{ String(h).padStart(2, '0') }}:00</span>
        </div>
      </div>
      <div class="blocks">
        <div v-for="p in plans" :key="p.id" class="block" :style="blockStyle(p)" @click="openEdit(p)">
          <div class="block-title">{{ p.title }}</div>
          <div class="block-time faint">{{ toHHMM(p.start_min) }}–{{ toHHMM(p.end_min) }}</div>
        </div>
      </div>
    </div>

    <n-modal v-model:show="editing" :auto-focus="false">
      <div class="card card-pad-lg editor">
        <h3 class="section-title">{{ form.id ? 'Sửa hoạt động' : 'Hoạt động mới' }}</h3>
        <div class="field"><label>Tên</label>
          <input v-model="form.title" class="input" placeholder="VD: Gym, Họp, Coding…" /></div>
        <div class="row gap-12">
          <div class="field" style="flex:1"><label>Bắt đầu</label><input v-model="form.start" type="time" class="input" /></div>
          <div class="field" style="flex:1"><label>Kết thúc</label><input v-model="form.end" type="time" class="input" /></div>
        </div>
        <div class="field"><label>Màu</label>
          <div class="swatches">
            <button v-for="c in colors" :key="c" class="sw" :class="{ on: form.color === c }"
              :style="{ background: colorVar(c) }" @click="form.color = c"></button>
          </div>
        </div>
        <div class="field"><label>Ghi chú</label>
          <input v-model="form.note" class="input" placeholder="Tuỳ chọn" /></div>
        <div class="row between" style="margin-top:6px">
          <button v-if="form.id" class="btn btn-danger" @click="remove">Xoá</button><span v-else></span>
          <div class="row gap-12">
            <button class="btn btn-ghost" @click="editing = false">Huỷ</button>
            <button class="btn btn-primary" @click="save">Lưu</button>
          </div>
        </div>
      </div>
    </n-modal>
  </div>
</template>

<style scoped>
.toolbar { display: flex; gap: 10px; align-items: center; padding: 10px 12px; margin-bottom: 16px; flex-wrap: wrap; }
.day-label { font-weight: 600; text-transform: capitalize; min-width: 160px; }
.select.mini { width: auto; padding: 8px 10px; font-size: 13px; }
.timeline { position: relative; padding: 0; overflow: hidden; }
.grid-hours { display: flex; flex-direction: column; }
.hour { height: 60px; border-bottom: 1px solid var(--line-soft); position: relative; cursor: pointer; padding-left: 64px; }
.hour:hover { background: var(--surface-2); }
.hour-label { position: absolute; left: 12px; top: -8px; font-size: 11px; color: var(--text-faint); font-variant-numeric: tabular-nums; }
.blocks { position: absolute; top: 0; left: 64px; right: 12px; pointer-events: none; }
.block { position: absolute; left: 0; right: 0; border-left: 3px solid; border-radius: 8px; padding: 6px 10px; pointer-events: auto; cursor: pointer; overflow: hidden; }
.block-title { font-size: 13px; font-weight: 600; }
.block-time { font-size: 11px; }
.editor { width: min(440px, 94vw); }
.swatches { display: flex; gap: 10px; }
.sw { width: 28px; height: 28px; border-radius: 8px; border: 2px solid transparent; cursor: pointer; }
.sw.on { border-color: var(--text); }
</style>
