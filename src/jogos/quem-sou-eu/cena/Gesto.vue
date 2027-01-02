<script setup lang="ts">
import { achatar, dadoDe, desenhar, fechado } from './caneta'

/**
 * O gesto, visto de lado: o celular fica grudado na testa e a cabeça leva ele
 * junto, para o chão ou para o teto.
 */
defineProps<{ para: 'chao' | 'teto' }>()

const dado = dadoDe('perfil')
const risco = (d: string, largura = 10) => desenhar(d, { largura, dado })
const PERFIL =
  'M74 178C72 168 66 160 58 152C36 128 32 84 54 56C74 30 120 26 146 48C158 58 162 72 162 88C172 98 186 108 184 118C182 124 172 124 166 125C168 131 173 133 172 139C171 143 168 143 168 147C168 154 166 166 150 166C140 166 132 164 126 162L126 180'
const pecas = {
  rosto: fechado(achatar(PERFIL)[0]!),
  perfil: risco(PERFIL),
  orelha: risco('M88 98C74 88 68 112 82 120C90 122 94 114 90 110', 9),
  boca: risco('M168 146L150 143', 9),
  sobrancelha: risco('M132 72C138 66 148 66 154 72', 9),
  cabelo: risco('M70 42C60 28 64 18 56 8M84 34C80 20 86 12 82 0M98 30C100 18 110 14 108 2', 9),
  ombros: risco('M22 236C30 206 52 196 76 192M124 192C146 196 166 208 172 236', 10),
}
/** Para onde a tela tem que ficar virada. */
const SETAS = {
  chao: risco('M272 158L268 222', 13) + risco('M246 200L268 226L292 202', 13),
  teto: risco('M234 74L238 2', 13) + risco('M211 27L238 -2L262 28', 13),
}
</script>

<template>
  <svg :viewBox="para === 'chao' ? '6 8 300 228' : '0 -14 286 250'" class="gesto" :class="para" aria-hidden="true">
    <path :d="SETAS[para]" fill="currentColor" />
    <path :d="pecas.ombros" fill="currentColor" />
    <g class="cabeca">
      <path :d="pecas.rosto" fill="var(--folha)" />
      <path :d="pecas.cabelo" fill="currentColor" />
      <path :d="pecas.perfil" fill="currentColor" />
      <path :d="pecas.orelha" fill="currentColor" />
      <ellipse cx="140" cy="92" rx="13" ry="14" fill="var(--color-papel)" stroke="currentColor" stroke-width="8" />
      <circle cx="145" cy="85" r="7" fill="currentColor" />
      <path :d="pecas.sobrancelha" fill="currentColor" />
      <path :d="pecas.boca" fill="currentColor" />
      <!-- o celular, com a tela acesa para fora -->
      <g transform="rotate(-7 160 50)">
        <rect x="158" y="2" width="17" height="80" rx="5" fill="currentColor" />
        <rect x="172" y="8" width="8" height="68" rx="2" fill="var(--tela, var(--color-caneta-vermelha))" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.gesto {
  display: block;
  overflow: visible;
}

.cabeca {
  transform-origin: 100px 176px;
  transform: rotate(var(--vira));
}

.chao {
  --vira: 50deg;
}

.teto {
  --vira: -50deg;
}

@media (prefers-reduced-motion: no-preference) {
  .cabeca {
    animation: virar 2.6s cubic-bezier(0.5, 0, 0.2, 1) infinite;
  }

  .teto .cabeca {
    animation-delay: 1.3s;
  }
}

@keyframes virar {
  0%,
  12%,
  100% {
    transform: none;
  }
  34%,
  82% {
    transform: rotate(var(--vira));
  }
}
</style>
