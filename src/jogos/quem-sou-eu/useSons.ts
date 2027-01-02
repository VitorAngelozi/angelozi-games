import { onUnmounted, ref, watch } from 'vue'
import { duravel } from '../../lib/armazenamento'
import { criarNarrador } from '../../lib/narrador'

interface Nota {
  /** Frequência em Hz; com `ate`, escorrega de uma para a outra. */
  hz: number
  ate?: number
  /** Segundos depois do começo do som. */
  em?: number
  dura: number
  onda?: OscillatorType
  volume?: number
}

const SONS = {
  contagem: [{ hz: 660, dura: 0.16 }],
  valendo: [{ hz: 990, dura: 0.5 }],
  certo: [
    { hz: 1047, dura: 0.14 },
    { hz: 1568, em: 0.1, dura: 0.4 },
    { hz: 3136, em: 0.1, dura: 0.25, onda: 'sine', volume: 0.3 },
  ],
  pulou: [{ hz: 320, ate: 130, dura: 0.38, onda: 'sawtooth', volume: 0.55 }],
  tique: [{ hz: 1800, dura: 0.05, onda: 'square', volume: 0.35 }],
  fim: [
    { hz: 233, dura: 1, onda: 'sawtooth', volume: 0.6 },
    { hz: 220, dura: 1, onda: 'sawtooth', volume: 0.6 },
  ],
} satisfies Record<string, Nota[]>

export type Som = keyof typeof SONS

const CHAVE = 'quem-sou-eu:som'

/**
 * Sons feitos na hora, sem arquivo: tocam no instante do gesto e sem toque na
 * tela, que é o que falta quando o celular está na testa de alguém.
 */
export function useSons() {
  const ligado = ref(duravel.ler(CHAVE) !== false)
  const narrador = criarNarrador()
  let contexto: AudioContext | undefined

  /** Chame dentro de um toque: o navegador só libera o som assim. */
  function destravar() {
    if (!ligado.value) return
    try {
      // sem isto, a chave de silencioso do iPhone cala o jogo
      const { audioSession } = navigator as { audioSession?: { type: string } }
      if (audioSession) audioSession.type = 'playback'
      contexto ??= new AudioContext()
      contexto.resume().catch(() => {})
    } catch {
      // sem áudio: o jogo segue mudo
    }
    narrador.destravar()
  }

  function tocar(som: Som) {
    if (!ligado.value || contexto?.state !== 'running') return
    for (const nota of SONS[som] as Nota[]) {
      const { hz, ate, em = 0, dura, onda = 'triangle', volume = 0.8 } = nota
      const inicio = contexto.currentTime + em
      const oscilador = new OscillatorNode(contexto, { type: onda, frequency: hz })
      const ganho = new GainNode(contexto, { gain: 0 })
      if (ate) oscilador.frequency.exponentialRampToValueAtTime(ate, inicio + dura)
      ganho.gain.setValueAtTime(0, inicio)
      ganho.gain.linearRampToValueAtTime(volume, inicio + 0.008)
      ganho.gain.exponentialRampToValueAtTime(0.001, inicio + dura)
      oscilador.connect(ganho).connect(contexto.destination)
      oscilador.start(inicio)
      oscilador.stop(inicio + dura)
    }
  }

  const falar = (texto: string) => ligado.value && narrador.falar(texto)

  watch(ligado, (sim) => {
    duravel.gravar(CHAVE, sim)
    if (sim) destravar()
    else narrador.calar()
  })
  onUnmounted(() => {
    narrador.calar()
    contexto?.close()
  })

  return { ligado, destravar, tocar, falar }
}
