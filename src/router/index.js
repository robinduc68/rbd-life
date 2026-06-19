import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { public: true } },
  {
    path: '/',
    component: () => import('@/components/AppShell.vue'),
    children: [
      { path: '', name: 'dashboard', component: () => import('@/views/DashboardView.vue'), meta: { title: 'Tổng quan' } },
      { path: 'tasks', name: 'tasks', component: () => import('@/views/TasksView.vue'), meta: { title: 'Công việc' } },
      { path: 'planner', name: 'planner', component: () => import('@/views/PlannerView.vue'), meta: { title: 'Lịch ngày' } },
      { path: 'finance', name: 'finance', component: () => import('@/views/FinanceView.vue'), meta: { title: 'Thu chi' } },
      { path: 'budget', name: 'budget', component: () => import('@/views/BudgetView.vue'), meta: { title: 'Ngân sách' } },
      { path: 'goals', name: 'goals', component: () => import('@/views/GoalsView.vue'), meta: { title: 'Mục tiêu' } },
      { path: 'habits', name: 'habits', component: () => import('@/views/HabitsView.vue'), meta: { title: 'Thói quen' } },
      { path: 'analytics', name: 'analytics', component: () => import('@/views/AnalyticsView.vue'), meta: { title: 'Thống kê' } },
      { path: 'settings', name: 'settings', component: () => import('@/views/SettingsView.vue'), meta: { title: 'Cài đặt' } },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (!auth.ready) await auth.bootstrap()
  if (!to.meta.public && !auth.isAuthed) return { name: 'login', query: { r: to.fullPath } }
  if (to.name === 'login' && auth.isAuthed) return { name: 'dashboard' }
})

export default router
