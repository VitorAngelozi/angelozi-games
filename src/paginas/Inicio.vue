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

    <ul class="cartazes">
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
      <li class="em-breve bg-rosa">
        <Letreiro texto="Em breve" />
      </li>
    </ul>
  </main>
</template>

<style scoped>
.muro {
  /* a altura que sobra para a arte de cada cartaz; ela é quase quadrada, então manda na largura */
  --arte: calc((100svh - 13rem) / 2 - 5.5rem);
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
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-auto-rows: auto;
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
  align-self: center;
  box-sizing: content-box;
  width: clamp(6.75rem, 0.89 * var(--arte), 54vw);
  padding: 1rem 0 1rem var(--spacing-margem);
}

.resumo {
  display: grid;
  align-content: end;
  gap: 0.5rem;
  padding: 1rem var(--spacing-margem) 1.125rem 1rem;
  font-size: clamp(1rem, 4.6vw, 1.5rem);
  font-weight: 700;
  line-height: 1.2;
}

/* um cartaz para cada lado */
.cartazes > li:nth-child(even) .jogo {
  grid-template-columns: minmax(0, 1fr) auto;
}

.cartazes > li:nth-child(even) .arte {
  order: 1;
  padding-inline: 0 var(--spacing-margem);
}

.cartazes > li:nth-child(even) .resumo {
  padding-inline: var(--spacing-margem) 1rem;
}

.jogo .barra {
  position: static;
  order: 2;
  grid-column: 1 / -1;
  min-height: 4rem;
  padding-block: 0.75rem;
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

.em-breve {
  display: grid;
  align-items: center;
  padding: 0.75rem var(--spacing-margem) max(0.75rem, env(safe-area-inset-bottom));
  font-size: 2.5rem;
}

/* deitado ou no computador, os cartazes ficam lado a lado no muro */
@media (min-width: 40rem) and (min-aspect-ratio: 1/1) {
  .muro {
    --arte: calc(100svh - 20rem);
  }

  .marca {
    font-size: min(5.5rem, 17svh);
  }

  .cartazes {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: 1fr;
  }

  .arte {
    width: clamp(8rem, 0.89 * var(--arte), 27vw);
  }

  .resumo {
    font-size: clamp(1.0625rem, 1.9vw, 1.75rem);
  }

  .em-breve {
    grid-column: 1 / -1;
  }
}
</style>
