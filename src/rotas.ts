import { createRouter, createWebHistory } from 'vue-router'
import { jogos } from './jogos/catalogo'
import Inicio from './paginas/Inicio.vue'

const NOME_DO_SITE = 'Angelozi Jogos'

export const rotas = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: Inicio },
    ...jogos.map((jogo) => ({
      path: `/${jogo.id}`,
      component: jogo.pagina,
      meta: { titulo: jogo.nome },
    })),
    { path: '/:resto(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

rotas.afterEach((rota) => {
  document.title = rota.meta.titulo ? `${rota.meta.titulo} · ${NOME_DO_SITE}` : NOME_DO_SITE
})
