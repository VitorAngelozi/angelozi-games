<script setup lang="ts">
import { computed } from 'vue'
import Letreiro from '../../../componentes/Letreiro.vue'
import Azulejos from '../cena/Azulejos.vue'
import Copo from '../cena/Copo.vue'
import Prateleira from '../cena/Prateleira.vue'
import Tampinha from '../cena/Tampinha.vue'
import Varal from '../cena/Varal.vue'
import { GRITOS } from '../falas'
import {
  LADOS,
  podePedir,
  PONTOS_DA_PARTIDA,
  tipoDaMao,
  VALORES,
  valorDaMao,
  type Jogo,
  type Lado,
} from '../regras'

const { jogo, nomes, vitorias } = defineProps<{
  jogo: Jogo
  nomes: [string, string]
  vitorias: [number, number]
}>()
defineEmits<{ ganhou: [lado: Lado]; tirou: [lado: Lado]; pediu: [lado: Lado]; correu: [lado: Lado] }>()

const MAX_TAMPINHAS = 5

const tipo = computed(() => tipoDaMao(jogo))
const valor = computed(() => valorDaMao(jogo))
const titulo = { normal: 'A mão vale', onze: 'Mão de onze, vale', ferro: 'Mão de ferro, vale' }

/** O botão de baixo de cada dupla: pedir aumento, correr da mão de onze ou nada. */
const botoes = computed(() =>
  LADOS.map((lado) => {
    if (tipo.value === 'onze' && jogo.pontos[lado] === PONTOS_DA_PARTIDA - 1) {
      return { texto: 'Correr', acao: 'correu' as const }
    }
    const pedido = podePedir(jogo, lado)
    if (pedido && pedido !== 1) return { texto: `${GRITOS[pedido]}!`, acao: 'pediu' as const }
    if (tipo.value !== 'normal') return { texto: 'Sem truco', acao: null }
    return { texto: jogo.valor === VALORES.at(-1) ? 'Vale tudo' : 'Já pediram', acao: null }
  }),
)
</script>

<template>
  <section class="balcao">
    <Azulejos />
    <h1 tabindex="-1" class="sr-only">Placar</h1>

    <div class="alto">
      <Varal />
      <p :key="`${tipo}${valor}`" class="placa" :class="{ valendo: valor > 1 }">
        <span class="text-xl/tight font-black">{{ titulo[tipo] }}</span>
        <span class="valor">{{ valor }}</span>
      </p>
    </div>

    <Prateleira class="prateleira" />
    <div class="tampo" aria-hidden="true" />

    <section v-for="lado in LADOS" :key="lado" class="lado" :class="{ direito: lado === 1 }" :aria-labelledby="`dupla-${lado}`">
      <Copo :pontos="jogo.pontos[lado]" :espelhado="lado === 1" class="copo" />

      <div class="dupla">
        <h2 :id="`dupla-${lado}`" class="nome">
          <Letreiro :texto="nomes[lado]" :linhas="2" :estica="1" />
          <span class="sr-only">{{ jogo.pontos[lado] }} de {{ PONTOS_DA_PARTIDA }}</span>
        </h2>
        <p class="tampinhas">
          <template v-if="vitorias[lado]">
            <Tampinha v-for="n in Math.min(vitorias[lado], MAX_TAMPINHAS)" :key="n" class="size-5" />
            <span v-if="vitorias[lado] > MAX_TAMPINHAS" class="font-extrabold">{{ vitorias[lado] }}</span>
            <span class="sr-only">{{ vitorias[lado] === 1 ? '1 partida ganha' : `${vitorias[lado]} partidas ganhas` }}</span>
          </template>
        </p>
      </div>

      <div class="controles">
        <button
          type="button"
          class="tampa menos"
          :disabled="!jogo.pontos[lado]"
          :aria-label="`Tirar 1 de ${nomes[lado]}`"
          @click="$emit('tirou', lado)"
        >
          <Tampinha class="fundo" /><span>−1</span>
        </button>
        <button type="button" class="tampa mais" :aria-label="`Somar ${valor} para ${nomes[lado]}`" @click="$emit('ganhou', lado)">
          <Tampinha class="fundo" /><span>+{{ valor }}</span>
        </button>
      </div>

      <button
        type="button"
        class="barra pedir"
        :disabled="!botoes[lado]!.acao"
        :aria-label="`${botoes[lado]!.texto}, ${nomes[lado]}`"
        @click="botoes[lado]!.acao === 'correu' ? $emit('correu', lado) : $emit('pediu', lado)"
      >
        {{ botoes[lado]!.texto }}
      </button>
    </section>
  </section>
</template>

<style scoped>
.balcao {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: auto minmax(0, 1fr) auto auto auto;
}

.alto {
  grid-area: 1 / 1 / 2 / -1;
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  justify-items: center;
}

.alto > :first-child {
  grid-area: 1 / 1;
}

/* plaquinha esmaltada pendurada no varal */
.placa {
  grid-area: 1 / 1;
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 2.25rem;
  padding: 0.25rem 1rem 0.25rem 1.125rem;
  color: var(--color-garrafa);
  background: var(--color-papel);
  border-radius: 0.5rem;
  box-shadow:
    inset 0 0 0 3px var(--color-papel),
    inset 0 0 0 5px var(--color-placa),
    0 4px 0 var(--color-rejunte);
  transform-origin: 50% -2.25rem;
  animation: balancar 900ms ease-out;
}

.placa::before,
.placa::after {
  content: '';
  position: absolute;
  bottom: 100%;
  width: 3px;
  height: 1.5rem;
  background: var(--color-garrafa);
}

.placa::before {
  left: 1.25rem;
}

.placa::after {
  right: 1.25rem;
}

.valendo {
  color: var(--color-amarelo);
  background: var(--color-placa);
  box-shadow:
    inset 0 0 0 3px var(--color-placa),
    inset 0 0 0 5px var(--color-amarelo),
    0 4px 0 var(--color-rejunte);
}

.valor {
  font-family: var(--font-placa);
  font-size: 2.875rem;
  font-weight: 400;
  line-height: 1.1;
}

@keyframes balancar {
  0% {
    rotate: -7deg;
  }
  30% {
    rotate: 5deg;
  }
  55% {
    rotate: -3deg;
  }
  78% {
    rotate: 1.5deg;
  }
  100% {
    rotate: 0deg;
  }
}

/* só em tela alta: nas outras, a parede é toda dos copos */
.prateleira {
  grid-area: 2 / 1 / 3 / -1;
  display: none;
  width: 100%;
  max-width: 24.5rem;
  margin: 1.25rem auto 0;
}

@media (min-height: 50rem) and (max-aspect-ratio: 1/1) {
  .prateleira {
    display: block;
  }

  .lado .copo {
    height: calc(100% - 8.5rem);
  }
}

/* mesa amarela de bar, com a quina de metal */
.tampo {
  grid-area: 3 / 1 / -1 / -1;
  margin-top: -1.875rem;
  background: var(--color-amarelo);
  border-top: 0.5rem solid var(--color-cerveja);
}

.lado {
  grid-area: 2 / 1 / -1 / 2;
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: subgrid;
  color: var(--color-garrafa);
}

.direito {
  grid-column: 2;
}

.copo {
  align-self: end;
  justify-self: center;
  width: 94%;
  height: 100%;
  min-height: 9rem;
}

.dupla {
  display: grid;
  grid-template-rows: 1fr auto;
  gap: 0.25rem;
  padding: 0.625rem 0.875rem 0;
}

.nome {
  align-self: center;
  font-size: 2.5rem;
}

.tampinhas {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  min-height: 1.25rem;
  line-height: 1;
}

.tampinhas svg {
  color: var(--color-placa);
}

.controles {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 0.25rem 0.5rem 0.875rem;
}

.direito .controles {
  flex-direction: row-reverse;
}

.tampa {
  position: relative;
  display: grid;
  place-items: center;
  border-radius: 50%;
  transition: transform 80ms;
}

.tampa > * {
  grid-area: 1 / 1;
}

.fundo {
  width: 100%;
  height: 100%;
}

.tampa:active {
  transform: scale(0.93);
}

.mais {
  width: 5.5rem;
  height: 5.5rem;
  color: var(--color-placa);
}

.mais span {
  color: var(--color-papel);
  font-family: var(--font-placa);
  font-size: 2.25rem;
  font-weight: 400;
}

.menos {
  width: 3.25rem;
  height: 3.25rem;
  color: var(--color-garrafa);
}

.menos span {
  color: var(--color-papel);
  font-size: 1.125rem;
  font-weight: 900;
}

.menos:disabled {
  opacity: 0.35;
}

.pedir {
  background: var(--color-placa);
  color: var(--color-papel);
  font-family: var(--font-placa);
  font-weight: 400;
  font-size: clamp(1.625rem, 8.6vw, 2.5rem);
}

.direito .pedir {
  border-left: 3px solid var(--color-amarelo);
}

.pedir:disabled {
  background: var(--color-garrafa);
  color: var(--color-espuma);
  cursor: default;
  font-family: inherit;
  font-size: 1.25rem;
  font-weight: 700;
  text-decoration: none;
}

/* celular pequeno: tudo cabe sem rolar */
@media (max-height: 40rem) and (max-aspect-ratio: 1/1) {
  .placa {
    margin-top: 1.5rem;
  }

  .copo {
    min-height: 7rem;
  }

  .nome {
    font-size: 2rem;
  }

  .mais {
    width: 4.75rem;
    height: 4.75rem;
  }
}

/* celular deitado e computador: cada dupla com o copo de um lado e os comandos do outro */
@media (min-width: 40rem) and (min-aspect-ratio: 1/1) {
  .balcao {
    grid-template-rows: auto minmax(0, 1fr) auto auto;
  }

  /* a placa sobe para o meio do topo, que está livre */
  .alto {
    margin-top: -1.5rem;
  }

  .alto > :first-child {
    margin-top: 1.5rem;
  }

  .placa {
    margin-top: 1rem;
  }

  .tampo {
    grid-area: 3 / 1 / -1 / -1;
    margin-top: 0;
  }

  .lado {
    grid-template-columns: minmax(0, 9fr) minmax(0, 11fr);
    column-gap: 1rem;
    padding-inline: var(--spacing-margem) 1rem;
  }

  .direito {
    padding-inline: 1rem var(--spacing-margem);
  }

  .copo {
    grid-area: 1 / 1 / 3 / 2;
    width: 100%;
    height: calc(100% - 1rem);
    min-height: 0;
    align-self: start;
  }

  /* o nome sobe para a parede */
  .dupla {
    align-content: end;
    padding: 0 0 0.875rem;
    color: var(--color-papel);
  }

  .nome {
    align-self: end;
    font-size: min(7rem, 20svh);
  }

  .tampinhas svg {
    color: var(--color-amarelo);
  }

  .controles,
  .direito .controles {
    flex-direction: row;
    justify-content: flex-start;
    padding: 1rem 0 0.875rem;
  }

  .mais {
    order: -1;
    width: clamp(4.75rem, 17svh, 8rem);
    height: clamp(4.75rem, 17svh, 8rem);
  }

  .pedir {
    grid-column: 1 / -1;
    width: auto;
    margin-inline: calc(-1 * var(--spacing-margem)) -1rem;
    font-size: 2.25rem;
  }

  .direito .pedir {
    margin-inline: -1rem calc(-1 * var(--spacing-margem));
  }
}

@media (min-width: 40rem) and (min-aspect-ratio: 1/1) and (min-height: 44rem) {
  .prateleira {
    display: block;
    max-width: 30rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .placa {
    animation: none;
  }
}
</style>
