<script setup lang="ts">
import Disfarce from './Disfarce.vue'
import { faixa, LARGURA, pilha } from './lettering'
import Olhar from './Olhar.vue'

/** O nome do jogo com um impostor entre as letras. A cor das letras é a do texto em volta. */
const { formato } = defineProps<{ formato: 'pilha' | 'faixa' }>()
const arte = formato === 'pilha' ? pilha : faixa
</script>

<template>
  <svg :viewBox="`0 0 ${LARGURA} ${arte.altura}`" class="block w-full" aria-hidden="true">
    <path :d="arte.letras" fill="currentColor" />
    <path :d="arte.cabeca" fill="var(--color-papel)" />
    <g :transform="`translate(${arte.rosto.x} ${arte.rosto.y}) scale(${arte.rosto.escala})`">
      <Olhar :lado="13" />
      <Disfarce />
    </g>
  </svg>
</template>
