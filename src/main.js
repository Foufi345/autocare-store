import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { i18n, setI18nLanguage, getBrowserLocale } from './i18n'
import { MotionPlugin } from '@vueuse/motion'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(i18n)
app.use(MotionPlugin)

setI18nLanguage(i18n, getBrowserLocale()).then(() => {
  app.mount('#app')
})
