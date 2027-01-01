<script setup lang="ts">
/** Tampinha de garrafa: 21 dentes, como as de verdade. */
const DENTES = 21
const pontos = Array.from({ length: DENTES * 2 }, (_, i) => {
  const angulo = (i * Math.PI) / DENTES
  const raio = i % 2 ? 44.5 : 50
  return [(50 + raio * Math.sin(angulo)).toFixed(1), (50 - raio * Math.cos(angulo)).toFixed(1)]
})
const contorno = `M${pontos.map((p) => p.join(' ')).join('L')}Z`
</script>

<template>
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path :d="contorno" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round" />
    <circle cx="50" cy="50" r="38" fill="none" stroke="var(--color-papel)" stroke-opacity="0.45" stroke-width="2.5" />
  </svg>
</template>
