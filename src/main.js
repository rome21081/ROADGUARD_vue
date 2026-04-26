import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// Bootstrap 5 CSS/JS
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import 'bootstrap-icons/font/bootstrap-icons.css'
import '@iconscout/unicons/css/line.css';

// BootstrapVue 3
import 'bootstrap-vue-3/dist/bootstrap-vue-3.css'
import { BootstrapVue3 } from 'bootstrap-vue-3'

const app = createApp(App)

// Use all plugins before mounting
app.use(router)
app.use(BootstrapVue3)

app.mount('#app')
