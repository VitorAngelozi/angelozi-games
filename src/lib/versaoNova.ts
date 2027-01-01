import type { Router } from 'vue-router'

/**
 * O site abre do que está guardado no aparelho e a versão nova chega por trás:
 * sem isto, quem já visitou só a veria na visita seguinte. A troca acontece na
 * página inicial, para nunca interromper um jogo.
 */
export function trocarPelaVersaoNova(rotas: Router) {
  const guardado = navigator.serviceWorker
  // na primeira visita não há nada guardado, e o que está na tela já é o mais novo
  if (!guardado?.controller) return

  let chegou = false
  function trocar() {
    if (chegou && rotas.currentRoute.value.path === '/') location.reload()
  }

  guardado.addEventListener('controllerchange', () => {
    chegou = true
    trocar()
  })
  rotas.afterEach(trocar)

  // instalado na tela inicial, o site pode ficar dias aberto sem recarregar
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible') return
    const registro = await guardado.getRegistration()
    registro?.update().catch(() => {
      // sem internet: fica para a próxima
    })
  })
}
