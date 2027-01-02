<script setup lang="ts">
import { achatar, dadoDe, desenhar, fechado } from './caneta'
import { escrever } from './escrita'

/**
 * O nome do jogo num bilhete colado na testa de quem não consegue ler.
 * - cartaz: a cara inteira, para a página inicial
 * - faixa: só os olhos aparecendo por baixo do bilhete
 */
const { formato } = defineProps<{ formato: 'cartaz' | 'faixa' }>()

const dado = dadoDe('testa')
const risco = (d: string, largura = 11) => desenhar(d, { largura, dado })
const cheio = (d: string) => achatar(d).map((p) => fechado(p)).join('')

const CABECA =
  'M56 150C50 196 50 236 54 276C58 344 104 396 182 396C262 396 302 344 306 274C310 236 310 196 303 150'
const ORELHAS = 'M54 236C26 220 14 256 30 284C38 298 54 294 57 286M306 236C334 220 346 256 330 284C322 298 306 294 303 286'
const CABELO =
  'M44 212L22 176L40 170L12 128L36 124L20 78L52 84L52 34L86 54L104 8L134 38L164 -2L190 34L226 2L240 40L280 14L286 58L322 50L314 92L346 102L326 138L350 158L322 178L330 204L312 216L180 190L44 212'
const olho = (x: number, r: number) =>
  `M${x + 4} ${252 - r}C${x - r * 1.25} ${252 - r * 1.1} ${x - r * 1.3} ${252 + r} ${x} ${252 + r}C${x + r * 1.3} ${252 + r} ${x + r * 1.25} ${252 - r} ${x - 4} ${252 - r}`

const cara = {
  cabelo: cheio(CABELO) + risco(CABELO, 6),
  orelhas: cheio(ORELHAS),
  orelhasRisco: risco(ORELHAS),
  cabeca: cheio(`${CABECA}L180 120`),
  cabecaRisco: risco(CABECA, 12),
  olhos: cheio(olho(130, 33)) + cheio(olho(226, 38)),
  olhosRisco: risco(olho(130, 33), 9) + risco(olho(226, 38), 9),
  pupilas: risco('M138 232L139 234', 21) + risco('M215 228L216 230', 23),
  nariz: risco('M180 262C172 290 148 318 172 324C190 328 206 322 208 308'),
  boca: risco('M122 346C150 362 200 362 240 334', 11),
  lingua: cheio('M192 356C192 390 232 388 226 343C216 352 204 356 192 356'),
  linguaRisco: risco('M192 356C192 390 232 388 226 343', 8),
}

const nome =
  formato === 'cartaz'
    ? { ...escrever('Quem sou eu?', { largura: 262, altura: 150, linhas: 2, grossura: 1.15, semente: 'cartaz 2' }), x: 46, y: 50 }
    : { ...escrever('Quem sou eu?', { largura: 310, altura: 88, grossura: 1.1, semente: 'faixa' }), x: 25, y: 106 }
const papel =
  formato === 'cartaz'
    ? { folha: 'M22 30L338 26L340 196Q334 214 312 215L24 218Z', ponta: 'M340 196Q334 214 312 215Q324 206 325 192Z', giro: 'rotate(-4 180 120)' }
    : { folha: 'M6 88L354 84L356 196Q350 212 330 213L8 216Z', ponta: 'M356 196Q350 212 330 213Q341 204 342 192Z', giro: 'rotate(-1.500 180 150)' }
</script>

<template>
  <svg :viewBox="formato === 'cartaz' ? '0 0 360 404' : '0 62 360 251'" class="testa" :class="formato" aria-hidden="true">
    <g fill="var(--color-caneta)">
      <path :d="cara.cabelo" :transform="formato === 'faixa' ? 'translate(18 66) scale(0.9 0.62)' : undefined" />
      <path :d="cara.orelhas" fill="var(--pele)" />
      <path :d="cara.orelhasRisco" />
      <path :d="cara.cabeca" fill="var(--pele)" />
      <path :d="cara.cabecaRisco" />
      <path :d="cara.olhos" fill="var(--color-papel)" />
      <path :d="cara.olhosRisco" />
      <path :d="cara.pupilas" class="pupilas" />
      <path :d="cara.nariz" />
      <path :d="cara.lingua" fill="var(--color-caneta-vermelha)" />
      <path :d="cara.linguaRisco" />
      <path :d="cara.boca" />
      <g :transform="papel.giro">
        <path :d="papel.folha" opacity="0.3" transform="translate(5 9)" />
        <path :d="papel.folha" fill="var(--color-lima)" />
        <path :d="papel.ponta" fill="#8fae1f" />
        <path :d="nome.tinta" :transform="`translate(${nome.x} ${nome.y})`" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.testa {
  --pele: var(--color-chiclete);
  display: block;
  width: 100%;
  overflow: visible;
}

/* a boca fica atrás da lista de jogadores */
.faixa {
  clip-path: inset(-20% -10% 0);
}

.pupilas {
  transition: transform 200ms;
}

/* na página inicial, passar o mouse no cartaz faz ele olhar para você */
@media (hover: hover) {
  a:hover .pupilas {
    transform: translateY(16px);
  }
}
</style>
