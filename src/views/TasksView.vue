<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { NModal } from 'naive-ui'
import { useTasksStore } from '@/stores/tasks'
import { useToast } from '@/composables/useToast'
import { useFormat } from '@/composables/useFormat'

const tasks = useTasksStore()
const toast = useToast()
const { date } = useFormat()

const columns = [
  { key: 'todo', label: 'Cần làm' },
  { key: 'in_progress', label: 'Đang làm' },
  { key: 'done', label: 'Hoàn thành' },
]
const priLabels = { low: 'Thấp', medium: 'Vừa', high: 'Cao', critical: 'Khẩn' }

onMounted(() => tasks.fetch())

function applyFilters() { tasks.fetch() }

// ---- drag & drop (native HTML5) ----
const dragId = ref(null)
function onDragStart(id) { dragId.value = id }
async function onDrop(status) {
  const id = dragId.value; dragId.value = null
  if (!id) return
  const t = tasks.items.find((x) => x.id === id)
  if (!t || t.status === status) return
  const max = Math.max(0, ...tasks.byStatus(status).map((x) => x.position)) + 1
  await tasks.move(id, status, max)
}

// ---- editor modal ----
const editing = ref(false)
const form = reactive({ id: null, title: '', description: '', priority: 'medium', status: 'todo', deadline: '', tags: '' })

function openNew() {
  Object.assign(form, { id: null, title: '', description: '', priority: 'medium', status: 'todo', deadline: '', tags: '' })
  editing.value = true
}
function openEdit(t) {
  Object.assign(form, {
    id: t.id, title: t.title, description: t.description || '', priority: t.priority, status: t.status,
    deadline: t.deadline ? new Date(t.deadline * 1000).toISOString().slice(0, 10) : '',
    tags: (t.tags || []).join(', '),
  })
  editing.value = true
}

async function save() {
  if (!form.title.trim()) return toast.err('Nhập tiêu đề')
  const payload = {
    title: form.title, description: form.description, priority: form.priority, status: form.status,
    deadline: form.deadline ? Math.floor(new Date(form.deadline).getTime() / 1000) : null,
    tags: form.tags.split(',').map((s) => s.trim()).filter(Boolean),
  }
  try {
    if (form.id) await tasks.update(form.id, payload)
    else await tasks.create(payload)
    editing.value = false
    toast.ok('Đã lưu')
  } catch (e) { toast.err(e.message) }
}
async function remove() {
  if (!form.id) return
  try { await tasks.remove(form.id); editing.value = false; toast.ok('Đã xoá') }
  catch (e) { toast.err(e.message) }
}
</script>

<template>
  <div class="page">
    <!-- toolbar -->
    <div class="toolbar card">
      <div class="search-mini">
        <svg viewBox="0 0 24 24" width="16" height="16" class="muted"><path d="M21 21l-4.3-4.3M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0z" fill="none" stroke="currentColor" stroke-width="1.8" /></svg>
        <input v-model="tasks.query" class="bare" placeholder="Tìm công việc…" @input="applyFilters" />
      </div>
      <select v-model="tasks.filterPriority" class="select mini" @change="applyFilters">
        <option value="">Mọi mức ưu tiên</option>
        <option value="critical">Khẩn</option><option value="high">Cao</option>
        <option value="medium">Vừa</option><option value="low">Thấp</option>
      </select>
      <select v-model="tasks.sort" class="select mini" @change="applyFilters">
        <option value="position">Thủ công</option>
        <option value="deadline">Theo hạn</option>
        <option value="priority">Theo ưu tiên</option>
        <option value="created">Mới nhất</option>
      </select>
      <button class="btn btn-primary" @click="openNew">+ Công việc</button>
    </div>

    <!-- board -->
    <div class="board">
      <div v-for="col in columns" :key="col.key" class="col"
        @dragover.prevent @drop="onDrop(col.key)">
        <div class="col-head row between">
          <span>{{ col.label }}</span>
          <span class="count">{{ tasks.byStatus(col.key).length }}</span>
        </div>
        <div class="col-body">
          <article v-for="t in tasks.byStatus(col.key)" :key="t.id" class="tcard" draggable="true"
            @dragstart="onDragStart(t.id)" @click="openEdit(t)">
            <div class="row between">
              <span class="chip" :style="{ color: `var(--p-${t.priority})`, borderColor: 'transparent', background: 'var(--surface-2)' }">{{ priLabels[t.priority] }}</span>
              <span v-if="t.deadline" class="faint mini">{{ date(t.deadline) }}</span>
            </div>
            <div class="tcard-title" :class="{ done: t.status === 'done' }">{{ t.title }}</div>
            <div v-if="t.tags && t.tags.length" class="tags">
              <span v-for="tag in t.tags" :key="tag" class="tag">#{{ tag }}</span>
            </div>
          </article>
          <div v-if="!tasks.byStatus(col.key).length" class="col-empty faint">Kéo thẻ vào đây</div>
        </div>
      </div>
    </div>

    <!-- editor -->
    <n-modal v-model:show="editing" :auto-focus="false">
      <div class="card card-pad-lg editor">
        <h3 class="section-title">{{ form.id ? 'Sửa công việc' : 'Công việc mới' }}</h3>
        <div class="field"><label>Tiêu đề</label>
          <input v-model="form.title" class="input" placeholder="Việc cần làm…" /></div>
        <div class="field"><label>Mô tả</label>
          <textarea v-model="form.description" class="input" rows="3" placeholder="Chi tiết (tuỳ chọn)"></textarea></div>
        <div class="row gap-12">
          <div class="field" style="flex:1"><label>Ưu tiên</label>
            <select v-model="form.priority" class="select">
              <option value="low">Thấp</option><option value="medium">Vừa</option>
              <option value="high">Cao</option><option value="critical">Khẩn</option>
            </select></div>
          <div class="field" style="flex:1"><label>Trạng thái</label>
            <select v-model="form.status" class="select">
              <option value="todo">Cần làm</option><option value="in_progress">Đang làm</option><option value="done">Hoàn thành</option>
            </select></div>
        </div>
        <div class="row gap-12">
          <div class="field" style="flex:1"><label>Hạn chót</label>
            <input v-model="form.deadline" type="date" class="input" /></div>
          <div class="field" style="flex:1"><label>Tags (phẩy)</label>
            <input v-model="form.tags" class="input" placeholder="công việc, gấp" /></div>
        </div>
        <div class="row between" style="margin-top:6px">
          <button v-if="form.id" class="btn btn-danger" @click="remove">Xoá</button>
          <span v-else></span>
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
.search-mini { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 160px; background: var(--bg); border-radius: var(--radius-sm); padding: 8px 12px; }
.bare { flex: 1; background: transparent; border: none; outline: none; color: var(--text); font-size: 14px; font-family: var(--font-body); }
.select.mini { width: auto; padding: 8px 10px; font-size: 13px; }
.board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.col { background: var(--surface); border: 1px solid var(--line-soft); border-radius: var(--radius); display: flex; flex-direction: column; min-height: 200px; }
.col-head { padding: 14px 16px; font-weight: 600; font-size: 14px; border-bottom: 1px solid var(--line-soft); }
.count { background: var(--surface-2); color: var(--text-dim); font-size: 12px; padding: 1px 8px; border-radius: 999px; }
.col-body { padding: 10px; display: flex; flex-direction: column; gap: 10px; flex: 1; }
.tcard { background: var(--surface-2); border: 1px solid var(--line-soft); border-radius: var(--radius-sm); padding: 12px; cursor: grab; transition: border-color .15s; }
.tcard:hover { border-color: var(--violet); }
.tcard:active { cursor: grabbing; }
.tcard-title { font-size: 14px; margin-top: 8px; }
.tcard-title.done { text-decoration: line-through; color: var(--text-faint); }
.chip { font-size: 11px; padding: 2px 8px; border-radius: 999px; font-weight: 600; }
.tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.tag { font-size: 11px; color: var(--text-faint); }
.mini { font-size: 11.5px; }
.col-empty { text-align: center; padding: 24px 0; font-size: 13px; }
.editor { width: min(480px, 94vw); }
textarea.input { resize: vertical; }

@media (max-width: 860px) {
  .board { grid-template-columns: 1fr; }
}
</style>
