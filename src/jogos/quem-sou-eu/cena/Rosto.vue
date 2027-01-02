<script setup lang="ts">
import { computed } from 'vue'
import { sementeDe } from './caras'
import { caraDe, type Camada, type Humor } from './rosto'

/** A cara de um jogador, desenhada a caneta no papel da cor de `--folha`. */
const { nome, semente, humor = 'pensa', grossura = 8, pisca = false } = defineProps<{
  nome: string
  /** Outra cara no lugar da que o nome tem. */
  semente?: string
  humor?: Humor
  /** Grossura da caneta: maior quando a cara aparece pequena. */
  grossura?: number
  /** Pisca e olha para quem está olhando. */
  pisca?: boolean
}>()

const cara = computed(() => caraDe(semente ?? sementeDe(nome), humor, grossura))
const TINTAS: Record<Camada['cor'], string> = {
  tinta: 'var(--color-caneta)',
  papel: 'var(--folha)',
  branco: 'var(--color-papel)',
  vermelho: 'var(--color-caneta-vermelha)',
}
</script>

<template>
  <svg viewBox="-20 -40 240 275" class="rosto" aria-hidden="true">
    <path v-for="(c, i) in cara.tras" :key="`t${i}`" :d="c.d" :fill="TINTAS[c.cor]" />
    <path v-for="(c, i) in cara.cabeca" :key="`c${i}`" :d="c.d" :fill="TINTAS[c.cor]" />
    <g :class="{ pisca: pisca && humor === 'pensa' }">
      <path v-for="(c, i) in cara.olhos" :key="`o${i}`" :d="c.d" :fill="TINTAS[c.cor]" />
      <g class="pupilas"><path v-for="(c, i) in cara.pupilas" :key="`p${i}`" :d="c.d" :fill="TINTAS[c.cor]" /></g>
    </g>
    <path v-for="(c, i) in cara.frente" :key="`f${i}`" :d="c.d" :fill="TINTAS[c.cor]" />
    <slot />
  </svg>
</template>

<style scoped>
.rosto {
  display: block;
  overflow: visible;
}

@media (prefers-reduced-motion: no-preference) {
  .pisca .pupilas {
    animation: espiar 5s 1.2s infinite;
  }
}

/* olha para a turma, pedindo ajuda, e volta para o bilhete */
@keyframes espiar {
  0%,
  52%,
  84%,
  100% {
    transform: none;
  }
  56%,
  66% {
    transform: translate(-7px, 11px);
  }
  70%,
  80% {
    transform: translate(8px, 11px);
  }
}
</style>
