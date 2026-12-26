<script setup lang="ts">
import { nextTick, useTemplateRef, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useCorDaTela, type Cor } from '../../componentes/useCorDaTela'
import EtapaCarta from './etapas/EtapaCarta.vue'
import EtapaConfig from './etapas/EtapaConfig.vue'
import EtapaDiscussao from './etapas/EtapaDiscussao.vue'
import EtapaPassar from './etapas/EtapaPassar.vue'
import EtapaResultado from './etapas/EtapaResultado.vue'
import { usePartida, type Etapa } from './usePartida'

const {
  config,
  partida,
  comecar,
  verCarta,
  esconderCarta,
  alternarCronometro,
  revelar,
  voltarParaConfig,
} = usePartida()

const tela = useTemplateRef('tela')

/** Cada etapa tem uma cor: dá para saber do outro lado da sala em que pé está a rodada. */
const CORES: Record<Etapa, Cor> = {
  config: 'amarelo',
  passar: 'rosa',
  // a mais escura: é a hora em que a tela não pode chamar atenção
  carta: 'tinta',
  discussao: 'verde',
  resultado: 'vermelho',
}
useCorDaTela(() => CORES[partida.etapa])

// A barra de baixo fica sempre no mesmo lugar: sem esta folga, um toque duplo
// valeria também para a etapa seguinte e poderia até revelar o impostor.
const FOLGA_ENTRE_ETAPAS = 500
let trocouEm = performance.now()
watch(
  () => [partida.etapa, partida.vez],
  () => (trocouEm = performance.now()),
  { flush: 'sync' },
)

function segurarToqueRepetido(evento: MouseEvent) {
  if (!(evento.target as Element).closest('.barra')) return
  if (performance.now() - trocouEm > FOLGA_ENTRE_ETAPAS) return
  // recomeça a contagem: toque triplo também não passa
  trocouEm = performance.now()
  evento.preventDefault()
  evento.stopPropagation()
}

// Cada etapa troca a tela inteira: volta ao topo e leva o foco para o título.
watch(
  () => [partida.etapa, partida.vez],
  async () => {
    await nextTick()
    window.scrollTo(0, 0)
    tela.value?.querySelector('h1')?.focus({ preventScroll: true })
  },
)
</script>

<template>
  <div
    class="grid grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr]"
    :class="{ 'text-papel': partida.etapa === 'carta' }"
  >
    <header class="flex min-h-11 items-center justify-between gap-4 px-margem pt-[max(0.25rem,env(safe-area-inset-top))] font-bold">
      <RouterLink to="/" class="flex min-h-11 items-center gap-2 underline-offset-4 hover:underline">
        <svg viewBox="0 0 16 16" class="size-4" aria-hidden="true">
          <path d="M8 1 1 8l7 7M2 8h14" fill="none" stroke="currentColor" stroke-width="3" />
        </svg>
        Todos os jogos
      </RouterLink>
      <button
        v-if="partida.etapa === 'passar' || partida.etapa === 'discussao'"
        type="button"
        class="min-h-11 underline-offset-4 hover:underline"
        @click="voltarParaConfig"
      >
        Cancelar rodada
      </button>
    </header>

    <main ref="tela" class="grid grid-cols-[minmax(0,1fr)]" @click.capture="segurarToqueRepetido">
      <EtapaConfig v-if="partida.etapa === 'config' || !partida.rodada" :config @comecar="comecar" />
      <EtapaPassar
        v-else-if="partida.etapa === 'passar'"
        :rodada="partida.rodada"
        :vez="partida.vez"
        @pronto="verCarta"
      />
      <EtapaCarta
        v-else-if="partida.etapa === 'carta'"
        :rodada="partida.rodada"
        :vez="partida.vez"
        @esconder="esconderCarta"
      />
      <EtapaDiscussao
        v-else-if="partida.etapa === 'discussao'"
        :rodada="partida.rodada"
        :cronometro="partida.cronometro"
        @alternar="alternarCronometro"
        @revelar="revelar"
      />
      <EtapaResultado v-else :rodada="partida.rodada" @de-novo="comecar" @mudar="voltarParaConfig" />
    </main>
  </div>
</template>
