<script setup lang="ts">
import Disfarce from './Disfarce.vue'
import Olhar from './Olhar.vue'
</script>

<template>
  <!-- o impostor em ponto pequeno -->
  <svg viewBox="0 0 240 220" aria-hidden="true">
    <path d="M120 4C200 4 236 40 236 110S200 216 120 216 4 180 4 110 40 4 120 4Z" fill="var(--color-papel)" />
    <g transform="translate(120 112)">
      <Olhar :lado="13" />
      <Disfarce />
    </g>
  </svg>
</template>
