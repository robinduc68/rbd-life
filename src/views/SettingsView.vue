<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSettingsStore } from '@/stores/settings'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import { api } from '@/api/client'

const settings = useSettingsStore()
const auth = useAuthStore()
const router = useRouter()
const toast = useToast()

const form = reactive({ name: '', theme: 'dark', currency: 'VND', week_start: 1, default_budget: 0 })
const importing = ref(false)
const fileInput = ref(null)

onMounted(async () => {
  if (!settings.loaded) await settings.load()
  form.name = settings.profile?.name || ''
  form.theme = settings.theme
  form.currency = settings.currency
  form.week_start = settings.week_start
  form.default_budget = settings.default_budget
})

async function save() {
  try {
    await settings.save({
      name: form.name, theme: form.theme, currency: form.currency,
      week_start: Number(form.week_start), default_budget: Number(form.default_budget) || 0,
    })
    toast.ok('Đã lưu cài đặt')
  } catch (e) { toast.err(e.message) }
}

async function exportJson() {
  try {
    const res = await api.raw('/api/backup/export')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `life-os-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click(); URL.revokeObjectURL(url)
    toast.ok('Đã xuất dữ liệu')
  } catch (e) { toast.err(e.message) }
}

function triggerImport() { fileInput.value?.click() }
async function onFile(e) {
  const file = e.target.files?.[0]; if (!file) return
  importing.value = true
  try {
    const text = await file.text()
    const dump = JSON.parse(text)
    const r = await api.post('/api/backup/import', dump)
    toast.ok(`Đã nhập ${r.inserted} bản ghi`)
  } catch (err) { toast.err('Tệp không hợp lệ: ' + err.message) }
  finally { importing.value = false; e.target.value = '' }
}

function logout() { auth.logout(); router.push({ name: 'login' }) }
</script>

<template>
  <div class="page stack narrow">
    <!-- Profile -->
    <div class="card card-pad-lg">
      <h3 class="section-title">Tài khoản</h3>
      <div class="field"><label>Tên hiển thị</label><input v-model="form.name" class="input" /></div>
      <div class="field"><label>Email</label><input :value="settings.profile?.email" class="input" disabled /></div>
    </div>

    <!-- Preferences -->
    <div class="card card-pad-lg">
      <h3 class="section-title">Tuỳ chọn</h3>
      <div class="row gap-12">
        <div class="field" style="flex:1"><label>Giao diện</label>
          <select v-model="form.theme" class="select"><option value="dark">Tối</option><option value="light">Sáng</option></select></div>
        <div class="field" style="flex:1"><label>Tiền tệ</label>
          <select v-model="form.currency" class="select">
            <option value="VND">VND ₫</option><option value="USD">USD $</option>
            <option value="EUR">EUR €</option><option value="JPY">JPY ¥</option>
          </select></div>
      </div>
      <div class="row gap-12">
        <div class="field" style="flex:1"><label>Ngày bắt đầu tuần</label>
          <select v-model="form.week_start" class="select"><option :value="1">Thứ Hai</option><option :value="0">Chủ Nhật</option></select></div>
        <div class="field" style="flex:1"><label>Ngân sách mặc định</label>
          <input v-model="form.default_budget" type="number" class="input" placeholder="0" /></div>
      </div>
      <button class="btn btn-primary btn-block" @click="save">Lưu cài đặt</button>
      <p class="faint mini" style="margin-top:10px">Lưu ý: chế độ Sáng là tuỳ chọn lưu trữ; giao diện hiện được tối ưu cho chế độ Tối.</p>
    </div>

    <!-- Data -->
    <div class="card card-pad-lg">
      <h3 class="section-title">Dữ liệu & sao lưu</h3>
      <p class="muted mini" style="margin-bottom:14px">Xuất toàn bộ dữ liệu ra tệp JSON để sao lưu, hoặc nhập lại từ một bản sao lưu trước đó.</p>
      <div class="row gap-12">
        <button class="btn" @click="exportJson">⬇ Xuất JSON</button>
        <button class="btn" :disabled="importing" @click="triggerImport">⬆ {{ importing ? 'Đang nhập…' : 'Nhập JSON' }}</button>
        <input ref="fileInput" type="file" accept="application/json,.json" style="display:none" @change="onFile" />
      </div>
    </div>

    <!-- Logout -->
    <div class="card card-pad-lg">
      <div class="row between">
        <div>
          <h3 class="section-title" style="margin:0">Phiên đăng nhập</h3>
          <span class="faint mini">{{ settings.profile?.email }}</span>
        </div>
        <button class="btn btn-danger" @click="logout">Đăng xuất</button>
      </div>
    </div>

    <p class="faint mini" style="text-align:center">Personal Life OS · v1.0</p>
  </div>
</template>

<style scoped>
.narrow { max-width: 640px; }
.mini { font-size: 12.5px; }
textarea.input { resize: vertical; }
</style>
