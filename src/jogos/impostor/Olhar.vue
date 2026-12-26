<script setup lang="ts">
/** As pupilas que aparecem dentro das lentes do disfarce, no mesmo sistema de medidas dele. */
defineProps<{ lado?: number }>()
</script>

<template>
  <g transform="translate(-100 -92)">
    <g class="pupilas" fill="var(--color-tinta)" :style="{ '--lado': `${lado ?? 0}px` }">
      <circle cx="55" cy="70" r="15" />
      <circle cx="145" cy="70" r="15" />
    </g>
  </g>
</template>

<style scoped>
.pupilas {
  /* --olhar deixa quem está em volta virar o olhar dele */
  transform: translateX(var(--olhar, var(--lado)));
  transition: transform 200ms;
}

@media (prefers-reduced-motion: reduce) {
  .pupilas {
    transition: none;
  }
}
</style>
