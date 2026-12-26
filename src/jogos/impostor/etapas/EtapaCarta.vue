<script setup lang="ts">
import { computed, ref } from 'vue'
import Carta from '../../../componentes/Carta.vue'
import { cartaDoJogador, type Rodada } from '../regras'

const { rodada, vez } = defineProps<{ rodada: Rodada; vez: number }>()
defineEmits<{ esconder: [] }>()

const aberta = ref(false)
const secreta = computed(() => cartaDoJogador(rodada, vez))

/** A maior palavra precisa caber na largura da carta sem quebrar no meio. */
const tamanho = computed(() => {
  const maior = Math.max(...secreta.value.principal.split(/[\s-]/).map((p) => p.length))
  return `${Math.min(16, 128 / maior)}cqw`
})
</script>

<template>
  <section class="etapa text-center">
    <div class="grid content-center justify-items-center gap-6">
      <h1 tabindex="-1" class="text-3xl wrap-anywhere">{{ rodada.jogadores[vez] }}</h1>
      <button
        type="button"
        class="w-[min(19rem,calc((100dvh-17rem)*5/7))] min-w-48 rounded-3xl"
        :disabled="aberta"
        :aria-label="aberta ? undefined : 'Virar a carta'"
        @click="aberta = true"
      >
        <Carta :aberta>
          <!-- mesmo desenho para todos: nada aqui pode denunciar o impostor de longe -->
          <span class="grid size-full grid-rows-[1fr_auto_1fr] p-[9cqw]" data-carta-secreta>
            <span class="self-end pb-[5cqw] text-[6.4cqw] text-tinta-fraca">{{ secreta.rotulo }}</span>
            <span class="font-titulo leading-[1.08]" :style="{ fontSize: tamanho }">{{ secreta.principal }}</span>
            <span class="pt-[6cqw] text-[5.8cqw] leading-snug">
              <span v-for="linha in secreta.detalhes" :key="linha" class="block">{{ linha }}</span>
            </span>
          </span>
        </Carta>
      </button>
      <p class="min-h-7 text-papel/85">{{ aberta ? '' : 'Só você pode olhar. Toque na carta para virar.' }}</p>
    </div>
    <button type="button" class="botao" :class="{ invisible: !aberta }" @click="$emit('esconder')">
      Já vi, esconder
    </button>
  </section>
</template>
