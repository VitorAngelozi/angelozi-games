<script setup lang="ts">
import Disfarce from './Disfarce.vue'
import Olhar from './Olhar.vue'

/** O impostor pego: sobe disfarçado, o disfarce vai parar na testa e aparece a cara de quem foi descoberto. */
</script>

<template>
  <svg viewBox="0 -34 260 324" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <g class="cabeca">
      <path d="M8 292V176C8 96 52 56 130 56s122 40 122 120v116Z" fill="var(--color-papel)" />
      <g transform="translate(130 186)"><Olhar class="olhar" /></g>
      <path d="M102 208q28-7 56 0-3 26-28 26t-28-26Z" fill="var(--color-tinta)" />
      <g class="disfarce"><Disfarce /></g>
    </g>
  </svg>
</template>

<style scoped>
/* corta embaixo, de onde a cabeça sobe, mas não em cima: o disfarce passa um pouco do lugar */
svg {
  overflow: visible;
  clip-path: inset(-25% 0 0);
}

/* o estado parado é o final: sem animação, já nasce revelado */
.disfarce {
  transform: translate(130px, 60px) rotate(-7deg);
}

@media (prefers-reduced-motion: no-preference) {
  .cabeca {
    animation: subir 300ms cubic-bezier(0.2, 0.9, 0.3, 1.15) backwards;
  }

  .disfarce {
    animation: levantar 320ms cubic-bezier(0.3, 0.9, 0.3, 1.3) 480ms backwards;
  }

  .olhar {
    animation: disfarcar 160ms 560ms backwards;
  }
}

@keyframes subir {
  from {
    transform: translateY(330px);
  }
}

@keyframes levantar {
  from {
    transform: translate(130px, 188px);
  }
}

@keyframes disfarcar {
  from {
    translate: 13px;
  }
}
</style>
