import type { Component } from 'vue'
import type { Cor } from '../componentes/useCorDaTela'
import CartazImpostor from './impostor/CartazImpostor.vue'
import CartazQuemSouEu from './quem-sou-eu/CartazQuemSouEu.vue'
import CartazTruco from './truco/CartazTruco.vue'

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
  /** Cor do texto no cartaz, quando a tinta de sempre não se lê em cima de `cor`. */
  letra?: Cor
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
  {
    id: 'quem-sou-eu',
    nome: 'Quem Sou Eu',
    resumo: 'Celular na testa. A turma dá as dicas.',
    jogadores: '2 a 20 jogadores',
    cartaz: CartazQuemSouEu,
    cor: 'lilas',
    pagina: () => import('./quem-sou-eu/QuemSouEu.vue'),
  },
  {
    id: 'truco',
    nome: 'Truco',
    resumo: 'O placar da mesa, com grito e tudo.',
    jogadores: '2 duplas ou mais',
    cartaz: CartazTruco,
    cor: 'azulejo',
    letra: 'papel',
    pagina: () => import('./truco/Truco.vue'),
  },
]
