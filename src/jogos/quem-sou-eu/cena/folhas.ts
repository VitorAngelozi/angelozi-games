import { inject, provide, type InjectionKey } from 'vue'
import type { Cor } from '../../../componentes/useCorDaTela'

/*
 * A lima fica de fora das duas listas porque quer dizer "certo" no jogo todo;
 * o lilás, porque é a parede.
 */
const BLOCO = ['chiclete', 'ceu', 'papel', 'tangerina'] as const satisfies readonly Cor[]
const DA_TURMA = ['chiclete', 'menta', 'tangerina', 'ceu'] as const satisfies readonly Cor[]

/** Folhas seguidas nunca são da mesma cor, e o resultado usa as mesmas da rodada. */
export const folhaDaPalavra = (posicao: number): Cor => BLOCO[(posicao + BLOCO.length) % BLOCO.length]!
export const folhaDoJogador = (posicao: number): Cor => DA_TURMA[Math.max(0, posicao) % DA_TURMA.length]!

export const tinta = (cor: Cor) => `var(--color-${cor})`

const CHAVE: InjectionKey<(nome: string) => Cor> = Symbol('folhas')
/** De que cor é o papel de cada um, para todas as telas. */
export const darFolhas = (folhaDe: (nome: string) => Cor) => provide(CHAVE, folhaDe)
export const useFolhas = () => inject(CHAVE, () => 'lima' as Cor)
