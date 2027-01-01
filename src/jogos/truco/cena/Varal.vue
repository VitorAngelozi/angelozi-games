<script setup lang="ts">
/** Varal de luzes do bar. Cada lance tem dois vãos de fio; em tela larga entram mais lances. */
const VAO = 200
const DESCE = 20
const lampadas = Array.from({ length: 10 }, (_, i) => {
  const t = ((i % 5) + 0.5) / 5
  return { x: Math.floor(i / 5) * VAO + t * VAO, y: 4 * DESCE * t * (1 - t) }
})
</script>

<template>
  <div class="varal" aria-hidden="true">
    <svg v-for="lance in 3" :key="lance" viewBox="0 0 400 40">
      <path
        :d="`M0 0Q${VAO / 2} ${2 * DESCE} ${VAO} 0Q${1.5 * VAO} ${2 * DESCE} ${2 * VAO} 0`"
        fill="none"
        stroke="var(--color-garrafa)"
        stroke-width="2.5"
      />
      <g v-for="l in lampadas" :key="l.x" :transform="`translate(${l.x} ${l.y})`">
        <circle cy="11" r="13" fill="var(--color-amarelo)" opacity="0.28" />
        <path d="M-3.5-1H3.5V5H-3.5Z" fill="var(--color-garrafa)" />
        <circle cy="11" r="6.5" fill="var(--color-amarelo)" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.varal {
  display: flex;
  align-items: flex-start;
  align-self: start;
  width: 100%;
}

svg {
  flex: 1;
  min-width: 0;
  overflow: visible;
}

@media (max-width: 40rem) {
  svg + svg {
    display: none;
  }
}
</style>
