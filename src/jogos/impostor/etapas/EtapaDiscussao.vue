<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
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
  <section class="etapa text-center">
    <div class="grid content-center gap-10">
      <div>
        <p class="text-xl text-papel/85">Quem começa é</p>
        <h1 tabindex="-1" class="mt-1 text-6xl wrap-anywhere text-giz">{{ rodada.jogadores[rodada.comeca] }}</h1>
        <p class="mx-auto mt-5 max-w-sm text-lg leading-snug text-balance">
          Cada um fala uma coisa sobre a palavra, sem entregar. Depois, votem em quem é o impostor.
        </p>
        <p class="mt-3 text-papel/80">
          {{ rodada.impostores.length === 1 ? '1 impostor' : `${rodada.impostores.length} impostores` }}
          · Tema: {{ rodada.tema ?? 'Geral' }}
        </p>
      </div>

      <div v-if="rodada.minutos">
        <p v-if="acabou" role="alert" class="font-titulo text-5xl leading-tight">Acabou o tempo. Votem!</p>
        <template v-else>
          <p class="text-7xl font-extrabold tabular-nums" role="timer">{{ mostrador }}</p>
          <div class="mx-auto mt-4 h-1.5 max-w-60 overflow-hidden rounded-full bg-mesa-funda" aria-hidden="true">
            <div class="h-full rounded-full bg-giz" :style="{ width: `${(falta / total) * 100}%` }" />
          </div>
          <button type="button" class="botao botao-claro mx-auto mt-6 max-w-60" @click="$emit('alternar')">
            {{ acao }}
          </button>
        </template>
      </div>
    </div>
    <button type="button" class="botao" @click="$emit('revelar')">
      {{ rodada.impostores.length === 1 ? 'Revelar o impostor' : 'Revelar os impostores' }}
    </button>
  </section>
</template>
