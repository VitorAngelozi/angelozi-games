import { reactive, watch } from 'vue'
import { daSessao, duravel } from '../../lib/armazenamento'
import {
  configPadrao,
  criarRodada,
  MAX_JOGADORES,
  MINUTOS,
  type Config,
  type Rodada,
} from './regras'
import { temas } from '../../palavras'
import { TEMA_GERAL } from '../../palavras/sorteio'

export type Etapa = 'config' | 'passar' | 'carta' | 'discussao' | 'resultado'

export interface Cronometro {
  /** Milissegundos que faltavam na última pausa. */
  restante: number
  /** Horário em que acaba, ou null se está parado. */
  fimEm: number | null
}

interface Partida {
  etapa: Etapa
  rodada: Rodada | null
  /** Posição de quem está com o celular. */
  vez: number
  cronometro: Cronometro
}

const CHAVE_CONFIG = 'impostor:config'
const CHAVE_USADAS = 'impostor:usadas'
const CHAVE_PARTIDA = 'impostor:partida'

const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

/** Aceita só o que ainda faz sentido do que ficou salvo no aparelho. */
function lerConfig(): Config {
  const config = configPadrao()
  const salva = duravel.ler(CHAVE_CONFIG)
  if (!ehObjeto(salva)) return config
  if (Array.isArray(salva.nomes) && salva.nomes.every((n) => typeof n === 'string')) {
    config.nomes = salva.nomes.slice(0, MAX_JOGADORES)
  }
  if (salva.impostores === 2) config.impostores = 2
  if (salva.ajuda === 'nada' || salva.ajuda === 'dica' || salva.ajuda === 'parecida') {
    config.ajuda = salva.ajuda
  }
  config.seConhecem = salva.seConhecem === true
  config.tema = temas.find((t) => t.id === salva.tema)?.id ?? TEMA_GERAL
  config.minutos = MINUTOS.find((m) => m === salva.minutos) ?? config.minutos
  return config
}

function lerPartida(): Partida {
  const salva = daSessao.ler(CHAVE_PARTIDA) as Partida | null
  if (!salva?.rodada) {
    return { etapa: 'config', rodada: null, vez: 0, cronometro: { restante: 0, fimEm: null } }
  }
  // Recarregou com a carta na mão: volta para a tela de passar o celular.
  return { ...salva, etapa: salva.etapa === 'carta' ? 'passar' : salva.etapa }
}

export function usePartida() {
  const config = reactive(lerConfig())
  const partida = reactive(lerPartida())

  watch(config, () => duravel.gravar(CHAVE_CONFIG, config))
  watch(partida, () => daSessao.gravar(CHAVE_PARTIDA, partida))

  function comecar() {
    const salvas = duravel.ler(CHAVE_USADAS)
    const { rodada, usadas } = criarRodada(config, temas, Array.isArray(salvas) ? salvas : [])
    duravel.gravar(CHAVE_USADAS, usadas)
    partida.rodada = rodada
    partida.vez = 0
    partida.cronometro = { restante: rodada.minutos * 60_000, fimEm: null }
    partida.etapa = 'passar'
  }

  function verCarta() {
    partida.etapa = 'carta'
  }

  function esconderCarta() {
    if (!partida.rodada) return
    if (partida.vez + 1 < partida.rodada.jogadores.length) {
      partida.vez++
      partida.etapa = 'passar'
    } else {
      partida.etapa = 'discussao'
    }
  }

  function alternarCronometro() {
    const { restante, fimEm } = partida.cronometro
    partida.cronometro =
      fimEm === null
        ? { restante, fimEm: Date.now() + restante }
        : { restante: Math.max(0, fimEm - Date.now()), fimEm: null }
  }

  function revelar() {
    partida.etapa = 'resultado'
  }

  function voltarParaConfig() {
    partida.etapa = 'config'
    partida.rodada = null
  }

  return {
    config,
    partida,
    comecar,
    verCarta,
    esconderCarta,
    alternarCronometro,
    revelar,
    voltarParaConfig,
  }
}
