<script setup lang="ts">
/** Prateleira do bar, com o aviso que todo boteco tem. */
const TIPOS = {
  cerveja: 'M-9 0V-50Q-9-60-4-68V-88H4V-68Q9-60 9-50V0Z',
  cachaca: 'M-12 0V-46Q-12-56-5-60V-80H5V-60Q12-56 12-46V0Z',
  licor: 'M-15 0V-34Q-15-46-5-50V-70H5V-50Q15-46 15-34V0Z',
}
const GARRAFAS = [
  { x: 30, tipo: 'cachaca', vidro: 'espuma', rotulo: 'verde' },
  { x: 58, tipo: 'cerveja', vidro: 'garrafa', rotulo: 'placa' },
  { x: 80, tipo: 'cerveja', vidro: 'garrafa', rotulo: 'placa' },
  { x: 109, tipo: 'licor', vidro: 'placa', rotulo: 'espuma' },
  { x: 281, tipo: 'licor', vidro: 'verde', rotulo: 'espuma' },
  { x: 310, tipo: 'cerveja', vidro: 'garrafa', rotulo: 'amarelo' },
  { x: 332, tipo: 'cerveja', vidro: 'garrafa', rotulo: 'amarelo' },
  { x: 360, tipo: 'cachaca', vidro: 'cerveja', rotulo: 'papel' },
] as const
const ALTURA = { cerveja: 88, cachaca: 80, licor: 70 }
const LARGURA = { cerveja: 9, cachaca: 12, licor: 15 }
</script>

<template>
  <svg viewBox="0 0 390 108" aria-hidden="true">
    <g v-for="g in GARRAFAS" :key="g.x" :transform="`translate(${g.x} 92)`">
      <path :d="TIPOS[g.tipo]" :fill="`var(--color-${g.vidro})`" />
      <path :d="`M${-LARGURA[g.tipo]}-34H${LARGURA[g.tipo]}V-12H${-LARGURA[g.tipo]}Z`" :fill="`var(--color-${g.rotulo})`" />
      <path :d="`M-5.5 ${-ALTURA[g.tipo]}H5.5V${8 - ALTURA[g.tipo]}H-5.5Z`" fill="var(--color-amarelo)" />
    </g>

    <g transform="rotate(-2 195 60)">
      <path d="M137 28H253V92H137Z" fill="var(--color-espuma)" stroke="var(--color-garrafa)" stroke-width="3" />
      <g fill="var(--color-garrafa)" class="aviso">
        <text x="195" y="56" font-size="29" textLength="92" lengthAdjust="spacingAndGlyphs">FIADO</text>
        <text x="195" y="82" font-size="21" textLength="92" lengthAdjust="spacingAndGlyphs">SÓ AMANHÃ</text>
      </g>
    </g>

    <path d="M8 92H382V101H8Z" fill="var(--color-cerveja)" />
    <path d="M8 101H382V104H8ZM44 104H52V108H44ZM338 104H346V108H338Z" fill="var(--color-garrafa)" />
  </svg>
</template>

<style scoped>
.aviso text {
  font-weight: 900;
  text-anchor: middle;
}
</style>
