import type { Component } from 'vue'
import type { Cor } from '../componentes/useCorDaTela'
import CartazImpostor from './impostor/CartazImpostor.vue'

export interface Jogo {
  /** Também é o endereço: /impostor */
  id: string
  nome: string
  resumo: string
  jogadores: string
  /** Arte do cartaz na página inicial, com o nome do jogo desenhado. */
  cartaz: Component
  /** Cor do papel do cartaz. */
  cor: Cor
  pagina: () => Promise<{ default: Component }>
}

/** Jogo novo: uma pasta em src/jogos e um item aqui. A rota e o cartaz saem daqui. */
export const jogos: readonly Jogo[] = [
  {
    id: 'impostor',
    nome: 'Impostor',
    resumo: 'Todo mundo sabe a palavra, menos um.',
    jogadores: '3 a 20 jogadores',
    cartaz: CartazImpostor,
    cor: 'vermelho',
    pagina: () => import('./impostor/Impostor.vue'),
  },
]
