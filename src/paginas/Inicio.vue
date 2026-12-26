<script setup lang="ts">
import { RouterLink } from 'vue-router'
import Letreiro from '../componentes/Letreiro.vue'
import { useCorDaTela, type Cor } from '../componentes/useCorDaTela'
import { jogos } from '../jogos/catalogo'

/** Papéis à espera dos próximos jogos, para o muro não ficar vazio enquanto há poucos. */
const papeisLivres: Cor[] = ['rosa', 'verde']
const emBreve = papeisLivres.slice(0, Math.max(0, 3 - jogos.length))

useCorDaTela('amarelo')
</script>

<template>
  <main class="muro">
    <h1 class="marca"><Letreiro texto="Angelozi Jogos" /></h1>

    <ul class="cartazes">
      <li v-for="jogo in jogos" :key="jogo.id" class="grid" :style="{ background: `var(--color-${jogo.cor})` }">
        <RouterLink :to="`/${jogo.id}`" class="jogo">
          <span class="arte"><component :is="jogo.cartaz" /></span>
          <span class="resumo">
            <span class="block">{{ jogo.resumo }}</span>
            <span class="block">{{ jogo.jogadores }}</span>
          </span>
          <span class="barra">Jogar<span class="sr-only"> {{ jogo.nome }}</span></span>
        </RouterLink>
      </li>
      <li v-for="cor in emBreve" :key="cor" class="em-breve" :style="{ background: `var(--color-${cor})` }">
        <Letreiro texto="Em breve" />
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
  padding: max(1.125rem, env(safe-area-inset-top)) var(--spacing-margem) 1rem;
  font-size: min(5.5rem, 24svh);
}

.cartazes {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: 1fr;
}

.cartazes > li:first-child {
  grid-column: 1 / -1;
}

.jogo {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto 1fr auto;
}

.jogo:focus-visible {
  outline-color: var(--color-papel);
  outline-offset: -6px;
}

.arte {
  display: block;
  padding: 1.25rem var(--spacing-margem) 0;
}

.resumo {
  align-self: center;
  padding: 1rem var(--spacing-margem);
  font-size: clamp(0.9375rem, 4.8vw, 1.5rem);
  font-weight: 700;
  line-height: 1.2;
  text-wrap: balance;
}

.jogo .barra {
  position: static;
}

/* celular baixo: tudo encolhe um pouco para o cartaz inteiro, com a barra, caber na tela */
@media (max-height: 47rem) {
  .marca {
    padding-block: max(0.75rem, env(safe-area-inset-top)) 0.625rem;
    font-size: 10svh;
  }

  .arte {
    width: min(100%, 0.918 * (100svh - 15rem) + 2 * var(--spacing-margem));
    padding-top: 1rem;
  }

  .resumo {
    padding-block: 0.625rem;
  }

  .jogo .barra {
    min-height: 4rem;
  }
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
  padding: 0.875rem var(--spacing-margem);
  font-size: 4rem;
}

@media (min-width: 40rem) {
  .arte {
    /* a altura da arte acompanha a largura: cabe entre a marca e a barra */
    width: min(100%, 0.89 * (100svh - 21rem) + var(--spacing-margem));
  }
}

/* deitado ou no computador, os cartazes ficam lado a lado no muro */
@media (min-width: 40rem) and (min-aspect-ratio: 1/1), (min-width: 64rem) {
  .cartazes {
    grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
    grid-auto-rows: 1fr;
  }

  .cartazes > li:first-child {
    grid-area: 1 / 1 / span 2 / 2;
  }

  .jogo {
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-rows: 1fr auto;
  }

  .arte {
    align-self: center;
    width: min(38vw, 0.89 * (100svh - 17rem) + var(--spacing-margem));
    padding-block: 1.75rem;
    padding-right: 0;
  }

  .resumo {
    align-self: end;
    padding-block: 1.75rem;
    font-size: clamp(1.1875rem, 2vw, 1.75rem);
  }

  .jogo .barra {
    grid-column: 1 / -1;
  }

  .em-breve {
    font-size: 40svh;
  }
}

@media (min-width: 40rem) and (max-height: 30rem) {
  .marca {
    padding-block: 0.75rem 0.625rem;
    font-size: 17svh;
  }

  .arte {
    width: calc(100svh - 11.5rem);
    padding-block: 1rem;
  }

  .resumo {
    padding-block: 1rem;
  }
}
</style>
