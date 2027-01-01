import { computed, reactive, watch } from 'vue'
import { duravel } from '../../lib/armazenamento'
import { MAX_DUPLAS, novaDupla, trocarPerdedora, type Dupla } from './duplas'
import {
  novoJogo,
  outro,
  PONTOS_DA_PARTIDA,
  VALORES,
  vencedor,
  type Jogo,
  type Lado,
  type Pedido,
} from './regras'

export type Tela = 'duplas' | 'mesa' | 'pedido' | 'vitoria'

interface Placar {
  editando: boolean
  /** A partida começou e ainda não foi zerada. */
  aberta: boolean
  duplas: Dupla[]
  jogo: Jogo
  /** Jogadas anteriores, para desfazer. */
  historico: Jogo[]
}

const CHAVE = 'truco:placar'
const MAX_HISTORICO = 40

const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
const ehLado = (v: unknown): v is Lado => v === 0 || v === 1
const ehValor = (v: unknown) => VALORES.some((valor) => valor === v)
const ehPonto = (v: unknown) =>
  Number.isInteger(v) && (v as number) >= 0 && (v as number) <= PONTOS_DA_PARTIDA
const ehPedido = (v: unknown): v is Pedido => ehObjeto(v) && ehLado(v.lado) && ehValor(v.valor)

const ehJogo = (v: unknown): v is Jogo =>
  ehObjeto(v) &&
  Array.isArray(v.pontos) &&
  v.pontos.length === 2 &&
  v.pontos.every(ehPonto) &&
  ehValor(v.valor) &&
  (v.pedido === null || ehPedido(v.pedido)) &&
  (v.vezDePedir === null || ehLado(v.vezDePedir))

const ehDupla = (v: unknown): v is Dupla =>
  ehObjeto(v) &&
  typeof v.id === 'number' &&
  typeof v.nome === 'string' &&
  Array.isArray(v.pessoas) &&
  v.pessoas.length === 2 &&
  v.pessoas.every((p) => typeof p === 'string') &&
  Number.isInteger(v.vitorias)

/** O placar fica no aparelho: fechar o navegador no meio da partida não perde nada. */
function lerPlacar(): Placar {
  const salvo = duravel.ler(CHAVE)
  if (
    ehObjeto(salvo) &&
    Array.isArray(salvo.duplas) &&
    salvo.duplas.length >= 2 &&
    salvo.duplas.every(ehDupla) &&
    ehJogo(salvo.jogo)
  ) {
    return {
      editando: salvo.editando === true || salvo.aberta !== true,
      aberta: salvo.aberta === true,
      duplas: salvo.duplas.slice(0, MAX_DUPLAS),
      jogo: salvo.jogo,
      historico: Array.isArray(salvo.historico) ? salvo.historico.filter(ehJogo) : [],
    }
  }
  return {
    editando: true,
    aberta: false,
    duplas: [novaDupla(1), novaDupla(2)],
    jogo: novoJogo(),
    historico: [],
  }
}

export function usePlacar() {
  const placar = reactive(lerPlacar())
  watch(placar, () => duravel.gravar(CHAVE, placar))

  const tela = computed<Tela>(() => {
    if (placar.editando) return 'duplas'
    if (vencedor(placar.jogo) !== null) return 'vitoria'
    return placar.jogo.pedido ? 'pedido' : 'mesa'
  })

  /** Aplica uma jogada. Devolve se alguma coisa mudou. */
  function jogar(jogada: (jogo: Jogo) => Jogo): boolean {
    const antes = placar.jogo
    const depois = jogada(antes)
    if (depois === antes) return false
    placar.historico = [...placar.historico, antes].slice(-MAX_HISTORICO)
    placar.jogo = depois
    return true
  }

  function desfazer() {
    const anterior = placar.historico.pop()
    if (anterior) placar.jogo = anterior
  }

  function novaPartida() {
    placar.jogo = novoJogo()
    placar.historico = []
  }

  /** Começa a noite de novo, com as mesmas duplas. */
  function zerarTudo() {
    novaPartida()
    placar.aberta = false
    for (const dupla of placar.duplas) dupla.vitorias = 0
  }

  function abrirMesa() {
    if (!placar.aberta) novaPartida()
    placar.aberta = true
    placar.editando = false
  }

  function adicionarDupla() {
    if (placar.duplas.length >= MAX_DUPLAS) return
    placar.duplas.push(novaDupla(Math.max(...placar.duplas.map((d) => d.id)) + 1))
  }

  /** Só quem está esperando sai da lista: as duas primeiras estão na mesa. */
  function tirarDupla(posicao: number) {
    if (posicao >= 2) placar.duplas.splice(posicao, 1)
  }

  /** A vitória só é anotada ao sair da tela dela: até lá ainda dá para desfazer. */
  function outraPartida({ trocarDupla = false } = {}) {
    const ganhou = vencedor(placar.jogo)
    if (ganhou === null) return
    placar.duplas[ganhou]!.vitorias++
    if (trocarDupla) placar.duplas = trocarPerdedora(placar.duplas, outro(ganhou))
    novaPartida()
  }

  return {
    placar,
    tela,
    jogar,
    desfazer,
    zerarTudo,
    abrirMesa,
    adicionarDupla,
    tirarDupla,
    outraPartida,
  }
}
