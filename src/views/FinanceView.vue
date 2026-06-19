<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { NModal } from 'naive-ui'
import { useFinanceStore } from '@/stores/finance'
import { useToast } from '@/composables/useToast'
import { useFormat } from '@/composables/useFormat'

const finance = useFinanceStore()
const toast = useToast()
const { money, date } = useFormat()

const tab = ref('expense') // 'expense' | 'income'
const expenseCats = ['food', 'coffee', 'shopping', 'transport', 'entertainment', 'travel', 'family', 'other']
const incomeCats = ['salary', 'bonus', 'freelance', 'business', 'other']
const catLabels = {
  food: 'Ăn uống', coffee: 'Cà phê', shopping: 'Mua sắm', transport: 'Đi lại',
  entertainment: 'Giải trí', travel: 'Du lịch', family: 'Gia đình', other: 'Khác',
  salary: 'Lương', bonus: 'Thưởng', freelance: 'Freelance', business: 'Kinh doanh',
}
const catIcon = {
  food: '🍜', coffee: '☕', shopping: '🛍️', transport: '🚌', entertainment: '🎬',
  travel: '✈️', family: '👨‍👩‍👧', other: '•', salary: '💼', bonus: '🎁', freelance: '💻', business: '🏢',
}

onMounted(() => finance.fetch())

const list = computed(() => tab.value === 'expense' ? finance.expenses : finance.incomes)
const cats = computed(() => tab.value === 'expense' ? expenseCats : incomeCats)

function shiftMonth(n) {
  const [y, m] = finance.month.split('-').map(Number)
  const d = new Date(y, m - 1 + n, 1)
  finance.month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  finance.fetch()
}
const monthLabel = computed(() => {
  const [y, m] = finance.month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })
})

// editor
const editing = ref(false)
const form = reactive({ id: null, amount: '', category: 'food', note: '', entry_date: new Date().toISOString().slice(0, 10) })

function openNew() {
  Object.assign(form, { id: null, amount: '', category: tab.value === 'expense' ? 'food' : 'salary', note: '', entry_date: new Date().toISOString().slice(0, 10) })
  editing.value = true
}
function openEdit(row) {
  Object.assign(form, { id: row.id, amount: row.amount, category: row.category, note: row.note || '', entry_date: row.entry_date })
  editing.value = true
}
async function save() {
  if (!form.amount) return toast.err('Nhập số tiền')
  const p = { amount: Number(form.amount), category: form.category, note: form.note, entry_date: form.entry_date }
  try {
    if (tab.value === 'expense') {
      if (form.id) await finance.updateExpense(form.id, p); else await finance.addExpense(p)
    } else {
      if (form.id) await finance.updateIncome(form.id, p); else await finance.addIncome(p)
    }
    await finance.fetch()
    editing.value = false; toast.ok('Đã lưu')
  } catch (e) { toast.err(e.message) }
}
async function remove() {
  try {
    if (tab.value === 'expense') await finance.removeExpense(form.id)
    else await finance.removeIncome(form.id)
    editing.value = false; toast.ok('Đã xoá')
  } catch (e) { toast.err(e.message) }
}
</script>

<template>
  <div class="page stack">
    <!-- month + totals -->
    <div class="card card-pad-lg">
      <div class="row between">
        <button class="btn btn-ghost btn-icon" @click="shiftMonth(-1)">‹</button>
        <div class="month-label">{{ monthLabel }}</div>
        <button class="btn btn-ghost btn-icon" @click="shiftMonth(1)">›</button>
      </div>
      <div class="totals">
        <div class="tot"><div class="faint">Tổng thu</div><div class="tot-v text-mint num">{{ money(finance.totalIncome) }}</div></div>
        <div class="tot"><div class="faint">Tổng chi</div><div class="tot-v text-coral num">{{ money(finance.totalExpense) }}</div></div>
        <div class="tot"><div class="faint">Chênh lệch</div>
          <div class="tot-v num" :class="finance.totalIncome - finance.totalExpense >= 0 ? 'text-mint' : 'text-coral'">
            {{ money(finance.totalIncome - finance.totalExpense) }}</div></div>
      </div>
    </div>

    <!-- tabs + add -->
    <div class="row between">
      <div class="seg">
        <button :class="{ active: tab === 'expense' }" @click="tab = 'expense'">Chi tiêu</button>
        <button :class="{ active: tab === 'income' }" @click="tab = 'income'">Thu nhập</button>
      </div>
      <button class="btn btn-primary" @click="openNew">+ {{ tab === 'expense' ? 'Chi' : 'Thu' }}</button>
    </div>

    <!-- list -->
    <div class="card card-pad-lg">
      <div v-if="!list.length" class="muted empty">Chưa có giao dịch trong tháng này.</div>
      <ul v-else class="tx-list">
        <li v-for="row in list" :key="row.id" class="tx" @click="openEdit(row)">
          <span class="tx-ic">{{ catIcon[row.category] || '•' }}</span>
          <div class="tx-main">
            <div class="tx-note">{{ row.note || catLabels[row.category] || row.category }}</div>
            <div class="faint mini">{{ catLabels[row.category] || row.category }} · {{ date(row.entry_date) }}</div>
          </div>
          <span class="tx-amt num" :class="tab === 'expense' ? 'text-coral' : 'text-mint'">
            {{ tab === 'expense' ? '−' : '+' }}{{ money(row.amount) }}</span>
        </li>
      </ul>
    </div>

    <!-- editor -->
    <n-modal v-model:show="editing" :auto-focus="false">
      <div class="card card-pad-lg editor">
        <h3 class="section-title">{{ form.id ? 'Sửa' : 'Thêm' }} {{ tab === 'expense' ? 'chi tiêu' : 'thu nhập' }}</h3>
        <div class="field"><label>Số tiền</label>
          <input v-model="form.amount" type="number" inputmode="decimal" class="input" placeholder="0" /></div>
        <div class="row gap-12">
          <div class="field" style="flex:1"><label>Hạng mục</label>
            <select v-model="form.category" class="select">
              <option v-for="c in cats" :key="c" :value="c">{{ catLabels[c] || c }}</option>
            </select></div>
          <div class="field" style="flex:1"><label>Ngày</label>
            <input v-model="form.entry_date" type="date" class="input" /></div>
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
.month-label { font-weight: 600; text-transform: capitalize; }
.totals { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 18px; }
.tot { text-align: center; }
.tot .faint { font-size: 12px; }
.tot-v { font-family: var(--font-display); font-weight: 700; font-size: 17px; margin-top: 4px; }
.seg { display: inline-flex; gap: 4px; background: var(--surface); padding: 4px; border-radius: var(--radius-sm); }
.seg button { padding: 8px 18px; border: none; background: transparent; color: var(--text-dim); font-weight: 600; font-size: 13.5px; border-radius: 8px; cursor: pointer; }
.seg button.active { background: var(--surface-2); color: var(--text); }
.empty { padding: 20px 0; text-align: center; }
.tx-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
.tx { display: flex; align-items: center; gap: 12px; padding: 12px 4px; border-bottom: 1px solid var(--line-soft); cursor: pointer; }
.tx:last-child { border-bottom: none; }
.tx:hover { background: var(--surface-2); border-radius: var(--radius-sm); }
.tx-ic { width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center; background: var(--surface-2); font-size: 16px; flex-shrink: 0; }
.tx-main { flex: 1; min-width: 0; }
.tx-note { font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mini { font-size: 12px; }
.tx-amt { font-weight: 600; flex-shrink: 0; }
.editor { width: min(440px, 94vw); }
</style>
