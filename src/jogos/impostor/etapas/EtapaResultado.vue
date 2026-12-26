<script setup lang="ts">
import { computed } from 'vue'
import Letreiro from '../../../componentes/Letreiro.vue'
import Cabeca from '../Cabeca.vue'
import type { Rodada } from '../regras'

const { rodada } = defineProps<{ rodada: Rodada }>()
defineEmits<{ deNovo: []; mudar: [] }>()

const nomes = computed(() => rodada.impostores.map((i) => rodada.jogadores[i]!))
</script>

<template>
  <section class="etapa">
    <div class="grid grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr] deitado:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] deitado:grid-rows-1">
      <div class="grid grid-cols-[minmax(0,1fr)] content-center gap-4 px-margem py-4 baixo:gap-3 baixo:py-2">
        <p class="chamada">{{ nomes.length === 1 ? 'O impostor era' : 'Os impostores eram' }}</p>
        <h1 tabindex="-1" class="text-[34svh] baixo:text-[22svh] deitado:text-[56svh]">
          <Letreiro :texto="nomes.join(' e ')" :linhas="4" :altura="1.25" />
        </h1>
      </div>

      <!-- as cabeças saem de trás da faixa branca, que é do mesmo papel -->
      <div class="grid grid-cols-[minmax(0,1fr)] grid-rows-[1fr_auto]">
        <div class="cabecas">
          <div class="absolute inset-x-margem bottom-0 flex h-full max-h-[70vw] justify-center gap-2">
            <Cabeca v-for="nome in nomes" :key="nome" class="h-full min-w-0 flex-[0_1_auto]" />
          </div>
        </div>
        <!-- sobe 1px para não abrir uma fresta entre as cabeças e a faixa -->
        <dl class="relative -mt-px grid grid-cols-[minmax(0,1fr)] gap-3 bg-papel px-margem pt-1 pb-4">
          <div>
            <dt class="font-bold">A palavra era</dt>
            <dd class="mt-1 text-[min(5.5rem,14svh)]"><Letreiro :texto="rodada.palavra" /></dd>
          </div>
          <div v-if="rodada.ajuda !== 'nada'">
            <dt class="font-bold">{{ nomes.length === 1 ? 'O impostor recebeu' : 'Os impostores receberam' }}</dt>
            <dd class="text-2xl leading-tight font-black text-balance baixo:text-xl">
              {{ rodada.ajuda === 'parecida' ? rodada.parecida : `Dica: ${rodada.dica}` }}
            </dd>
          </div>
        </dl>
      </div>
    </div>

    <div class="sticky bottom-0 grid grid-cols-[minmax(min-content,1fr)_auto] deitado:grid-cols-2">
      <button type="button" class="barra mudar" @click="$emit('mudar')">Mudar configuração</button>
      <button type="button" class="barra px-5!" @click="$emit('deNovo')">Jogar de novo</button>
    </div>
  </section>
</template>

<style scoped>
/* ocupam a altura que sobrar */
.cabecas {
  position: relative;
  min-height: 5.5rem;
}

.mudar {
  padding-right: 0.5rem;
  /* a cor da tela para onde ele leva */
  background: var(--color-amarelo);
  color: var(--color-tinta);
  font-size: clamp(1.0625rem, 5vw, 1.375rem);
  line-height: 1.1;
  text-align: left;
}

.mudar:active {
  background: var(--color-tinta);
  color: var(--color-papel);
}
</style>
