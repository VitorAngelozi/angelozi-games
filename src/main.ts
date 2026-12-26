import '@fontsource-variable/bricolage-grotesque/wght.css'
import '@fontsource/caprasimo/400.css'
import './estilo.css'
import { createApp } from 'vue'
import App from './App.vue'
import { rotas } from './rotas'

createApp(App).use(rotas).mount('#app')
