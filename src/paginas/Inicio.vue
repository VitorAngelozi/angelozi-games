<script setup lang="ts">
import { RouterLink } from 'vue-router'
import Letreiro from '../componentes/Letreiro.vue'
import { useCorDaTela } from '../componentes/useCorDaTela'
import { jogos } from '../jogos/catalogo'

useCorDaTela('amarelo')
</script>

<template>
  <main class="muro">
    <h1 class="marca"><Letreiro texto="Angelozi Jogos" /></h1>

    <ul class="cartazes" :style="{ '--jogos': jogos.length }">
      <li v-for="jogo in jogos" :key="jogo.id" class="grid" :style="{ background: `var(--color-${jogo.cor})`, color: jogo.letra && `var(--color-${jogo.letra})` }">
        <RouterLink :to="`/${jogo.id}`" class="jogo">
          <span class="arte"><component :is="jogo.cartaz" /></span>
          <span class="resumo">
            <span class="block">{{ jogo.resumo }}</span>
            <span class="block">{{ jogo.jogadores }}</span>
          </span>
          <span class="barra">Jogar<span class="sr-only"> {{ jogo.nome }}</span></span>
        </RouterLink>
      </li>
    </ul>
  </main>
</template>

<style scoped>
.muro {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto 1fr;
}

.marca {
  padding: max(1rem, env(safe-area-inset-top)) var(--spacing-margem) 0.875rem;
  font-size: min(5rem, 11svh);
}

/* uma faixa por jogo, para todos aparecerem sem rolar */
.cartazes {
  /* a altura que sobra para a arte; ela é quase quadrada, então manda na largura */
  --arte: calc((100svh - 7.5rem) / var(--jogos) - 1.75rem);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-auto-rows: 1fr;
}

.jogo {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  grid-template-rows: 1fr auto;
}

.jogo:focus-visible {
  outline-color: var(--color-papel);
  outline-offset: -6px;
}

.arte {
  display: block;
  grid-row: 1 / 3;
  align-self: center;
  box-sizing: content-box;
  width: clamp(7rem, 0.89 * var(--arte), 50vw);
  padding: 0.875rem 0 0.875rem var(--spacing-margem);
}

.resumo {
  display: grid;
  align-content: center;
  gap: 0.375rem;
  padding: 0.75rem var(--spacing-margem) 0.75rem 1.25rem;
  font-size: clamp(1rem, 4.6vw, 1.5rem);
  font-weight: 700;
  line-height: 1.2;
}

.jogo .barra {
  position: static;
  width: auto;
  min-height: 3.5rem;
  margin-left: 1.25rem;
  padding-block: 0.625rem;
}

/* um cartaz para cada lado */
.cartazes > li:nth-child(even) .jogo {
  grid-template-columns: minmax(0, 1fr) auto;
}

.cartazes > li:nth-child(even) .arte {
  grid-area: 1 / 2 / 3 / 3;
  padding-inline: 0 var(--spacing-margem);
}

.cartazes > li:nth-child(even) .resumo {
  padding-inline: var(--spacing-margem) 1.25rem;
}

.cartazes > li:nth-child(even) .barra {
  grid-area: 2 / 1;
  margin-inline: 0 1.25rem;
}

@media (hover: hover) {
  .jogo:hover {
    --olhar: -13px;
  }
}

.jogo:active .barra {
  background: var(--color-papel);
  color: var(--color-tinta);
}

/* deitado ou no computador, os cartazes ficam lado a lado no muro */
@media (min-width: 40rem) and (min-aspect-ratio: 1/1) {
  .marca {
    font-size: min(5.5rem, 17svh);
  }

  .cartazes {
    --arte: calc(100svh - 21rem);
    grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
  }

  .cartazes > li .jogo,
  .cartazes > li:nth-child(even) .jogo {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: 1fr auto auto;
  }

  .cartazes > li .arte,
  .cartazes > li:nth-child(even) .arte {
    grid-area: auto;
    width: clamp(7.5rem, 0.89 * var(--arte), 100% - 2 * var(--spacing-margem));
    padding: 1.25rem var(--spacing-margem) 0;
  }

  .cartazes > li .resumo,
  .cartazes > li:nth-child(even) .resumo {
    padding: 0.875rem var(--spacing-margem);
    font-size: clamp(1rem, 1.5vw, 1.5rem);
  }

  .cartazes > li .barra,
  .cartazes > li:nth-child(even) .barra {
    grid-area: auto;
    margin: 0;
  }
}
</style>
