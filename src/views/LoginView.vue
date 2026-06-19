<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const toast = useToast()

const mode = ref('login') // 'login' | 'register'
const name = ref('')
const email = ref('')
const password = ref('')
const busy = ref(false)

const googleId = import.meta.env.VITE_GOOGLE_CLIENT_ID

async function submit() {
  if (!email.value || !password.value) return toast.err('Nhập email và mật khẩu')
  busy.value = true
  try {
    if (mode.value === 'register') {
      await auth.register({ name: name.value || email.value.split('@')[0], email: email.value, password: password.value })
    } else {
      await auth.login({ email: email.value, password: password.value })
    }
    redirect()
  } catch (e) { toast.err(e.message) } finally { busy.value = false }
}

function redirect() {
  const r = route.query.r
  router.push(typeof r === 'string' ? r : { name: 'dashboard' })
}

// Google Identity Services
function initGoogle() {
  if (!googleId || !window.google) return
  window.google.accounts.id.initialize({
    client_id: googleId,
    callback: async (resp) => {
      try { await auth.loginGoogle(resp.credential); redirect() }
      catch (e) { toast.err(e.message) }
    },
  })
  const el = document.getElementById('g-btn')
  if (el) window.google.accounts.id.renderButton(el, { theme: 'filled_black', size: 'large', width: 320, shape: 'pill' })
}

onMounted(() => {
  if (!googleId) return
  const s = document.createElement('script')
  s.src = 'https://accounts.google.com/gsi/client'
  s.async = true; s.defer = true
  s.onload = initGoogle
  document.head.appendChild(s)
})
</script>

<template>
  <div class="auth">
    <div class="auth-aside">
      <div class="brand"><span class="mark">◐</span> Life OS</div>
      <h2 class="tag">Một nơi cho mọi việc trong ngày của bạn.</h2>
      <p class="muted">Công việc, lịch trình, thu chi, ngân sách, mục tiêu và thói quen — gọn trong một ứng dụng, đồng bộ trên mọi thiết bị.</p>
      <ul class="feats">
        <li><span>✓</span> Kanban kéo–thả & nhắc hạn</li>
        <li><span>✓</span> Ngân sách thông minh, hạn mức mỗi ngày</li>
        <li><span>✓</span> Chuỗi thói quen & thống kê trực quan</li>
      </ul>
    </div>

    <div class="auth-card-wrap">
      <div class="card card-pad-lg auth-card">
        <div class="seg">
          <button :class="{ active: mode === 'login' }" @click="mode = 'login'">Đăng nhập</button>
          <button :class="{ active: mode === 'register' }" @click="mode = 'register'">Đăng ký</button>
        </div>

        <div v-if="mode === 'register'" class="field">
          <label>Tên hiển thị</label>
          <input v-model="name" class="input" placeholder="Tên của bạn" />
        </div>
        <div class="field">
          <label>Email</label>
          <input v-model="email" type="email" class="input" placeholder="ban@email.com" @keyup.enter="submit" />
        </div>
        <div class="field">
          <label>Mật khẩu</label>
          <input v-model="password" type="password" class="input" placeholder="••••••••" @keyup.enter="submit" />
        </div>

        <button class="btn btn-primary btn-block" :disabled="busy || auth.loading" @click="submit">
          {{ mode === 'register' ? 'Tạo tài khoản' : 'Đăng nhập' }}
        </button>

        <template v-if="googleId">
          <div class="divider"><span>hoặc</span></div>
          <div id="g-btn" class="g-btn"></div>
        </template>

        <p class="hint faint">
          {{ mode === 'login' ? 'Chưa có tài khoản?' : 'Đã có tài khoản?' }}
          <a @click="mode = mode === 'login' ? 'register' : 'login'">
            {{ mode === 'login' ? 'Đăng ký ngay' : 'Đăng nhập' }}
          </a>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth { min-height: 100vh; display: grid; grid-template-columns: 1.1fr 1fr; }
.auth-aside {
  padding: clamp(28px, 6vw, 72px); display: flex; flex-direction: column; justify-content: center;
  background: radial-gradient(120% 90% at 0% 0%, rgba(124, 108, 255, 0.16), transparent 55%), var(--surface);
  border-right: 1px solid var(--line-soft);
}
.brand { font-family: var(--font-display); font-weight: 700; font-size: 22px; display: flex; align-items: center; gap: 10px; }
.brand .mark { color: var(--violet-soft); font-size: 26px; }
.tag { font-size: clamp(22px, 3vw, 32px); line-height: 1.2; margin: 28px 0 14px; max-width: 16ch; }
.feats { list-style: none; padding: 0; margin: 26px 0 0; display: flex; flex-direction: column; gap: 12px; }
.feats li { display: flex; gap: 10px; color: var(--text-dim); font-size: 14px; }
.feats span { color: var(--mint); }

.auth-card-wrap { display: flex; align-items: center; justify-content: center; padding: 24px; }
.auth-card { width: min(380px, 92vw); }
.seg { display: flex; gap: 4px; background: var(--bg); padding: 4px; border-radius: var(--radius-sm); margin-bottom: 20px; }
.seg button { flex: 1; padding: 9px; border: none; background: transparent; color: var(--text-dim); font-weight: 600; font-size: 13.5px; border-radius: 8px; cursor: pointer; }
.seg button.active { background: var(--surface-2); color: var(--text); }
.divider { display: flex; align-items: center; gap: 12px; margin: 18px 0; color: var(--text-faint); font-size: 12px; }
.divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: var(--line-soft); }
.g-btn { display: flex; justify-content: center; }
.hint { text-align: center; margin: 18px 0 0; font-size: 13px; }
.hint a { color: var(--violet-soft); cursor: pointer; font-weight: 600; }

@media (max-width: 820px) {
  .auth { grid-template-columns: 1fr; }
  .auth-aside { display: none; }
}
</style>
