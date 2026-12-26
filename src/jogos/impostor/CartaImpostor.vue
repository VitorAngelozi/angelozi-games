<script setup lang="ts">
import { useId } from 'vue'
import Mascara from './Mascara.vue'

/** O curinga da mesa. `nome` ocupa a faixa do meio. */
withDefaults(defineProps<{ nome?: string }>(), { nome: 'Impostor' })

const recorte = useId()
const losangos = useId()
</script>

<template>
  <span class="relative block size-full">
    <svg viewBox="0 0 200 280" class="block size-full" aria-hidden="true">
      <defs>
        <clipPath :id="recorte"><rect x="26" y="14" width="148" height="106" /></clipPath>
        <pattern :id="losangos" width="14" height="20" patternUnits="userSpaceOnUse">
          <path d="M7 0 14 10 7 20 0 10Z" fill="var(--color-papel)" />
        </pattern>
      </defs>

      <rect x="26" y="14" width="148" height="252" fill="none" stroke="var(--color-tinta)" stroke-width="1.5" />

      <!-- como nas figuras do baralho, a de baixo é a de cima invertida; só uma usa máscara -->
      <g v-for="mascarado in [true, false]" :key="String(mascarado)" :transform="mascarado ? undefined : 'rotate(180 100 140)'">
        <g :clip-path="`url(#${recorte})`" stroke="var(--color-tinta)" stroke-width="2" stroke-linejoin="round">
          <!-- gola -->
          <path d="M40 122 52 100 66 112 80 98 100 114 120 98 134 112 148 100 160 122Z" fill="var(--color-vermelho)" />
          <path d="M52 122 66 112 80 122ZM86 122 100 114 114 122ZM120 122 134 112 148 122Z" fill="var(--color-papel)" />
          <!-- rosto -->
          <path d="M73 60h54c2 24-6 46-27 48-21-2-29-24-27-48Z" fill="var(--color-papel)" />
          <!-- pontas do gorro -->
          <path d="M100 62C92 44 66 28 44 40 34 46 34 60 38 72 46 60 58 62 70 68Z" fill="var(--color-vermelho)" />
          <path d="M100 62c8-18 34-34 56-22 10 6 10 20 6 32-8-12-20-10-32-4Z" fill="var(--color-tinta)" />
          <path d="M100 62c8-18 34-34 56-22 10 6 10 20 6 32-8-12-20-10-32-4Z" :fill="`url(#${losangos})`" stroke="none" opacity="0.28" />
          <path d="M78 58C80 40 90 30 100 20c10 10 20 20 22 38Z" fill="var(--color-giz)" />
          <!-- guizos -->
          <circle cx="38" cy="77" r="5" fill="var(--color-giz)" />
          <circle cx="162" cy="77" r="5" fill="var(--color-giz)" />
          <!-- aba -->
          <path d="M66 68c20-12 48-12 68 0l-3 8c-18-10-44-10-62 0Z" fill="var(--color-papel)" />
        </g>

        <template v-if="mascarado">
          <path
            d="M100 79C91 74 78 73 71 76c0 10 4 18 13 18 8 0 11-7 16-7s8 7 16 7c9 0 13-8 13-18-7-3-20-2-29 3Z"
            fill="var(--color-tinta)"
          />
          <path d="M77 82c5-3 12-2 15 3-5 4-13 3-15-3ZM123 82c-5-3-12-2-15 3 5 4 13 3 15-3Z" fill="var(--color-papel)" />
          <circle cx="88" cy="84" r="2.3" fill="var(--color-tinta)" />
          <circle cx="119" cy="84" r="2.3" fill="var(--color-tinta)" />
          <path d="M90 98c7 4 15 3 21-3" fill="none" stroke="var(--color-vermelho)" stroke-width="3" stroke-linecap="round" />
        </template>
        <template v-else>
          <circle cx="87" cy="84" r="3" fill="var(--color-tinta)" />
          <circle cx="113" cy="84" r="3" fill="var(--color-tinta)" />
          <path d="M91 96c5 4 13 4 18 0" fill="none" stroke="var(--color-vermelho)" stroke-width="3" stroke-linecap="round" />
        </template>
      </g>

      <rect x="26" y="118" width="148" height="44" fill="var(--color-papel)" stroke="var(--color-tinta)" stroke-width="1.5" />
    </svg>

    <span class="faixa font-titulo">{{ nome }}</span>
    <Mascara class="naipe top-[5%] left-[2%]" />
    <Mascara class="naipe right-[2%] bottom-[5%] rotate-180" />
  </span>
</template>

<style scoped>
.faixa {
  position: absolute;
  inset: 42.2% 13% auto;
  height: 15.6%;
  display: grid;
  place-items: center;
  font-size: 14cqw;
  line-height: 1;
}

.naipe {
  position: absolute;
  width: 9%;
  color: var(--color-vermelho);
}
</style>
