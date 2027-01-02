import { computed, reactive, watch } from 'vue'
import { daSessao, duravel } from '../../lib/armazenamento'
import { temas } from '../../palavras'
import { entradasDoTema, escolherEntrada, TEMA_GERAL } from '../../palavras/sorteio'
import {
  acertos,
  classificacao,
  configPadrao,
  corrigir,
  MAX_JOGADORES,
  nomesDosJogadores,
  SEGUNDOS,
  type Config,
  type Resposta,
} from './regras'

/**
 * - config: nomes, tema e tempo
 * - vez: de quem é a vez, com o celular ainda na mão
 * - rodada: celular na testa
 * - resultado: o que a pessoa acertou e o placar
 * - fim: classificação final
 */
export type Etapa = 'config' | 'vez' | 'rodada' | 'resultado' | 'fim'

interface Partida {
  etapa: Etapa
  jogadores: string[]
  /** Pontos de cada jogador, sem contar a vez que está no resultado. */
  pontos: number[]
  /** Posição de quem está jogando. */
  vez: number
  respostas: Resposta[]
}

const CHAVE_CONFIG = 'quem-sou-eu:config'
const CHAVE_USADAS = 'quem-sou-eu:usadas'
const CHAVE_PARTIDA = 'quem-sou-eu:partida'

const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

/** Aceita só o que ainda faz sentido do que ficou salvo no aparelho. */
function lerConfig(): Config {
  const config = configPadrao()
  const salva = duravel.ler(CHAVE_CONFIG)
  if (!ehObjeto(salva)) return config
  if (Array.isArray(salva.nomes) && salva.nomes.every((n) => typeof n === 'string')) {
    config.nomes = salva.nomes.slice(0, MAX_JOGADORES)
  }
  config.tema = temas.find((t) => t.id === salva.tema)?.id ?? TEMA_GERAL
  config.segundos = SEGUNDOS.find((s) => s === salva.segundos) ?? config.segundos
  return config
}

function lerPartida(): Partida {
  const salva = daSessao.ler(CHAVE_PARTIDA) as Partida | null
  if (!salva?.jogadores?.length) {
    return { etapa: 'config', jogadores: [], pontos: [], vez: 0, respostas: [] }
  }
  // Recarregou com o celular na testa: a mesma pessoa começa a vez de novo.
  return { ...salva, etapa: salva.etapa === 'rodada' ? 'vez' : salva.etapa }
}

export function usePartida() {
  const config = reactive(lerConfig())
  const partida = reactive(lerPartida())

  watch(config, () => duravel.gravar(CHAVE_CONFIG, config))
  watch(partida, () => daSessao.gravar(CHAVE_PARTIDA, partida))

  const quem = computed(() => partida.jogadores[partida.vez] ?? '')
  const proximo = computed(
    () => partida.jogadores[(partida.vez + 1) % partida.jogadores.length] ?? '',
  )
  /** Os pontos já com a vez que está na tela de resultado. */
  const pontos = computed(() =>
    partida.pontos.map((p, i) => (i === partida.vez ? p + acertos(partida.respostas) : p)),
  )
  const colocacoes = computed(() => classificacao(partida.jogadores, pontos.value))

  function zerar() {
    partida.pontos = partida.jogadores.map(() => 0)
    partida.vez = 0
    partida.respostas = []
    partida.etapa = 'vez'
  }

  function comecar() {
    partida.jogadores = nomesDosJogadores(config.nomes)
    zerar()
  }

  function sortear(): string {
    const salvas = duravel.ler(CHAVE_USADAS)
    const { entrada, usadas } = escolherEntrada(
      entradasDoTema(temas, config.tema),
      Array.isArray(salvas) ? salvas : [],
    )
    duravel.gravar(CHAVE_USADAS, usadas)
    return entrada[0]
  }

  function irParaRodada() {
    partida.respostas = []
    partida.etapa = 'rodada'
  }

  function acabarRodada(respostas: readonly Resposta[]) {
    partida.respostas = [...respostas]
    partida.etapa = 'resultado'
  }

  function corrigirResposta(posicao: number) {
    partida.respostas = corrigir(partida.respostas, posicao)
  }

  function guardarPontos() {
    partida.pontos = pontos.value
    partida.respostas = []
  }

  function passarAVez() {
    guardarPontos()
    partida.vez = (partida.vez + 1) % partida.jogadores.length
    partida.etapa = 'vez'
  }

  function encerrar() {
    guardarPontos()
    partida.etapa = 'fim'
  }

  function voltarParaConfig() {
    partida.etapa = 'config'
  }

  return {
    config,
    partida,
    quem,
    proximo,
    colocacoes,
    comecar,
    jogarDeNovo: zerar,
    sortear,
    irParaRodada,
    acabarRodada,
    corrigirResposta,
    passarAVez,
    encerrar,
    voltarParaConfig,
  }
}
