import { reactive } from 'vue'
import { duravel } from '../../../lib/armazenamento'
import { parecidas } from './rosto'

/*
 * Sem escolha, a cara sai do próprio nome. A escolhida com um toque fica
 * guardada no aparelho para a próxima vez que alguém com esse nome jogar.
 */
const CHAVE = 'quem-sou-eu:caras'

const chaveDe = (nome: string) => nome.trim().toLocaleLowerCase('pt-BR')

function ler(): [string, string][] {
  const salvas = duravel.ler(CHAVE)
  if (typeof salvas !== 'object' || salvas === null) return []
  return Object.entries(salvas).filter((par): par is [string, string] => typeof par[1] === 'string')
}

/** Semente da cara escolhida para cada nome. */
const escolhidas = reactive(new Map(ler()))
const gravar = () => duravel.gravar(CHAVE, Object.fromEntries(escolhidas))

export const caraEscolhida = (nome: string) => escolhidas.get(chaveDe(nome))
export const sementeDe = (nome: string) => caraEscolhida(nome) ?? chaveDe(nome)

export function trocarCara(nome: string) {
  const atual = sementeDe(nome)
  let nova: string
  do nova = `#${Math.random().toString(36).slice(2, 8)}`
  while (parecidas(nova, atual))
  escolhidas.set(chaveDe(nome), nova)
  gravar()
}

/** A cara escolhida antes de o nome ser escrito passa para ele, se ele ainda não tem a sua. */
export function passarCara(de: string, para: string) {
  const semente = caraEscolhida(de)
  if (!semente || caraEscolhida(para)) return
  escolhidas.delete(chaveDe(de))
  escolhidas.set(chaveDe(para), semente)
  gravar()
}
