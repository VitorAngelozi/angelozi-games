<script setup lang="ts">
import { computed } from 'vue'
import Letreiro from '../../../componentes/Letreiro.vue'
import Tampinha from '../cena/Tampinha.vue'
import { nomeDaDupla, type Dupla } from '../duplas'
import { outro, vencedor, type Jogo } from '../regras'

const { jogo, duplas } = defineProps<{ jogo: Jogo; duplas: readonly Dupla[] }>()
defineEmits<{ deNovo: []; entrar: []; duplas: [] }>()

// a tela sai antes de o placar zerar por completo: sem vencedor, mantém a esquerda
const ganhou = computed(() => vencedor(jogo) ?? 0)
const perdeu = computed(() => outro(ganhou.value))
const nome = (posicao: number) => nomeDaDupla(duplas[posicao]!, posicao)
const vitorias = computed(() => duplas[ganhou.value]!.vitorias + 1)
const proxima = computed(() => (duplas[2] ? nome(2) : null))

const BOLHAS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37 + 9) % 100}%`,
  width: `${0.5 + ((i * 7) % 5) * 0.22}rem`,
  animationDuration: `${4.5 + ((i * 3) % 7) * 0.6}s`,
  animationDelay: `${-((i * 13) % 11) * 0.7}s`,
}))
</script>

<template>
  <section class="etapa cheio">
    <span v-for="(bolha, i) in BOLHAS" :key="i" class="bolha" :style="bolha" aria-hidden="true" />
    <div class="corpo">
      <div>
        <p class="chamada">Vitória da dupla</p>
        <h1 tabindex="-1" class="nome"><Letreiro :texto="nome(ganhou)" :linhas="3" :altura="1.2" /></h1>
        <p class="tampinhas">
          <Tampinha v-for="n in Math.min(vitorias, 8)" :key="n" class="size-7" />
          <span>{{ vitorias === 1 ? '1 partida ganha' : `${vitorias} partidas ganhas` }}</span>
        </p>
      </div>

      <p class="placar">{{ jogo.pontos[ganhou] }} a {{ jogo.pontos[perdeu] }}</p>

      <div class="comanda">
        <p class="font-bold">Quem paga a próxima rodada</p>
        <p class="pagador"><Letreiro :texto="nome(perdeu)" :linhas="2" /></p>
      </div>
    </div>

    <div class="sticky bottom-0 grid grid-cols-[auto_minmax(0,1fr)]">
      <button type="button" class="barra secundaria" @click="proxima ? $emit('deNovo') : $emit('duplas')">
        {{ proxima ? 'Revanche' : 'Mudar duplas' }}
      </button>
      <button type="button" class="barra principal" @click="proxima ? $emit('entrar') : $emit('deNovo')">
        <template v-if="proxima">
          Próxima dupla
          <span class="entra">{{ proxima }}</span>
        </template>
        <template v-else>Jogar de novo</template>
      </button>
    </div>
  </section>
</template>

<style scoped>
/* a tela é o copo cheio: espuma em cima, cerveja até embaixo */
.cheio {
  position: relative;
  /* a espuma começa no alto da tela, por trás do topo */
  margin-top: calc(-2.75rem - max(0.25rem, env(safe-area-inset-top)));
  padding-top: max(0.25rem, env(safe-area-inset-top));
  isolation: isolate;
  overflow: clip;
  background: var(--color-cerveja);
}

.cheio::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  z-index: -1;
  height: calc(3.5rem + env(safe-area-inset-top));
  background: var(--color-espuma);
}

.cheio::after {
  content: '';
  position: absolute;
  inset: calc(3.5rem + env(safe-area-inset-top)) 0 auto;
  z-index: -1;
  height: 2.5rem;
  background: radial-gradient(circle at 50% 0, var(--color-espuma) 69%, transparent 71%) 0 0 / 3.5rem 1.75rem repeat-x;
}

.bolha {
  position: absolute;
  bottom: 0;
  z-index: -1;
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--color-espuma);
  opacity: 0.6;
  animation: subir linear infinite;
}

@keyframes subir {
  from {
    transform: translateY(2rem);
  }
  to {
    transform: translateY(-85svh);
  }
}

.corpo {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: space-between;
  gap: 1.25rem;
  padding: 6.25rem var(--spacing-margem) 1.5rem;
}

.nome {
  margin-top: 0.375rem;
  font-size: min(11rem, 25svh);
}

.tampinhas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
  margin-top: 0.875rem;
  font-weight: 800;
  color: var(--color-garrafa);
}

.tampinhas svg {
  color: var(--color-placa);
}

.placar {
  font-family: var(--font-placa);
  font-size: min(6rem, 15svh, 24vw);
  font-weight: 400;
  line-height: 1;
}

/* papel de comanda, picotado embaixo */
.comanda {
  padding: 0.875rem 1.125rem 1.75rem;
  background: var(--color-papel);
  mask: conic-gradient(from -45deg at 50% 100%, #000 90deg, transparent 0) 50% 100% / 1rem 100%;
}

.pagador {
  margin-top: 0.375rem;
  font-size: min(3.5rem, 9svh);
}

.secundaria {
  position: static;
  width: auto;
  background: var(--color-amarelo);
  color: var(--color-garrafa);
  font-size: 1.1875rem;
  font-stretch: 80%;
}

.principal {
  position: static;
  align-content: center;
  gap: 0.25rem;
  background: var(--color-placa);
  color: var(--color-papel);
}

.entra {
  overflow: hidden;
  font-size: 1.125rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* celular pequeno */
@media (max-height: 40rem) {
  .corpo {
    gap: 0.75rem;
    padding-block: 5.5rem 0.75rem;
  }

  .nome {
    font-size: 20svh;
  }

  .tampinhas {
    margin-top: 0.5rem;
  }
}

/* celular deitado e computador: a dupla de um lado, a conta do outro */
@media (min-width: 40rem) and (min-aspect-ratio: 1/1) {
  .corpo {
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    align-content: center;
    align-items: end;
    gap: 1rem 2.5rem;
  }

  .corpo > :first-child {
    grid-row: 1 / 3;
    align-self: center;
  }

  .nome {
    font-size: min(18rem, 34svh);
  }
}

@media (prefers-reduced-motion: reduce) {
  .bolha {
    display: none;
  }
}
</style>
