<script setup lang="ts">
import { computed } from 'vue'
import Carta from '../../../componentes/Carta.vue'
import type { Rodada } from '../regras'

const { rodada, vez } = defineProps<{ rodada: Rodada; vez: number }>()
defineEmits<{ pronto: [] }>()

/** Cartas que ainda faltam entregar; mais que 5 viraria só um borrão. */
const monte = computed(() => Math.min(5, rodada.jogadores.length - vez))
</script>

<template>
  <section class="etapa text-center">
    <div class="grid content-center justify-items-center gap-8">
      <div class="relative aspect-5/7 w-36" aria-hidden="true">
        <Carta
          v-for="n in monte"
          :key="n"
          :aberta="false"
          class="absolute inset-0"
          :style="{ transform: `translate(${(n - 1) * 3}px, ${(n - 1) * -3}px)` }"
        />
      </div>
      <div>
        <p class="text-xl text-papel/85">Passe o celular para</p>
        <h1 tabindex="-1" class="mt-1 text-5xl wrap-anywhere text-giz">{{ rodada.jogadores[vez] }}</h1>
        <p class="mt-4 text-papel/80">
          Carta {{ vez + 1 }} de {{ rodada.jogadores.length }}<template v-if="rodada.tema"> · Tema: {{ rodada.tema }}</template>
        </p>
      </div>
    </div>
    <button type="button" class="botao" @click="$emit('pronto')">Sou eu</button>
  </section>
</template>
