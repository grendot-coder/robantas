import { createRouter, createWebHistory } from 'vue-router'
import { nextTick } from 'vue'
import { refreshScrollTriggers } from '@/composables/useGsapMatchMedia'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/pages/index.vue')
  },
  {
    path: '/news',
    name: 'news',
    component: () => import('@/pages/news.vue')
  },
  {
    path: '/next-comp',
    name: 'next-comp',
    component: () => import('@/pages/next-comp.vue')
  },
  {
    path: '/roster',
    name: 'roster',
    meta: { rosterView: 'all' },
    component: () => import('@/pages/roster.vue')
  },
  {
    path: '/roster/staff',
    name: 'roster-staff',
    meta: { rosterView: 'staff' },
    component: () => import('@/pages/roster.vue')
  },
  {
    path: '/roster/member',
    name: 'roster-member',
    meta: { rosterView: 'member' },
    component: () => import('@/pages/roster.vue')
  },
  {
    path: '/achievements',
    name: 'achievements',
    component: () => import('@/pages/achievements.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { left: 0, top: 0, behavior: 'instant' }
  }
})

router.afterEach(() => {
  nextTick(() => {
    refreshScrollTriggers()
  })
})

export default router
