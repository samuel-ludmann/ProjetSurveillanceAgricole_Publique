import { createApp } from 'vue'
import App from './App.vue'
import router from './router' // Importe le dossier router

const app = createApp(App)

app.use(router) // DIS À VUE D'UTILISER LE ROUTER
app.mount('#app')