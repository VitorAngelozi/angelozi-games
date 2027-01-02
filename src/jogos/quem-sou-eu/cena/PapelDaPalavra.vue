<script setup lang="ts">
import { computed } from 'vue'
import type { Cor } from '../../../componentes/useCorDaTela'
import type { Resultado } from '../regras'
import { dadoDe } from './caneta'
import Bilhete from './Bilhete.vue'
import Escrita from './Escrita.vue'
import { tinta } from './folhas'

/**
 * Um bilhete da rodada, de volta na parede. Acertou: lisinho, com um certo.
 * Pulou: desamassado, com a palavra riscada. Acabou o tempo: pendurado por uma ponta.
 */
const { palavra, resultado } = defineProps<{ palavra: string; resultado: Resultado; cor: Cor }>()

const NOMES = { certo: 'acertou', pulou: 'pulou', tempo: 'não deu tempo' }
const giro = computed(() => {
  const torto = dadoDe(palavra)() * 4 - 2
  return resultado === 'tempo' ? 7 : torto
})
const AMASSADO = 'M2 6L14 1L27 5L41 0L55 4L70 1L84 6L98 2L96 20L100 38L97 54L100 72L96 88L99 98L82 95L67 100L50 96L35 100L20 95L3 99L5 80L0 63L4 46L1 28Z'
const DOBRAS = 'M27 5L38 34L4 46M38 34L66 28L70 1M66 28L97 54M38 34L44 68L5 80M44 68L66 28M44 68L74 76L97 54M74 76L67 100M44 68L35 100'
</script>

<template>
  <button type="button" class="papel" :class="resultado" :style="{ '--folha': tinta(cor), rotate: `${giro}deg` }">
    <svg v-if="resultado === 'pulou'" viewBox="0 0 100 100" preserveAspectRatio="none" class="fundo" aria-hidden="true">
      <path :d="AMASSADO" class="sombra" transform="translate(1 4)" />
      <path :d="AMASSADO" class="folha" />
      <path :d="DOBRAS" class="dobras" vector-effect="non-scaling-stroke" />
    </svg>
    <Bilhete v-else :cor class="fundo" />
    <span class="escrito"><Escrita :texto="palavra" :linhas="3" :espalha="0.85" /></span>
    <span class="legenda">
      <svg v-if="resultado === 'certo'" viewBox="0 0 24 20" aria-hidden="true"><path d="M2 11L8.500 17.500L22 2" /></svg>
      {{ NOMES[resultado] }}
    </span>
  </button>
</template>

<style scoped>
.papel {
  position: relative;
  display: grid;
  grid-template-rows: 1fr auto;
  width: 100%;
  height: 6.75rem;
  padding: 0.75rem 0.75rem 0.5rem;
  text-align: center;
}

.fundo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.sombra {
  fill: var(--color-caneta);
  opacity: 0.25;
}

.folha {
  fill: var(--folha);
}

.dobras {
  fill: none;
  stroke: color-mix(in srgb, var(--folha) 55%, var(--color-caneta));
  stroke-width: 1.5px;
}

.pulou .folha {
  fill: color-mix(in srgb, var(--folha) 78%, var(--color-caneta) 10%);
}

.escrito {
  position: relative;
  display: grid;
  align-items: center;
  font-size: 3.75rem;
}

/* riscada pela mesma caneta */
.pulou .escrito::after {
  content: '';
  position: absolute;
  inset: 47% -2% auto;
  height: 5px;
  background: var(--color-caneta-vermelha);
  rotate: -5deg;
}

.legenda {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  font-size: 0.9375rem;
  font-weight: 800;
  line-height: 1.1;
}

.legenda svg {
  height: 0.875rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 5;
}

.tempo {
  transform-origin: 6% 0;
}

@media (hover: hover) {
  .papel:hover {
    scale: 1.04;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .tempo {
    animation: pendurado 2.6s ease-in-out infinite alternate;
  }
}

@keyframes pendurado {
  from {
    transform: rotate(-1.500deg);
  }
  to {
    transform: rotate(2deg);
  }
}
</style>
