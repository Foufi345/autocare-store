import './assets/main.css'

import { ViteSSG } from 'vite-ssg'
import { createPinia } from 'pinia'

import App from './App.vue'
import { routes, scrollBehavior, setupRouterGuards } from './router'
import { i18n, setI18nLanguage, getBrowserLocale } from './i18n'
import { MotionPlugin } from '@vueuse/motion'
import { createHead } from '@vueuse/head'

export const createApp = ViteSSG(
  App,
  { 
    routes, 
    scrollBehavior,
    base: import.meta.env.BASE_URL 
  },
  (context) => {
    const { app, router, routes, isClient, initialState, head } = context
    const pinia = createPinia()
    app.use(pinia)

    if (!head) {
      const headObj = createHead()
      app.use(headObj)
      context.head = headObj
    }

    app.use(i18n)
    app.use(MotionPlugin)

    setupRouterGuards(router, isClient)

    // Set initial language
    setI18nLanguage(i18n, getBrowserLocale())
  },
  { rootContainer: '#app', useHead: true }
)
