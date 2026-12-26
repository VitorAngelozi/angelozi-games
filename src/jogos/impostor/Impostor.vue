<script setup lang="ts">
import { nextTick, useTemplateRef, watch } from 'vue'
import { RouterLink } from 'vue-router'
import EtapaCarta from './etapas/EtapaCarta.vue'
import EtapaConfig from './etapas/EtapaConfig.vue'
import EtapaDiscussao from './etapas/EtapaDiscussao.vue'
import EtapaPassar from './etapas/EtapaPassar.vue'
import EtapaResultado from './etapas/EtapaResultado.vue'
import { usePartida } from './usePartida'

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
  <div class="mx-auto grid w-full max-w-xl grid-rows-[auto_1fr] px-5 pt-3 pb-6">
    <header class="flex min-h-11 items-center justify-between gap-4 text-papel/80">
      <RouterLink to="/" class="rounded py-2 underline-offset-4 hover:underline">
        <span aria-hidden="true">← </span>Todos os jogos
      </RouterLink>
      <button
        v-if="partida.etapa === 'passar' || partida.etapa === 'discussao'"
        type="button"
        class="rounded py-2 underline-offset-4 hover:underline"
        @click="voltarParaConfig"
      >
        Cancelar rodada
      </button>
    </header>

    <main ref="tela" class="grid">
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
