import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { ensureGsapPlugins } from './composables/useGsapMatchMedia'
import './assets/styles/main.css'

ensureGsapPlugins()

createApp(App).use(router).mount('#app')
