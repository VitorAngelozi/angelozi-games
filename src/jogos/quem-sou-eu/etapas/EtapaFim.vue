<script setup lang="ts">
import { computed } from 'vue'
import Bilhete from '../cena/Bilhete.vue'
import Escrita from '../cena/Escrita.vue'
import { tinta, useFolhas } from '../cena/folhas'
import PapeisCaindo from '../cena/PapeisCaindo.vue'
import Placar from '../cena/Placar.vue'
import Rosto from '../cena/Rosto.vue'
import type { Colocacao } from '../regras'

const { colocacoes } = defineProps<{ colocacoes: Colocacao[] }>()
defineEmits<{ deNovo: []; mudar: [] }>()

const folhaDe = useFolhas()
const vencedores = computed(() => colocacoes.filter((c) => c.lugar === 1))
const nomes = computed(() => new Intl.ListFormat('pt-BR').format(vencedores.value.map((c) => c.nome)))
</script>

<template>
  <section class="etapa relative">
    <PapeisCaindo />
    <div class="colunas">
      <div class="festa">
        <p><Escrita :texto="vencedores.length > 1 ? 'Tá na cara\nque empatou' : 'Tá na cara\nquem ganhou'" :grossura="1.2" class="frase" /></p>
        <h1 tabindex="-1">
          <span class="sr-only">{{ nomes }}</span>
          <span aria-hidden="true" class="podio" :style="{ '--quantos': Math.min(vencedores.length, vencedores.length === 4 ? 2 : 3) }">
            <span v-for="(c, i) in vencedores" :key="c.jogador" class="campeao" :style="{ '--folha': tinta(folhaDe(c.nome)), '--i': i }">
              <Rosto :nome="c.nome" humor="feliz" :grossura="vencedores.length > 1 ? 9 : 7" />
              <Bilhete class="nome"><Escrita :texto="c.nome" :linhas="2" /></Bilhete>
            </span>
          </span>
        </h1>
      </div>
      <Placar :colocacoes class="self-center" />
    </div>
    <div class="acoes">
      <button type="button" class="barra mudar" @click="$emit('mudar')">Mudar jogadores</button>
      <button type="button" class="barra" @click="$emit('deNovo')"><Escrita texto="Jogar de novo" :espalha="0.85" so-corpo /></button>
    </div>
  </section>
</template>

<style scoped>
.colunas {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 1.5rem;
  padding: 0.5rem var(--spacing-margem) 2.5rem;
}

.frase {
  font-size: 5.5rem;
}

.podio {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.25rem;
  margin-top: 0.75rem;
}

.campeao {
  --l: min((100vw - 2 * var(--spacing-margem)) / var(--quantos) - 0.5rem, 50svh, 26rem);
  position: relative;
  display: block;
  width: var(--l);
}

.nome {
  position: absolute;
  top: 19%;
  left: 9%;
  width: 82%;
  padding: 5% 5% 4.5%;
  font-size: calc(var(--l) * 0.24);
  rotate: -2.5deg;
}

.acoes {
  position: sticky;
  bottom: 0;
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
}

.acoes .barra {
  position: static;
}

.acoes .barra.mudar {
  padding-inline: var(--spacing-margem) 0.5rem;
  font-size: 1.0625rem;
  font-stretch: 80%;
  line-height: 1.15;
  background: var(--color-papel);
  color: var(--color-caneta);
}

@media (min-width: 30rem) and (min-aspect-ratio: 1/1) {
  .colunas {
    grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
    gap: 3rem;
  }

  .campeao {
    --l: min((50vw - 2 * var(--spacing-margem)) / var(--quantos) - 0.5rem, 52svh);
  }

  .acoes .barra.mudar {
    font-size: 1.25rem;
  }
}

@media (min-aspect-ratio: 1/1) and (max-height: 30rem) {
  .frase {
    font-size: 3.5rem;
  }

  .campeao {
    --l: min((50vw - 2 * var(--spacing-margem)) / var(--quantos) - 0.5rem, 49svh);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .campeao {
    animation: pular 900ms cubic-bezier(0.3, 0, 0.5, 1) calc(var(--i) * 130ms) 3;
    transform-origin: 50% 100%;
  }
}

@keyframes pular {
  0%,
  60%,
  100% {
    transform: none;
  }
  12% {
    transform: scale(1.06, 0.92);
  }
  34% {
    transform: translateY(-7%) scale(0.97, 1.04);
  }
  48% {
    transform: scale(1.04, 0.95);
  }
}
</style>
