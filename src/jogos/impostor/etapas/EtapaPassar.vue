<script setup lang="ts">
import Letreiro from '../../../componentes/Letreiro.vue'
import Olhinhos from '../Olhinhos.vue'
import type { Rodada } from '../regras'

const { rodada, vez } = defineProps<{ rodada: Rodada; vez: number }>()
defineEmits<{ pronto: [] }>()
</script>

<template>
  <section class="etapa">
    <div class="grid grid-cols-[minmax(0,1fr)] content-center gap-[clamp(0.75rem,3.5svh,2rem)] px-margem py-4">
      <p class="chamada">Passe o celular para</p>
      <h1 tabindex="-1" class="text-[62svh] deitado:baixo:text-[46svh]">
        <Letreiro :texto="rodada.jogadores[vez]!" :linhas="3" :altura="1.5" />
      </h1>
      <div class="grid gap-3 deitado:grid-cols-[auto_minmax(0,1fr)] deitado:items-center deitado:gap-6">
        <p class="text-xl font-bold">
          {{ vez + 1 }} de {{ rodada.jogadores.length }}<template v-if="rodada.tema"> · Tema: {{ rodada.tema }}</template>
        </p>
        <Olhinhos :total="rodada.jogadores.length" :abertos="vez" />
      </div>
    </div>
    <button type="button" class="barra" @click="$emit('pronto')">Sou eu</button>
  </section>
</template>
