<script setup lang="ts">
import { dadoDe } from './caneta'

/** Os bilhetes da partida se soltando da parede, no lugar do confete. */
const dado = dadoDe('festa')
const CORES = ['chiclete', 'lima', 'tangerina', 'ceu', 'papel']
const papeis = Array.from({ length: 16 }, (_, i) => ({
  cor: `var(--color-${CORES[i % CORES.length]})`,
  esquerda: `${(i * 37 + dado() * 12) % 97}%`,
  lado: `${1.1 + dado() * 1.3}rem`,
  tempo: `${4.5 + dado() * 3.5}s`,
  atraso: `${-dado() * 8}s`,
  giro: `${200 + dado() * 400}deg`,
  vai: `${(dado() * 2 - 1) * 5}rem`,
}))
</script>

<template>
  <div class="papeis" aria-hidden="true">
    <span
      v-for="(p, i) in papeis"
      :key="i"
      :style="{ left: p.esquerda, width: p.lado, background: p.cor, animationDuration: p.tempo, animationDelay: p.atraso, '--giro': p.giro, '--vai': p.vai }"
    />
  </div>
</template>

<style scoped>
.papeis {
  position: absolute;
  inset: 0;
  overflow: clip;
  pointer-events: none;
}

span {
  position: absolute;
  top: -3rem;
  aspect-ratio: 1;
  animation: cair linear infinite;
}

@keyframes cair {
  50% {
    transform: translate(var(--vai), 50svh) rotate3d(1, 0.6, 0.8, calc(var(--giro) / 2));
  }
  to {
    transform: translate(0, calc(100svh + 6rem)) rotate3d(1, 0.6, 0.8, var(--giro));
  }
}

@media (prefers-reduced-motion: reduce) {
  .papeis {
    display: none;
  }
}
</style>
