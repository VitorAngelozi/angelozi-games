import { onMounted, onUnmounted } from 'vue'

/** Não deixa a tela apagar sozinha. Onde o navegador não permite, não faz nada. */
export function useTelaAcesa() {
  let trava: WakeLockSentinel | undefined
  let montado = false

  async function acender() {
    // o navegador solta a trava sempre que a página sai da frente
    if (document.visibilityState !== 'visible') return
    try {
      const nova = await navigator.wakeLock?.request('screen')
      if (montado) trava = nova
      else nova?.release()
    } catch {
      // bateria fraca ou sem permissão
    }
  }

  onMounted(() => {
    montado = true
    acender()
    document.addEventListener('visibilitychange', acender)
  })
  onUnmounted(() => {
    montado = false
    document.removeEventListener('visibilitychange', acender)
    trava?.release()
  })
}
