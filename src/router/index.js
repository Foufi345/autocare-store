import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      meta: { layout: 'public' },
      component: HomeView,
    },
    {
      path: '/shop',
      name: 'shop',
      meta: { layout: 'public' },
      component: () => import('../views/ShopView.vue'),
    },
    {
      path: '/shop/:id',
      name: 'product',
      meta: { layout: 'public' },
      component: () => import('../views/ProductView.vue'),
    },
    {
      path: '/services',
      name: 'services',
      meta: { layout: 'public' },
      component: () => import('../views/ServicesView.vue'),
    },
    {
      path: '/cart',
      name: 'cart',
      meta: { layout: 'public' },
      component: () => import('../views/CartView.vue'),
    },
    {
      path: '/checkout',
      name: 'checkout',
      meta: { layout: 'public' },
      component: () => import('../views/CheckoutView.vue'),
    },
    {
      path: '/about',
      name: 'about',
      meta: { layout: 'public' },
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/contact',
      name: 'contact',
      meta: { layout: 'public' },
      component: () => import('../views/ContactUsView.vue'),
    },
    // Admin Routes
    {
      path: '/admin/login',
      name: 'admin-login',
      meta: { layout: 'public' },
      component: () => import('../views/admin/LoginView.vue'),
    },
    {
      path: '/admin',
      name: 'admin-dashboard',
      meta: { layout: 'admin', requiresAuth: true },
      component: () => import('../views/admin/DashboardView.vue'),
    },
    {
      path: '/admin/products',
      name: 'admin-products',
      meta: { layout: 'admin', requiresAuth: true },
      component: () => import('../views/admin/ProductsView.vue'),
    },
    {
      path: '/admin/products/new',
      name: 'admin-product-new',
      meta: { layout: 'admin', requiresAuth: true },
      component: () => import('../views/admin/ProductFormView.vue'),
    },
    {
      path: '/admin/products/:id/edit',
      name: 'admin-product-edit',
      meta: { layout: 'admin', requiresAuth: true },
      component: () => import('../views/admin/ProductFormView.vue'),
    },
    {
      path: '/admin/categories',
      name: 'admin-categories',
      meta: { layout: 'admin', requiresAuth: true },
      component: () => import('../views/admin/CategoriesView.vue'),
    },
    {
      path: '/admin/orders',
      name: 'admin-orders',
      meta: { layout: 'admin', requiresAuth: true },
      component: () => import('../views/admin/OrdersView.vue'),
    },
    {
      path: '/admin/orders/:id',
      name: 'admin-order-details',
      meta: { layout: 'admin', requiresAuth: true },
      component: () => import('../views/admin/OrderDetailView.vue'),
    },
    {
      path: '/admin/bookings',
      name: 'admin-bookings',
      meta: { layout: 'admin', requiresAuth: true },
      component: () => import('../views/admin/BookingsView.vue'),
    },
    {
      path: '/admin/services',
      name: 'admin-services',
      meta: { layout: 'admin', requiresAuth: true },
      component: () => import('../views/admin/ServicesView.vue'),
    },
    {
      path: '/admin/promo-codes',
      name: 'admin-promo-codes',
      meta: { layout: 'admin', requiresAuth: true },
      component: () => import('../views/admin/PromoCodesView.vue'),
    },
    {
      path: '/admin/settings',
      name: 'admin-settings',
      meta: { layout: 'admin', requiresAuth: true },
      component: () => import('../views/admin/SettingsView.vue'),
    },
    {
      path: '/admin/users',
      name: 'admin-users',
      meta: { layout: 'admin', requiresAuth: true, requireSuperAdmin: true },
      component: () => import('../views/admin/UsersView.vue'),
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0, behavior: 'smooth' }
    }
  }
})

router.beforeEach(async (to, from, next) => {
  if (to.meta.requiresAuth || to.path.startsWith('/admin') && to.path !== '/admin/login') {
    const authStore = useAuthStore()
    
    await authStore.checkAuth()
    
    if (!authStore.user) {
      next({ name: 'admin-login' })
    } else if (authStore.role !== 'admin' && authStore.role !== 'super_admin') {
      await authStore.signOut()
      next({ name: 'admin-login' })
    } else if (to.meta.requireSuperAdmin && authStore.role !== 'super_admin') {
      next({ name: 'admin-dashboard' }) // Redirect non-super-admins back to dashboard
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router
