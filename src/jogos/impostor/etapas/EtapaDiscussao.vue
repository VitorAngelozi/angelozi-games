<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import Letreiro from '../../../componentes/Letreiro.vue'
import type { Rodada } from '../regras'
import type { Cronometro } from '../usePartida'

const { rodada, cronometro } = defineProps<{ rodada: Rodada; cronometro: Cronometro }>()
defineEmits<{ alternar: []; revelar: [] }>()

// O fim é um horário fixo, então o tempo segue certo com a tela apagada.
const agora = ref(Date.now())
const relogio = setInterval(() => (agora.value = Date.now()), 200)
onUnmounted(() => clearInterval(relogio))
watch(
  () => cronometro.fimEm,
  () => (agora.value = Date.now()),
)

const total = computed(() => rodada.minutos * 60_000)
const falta = computed(() =>
  cronometro.fimEm === null ? cronometro.restante : Math.max(0, cronometro.fimEm - agora.value),
)
const acabou = computed(() => falta.value === 0)
const mostrador = computed(() => {
  const segundos = Math.ceil(falta.value / 1000)
  return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`
})
const acao = computed(() => {
  if (cronometro.fimEm !== null) return 'Pausar'
  return falta.value === total.value ? 'Iniciar cronômetro' : 'Continuar'
})
</script>

<template>
  <section class="etapa">
    <!-- o vermelho da revelação desce pela tela conforme o tempo passa -->
    <div
      v-if="rodada.minutos"
      class="cortina"
      :style="{ transform: `scaleY(${1 - falta / total})` }"
      aria-hidden="true"
    />

    <div class="grid grid-cols-[minmax(0,1fr)] content-around gap-x-margem gap-y-6 px-margem py-4 baixo:gap-y-3 baixo:py-1.5 deitado:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] deitado:content-center">
      <div class="grid grid-cols-[minmax(0,1fr)] content-start gap-4 baixo:gap-3">
        <p class="chamada">Quem começa é</p>
        <h1 tabindex="-1" class="text-[30svh] baixo:text-[22svh] deitado:text-[40svh] deitado:baixo:text-[30svh]">
          <Letreiro :texto="rodada.jogadores[rodada.comeca]!" :linhas="2" :altura="1.25" />
        </h1>
        <p class="max-w-md text-lg leading-snug text-balance baixo:text-base">
          Cada um fala uma coisa sobre a palavra, sem entregar. Depois, votem em quem é o impostor.
        </p>
        <p class="font-bold baixo:text-base">
          {{ rodada.impostores.length === 1 ? '1 impostor' : `${rodada.impostores.length} impostores` }}
          · Tema: {{ rodada.tema ?? 'Geral' }}
        </p>
      </div>

      <div v-if="rodada.minutos" class="grid grid-cols-[minmax(0,1fr)] content-start gap-4 baixo:gap-3">
        <p v-if="acabou" role="alert" class="text-[34svh] baixo:text-[25svh] deitado:text-[56svh]">
          <Letreiro texto="Acabou o tempo. Votem!" :linhas="3" />
        </p>
        <template v-else>
          <p role="timer" class="text-[30svh] baixo:text-[20svh] deitado:text-[44svh]"><Letreiro :texto="mostrador" molde="0:00" :aperto="1.3" /></p>
          <button type="button" class="alternar" @click="$emit('alternar')">{{ acao }}</button>
        </template>
      </div>
    </div>
    <button type="button" class="barra" @click="$emit('revelar')">
      {{ rodada.impostores.length === 1 ? 'Revelar o impostor' : 'Revelar os impostores' }}
    </button>
  </section>
</template>

<style scoped>
.cortina {
  position: fixed;
  inset: 0;
  z-index: -1;
  background: var(--color-vermelho);
  transform-origin: top;
}

.alternar {
  justify-self: start;
  min-height: 3.25rem;
  padding: 0.5rem 1.25rem;
  font-size: 1.375rem;
  font-weight: 900;
  font-stretch: 78%;
  background: var(--color-papel);
}

.alternar:active {
  background: var(--color-tinta);
  color: var(--color-papel);
}
</style>
