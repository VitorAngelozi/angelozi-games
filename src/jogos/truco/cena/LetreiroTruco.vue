<script setup lang="ts">
import { ALTURA, LARGURA, TRUCO } from './letreiro'

/** O nome do jogo como pintado em fachada de bar: letra clara, sombra dura. */
const SOMBRA = 8
</script>

<template>
  <svg :viewBox="`-3 -3 ${LARGURA + SOMBRA + 6} ${ALTURA + SOMBRA + 6}`" class="block w-full" aria-hidden="true">
    <g stroke-width="5" stroke-linejoin="round">
      <path v-for="i in SOMBRA" :key="i" :d="TRUCO" :transform="`translate(${i} ${i})`" fill="var(--color-garrafa)" stroke="var(--color-garrafa)" />
      <path :d="TRUCO" fill="currentColor" stroke="var(--color-garrafa)" paint-order="stroke" />
    </g>
  </svg>
</template>
