<script setup>
import { ref } from 'vue'
import { RouterView, RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { useThemeStore } from '@/stores/theme'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const toastStore = useToastStore()
const themeStore = useThemeStore()

const isMobileMenuOpen = ref(false)

const dashboardIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>`
const packageIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`
const calendarIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`
const tagIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>`
const folderIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>`
const wrenchIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`
const ticketIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>`
const usersIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`
const settingsIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>`
const logoutIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`

const navigation = [
  { name: 'Dashboard', to: '/admin', icon: dashboardIcon },
  { name: 'Orders', to: '/admin/orders', icon: packageIcon },
  { name: 'Bookings', to: '/admin/bookings', icon: calendarIcon },
  { name: 'Products', to: '/admin/products', icon: tagIcon },
  { name: 'Categories', to: '/admin/categories', icon: folderIcon },
  { name: 'Services', to: '/admin/services', icon: wrenchIcon },
  { name: 'Promo Codes', to: '/admin/promo-codes', icon: ticketIcon },
  { name: 'Users', to: '/admin/users', icon: usersIcon },
  { name: 'Settings', to: '/admin/settings', icon: settingsIcon }
]

const handleLogout = async () => {
  await authStore.signOut()
  router.push('/admin/login')
}
</script>

<template>
  <div class="admin-layout min-h-screen bg-gray-100 dark:bg-dark flex">
    <!-- Mobile sidebar backdrop -->
    <div v-if="isMobileMenuOpen" class="fixed inset-0 z-40 bg-black/50 lg:hidden" @click="isMobileMenuOpen = false"></div>

    <!-- Sidebar -->
    <aside :class="['fixed inset-y-0 start-0 z-50 w-64 bg-white dark:bg-dark-lighter border-e border-gray-200 dark:border-secondary-800 transition-transform duration-300 lg:translate-x-0 rtl:-translate-x-0 rtl:translate-x-0 lg:static lg:block', isMobileMenuOpen ? 'translate-x-0 rtl:-translate-x-0 rtl:translate-x-0' : '-translate-x-full rtl:translate-x-full']">
      <div class="h-full flex flex-col">
        <!-- Logo Area -->
        <div class="h-16 flex items-center px-6 border-b border-gray-200 dark:border-secondary-800">
          <RouterLink to="/admin" class="flex items-center space-x-2 rtl:space-x-reverse">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6 text-primary"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            <span class="text-xl font-heading font-bold text-gray-900 dark:text-gray-100">Yacine Admin</span>
          </RouterLink>
        </div>

        <!-- Navigation -->
        <nav class="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <RouterLink v-for="item in navigation" :key="item.name" :to="item.to"
            :class="['flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors', route.path === item.to || (item.to !== '/admin' && route.path.startsWith(item.to)) ? 'bg-primary/10 text-primary' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-secondary-800']">
            <span class="me-3" v-html="item.icon"></span>
            {{ item.name }}
          </RouterLink>
        </nav>

        <!-- Bottom Actions -->
        <div class="p-4 border-t border-gray-200 dark:border-secondary-800">
          <button @click="handleLogout" class="flex items-center w-full px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
            <span class="me-3" v-html="logoutIcon"></span>
            Logout
          </button>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
      <!-- Top Bar -->
      <header class="h-16 bg-white dark:bg-dark-lighter border-b border-gray-200 dark:border-secondary-800 flex items-center justify-between px-4 sm:px-6">
        <button @click="isMobileMenuOpen = true" class="lg:hidden p-2 -ms-2 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-secondary-800 rounded-lg">
          <span class="text-2xl">☰</span>
        </button>

        <div class="flex-1 flex justify-end items-center space-x-4 rtl:space-x-reverse">
          <!-- Theme Toggle -->
          <button 
            @click="themeStore.toggleTheme"
            class="p-2 rounded-lg bg-gray-100 dark:bg-dark-light hover:bg-gray-200 dark:hover:bg-dark text-gray-700 dark:text-gray-300 transition-all duration-300"
            :title="themeStore.isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
          >
            <svg v-if="themeStore.isDark" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          </button>

          <div class="flex items-center space-x-3 rtl:space-x-reverse border-s border-gray-200 dark:border-secondary-800 ps-4">
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ authStore.user?.email }}</span>
            <div class="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
              {{ authStore.user?.email?.charAt(0).toUpperCase() || 'A' }}
            </div>
          </div>
        </div>
      </header>

      <!-- Main Scrollable Area -->
      <main class="flex-1 overflow-auto bg-gray-50 dark:bg-dark p-4 sm:p-6 lg:p-8 relative">
        <!-- Toast Container -->
        <div class="fixed bottom-4 end-4 z-50 flex flex-col gap-2">
          <transition-group name="toast">
            <div 
              v-for="toast in toastStore.toasts" 
              :key="toast.id" 
              class="px-4 py-3 rounded shadow-lg max-w-sm flex items-start gap-3 border text-sm font-medium transition-all"
              :class="{
                'bg-blue-50 border-blue-200 text-blue-800': toast.type === 'info',
                'bg-green-50 border-green-200 text-green-800': toast.type === 'success',
                'bg-red-50 border-red-200 text-red-800': toast.type === 'error',
                'bg-yellow-50 border-yellow-200 text-yellow-800': toast.type === 'warning'
              }"
            >
              <div class="flex-1">{{ toast.message }}</div>
              <button @click="toastStore.removeToast(toast.id)" class="opacity-50 hover:opacity-100">&times;</button>
            </div>
          </transition-group>
        </div>

        <slot>
          <RouterView />
        </slot>
      </main>
    </div>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(30px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateY(30px);
}
</style>
