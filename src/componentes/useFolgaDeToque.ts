import { watch, type WatchSource } from 'vue'

const FOLGA = 500

/**
 * A barra de baixo fica sempre no mesmo lugar: sem esta folga, um toque duplo
 * valeria também para a tela seguinte. Use o que ela devolve no `click.capture`
 * de quem envolve as telas.
 */
export function useFolgaDeToque(tela: WatchSource<unknown>, seletor = '.barra') {
  let trocouEm = performance.now()
  watch(tela, () => (trocouEm = performance.now()), { flush: 'sync' })

  return function segurar(evento: MouseEvent) {
    if (!(evento.target as Element).closest(seletor)) return
    if (performance.now() - trocouEm > FOLGA) return
    // recomeça a contagem: toque triplo também não passa
    trocouEm = performance.now()
    evento.preventDefault()
    evento.stopPropagation()
  }
}
