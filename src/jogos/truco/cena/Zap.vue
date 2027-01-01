<script setup lang="ts">
/** O zap, quatro de paus: a carta mais forte do truco. */
const PAUS = [
  { x: 42, y: 60 },
  { x: 78, y: 60 },
  { x: 42, y: 110 },
  { x: 78, y: 110 },
]
</script>

<template>
  <svg viewBox="0 0 120 170" aria-hidden="true">
    <rect x="1.5" y="1.5" width="117" height="167" rx="11" fill="var(--color-papel)" stroke="var(--color-garrafa)" stroke-width="3" />
    <g fill="var(--color-garrafa)">
      <g v-for="(p, i) in PAUS" :key="i" :transform="`translate(${p.x} ${p.y}) scale(${i < 2 ? 1 : -1})`">
        <circle cy="-8" r="8" />
        <circle cx="-8" cy="4" r="8" />
        <circle cx="8" cy="4" r="8" />
        <path d="M-3-4H3L2 6Q3 14 7 17H-7Q-3 14-2 6Z" />
      </g>
      <path
        v-for="giro in [0, 180]"
        :key="giro"
        :transform="`rotate(${giro} 60 85)`"
        d="M20 10H26V22H29.5V27.5H26V33H19.5V27.5H8.5V22.5ZM19.5 18 16 22.5H19.5Z"
        fill-rule="evenodd"
      />
    </g>
  </svg>
</template>
