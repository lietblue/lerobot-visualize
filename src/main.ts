import { createPinia } from 'pinia'
import { createApp } from 'vue'

// Import styles
import '@unocss/reset/tailwind.css'
import 'virtual:uno.css'
import './index.css'

import App from './App.vue'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.mount('#root')
