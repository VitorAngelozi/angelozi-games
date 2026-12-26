import type { Component } from 'vue'
import CartaImpostor from './impostor/CartaImpostor.vue'

export interface Jogo {
  /** Também é o endereço: /impostor */
  id: string
  nome: string
  resumo: string
  /** Frente da carta na mesa da página inicial. */
  carta: Component
  pagina: () => Promise<{ default: Component }>
}

/** Jogo novo: uma pasta em src/jogos e um item aqui. A rota e a carta saem daqui. */
export const jogos: readonly Jogo[] = [
  {
    id: 'impostor',
    nome: 'Impostor',
    resumo: 'Todo mundo sabe a palavra, menos um. 3 a 20 jogadores.',
    carta: CartaImpostor,
    pagina: () => import('./impostor/Impostor.vue'),
  },
]
