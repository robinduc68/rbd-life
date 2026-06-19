<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { NModal } from 'naive-ui'
import { useHabitsStore } from '@/stores/habits'
import { useToast } from '@/composables/useToast'

const habits = useHabitsStore()
const toast = useToast()

onMounted(() => habits.fetch())

// last 7 days, oldest → newest
const days = computed(() => {
  const arr = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i)
    arr.push({ iso: d.toISOString().slice(0, 10), dow: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()], dom: d.getDate() })
  }
  return arr
})
const todayIso = new Date().toISOString().slice(0, 10)

async function toggle(h, iso) {
  try { await habits.toggle(h.id, iso) } catch (e) { toast.err(e.message) }
}

const editing = ref(false)
const form = reactive({ id: null, name: '', icon: '✅', description: '' })
const iconChoices = ['✅', '🏋️', '📖', '🧘', '💧', '🌅', '🏃', '🇨🇳', '✍️', '🎯', '💊', '🥗']

function openNew() { Object.assign(form, { id: null, name: '', icon: '✅', description: '' }); editing.value = true }
function openEdit(h) { Object.assign(form, { id: h.id, name: h.name, icon: h.icon, description: h.description || '' }); editing.value = true }
async function save() {
  if (!form.name.trim()) return toast.err('Nhập tên thói quen')
  const p = { name: form.name, icon: form.icon, description: form.description }
  try {
    if (form.id) await habits.update(form.id, p); else await habits.create(p)
    editing.value = false; toast.ok('Đã lưu')
  } catch (e) { toast.err(e.message) }
}
async function remove() {
  try { await habits.remove(form.id); editing.value = false; toast.ok('Đã xoá') }
  catch (e) { toast.err(e.message) }
}
</script>

<template>
  <div class="page">
    <div class="row between" style="margin-bottom:16px">
      <span class="muted">{{ habits.items.length }} thói quen</span>
      <button class="btn btn-primary" @click="openNew">+ Thói quen</button>
    </div>

    <div v-if="!habits.items.length" class="card card-pad-lg muted" style="text-align:center">
      Chưa có thói quen nào. Thêm thói quen như “Gym”, “Đọc sách”, “Dậy sớm” và tick mỗi ngày để xây chuỗi.
    </div>

    <div v-else class="card card-pad-lg habit-table">
      <!-- header row -->
      <div class="ht-head">
        <div class="ht-name-col"></div>
        <div class="ht-days">
          <div v-for="d in days" :key="d.iso" class="ht-day-label" :class="{ today: d.iso === todayIso }">
            <span class="dow">{{ d.dow }}</span><span class="dom">{{ d.dom }}</span>
          </div>
        </div>
        <div class="ht-streak-col faint">Chuỗi</div>
      </div>

      <!-- rows -->
      <div v-for="h in habits.items" :key="h.id" class="ht-row">
        <div class="ht-name-col" @click="openEdit(h)">
          <span class="h-ic">{{ h.icon }}</span>
          <span class="h-name">{{ h.name }}</span>
        </div>
        <div class="ht-days">
          <button v-for="d in days" :key="d.iso" class="tick"
            :class="{ on: (h.dates || []).includes(d.iso), today: d.iso === todayIso }"
            @click="toggle(h, d.iso)">
            <svg v-if="(h.dates || []).includes(d.iso)" viewBox="0 0 24 24" width="14" height="14"><path d="M5 13l4 4L19 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>
        </div>
        <div class="ht-streak-col">
          <div class="streak-cur num">🔥 {{ h.current_streak }}</div>
          <div class="faint mini">kỷ lục {{ h.longest_streak }}</div>
        </div>
      </div>
    </div>

    <n-modal v-model:show="editing" :auto-focus="false">
      <div class="card card-pad-lg editor">
        <h3 class="section-title">{{ form.id ? 'Sửa thói quen' : 'Thói quen mới' }}</h3>
        <div class="field"><label>Tên</label><input v-model="form.name" class="input" placeholder="VD: Đọc sách" /></div>
        <div class="field"><label>Biểu tượng</label>
          <div class="icons">
            <button v-for="ic in iconChoices" :key="ic" class="ic-opt" :class="{ on: form.icon === ic }" @click="form.icon = ic">{{ ic }}</button>
          </div>
        </div>
        <div class="field"><label>Mô tả</label><input v-model="form.description" class="input" placeholder="Tuỳ chọn" /></div>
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
.habit-table { overflow-x: auto; }
.ht-head, .ht-row { display: grid; grid-template-columns: minmax(120px, 1.4fr) auto minmax(64px, 0.8fr); align-items: center; gap: 12px; }
.ht-head { padding-bottom: 12px; border-bottom: 1px solid var(--line-soft); }
.ht-row { padding: 12px 0; border-bottom: 1px solid var(--line-soft); }
.ht-row:last-child { border-bottom: none; }
.ht-name-col { display: flex; align-items: center; gap: 10px; cursor: pointer; min-width: 0; }
.h-ic { font-size: 18px; }
.h-name { font-size: 14px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ht-days { display: flex; gap: 8px; }
.ht-day-label { width: 34px; display: flex; flex-direction: column; align-items: center; font-size: 10px; color: var(--text-faint); }
.ht-day-label.today { color: var(--violet-soft); }
.dom { font-size: 12px; font-weight: 600; color: var(--text-dim); }
.tick { width: 34px; height: 34px; border-radius: 10px; border: 1px solid var(--line); background: var(--surface-2); color: #fff; display: grid; place-items: center; cursor: pointer; transition: all .12s; }
.tick:hover { border-color: var(--violet); }
.tick.on { background: var(--mint); border-color: var(--mint); color: #06281a; }
.tick.today:not(.on) { border-color: var(--violet-soft); }
.ht-streak-col { text-align: right; }
.streak-cur { font-weight: 700; font-size: 14px; }
.mini { font-size: 11px; }
.editor { width: min(440px, 94vw); }
.icons { display: flex; flex-wrap: wrap; gap: 8px; }
.ic-opt { width: 40px; height: 40px; border-radius: 10px; border: 1px solid var(--line); background: var(--surface-2); font-size: 18px; cursor: pointer; }
.ic-opt.on { border-color: var(--violet); background: var(--violet-glow); }
</style>
