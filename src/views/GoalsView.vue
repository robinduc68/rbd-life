<script setup>
import { ref, reactive, onMounted } from 'vue'
import { NModal } from 'naive-ui'
import { useGoalsStore } from '@/stores/goals'
import { useToast } from '@/composables/useToast'
import { useFormat } from '@/composables/useFormat'

const goals = useGoalsStore()
const toast = useToast()
const { date } = useFormat()

onMounted(() => goals.fetch())

const editing = ref(false)
const form = reactive({ id: null, title: '', description: '', target_date: '', progress: 0, status: 'active' })

function openNew() {
  Object.assign(form, { id: null, title: '', description: '', target_date: '', progress: 0, status: 'active' })
  editing.value = true
}
function openEdit(g) {
  Object.assign(form, { id: g.id, title: g.title, description: g.description || '', target_date: g.target_date || '', progress: g.progress, status: g.status })
  editing.value = true
}
async function save() {
  if (!form.title.trim()) return toast.err('Nhập tên mục tiêu')
  const p = { title: form.title, description: form.description, target_date: form.target_date || null, progress: Number(form.progress) }
  try {
    if (form.id) await goals.update(form.id, p); else await goals.create(p)
    editing.value = false; toast.ok('Đã lưu')
  } catch (e) { toast.err(e.message) }
}
async function remove() {
  try { await goals.remove(form.id); editing.value = false; toast.ok('Đã xoá') }
  catch (e) { toast.err(e.message) }
}
async function quickProgress(g, delta) {
  const next = Math.max(0, Math.min(100, g.progress + delta))
  try { await goals.update(g.id, { progress: next }) } catch (e) { toast.err(e.message) }
}
const barColor = (p) => p >= 100 ? 'var(--mint)' : p >= 50 ? 'var(--violet)' : 'var(--sky)'
</script>

<template>
  <div class="page">
    <div class="row between" style="margin-bottom:16px">
      <span class="muted">{{ goals.items.length }} mục tiêu</span>
      <button class="btn btn-primary" @click="openNew">+ Mục tiêu</button>
    </div>

    <div v-if="!goals.items.length" class="card card-pad-lg muted" style="text-align:center">
      Chưa có mục tiêu nào. Hãy đặt một mục tiêu dài hạn — ví dụ “Tiết kiệm 100 triệu” hay “Đạt HSK5”.
    </div>

    <div v-else class="goal-grid">
      <article v-for="g in goals.items" :key="g.id" class="card card-pad-lg goal">
        <div class="row between">
          <h3 class="goal-title">{{ g.title }}</h3>
          <span v-if="g.status === 'done'" class="done-badge">✓ Xong</span>
        </div>
        <p v-if="g.description" class="muted goal-desc">{{ g.description }}</p>
        <div class="row between" style="font-size:13px;margin-top:auto">
          <span class="faint">{{ g.target_date ? 'Hạn: ' + date(g.target_date) : 'Không hạn' }}</span>
          <span class="num" :style="{ color: barColor(g.progress) }">{{ g.progress }}%</span>
        </div>
        <div class="progress" style="margin-top:8px"><span :style="{ width: g.progress + '%', background: barColor(g.progress) }"></span></div>
        <div class="row between" style="margin-top:12px">
          <div class="row gap-8">
            <button class="btn btn-ghost step" @click="quickProgress(g, -10)">−10%</button>
            <button class="btn btn-ghost step" @click="quickProgress(g, 10)">+10%</button>
          </div>
          <button class="btn btn-ghost step" @click="openEdit(g)">Sửa</button>
        </div>
      </article>
    </div>

    <n-modal v-model:show="editing" :auto-focus="false">
      <div class="card card-pad-lg editor">
        <h3 class="section-title">{{ form.id ? 'Sửa mục tiêu' : 'Mục tiêu mới' }}</h3>
        <div class="field"><label>Tên</label><input v-model="form.title" class="input" placeholder="VD: Tiết kiệm 100 triệu" /></div>
        <div class="field"><label>Mô tả</label><textarea v-model="form.description" class="input" rows="2"></textarea></div>
        <div class="row gap-12">
          <div class="field" style="flex:1"><label>Hạn hoàn thành</label><input v-model="form.target_date" type="date" class="input" /></div>
          <div class="field" style="width:120px"><label>Tiến độ %</label><input v-model="form.progress" type="number" min="0" max="100" class="input" /></div>
        </div>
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
.goal-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
.goal { display: flex; flex-direction: column; min-height: 170px; }
.goal-title { font-size: 16px; margin: 0; }
.goal-desc { font-size: 13px; margin: 8px 0 14px; }
.done-badge { color: var(--mint); font-size: 12px; font-weight: 600; }
.step { padding: 6px 10px; font-size: 12.5px; }
.editor { width: min(460px, 94vw); }
textarea.input { resize: vertical; }
</style>
