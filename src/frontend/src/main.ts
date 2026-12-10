import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router.js'
import './styles/tokens.css'
import './styles/app.css'
import './styles/review-marks.css'

createApp(App).use(router).mount('#app')
