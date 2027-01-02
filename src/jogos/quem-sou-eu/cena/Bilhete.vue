<script setup lang="ts">
import type { Cor } from '../../../componentes/useCorDaTela'
import { tinta } from './folhas'

/** Papel adesivo: grudado em cima, com uma ponta de baixo levantada. */
const { cor = 'papel' } = defineProps<{ cor?: Cor }>()
</script>

<template>
  <span class="bilhete" :style="{ '--bilhete': tinta(cor) }">
    <span class="sombra" />
    <span class="papel" />
    <svg viewBox="0 0 30 24" class="ponta" aria-hidden="true"><path d="M0 24C8 20 13 12 13 3C18 4 25 3 30 0C29 12 18 23 0 24Z" /></svg>
    <span class="relative block"><slot /></span>
  </span>
</template>

<style scoped>
.bilhete {
  --ponta: clamp(0.875rem, 4.5cqw, 1.75rem);
  position: relative;
  display: block;
  color: var(--color-caneta);
}

.papel,
.sombra {
  position: absolute;
  inset: 0;
  background: var(--bilhete);
  clip-path: polygon(0 0.5%, 99.5% 0, 100% calc(100% - var(--ponta) * 0.8), calc(100% - var(--ponta)) 100%, 0.8% 99.5%);
}

.sombra {
  inset: 0.375rem -0.25rem -0.5rem 0.25rem;
  background: var(--color-caneta);
  opacity: 0.26;
}

.ponta {
  position: absolute;
  right: 0;
  bottom: 0;
  width: var(--ponta);
  height: calc(var(--ponta) * 0.8);
  fill: color-mix(in srgb, var(--bilhete) 62%, var(--color-caneta));
}
</style>
