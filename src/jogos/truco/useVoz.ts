import { onUnmounted, ref, watch } from 'vue'
import { duravel } from '../../lib/armazenamento'

const arquivos = import.meta.glob<string>('./sons/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
})

export type Som =
  | 'truco'
  | 'seis'
  | 'nove'
  | 'doze'
  | 'aceito'
  | 'correu'
  | 'ganhou'
  | 'ponto'
  | 'tres-pontos'
  | 'seis-pontos'
  | 'nove-pontos'
  | 'cerveja'

const CHAVE = 'truco:voz'

/**
 * Os gritos da mesa são gravados; o narrador é a voz do próprio aparelho,
 * porque fala o nome das duplas.
 */
export function useVoz() {
  const ligada = ref(duravel.ler(CHAVE) !== false)
  const sons = new Map<Som, HTMLAudioElement>()
  for (const [caminho, url] of Object.entries(arquivos)) {
    const audio = new Audio()
    audio.preload = 'auto'
    // direto do cache do site, o Safari não toca: ele pede o arquivo em pedaços
    fetch(url)
      .then((resposta) => resposta.blob())
      .then((arquivo) => (audio.src = URL.createObjectURL(arquivo)))
      .catch(() => (audio.src = url))
    sons.set(caminho.slice('./sons/'.length, -'.mp3'.length) as Som, audio)
  }

  const narrador = 'speechSynthesis' in window ? window.speechSynthesis : undefined
  // a lista de vozes chega depois em vários celulares; pedir já adianta
  narrador?.getVoices()
  let destravado = false
  let depois: (() => void) | undefined

  function vozEmPortugues() {
    const vozes = narrador?.getVoices() ?? []
    const idioma = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase()
    return vozes.find((v) => idioma(v) === 'pt-br') ?? vozes.find((v) => idioma(v).startsWith('pt'))
  }

  /** O iPhone só deixa falar mais tarde se a primeira fala sair de um toque. */
  function destravar() {
    if (destravado || !narrador) return
    destravado = true
    narrador.speak(new SpeechSynthesisUtterance(''))
  }

  function calar() {
    depois = undefined
    // cancelar à toa faz alguns navegadores engolirem a fala seguinte
    if (narrador?.speaking || narrador?.pending) narrador.cancel()
    for (const audio of sons.values()) audio.pause()
  }

  /** `aoTerminar` também é chamado se o navegador não deixar tocar. */
  function tocar(som: Som, aoTerminar = () => {}) {
    const audio = sons.get(som)
    if (!ligada.value || !audio) return
    audio.currentTime = 0
    audio.onended = aoTerminar
    audio.play().catch(aoTerminar)
  }

  function falar(texto: string, reserva: Som) {
    const voz = vozEmPortugues()
    // sem voz em português, uma estrangeira leria tudo errado
    if (!narrador || !voz) {
      tocar(reserva)
      return
    }
    const fala = new SpeechSynthesisUtterance(texto)
    fala.voice = voz
    fala.lang = voz.lang.replace('_', '-')
    fala.rate = 1.08
    fala.pitch = 1.05
    narrador.speak(fala)
  }

  /** Narra o placar; com `grito`, espera a mesa terminar de gritar. */
  function narrar(texto: string, reserva: Som, grito?: Som) {
    if (!ligada.value) return
    calar()
    destravar()
    if (!grito) {
      falar(texto, reserva)
      return
    }
    const continuar = () => {
      if (depois === continuar) falar(texto, reserva)
    }
    depois = continuar
    tocar(grito, continuar)
  }

  function gritar(som: Som) {
    if (!ligada.value) return
    calar()
    destravar()
    tocar(som)
  }

  watch(ligada, (sim) => {
    duravel.gravar(CHAVE, sim)
    if (!sim) calar()
  })
  onUnmounted(() => {
    calar()
    for (const audio of sons.values()) URL.revokeObjectURL(audio.src)
  })

  return { ligada, narrar, gritar, tocar, calar }
}
