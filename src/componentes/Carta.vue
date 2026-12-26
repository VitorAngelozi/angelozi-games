<script setup lang="ts">
import VersoCarta from './VersoCarta.vue'

/**
 * Carta de baralho que vira. O conteúdo da frente só existe na página
 * enquanto a carta está aberta.
 */
defineProps<{ aberta: boolean }>()
</script>

<template>
  <!-- só <span>: a carta também aparece dentro de <button> -->
  <span class="carta" :class="{ aberta }">
    <span class="miolo">
      <span class="face verso"><VersoCarta /></span>
      <span class="face frente"><slot v-if="aberta" /></span>
    </span>
  </span>
</template>

<style scoped>
.carta {
  display: block;
  aspect-ratio: 5 / 7;
  perspective: 1100px;
  container-type: inline-size;
}

.miolo {
  display: block;
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 520ms cubic-bezier(0.3, 0.1, 0.2, 1);
}

.aberta > .miolo {
  transform: rotateY(180deg);
}

.face {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 6.5cqw;
  background: var(--color-papel);
  color: var(--color-tinta);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  box-shadow:
    0 0 0 1px rgb(15 30 45 / 0.18),
    0 2px 3px rgb(5 25 28 / 0.3),
    0 14px 28px -8px rgb(5 25 28 / 0.55);
}

.frente {
  transform: rotateY(180deg);
}

@media (prefers-reduced-motion: reduce) {
  .miolo {
    transition: none;
  }
}
</style>
