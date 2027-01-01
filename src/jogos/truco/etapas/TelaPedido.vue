<script setup lang="ts">
import { computed } from 'vue'
import Letreiro from '../../../componentes/Letreiro.vue'
import Zap from '../cena/Zap.vue'
import { GRITOS } from '../falas'
import { aumentoNaResposta, outro, type Jogo } from '../regras'

const { jogo, nomes } = defineProps<{ jogo: Jogo; nomes: [string, string] }>()
defineEmits<{ aceitou: []; aumentou: []; correu: [] }>()

const pedido = computed(() => jogo.pedido!)
const grito = computed(() => GRITOS[pedido.value.valor as keyof typeof GRITOS])
const aumento = computed(() => aumentoNaResposta(jogo))

/** Estouro de história em quadrinhos atrás do grito. */
const PONTAS = 18
const estouro = Array.from({ length: PONTAS * 2 }, (_, i) => {
  const angulo = (i * Math.PI) / PONTAS
  const raio = i % 2 ? 142 : 196 + (i % 4 ? 14 : -10)
  return `${(200 + raio * Math.sin(angulo)).toFixed(0)},${(200 - raio * Math.cos(angulo)).toFixed(0)}`
}).join(' ')
</script>

<template>
  <section class="etapa overflow-x-clip text-papel">
    <div class="corpo">
      <div>
        <p class="chamada">Quem pediu</p>
        <h1 tabindex="-1" class="quem"><Letreiro :texto="nomes[pedido.lado]" :linhas="2" /></h1>
      </div>

      <div :key="pedido.valor" class="grito" aria-hidden="true">
        <svg viewBox="-16 -16 432 432" preserveAspectRatio="none" class="estouro">
          <polygon :points="estouro" fill="var(--color-amarelo)" />
        </svg>
        <Zap class="zap" />
        <span class="palavra">{{ grito }}!</span>
      </div>

      <div>
        <p class="chamada">Quem responde</p>
        <p class="responde"><Letreiro :texto="nomes[outro(pedido.lado)]" :linhas="2" /></p>
      </div>
    </div>

    <div class="respostas">
      <button type="button" class="barra correr" @click="$emit('correu')">
        Correr
        <span class="consequencia">{{ jogo.valor === 1 ? 'entrega 1 ponto' : `entrega ${jogo.valor} pontos` }}</span>
      </button>
      <button v-if="aumento" type="button" class="barra aumentar" @click="$emit('aumentou')">
        {{ GRITOS[aumento as keyof typeof GRITOS] }}!
        <span class="consequencia">aumenta pra {{ aumento }}</span>
      </button>
      <button type="button" class="barra aceitar" :class="{ sozinho: !aumento }" @click="$emit('aceitou')">
        Desce!
        <span class="consequencia">aceita, a mão vale {{ pedido.valor }}</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.corpo {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: 0.5rem;
  padding: 0.75rem var(--spacing-margem) 1.25rem;
}

.quem,
.responde {
  margin-top: 0.25rem;
  font-size: min(4.5rem, 10svh);
}

.responde {
  color: var(--color-amarelo);
}

.grito {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 9rem;
  container-type: size;
  animation: tremer 420ms linear 180ms;
}

.estouro {
  position: absolute;
  width: 116cqw;
  max-width: none;
  height: 100cqh;
  animation: estourar 380ms cubic-bezier(0.2, 1.4, 0.4, 1);
}

.zap {
  position: absolute;
  top: calc(50% - 47cqmin);
  right: 6cqw;
  height: 58cqmin;
  rotate: 16deg;
  animation: bater 300ms cubic-bezier(0.5, 0, 0.9, 0.4) both;
}

.palavra {
  position: relative;
  font-family: var(--font-placa);
  font-size: min(27cqw, 62cqh);
  font-weight: 400;
  line-height: 1;
  white-space: nowrap;
  color: var(--color-placa);
  text-shadow:
    0.02em 0.02em 0 var(--color-garrafa),
    0.04em 0.04em 0 var(--color-garrafa),
    0.06em 0.06em 0 var(--color-garrafa);
  -webkit-text-stroke: 0.05em var(--color-papel);
  paint-order: stroke;
  rotate: -7deg;
  animation: gritar 420ms cubic-bezier(0.2, 1.3, 0.4, 1) both;
}

@keyframes estourar {
  from {
    transform: scale(0.2) rotate(-25deg);
  }
}

@keyframes bater {
  from {
    transform: translate(40%, -140%) rotate(50deg) scale(1.5);
  }
}

@keyframes gritar {
  from {
    transform: scale(0.3);
  }
}

@keyframes tremer {
  20%,
  60% {
    transform: translate(-7px, 4px);
  }
  40%,
  80% {
    transform: translate(7px, -4px);
  }
}

.respostas {
  position: sticky;
  bottom: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.respostas .barra {
  position: static;
  align-content: center;
  gap: 0.25rem;
  min-height: 5rem;
  font-family: var(--font-placa);
  font-weight: 400;
}

.consequencia {
  font-family: var(--font-letra);
  font-size: 1.0625rem;
  font-stretch: 80%;
  font-weight: 700;
}

.respostas .correr {
  background: var(--color-garrafa);
  padding-bottom: 1rem;
}

.respostas .aumentar {
  background: var(--color-azulejo);
  padding-bottom: 1rem;
}

.respostas .aceitar {
  grid-column: 1 / -1;
  background: var(--color-amarelo);
  color: var(--color-garrafa);
}

.respostas .sozinho {
  grid-column: 2;
}

.respostas .barra:active {
  background: var(--color-papel);
  color: var(--color-garrafa);
}

/* celular pequeno */
@media (max-height: 40rem) and (max-aspect-ratio: 1/1) {
  .corpo {
    padding-block: 0 0.75rem;
  }

  .respostas .barra {
    min-height: 4.25rem;
  }
}

/* celular deitado e computador: nomes de um lado, grito do outro */
@media (min-width: 40rem) and (min-aspect-ratio: 1/1) {
  .corpo {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: repeat(2, auto);
    align-content: space-evenly;
    column-gap: 2rem;
  }

  .grito {
    grid-area: 1 / 2 / 3 / 3;
    align-self: stretch;
  }

  .quem,
  .responde {
    font-size: min(9rem, 17svh);
  }

  .respostas {
    grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
    grid-auto-flow: column;
  }

  .respostas .barra {
    min-height: 4.5rem;
    padding-bottom: max(1rem, env(safe-area-inset-bottom));
  }

  .respostas .aceitar {
    grid-column: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .grito,
  .estouro,
  .zap,
  .palavra {
    animation: none;
  }
}
</style>
