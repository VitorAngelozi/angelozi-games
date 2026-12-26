<script setup lang="ts">
import { RouterLink } from 'vue-router'
import Carta from '../componentes/Carta.vue'
import { jogos } from '../jogos/catalogo'

/** Cartas ainda de costas, para a mesa não ficar vazia enquanto há poucos jogos. */
const emBreve = Math.max(0, 3 - jogos.length)
</script>

<template>
  <main class="mx-auto flex w-full max-w-5xl flex-col items-center px-5 pt-8 pb-12 sm:pt-12">
    <h1 class="w-full max-w-md sm:max-w-xl">
      <span class="sr-only">Angelozi Jogos</span>
      <!-- letreiro impresso no feltro, em arco como nas mesas de carteado -->
      <svg viewBox="0 0 400 126" class="block w-full" aria-hidden="true">
        <path id="arco" d="M14 112Q200 6 386 112" fill="none" />
        <path d="M8 74Q200 -34 392 74" fill="none" stroke="var(--color-giz)" stroke-width="2" />
        <path d="M28 123Q200 31 372 123" fill="none" stroke="var(--color-giz)" stroke-width="2" />
        <text class="font-titulo" font-size="45" fill="var(--color-giz)" text-anchor="middle">
          <textPath href="#arco" startOffset="50%">Angelozi Jogos</textPath>
        </text>
      </svg>
    </h1>

    <ul class="mt-6 flex w-full flex-wrap justify-center gap-x-6 gap-y-8 sm:mt-10 sm:gap-x-10">
      <li v-for="jogo in jogos" :key="jogo.id" class="flex w-full justify-center sm:w-auto">
        <RouterLink :to="`/${jogo.id}`" class="jogo w-60 rounded-2xl">
          <Carta aberta><component :is="jogo.carta" /></Carta>
          <span class="mt-4 block text-center text-lg leading-snug text-balance">
            <span class="sr-only">Jogar {{ jogo.nome }}. </span>{{ jogo.resumo }}
          </span>
        </RouterLink>
      </li>
      <li v-for="n in emBreve" :key="n" class="em-breve w-32 sm:w-60">
        <Carta :aberta="false" />
        <span class="mt-3 block text-center text-papel/75">Em breve</span>
      </li>
    </ul>
  </main>
</template>

<style scoped>
.jogo > .carta {
  rotate: -2deg;
  transition: transform 180ms ease-out;
}

.jogo:hover > .carta,
.jogo:focus-visible > .carta {
  transform: translateY(-10px);
}

.jogo:active > .carta {
  transform: translateY(-3px);
}

.em-breve > .carta {
  rotate: 3deg;
}

.em-breve:last-child > .carta {
  rotate: -4deg;
}
</style>
