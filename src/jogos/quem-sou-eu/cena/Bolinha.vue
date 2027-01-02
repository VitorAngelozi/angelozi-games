<script setup lang="ts">
import { bolinha } from './bolinha'

/** O bilhete que ninguém adivinhou, amassado, na cor de `--folha`. */
</script>

<template>
  <svg viewBox="0 0 200 200" aria-hidden="true">
    <path :d="bolinha.papel" fill="var(--folha)" />
    <path v-for="face in bolinha.faces" :key="face.d" :d="face.d" :fill="face.cor" :fill-opacity="face.luz" />
    <path :d="bolinha.vincos" fill="var(--color-caneta)" />
  </svg>
</template>
