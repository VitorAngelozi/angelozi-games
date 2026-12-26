import { embaralhar, inteiroAleatorio, sortear, type Sorteador } from '../../lib/aleatorio'
import type { Entrada, Tema } from './temas/tipos'

export const MIN_JOGADORES = 3
export const MAX_JOGADORES = 20
export const MIN_PARA_DOIS_IMPOSTORES = 5
export const MINUTOS = [0, 3, 5, 8] as const
export const TEMA_GERAL = 'geral'

/**
 * O que o impostor recebe:
 * - nada: sabe que é o impostor e mais nada
 * - dica: sabe que é o impostor e recebe uma pista
 * - parecida: recebe outra palavra e não sabe que é o impostor
 */
export type Ajuda = 'nada' | 'dica' | 'parecida'

export interface Config {
  /** Nomes como digitados; em branco vira "Jogador N". */
  nomes: string[]
  impostores: 1 | 2
  ajuda: Ajuda
  seConhecem: boolean
  /** id de um tema ou TEMA_GERAL */
  tema: string
  minutos: (typeof MINUTOS)[number]
}

export interface Rodada {
  jogadores: string[]
  /** Posições dos impostores em `jogadores`. */
  impostores: number[]
  /** Posição de quem começa falando. */
  comeca: number
  ajuda: Ajuda
  seConhecem: boolean
  palavra: string
  parecida: string
  dica: string
  /** null no tema Geral: dizer de onde a palavra saiu seria uma dica. */
  tema: string | null
  minutos: number
}

/** Conteúdo de uma carta. O formato é o mesmo para todos, impostor ou não. */
export interface CartaSecreta {
  rotulo: string
  principal: string
  /** Sempre duas linhas: uma a menos já daria para notar de longe. */
  detalhes: [string, string]
}

export const configPadrao = (): Config => ({
  nomes: ['', '', '', ''],
  impostores: 1,
  ajuda: 'dica',
  seConhecem: false,
  tema: TEMA_GERAL,
  minutos: 5,
})

export function nomesDosJogadores(nomes: readonly string[]): string[] {
  return nomes.map((nome, i) => nome.trim() || `Jogador ${i + 1}`)
}

/** Mensagem do que impede a partida de começar, ou null se está tudo certo. */
export function problemaNaConfig(config: Config): string | null {
  const total = config.nomes.length
  if (total < MIN_JOGADORES) return `O jogo precisa de pelo menos ${MIN_JOGADORES} jogadores.`
  if (total > MAX_JOGADORES) return `O limite é de ${MAX_JOGADORES} jogadores.`
  if (config.impostores === 2 && total < MIN_PARA_DOIS_IMPOSTORES) {
    return `Com 2 impostores, o jogo precisa de pelo menos ${MIN_PARA_DOIS_IMPOSTORES} jogadores.`
  }
  const vistos = new Set<string>()
  for (const nome of nomesDosJogadores(config.nomes)) {
    const chave = nome.toLocaleLowerCase('pt-BR')
    if (vistos.has(chave)) return `Tem mais de uma pessoa com o nome ${nome}. Mude um deles.`
    vistos.add(chave)
  }
  return null
}

/**
 * Sorteia uma palavra que ainda não saiu. Quando todas já saíram, libera as
 * palavras do tema de novo, menos a última, para ela não vir duas vezes seguidas.
 */
export function escolherEntrada(
  entradas: readonly Entrada[],
  usadas: readonly string[],
  sorteador: Sorteador = inteiroAleatorio,
): { entrada: Entrada; usadas: string[] } {
  let historico = [...usadas]
  let livres = entradas.filter(([palavra]) => !historico.includes(palavra))
  if (livres.length === 0) {
    const ultima = historico.at(-1)
    const doTema = new Set(entradas.map(([palavra]) => palavra))
    historico = historico.filter((palavra) => palavra === ultima || !doTema.has(palavra))
    livres = entradas.filter(([palavra]) => palavra !== ultima)
    if (livres.length === 0) livres = [...entradas]
  }
  const entrada = sortear(livres, sorteador)
  return { entrada, usadas: [...historico.filter((p) => p !== entrada[0]), entrada[0]] }
}

export function criarRodada(
  config: Config,
  temas: readonly Tema[],
  usadas: readonly string[],
  sorteador: Sorteador = inteiroAleatorio,
): { rodada: Rodada; usadas: string[] } {
  const problema = problemaNaConfig(config)
  if (problema) throw new Error(problema)

  const tema = temas.find((t) => t.id === config.tema) ?? null
  const entradas = tema ? tema.palavras : temas.flatMap((t) => t.palavras)
  const escolha = escolherEntrada(entradas, usadas, sorteador)
  let [palavra, parecida] = escolha.entrada
  const dica = escolha.entrada[2]

  // Com palavra parecida, tanto faz qual das duas fica com a maioria.
  if (config.ajuda === 'parecida' && sorteador(2) === 1) [palavra, parecida] = [parecida, palavra]

  const jogadores = nomesDosJogadores(config.nomes)
  const posicoes = jogadores.map((_, i) => i)
  return {
    usadas: escolha.usadas,
    rodada: {
      jogadores,
      impostores: embaralhar(posicoes, sorteador)
        .slice(0, config.impostores)
        .sort((a, b) => a - b),
      // Entre todos: se o impostor nunca começasse, quem começa estaria inocentado.
      comeca: sortear(posicoes, sorteador),
      ajuda: config.ajuda,
      seConhecem: config.seConhecem && config.impostores === 2 && config.ajuda !== 'parecida',
      palavra,
      parecida,
      dica,
      tema: tema?.nome ?? null,
      minutos: config.minutos,
    },
  }
}

export function cartaDoJogador(rodada: Rodada, posicao: number): CartaSecreta {
  const ehImpostor = rodada.impostores.includes(posicao)

  if (rodada.ajuda === 'parecida') {
    return {
      rotulo: 'Sua palavra é',
      principal: ehImpostor ? rodada.parecida : rodada.palavra,
      detalhes: ['Alguém recebeu uma palavra diferente.', 'Pode ter sido você.'],
    }
  }
  if (!ehImpostor) {
    return {
      rotulo: 'Sua palavra é',
      principal: rodada.palavra,
      detalhes: ['Mostre que você sabe,', 'sem entregar a palavra.'],
    }
  }
  const outro = rodada.impostores.find((i) => i !== posicao)
  return {
    rotulo: 'Você é o',
    principal: 'Impostor',
    detalhes: [
      rodada.ajuda === 'dica' ? `Dica: ${rodada.dica}` : 'Você não tem nenhuma dica.',
      rodada.seConhecem && outro !== undefined
        ? `O outro é ${rodada.jogadores[outro]}.`
        : 'Finja que sabe a palavra.',
    ],
  }
}
