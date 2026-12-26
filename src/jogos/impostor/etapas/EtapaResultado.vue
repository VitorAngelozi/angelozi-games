<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import Carta from '../../../componentes/Carta.vue'
import CartaImpostor from '../CartaImpostor.vue'
import type { Rodada } from '../regras'

const { rodada } = defineProps<{ rodada: Rodada }>()
defineEmits<{ deNovo: []; mudar: [] }>()

const nomes = computed(() => rodada.impostores.map((i) => rodada.jogadores[i]!))

const aberta = ref(false)
onMounted(() => requestAnimationFrame(() => (aberta.value = true)))
</script>

<template>
  <section class="etapa text-center">
    <div class="grid content-center justify-items-center gap-7">
      <div class="flex justify-center gap-4" aria-hidden="true">
        <Carta
          v-for="nome in nomes"
          :key="nome"
          :aberta
          :class="nomes.length === 1 ? 'w-44' : 'w-36'"
        >
          <CartaImpostor />
        </Carta>
      </div>
      <div>
        <p class="text-xl text-papel/85">
          {{ nomes.length === 1 ? 'O impostor era' : 'Os impostores eram' }}
        </p>
        <h1 tabindex="-1" class="mt-1 text-5xl wrap-anywhere text-giz">{{ nomes.join(' e ') }}</h1>
      </div>
      <dl class="grid w-full max-w-sm gap-3 rounded-2xl bg-papel px-5 py-4 text-tinta">
        <div>
          <dt class="text-tinta-fraca">A palavra era</dt>
          <dd class="font-titulo text-3xl leading-tight">{{ rodada.palavra }}</dd>
        </div>
        <div v-if="rodada.ajuda !== 'nada'" class="border-t border-tinta/20 pt-3">
          <dt class="text-tinta-fraca">
            {{ nomes.length === 1 ? 'O impostor recebeu' : 'Os impostores receberam' }}
          </dt>
          <dd class="text-xl font-bold">
            {{ rodada.ajuda === 'parecida' ? rodada.parecida : `Dica: ${rodada.dica}` }}
          </dd>
        </div>
      </dl>
    </div>
    <div class="grid gap-3">
      <button type="button" class="botao" @click="$emit('deNovo')">Jogar de novo</button>
      <button type="button" class="botao botao-claro" @click="$emit('mudar')">Mudar configuração</button>
    </div>
  </section>
</template>
