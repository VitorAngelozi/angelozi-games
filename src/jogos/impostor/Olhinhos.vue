<script setup lang="ts">
/** Quem já viu a carta está de olho aberto; quem ainda não viu, de olho fechado. */
defineProps<{ total: number; abertos: number }>()
</script>

<template>
  <div class="olhinhos" :style="{ '--colunas': Math.min(total, 10) }" aria-hidden="true">
    <svg v-for="n in total" :key="n" viewBox="0 0 40 30">
      <template v-if="n <= abertos">
        <ellipse cx="20" cy="15" rx="19" ry="13" fill="var(--color-papel)" />
        <circle cx="20" cy="15" r="7.5" fill="currentColor" />
      </template>
      <path v-else d="M2 12q18 17 36 0M8 17l-4 6M20 21v7M32 17l4 6" fill="none" stroke="currentColor" stroke-width="4" />
    </svg>
  </div>
</template>

<style scoped>
.olhinhos {
  display: grid;
  grid-template-columns: repeat(var(--colunas), minmax(0, 3.25rem));
  gap: 0.5rem;
}
</style>
