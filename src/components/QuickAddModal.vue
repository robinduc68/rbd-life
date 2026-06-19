<script setup>
import { computed, reactive, watch, ref } from 'vue'
import { NModal } from 'naive-ui'
import { useUiStore } from '@/stores/ui'
import { useTasksStore } from '@/stores/tasks'
import { useFinanceStore } from '@/stores/finance'
import { useHabitsStore } from '@/stores/habits'
import { useToast } from '@/composables/useToast'

const ui = useUiStore()
const tasks = useTasksStore()
const finance = useFinanceStore()
const habits = useHabitsStore()
const toast = useToast()

const tabs = [
  { key: 'task', label: 'Công việc' },
  { key: 'expense', label: 'Chi tiêu' },
  { key: 'income', label: 'Thu nhập' },
  { key: 'habit', label: 'Thói quen' },
]
const today = () => new Date().toISOString().slice(0, 10)

const form = reactive({
  // task
  title: '', priority: 'medium', deadline: '',
  // money
  amount: '', category: '', note: '', entry_date: today(),
  // habit
  name: '', icon: '✅',
})
const expenseCats = ['food', 'coffee', 'shopping', 'transport', 'entertainment', 'travel', 'family', 'other']
const incomeCats = ['salary', 'bonus', 'freelance', 'business', 'other']

const open = computed({ get: () => !!ui.quickAdd, set: (v) => { if (!v) ui.closeQuickAdd() } })
const kind = computed(() => ui.quickAdd)

watch(kind, (k) => {
  if (!k) return
  form.title = ''; form.priority = 'medium'; form.deadline = ''
  form.amount = ''; form.note = ''; form.entry_date = today()
  form.category = k === 'income' ? 'salary' : 'food'
  form.name = ''; form.icon = '✅'
})

const submitting = ref(false)

async function submit() {
  submitting.value = true
  try {
    if (kind.value === 'task') {
      if (!form.title.trim()) return toast.err('Nhập tiêu đề công việc')
      await tasks.create({
        title: form.title, priority: form.priority,
        deadline: form.deadline ? Math.floor(new Date(form.deadline).getTime() / 1000) : null,
      })
      toast.ok('Đã thêm công việc')
    } else if (kind.value === 'expense') {
      if (!form.amount) return toast.err('Nhập số tiền')
      await finance.addExpense({ amount: Number(form.amount), category: form.category, note: form.note, entry_date: form.entry_date })
      toast.ok('Đã ghi chi tiêu')
    } else if (kind.value === 'income') {
      if (!form.amount) return toast.err('Nhập số tiền')
      await finance.addIncome({ amount: Number(form.amount), category: form.category, note: form.note, entry_date: form.entry_date })
      toast.ok('Đã ghi thu nhập')
    } else if (kind.value === 'habit') {
      if (!form.name.trim()) return toast.err('Nhập tên thói quen')
      await habits.create({ name: form.name, icon: form.icon })
      toast.ok('Đã thêm thói quen')
    }
    ui.closeQuickAdd()
  } catch (e) { toast.err(e.message) } finally { submitting.value = false }
}
</script>

<template>
  <n-modal v-model:show="open" :auto-focus="false">
    <div class="qa card card-pad-lg" v-if="kind">
      <div class="qa-tabs">
        <button v-for="t in tabs" :key="t.key" class="qa-tab" :class="{ active: kind === t.key }"
          @click="ui.openQuickAdd(t.key)">{{ t.label }}</button>
      </div>

      <template v-if="kind === 'task'">
        <div class="field"><label>Tiêu đề</label>
          <input v-model="form.title" class="input" placeholder="Việc cần làm…" @keyup.enter="submit" autofocus /></div>
        <div class="row gap-12">
          <div class="field" style="flex:1"><label>Ưu tiên</label>
            <select v-model="form.priority" class="select">
              <option value="low">Thấp</option><option value="medium">Vừa</option>
              <option value="high">Cao</option><option value="critical">Khẩn</option>
            </select></div>
          <div class="field" style="flex:1"><label>Hạn chót</label>
            <input v-model="form.deadline" type="date" class="input" /></div>
        </div>
      </template>

      <template v-else-if="kind === 'expense' || kind === 'income'">
        <div class="field"><label>Số tiền</label>
          <input v-model="form.amount" type="number" inputmode="decimal" class="input" placeholder="0" @keyup.enter="submit" autofocus /></div>
        <div class="row gap-12">
          <div class="field" style="flex:1"><label>Hạng mục</label>
            <select v-model="form.category" class="select">
              <option v-for="c in (kind === 'income' ? incomeCats : expenseCats)" :key="c" :value="c">{{ c }}</option>
            </select></div>
          <div class="field" style="flex:1"><label>Ngày</label>
            <input v-model="form.entry_date" type="date" class="input" /></div>
        </div>
        <div class="field"><label>Ghi chú</label>
          <input v-model="form.note" class="input" placeholder="Tuỳ chọn" /></div>
      </template>

      <template v-else-if="kind === 'habit'">
        <div class="row gap-12">
          <div class="field" style="width:80px"><label>Icon</label>
            <input v-model="form.icon" class="input" maxlength="2" style="text-align:center;font-size:20px" /></div>
          <div class="field" style="flex:1"><label>Tên thói quen</label>
            <input v-model="form.name" class="input" placeholder="VD: Đọc sách" @keyup.enter="submit" autofocus /></div>
        </div>
      </template>

      <div class="row gap-12" style="margin-top:6px">
        <button class="btn btn-ghost" @click="ui.closeQuickAdd()">Huỷ</button>
        <button class="btn btn-primary btn-block" :disabled="submitting" @click="submit">Lưu</button>
      </div>
    </div>
  </n-modal>
</template>

<style scoped>
.qa { width: min(440px, 92vw); }
.qa-tabs { display: flex; gap: 6px; margin-bottom: 18px; background: var(--bg); padding: 4px; border-radius: var(--radius-sm); }
.qa-tab { flex: 1; padding: 8px; border: none; background: transparent; color: var(--text-dim); font-weight: 600; font-size: 13px; border-radius: 8px; cursor: pointer; }
.qa-tab.active { background: var(--surface-2); color: var(--text); }
</style>
