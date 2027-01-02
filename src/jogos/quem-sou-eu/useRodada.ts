import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import type { Gesto } from './inclinacao'
import type { Resposta, Resultado } from './regras'
import type { Som } from './useSons'

/**
 * - posicionar: esperando o celular chegar na testa
 * - contagem: 3, 2, 1
 * - valendo: palavra na tela, ou a resposta que acabou de dar
 * - acabou: um instante antes de ir para o resultado
 */
export type Fase = 'posicionar' | 'contagem' | 'valendo' | 'acabou'

const CONTAGEM = 3
/** Quanto tempo na testa até começar a contar sozinho. */
const FIRME = 600
/** Quanto tempo a tela fica de "certo" ou "pulou". */
const MOSTRA = 700
const MOSTRA_FIM = 1800
/** Nos últimos segundos, um tique por segundo. */
export const RETA_FINAL = 5

interface Opcoes {
  segundos: number
  temSensor: boolean
  gesto: () => Gesto
  naTesta: () => boolean
  sortear: () => string
  tocar: (som: Som) => void
  aoAcabar: (respostas: Resposta[]) => void
  aoSair: (respostas: Resposta[]) => void
}

/** A vez de uma pessoa, da hora de pôr o celular na testa até o tempo acabar. */
export function useRodada(opcoes: Opcoes) {
  const fase = ref<Fase>('posicionar')
  const contagem = ref(CONTAGEM)
  const restante = ref(opcoes.segundos)
  const palavra = ref('')
  /** A resposta que está piscando na tela; null enquanto a palavra está à mostra. */
  const resposta = ref<Exclude<Resultado, 'tempo'> | null>(null)
  const respostas = ref<Resposta[]>([])
  const certas = computed(() => respostas.value.filter((r) => r.resultado === 'certo').length)

  const esperas = new Set<ReturnType<typeof setTimeout>>()
  let relogio: ReturnType<typeof setInterval> | undefined
  let fimEm = 0

  function depois(ms: number, fazer: () => void) {
    const espera = setTimeout(() => {
      esperas.delete(espera)
      fazer()
    }, ms)
    esperas.add(espera)
    return espera
  }

  function contar() {
    if (fase.value !== 'posicionar') return
    fase.value = 'contagem'
    opcoes.tocar('contagem')
    for (let i = 1; i < CONTAGEM; i++) {
      depois(i * 1000, () => {
        contagem.value = CONTAGEM - i
        opcoes.tocar('contagem')
      })
    }
    depois(CONTAGEM * 1000, valer)
  }

  function valer() {
    palavra.value = opcoes.sortear()
    fase.value = 'valendo'
    opcoes.tocar('valendo')
    fimEm = Date.now() + opcoes.segundos * 1000
    relogio = setInterval(() => {
      const falta = Math.max(0, Math.ceil((fimEm - Date.now()) / 1000))
      if (falta === restante.value) return
      restante.value = falta
      if (falta === 0) acabar()
      else if (falta <= RETA_FINAL) opcoes.tocar('tique')
    }, 100)
  }

  function responder(resultado: Exclude<Resultado, 'tempo'>) {
    if (fase.value !== 'valendo' || resposta.value) return
    respostas.value.push({ palavra: palavra.value, resultado })
    resposta.value = resultado
    opcoes.tocar(resultado)
    navigator.vibrate?.(resultado === 'certo' ? 90 : [40, 50, 40])
    depois(MOSTRA, proxima)
  }

  /** A palavra nova só aparece com o celular de volta na testa. */
  function proxima() {
    if (fase.value !== 'valendo' || !resposta.value || opcoes.gesto() !== 'neutro') return
    palavra.value = opcoes.sortear()
    resposta.value = null
  }

  function acabar() {
    clearInterval(relogio)
    if (!resposta.value) respostas.value.push({ palavra: palavra.value, resultado: 'tempo' })
    fase.value = 'acabou'
    opcoes.tocar('fim')
    navigator.vibrate?.(500)
    depois(MOSTRA_FIM, () => opcoes.aoAcabar(respostas.value))
  }

  /** Parar antes da hora: vale o que já foi respondido. */
  const sair = () => opcoes.aoSair(respostas.value)

  let mostrandoDesde = 0
  watch(resposta, (r) => r && (mostrandoDesde = Date.now()), { flush: 'sync' })
  watch(opcoes.gesto, (gesto) => {
    if (gesto === 'baixo') responder('certo')
    else if (gesto === 'cima') responder('pulou')
    else if (Date.now() - mostrandoDesde >= MOSTRA) proxima()
  })

  let firme: ReturnType<typeof setTimeout> | undefined
  watch(
    opcoes.naTesta,
    (sim) => {
      clearTimeout(firme)
      if (sim && opcoes.temSensor) firme = setTimeout(contar, FIRME)
    },
    { immediate: true },
  )

  function aoTeclar(evento: KeyboardEvent) {
    if (evento.repeat) return
    if (evento.key === 'ArrowDown') responder('certo')
    else if (evento.key === 'ArrowUp') responder('pulou')
    else return
    evento.preventDefault()
  }

  onMounted(() => {
    if (!opcoes.temSensor) contar()
    window.addEventListener('keydown', aoTeclar)
  })
  onUnmounted(() => {
    clearInterval(relogio)
    clearTimeout(firme)
    for (const espera of esperas) clearTimeout(espera)
    window.removeEventListener('keydown', aoTeclar)
  })

  return { fase, contagem, restante, palavra, resposta, respostas, certas, contar, responder, sair }
}
