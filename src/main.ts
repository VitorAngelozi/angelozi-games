import '@fontsource-variable/anybody/wdth.css'
import './estilo.css'
import { createApp } from 'vue'
import App from './App.vue'
import { trocarPelaVersaoNova } from './lib/versaoNova'
import { rotas } from './rotas'

const abrir = () => createApp(App).use(rotas).mount('#app')
trocarPelaVersaoNova(rotas)

// O cartaz inteiro é medido pela letra: vale esperar um pouco por ela em vez
// de mostrar tudo com outra e trocar em seguida.
const limite = new Promise((pronto) => setTimeout(pronto, 1000))
Promise.race([document.fonts.load('900 1rem "Anybody Variable"'), limite]).then(abrir, abrir)
