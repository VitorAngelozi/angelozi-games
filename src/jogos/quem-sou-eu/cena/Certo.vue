<script setup lang="ts">
import { computed, useId } from 'vue'
import { dadoDe, desenhar } from './caneta'

/** O certo de caneta, feito na hora: a tinta aparece por onde a mão passa. */
const { grossura = 26 } = defineProps<{ grossura?: number }>()
const CAMINHO = 'M12 92C30 106 46 126 62 152C88 100 122 50 176 10'
const mascara = useId()
const tinta = computed(() => desenhar(CAMINHO, { largura: grossura, dado: dadoDe('certo') }))
</script>

<template>
  <svg viewBox="0 0 188 168" aria-hidden="true">
    <mask :id="mascara" maskUnits="userSpaceOnUse" x="-20" y="-20" width="230" height="210">
      <path :d="CAMINHO" pathLength="100" fill="none" stroke="white" :stroke-width="grossura * 1.9" stroke-linejoin="round" class="mao" />
    </mask>
    <path :d="tinta" fill="currentColor" :mask="`url(#${mascara})`" />
  </svg>
</template>

<style scoped>
svg {
  overflow: visible;
}

.mao {
  stroke-dasharray: 130;
}

@media (prefers-reduced-motion: no-preference) {
  .mao {
    animation: riscar 260ms cubic-bezier(0.4, 0, 0.3, 1) backwards;
  }
}

@keyframes riscar {
  from {
    stroke-dashoffset: 130;
  }
}
</style>
