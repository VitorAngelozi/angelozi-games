<script setup lang="ts">
/**
 * Um olho do tamanho da tela. Fechado, não mostra nada; aberto, o conteúdo
 * fica no lugar da íris e só existe na página enquanto está aberto.
 */
defineProps<{ aberto: boolean }>()

const CILIOS = [-56, -38, -19, 0, 19, 38, 56].map((graus) => {
  const angulo = (graus * Math.PI) / 180
  const ponta = (raio: number) => `${raio * Math.sin(angulo)} ${raio * Math.cos(angulo)}`
  return `M${ponta(46)}L${ponta(58)}`
})
</script>

<template>
  <!-- só <span>: o olho inteiro é um <button> -->
  <span class="olho">
    <svg
      viewBox="-50 -50 100 100"
      preserveAspectRatio="none"
      class="cilios"
      :class="{ 'para-cima': aberto }"
      aria-hidden="true"
    >
      <path v-for="d in CILIOS" :key="d" :d vector-effect="non-scaling-stroke" />
    </svg>
    <span class="palpebra" />
    <span v-if="aberto" class="globo"><slot /></span>
  </span>
</template>

<style scoped>
.olho {
  display: block;
  position: relative;
  width: 100%;
  height: 100%;
}

.palpebra,
.globo,
.cilios {
  position: absolute;
  inset: 0;
}

.palpebra {
  border-radius: 50%;
  background: var(--color-rosa);
}

.cilios {
  width: 100%;
  height: 100%;
  overflow: visible;
  fill: none;
  stroke: var(--color-rosa);
  stroke-width: 20px;
}

.para-cima {
  transform: scaleY(-1);
}

.globo {
  /* sobra um arco da pálpebra em cima */
  inset: 7% 0 0;
  border-radius: 50%;
  overflow: hidden;
  background: var(--color-papel);
  color: var(--color-tinta);
}

/* com o olho muito achatado, os cílios das pontas viram lascas */
@media (max-height: 30rem) {
  .cilios > path:is(:first-child, :last-child) {
    display: none;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .globo {
    animation: abrir 320ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }
}

@keyframes abrir {
  from {
    clip-path: ellipse(75% 0% at 50% 100%);
  }
  to {
    clip-path: ellipse(75% 115% at 50% 100%);
  }
}
</style>
