<script setup lang="ts">
import { useId } from 'vue'

const trama = useId()
</script>

<template>
  <svg viewBox="0 0 200 280" class="block size-full" aria-hidden="true">
    <defs>
      <pattern :id="trama" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M10 0 20 10 10 20 0 10Z" fill="none" stroke="var(--color-papel)" stroke-width="1.6" />
        <path d="M10 6.5 13.5 10 10 13.5 6.5 10Z" fill="var(--color-papel)" />
      </pattern>
    </defs>
    <rect x="10" y="10" width="180" height="260" rx="8" fill="var(--color-tinta)" />
    <rect x="10" y="10" width="180" height="260" rx="8" :fill="`url(#${trama})`" opacity="0.55" />
    <rect x="16" y="16" width="168" height="248" rx="4" fill="none" stroke="var(--color-papel)" stroke-width="1.5" />
    <path d="M100 88 146 140 100 192 54 140Z" fill="var(--color-papel)" />
    <path d="M100 97 138 140 100 183 62 140Z" fill="var(--color-tinta)" />
    <text x="100" y="152" text-anchor="middle" class="font-titulo" font-size="33" fill="var(--color-papel)">AJ</text>
  </svg>
</template>
