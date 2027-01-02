<script setup lang="ts">
import { computed } from 'vue'

/** O bloco visto de lado, embaixo da folha: quanto menos tempo, mais fino. */
const { resta } = defineProps<{ /** De 1 (cheio) a 0. */ resta: number }>()

const FOLHAS = 10
const CORES = ['chiclete', 'lima', 'ceu', 'tangerina', 'lilas']
const altura = computed(() => Math.ceil(resta * FOLHAS) / FOLHAS)
</script>

<template>
  <div class="pilha" :style="{ '--resta': altura }" aria-hidden="true">
    <span v-for="i in FOLHAS" :key="i" :style="{ background: `var(--color-${CORES[i % CORES.length]})`, rotate: `${((i * 7) % 5) * 0.06 - 0.12}deg` }" />
  </div>
</template>

<style scoped>
.pilha {
  height: 10.500cqh;
  overflow: hidden;
  border-top: 0.7cqh solid var(--color-caneta);
  transform: translateY(calc((1 - var(--resta)) * 100%));
  clip-path: inset(0 0 calc((1 - var(--resta)) * 100%));
}

span {
  display: block;
  width: 102%;
  height: 10%;
  margin-left: -1%;
}

@media (prefers-reduced-motion: no-preference) {
  .pilha {
    transition:
      transform 300ms cubic-bezier(0.3, 0, 0.3, 1),
      clip-path 300ms cubic-bezier(0.3, 0, 0.3, 1);
  }
}
</style>
