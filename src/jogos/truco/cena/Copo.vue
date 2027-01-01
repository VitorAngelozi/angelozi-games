<script setup lang="ts">
import { computed, onUnmounted, ref, useId, watch } from 'vue'
import { PONTOS_DA_PARTIDA } from '../regras'

/**
 * Copo americano que enche de cerveja conforme a dupla pontua: vazio no zero,
 * com colarinho transbordando no 12.
 */
const { pontos, espelhado = false, semNumero = false } = defineProps<{
  pontos: number
  /** A garrafa entra pela direita. */
  espelhado?: boolean
  semNumero?: boolean
}>()

const miolo = useId()

const FUNDO = 254
const CHEIO = 40
const nivel = computed(() => FUNDO - ((FUNDO - CHEIO) * pontos) / PONTOS_DA_PARTIDA)
const transborda = computed(() => pontos >= PONTOS_DA_PARTIDA)

/** Parede do copo: abre de baixo para cima. */
const esquerda = (y: number) => 12 + (26 * (y - 8)) / 256
const direita = (y: number) => 200 - esquerda(y)

/** Os gomos do vidro, mais estreitos perto das bordas porque o copo é redondo. */
const DIVISOES = [0, 0.11, 0.34, 0.66, 0.89, 1]
const TOPO_DO_GOMO = 92
const gomos = DIVISOES.slice(1).map((fim, i) => {
  const inicio = DIVISOES[i]!
  const x = (f: number, y: number) => (esquerda(y) + f * (direita(y) - esquerda(y))).toFixed(1)
  const arco = TOPO_DO_GOMO - 90 * (fim - inicio)
  return {
    d: `M${x(inicio, 262)} 262L${x(inicio, TOPO_DO_GOMO)} ${TOPO_DO_GOMO}Q${x((inicio + fim) / 2, arco)} ${arco.toFixed(1)} ${x(fim, TOPO_DO_GOMO)} ${TOPO_DO_GOMO}L${x(fim, 262)} 262Z`,
    brilho: [0.34, 0.06, 0.2, 0.03, 0.26][i],
  }
})

const BOLHAS = [
  { x: 62, r: 3.4, atraso: 0, tempo: 3.6 },
  { x: 84, r: 2.2, atraso: 1.3, tempo: 4.4 },
  { x: 108, r: 3, atraso: 2.1, tempo: 3.9 },
  { x: 128, r: 2.4, atraso: 0.7, tempo: 4.8 },
  { x: 144, r: 3.4, atraso: 2.8, tempo: 4.1 },
]

const servindo = ref(0)
let fim: ReturnType<typeof setTimeout> | undefined
watch(
  () => pontos,
  (agora, antes) => {
    clearTimeout(fim)
    servindo.value = agora > antes ? servindo.value + 1 : 0
    if (servindo.value) fim = setTimeout(() => (servindo.value = 0), 1300)
  },
)
onUnmounted(() => clearTimeout(fim))
</script>

<template>
  <svg viewBox="0 0 200 270" preserveAspectRatio="xMidYMax" class="copo" :class="{ transborda }" aria-hidden="true">
    <defs>
      <clipPath :id="miolo"><path d="M19 15H181L157 247Q156 255 148 255H52Q44 255 43 247Z" /></clipPath>
    </defs>

    <!-- bolacha de chope -->
    <ellipse cx="100" cy="259" rx="88" ry="11" fill="var(--color-garrafa)" opacity="0.28" transform="translate(3 5)" />
    <ellipse cx="100" cy="259" rx="86" ry="10.5" fill="var(--color-papel)" />
    <ellipse cx="100" cy="258.5" rx="77" ry="8" fill="none" stroke="var(--color-placa)" stroke-width="2.5" />

    <path d="M12 8H188L164 252Q163 262 153 262H47Q37 262 36 252Z" fill="var(--color-papel)" fill-opacity="0.34" />

    <g :clip-path="`url(#${miolo})`">
      <g class="cerveja" :style="{ transform: `translateY(${nivel}px)` }">
        <rect x="0" y="0" width="200" height="270" fill="var(--color-cerveja)" />
        <rect x="128" y="0" width="72" height="270" fill="var(--color-garrafa)" opacity="0.13" />
        <g v-if="pontos" fill="var(--color-espuma)">
          <circle
            v-for="bolha in BOLHAS"
            :key="bolha.x"
            class="bolha"
            :cx="bolha.x"
            cy="0"
            :r="bolha.r"
            :style="{ '--sobe': `${FUNDO - nivel}px`, animationDelay: `${-bolha.atraso}s`, animationDuration: `${bolha.tempo}s` }"
          />
        </g>
        <path
          v-if="pontos"
          d="M0 12Q8 18 18 12Q30 20 44 12Q56 19 70 11Q86 20 100 12Q114 19 130 11Q144 20 158 12Q170 19 182 12Q192 18 200 12V-6Q190-16 178-9Q166-20 150-10Q136-20 120-10Q106-19 90-10Q76-20 60-10Q46-19 32-9Q16-18 0-8Z"
          fill="var(--color-espuma)"
        />
      </g>
    </g>

    <path v-for="gomo in gomos" :key="gomo.d" :d="gomo.d" fill="var(--color-papel)" :fill-opacity="gomo.brilho" />
    <path
      v-for="gomo in gomos.slice(1, -1)"
      :key="`traco${gomo.d}`"
      :d="gomo.d"
      fill="none"
      stroke="var(--color-papel)"
      stroke-opacity="0.55"
      stroke-width="2"
    />
    <path d="M12 8H188L164 252Q163 262 153 262H47Q37 262 36 252Z" fill="none" stroke="var(--color-papel)" stroke-width="5" stroke-linejoin="round" />

    <g v-if="transborda" class="colarinho" fill="var(--color-espuma)">
      <path
        d="M6 30Q-6 20 4 6Q2-12 24-12Q32-30 56-22Q74-40 98-27Q122-42 142-25Q166-34 176-13Q200-12 196 7Q206 20 194 30Q190 44 180 34L179 58Q176 70 168 58L167 34Q140 42 112 34L110 46Q106 54 101 46L100 34Q70 42 44 34Q30 42 28 34L29 76Q25 88 19 76L16 36Q10 42 6 30Z"
      />
      <path d="M40-8Q56-18 72-8M104-10Q122-22 140-8" fill="none" stroke="var(--color-cerveja)" stroke-width="4" stroke-linecap="round" opacity="0.45" />
    </g>

    <!-- a garrafa vem servir a cada ponto -->
    <g v-if="servindo" :key="servindo" :transform="espelhado ? 'translate(200 0) scale(-1 1)' : undefined">
      <rect class="fio" x="95" y="-8" width="9" :height="nivel + 12" fill="var(--color-cerveja)" />
      <g class="garrafa">
        <path d="M-9 0H9V-44Q9-62 24-78Q34-90 34-108V-190H-34V-108Q-34-90-24-78Q-9-62-9-44Z" fill="var(--color-garrafa)" />
        <path d="M-11 0H11V-11H-11Z" fill="var(--color-amarelo)" />
        <path d="M-34-176H34V-118H-34Z" fill="var(--color-placa)" />
      </g>
    </g>

    <text v-if="!semNumero" :key="pontos" x="100" y="190" class="numero" :class="{ dois: pontos > 9 }">{{ pontos }}</text>
  </svg>
</template>

<style scoped>
.copo {
  display: block;
  overflow: visible;
}

.cerveja {
  transition: transform 800ms cubic-bezier(0.3, 0, 0.3, 1) 260ms;
}

.bolha {
  animation: subir linear infinite;
}

@keyframes subir {
  from {
    transform: translateY(var(--sobe));
  }
  to {
    transform: translateY(8px);
  }
}

.numero {
  font-family: var(--font-placa);
  font-size: 118px;
  text-anchor: middle;
  fill: var(--color-garrafa);
  stroke: var(--color-espuma);
  stroke-width: 11px;
  stroke-linejoin: round;
  paint-order: stroke;
  transform-origin: 100px 160px;
  animation: carimbar 380ms cubic-bezier(0.2, 1.5, 0.5, 1);
}

.dois {
  font-size: 100px;
  letter-spacing: -0.03em;
}

@keyframes carimbar {
  from {
    transform: scale(1.35);
  }
}

.garrafa {
  animation: servir 1300ms ease-in-out both;
}

/* a boca da garrafa fica parada em cima do copo enquanto serve */
@keyframes servir {
  0%,
  100% {
    transform: translate(30px, -150px) rotate(-70deg);
  }
  20%,
  72% {
    transform: translate(98px, -10px) rotate(-112deg);
  }
}

.fio {
  transform-origin: 0 -8px;
  animation: cair 1300ms linear both;
}

@keyframes cair {
  0%,
  18% {
    transform: scaleY(0);
  }
  30%,
  66% {
    transform: scaleY(1);
    opacity: 1;
  }
  74%,
  100% {
    transform: scaleY(1);
    opacity: 0;
  }
}

.colarinho {
  animation: crescer 500ms ease-out 700ms both;
  transform-origin: 100px 30px;
}

@keyframes crescer {
  from {
    transform: scaleY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .cerveja {
    transition: none;
  }

  .bolha,
  .numero,
  .colarinho {
    animation: none;
  }

  .garrafa,
  .fio {
    display: none;
  }
}
</style>
