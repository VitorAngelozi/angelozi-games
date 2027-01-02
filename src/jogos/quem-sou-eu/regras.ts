import { TEMA_GERAL } from '../../palavras/sorteio'

export const MIN_JOGADORES = 2
export const MAX_JOGADORES = 20
export const SEGUNDOS = [60, 90, 120] as const

export interface Config {
  /** Nomes como digitados; em branco vira "Jogador N". */
  nomes: string[]
  /** id de um tema ou TEMA_GERAL */
  tema: string
  segundos: (typeof SEGUNDOS)[number]
}

/** tempo: a palavra que estava na tela quando acabou. */
export type Resultado = 'certo' | 'pulou' | 'tempo'

export interface Resposta {
  palavra: string
  resultado: Resultado
}

export interface Colocacao {
  nome: string
  /** Posição em `jogadores`. */
  jogador: number
  pontos: number
  /** Empatados dividem o mesmo lugar. */
  lugar: number
}

export const configPadrao = (): Config => ({ nomes: ['', '', ''], tema: TEMA_GERAL, segundos: 60 })

export const nomesDosJogadores = (nomes: readonly string[]) =>
  nomes.map((nome, i) => nome.trim() || `Jogador ${i + 1}`)

/** Mensagem do que impede a partida de começar, ou null se está tudo certo. */
export function problemaNaConfig(config: Config): string | null {
  const total = config.nomes.length
  if (total < MIN_JOGADORES) return `O jogo precisa de pelo menos ${MIN_JOGADORES} jogadores.`
  if (total > MAX_JOGADORES) return `O limite é de ${MAX_JOGADORES} jogadores.`
  const vistos = new Set<string>()
  for (const nome of nomesDosJogadores(config.nomes)) {
    const chave = nome.toLocaleLowerCase('pt-BR')
    if (vistos.has(chave)) return `Tem mais de uma pessoa com o nome ${nome}. Mude um deles.`
    vistos.add(chave)
  }
  return null
}

export const acertos = (respostas: readonly Resposta[]) =>
  respostas.filter((r) => r.resultado === 'certo').length

/** O celular lê errado às vezes: um toque na palavra troca entre certo e pulou. */
export const corrigir = (respostas: readonly Resposta[], posicao: number): Resposta[] =>
  respostas.map((r, i) =>
    i === posicao ? { ...r, resultado: r.resultado === 'certo' ? 'pulou' : 'certo' } : r,
  )

/** Do primeiro ao último; no empate, na ordem em que jogam. */
export function classificacao(jogadores: readonly string[], pontos: readonly number[]): Colocacao[] {
  return jogadores
    .map((nome, jogador) => {
      const meus = pontos[jogador] ?? 0
      const naFrente = jogadores.filter((_, i) => (pontos[i] ?? 0) > meus).length
      return { nome, jogador, pontos: meus, lugar: naFrente + 1 }
    })
    .sort((a, b) => a.lugar - b.lugar || a.jogador - b.jogador)
}

/** O que o narrador fala quando o tempo acaba. */
export function falaDoFim(nome: string, respostas: readonly Resposta[]): string {
  const n = acertos(respostas)
  const quantas = n === 0 ? 'não acertou nenhuma' : n === 1 ? 'acertou uma' : `acertou ${n}`
  return `Acabou o tempo! ${nome} ${quantas}.`
}
