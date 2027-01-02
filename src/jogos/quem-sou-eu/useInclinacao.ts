import { onUnmounted, ref } from 'vue'
import { alto, estaNaTesta, ladoDeCima, lerGesto, type Gesto } from './inclinacao'

/** Quanto esperar pelo primeiro sinal antes de desistir do sensor. */
const ESPERA = 700

/** Lê a inclinação do celular. Sem sensor ou sem permissão, `ligar` devolve false. */
export function useInclinacao() {
  const gesto = ref<Gesto>('neutro')
  const naTesta = ref(false)
  const lado = ref<'direito' | 'esquerdo'>('direito')
  const temSensor = ref(false)
  let aoReceber: (() => void) | undefined

  function ler({ beta, gamma }: DeviceOrientationEvent) {
    // computador manda um evento vazio
    if (beta === null || gamma === null) return
    const agora = alto(beta, gamma)
    temSensor.value = true
    gesto.value = lerGesto(agora, gesto.value)
    naTesta.value = estaNaTesta(agora)
    lado.value = ladoDeCima(agora) ?? lado.value
    aoReceber?.()
  }

  /** Chame dentro de um toque: o navegador só pergunta pela permissão assim. */
  async function ligar(): Promise<boolean> {
    if (temSensor.value) return true
    if (!('DeviceOrientationEvent' in window)) return false
    const { requestPermission } = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<string>
    }
    // a resposta não importa: o que prova que tem sensor é ele mandar alguma coisa
    await requestPermission?.call(DeviceOrientationEvent).catch(() => {})
    window.addEventListener('deviceorientation', ler)
    return new Promise((responder) => {
      aoReceber = () => responder(true)
      setTimeout(() => responder(temSensor.value), ESPERA)
    })
  }

  onUnmounted(() => window.removeEventListener('deviceorientation', ler))

  return { gesto, naTesta, lado, temSensor, ligar }
}
