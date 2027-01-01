<script setup lang="ts">
import { useId } from 'vue'

/** Parede de azulejo do bar. Fica atrás de tudo no elemento em que está. */
const azulejo = useId()
</script>

<template>
  <svg class="azulejos" aria-hidden="true">
    <defs>
      <pattern :id="azulejo" width="56" height="56" patternUnits="userSpaceOnUse">
        <path d="M0 0H56V56H0Z" fill="var(--color-azulejo)" />
        <g fill="none" stroke="var(--color-rejunte)" stroke-width="4">
          <circle r="19" />
          <circle cx="56" r="19" />
          <circle cy="56" r="19" />
          <circle cx="56" cy="56" r="19" />
        </g>
        <path d="M28 11Q31 25 45 28Q31 31 28 45Q25 31 11 28Q25 25 28 11Z" fill="var(--color-rejunte)" />
        <path d="M0 0H56V56H0Z" fill="none" stroke="var(--color-rejunte)" stroke-width="1.5" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" :fill="`url(#${azulejo})`" />
  </svg>
</template>

<style scoped>
.azulejos {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
}
</style>
