<script setup lang="ts">
import { onMounted, onUnmounted, shallowRef, useTemplateRef, watch } from 'vue'
import Letreiro from '../../../componentes/Letreiro.vue'
import { sabeEscrever } from './alfabeto'
import { escrever, type Escrito, type Papel } from './escrita'

/**
 * Texto escrito à mão, com a caneta do jogo, enchendo a largura que tiver.
 * Como no Letreiro, o tamanho da letra no CSS é a altura que o texto todo pode usar.
 */
const props = defineProps<{ texto: string } & Partial<Omit<Papel, 'largura' | 'altura'>>>()

const caixa = useTemplateRef('caixa')
const escrito = shallowRef<Escrito | null>(null)

function encher() {
  if (!caixa.value) return
  const largura = caixa.value.clientWidth
  const altura = parseFloat(getComputedStyle(caixa.value).fontSize)
  // menor que isto é caixa ainda sem medida
  if (!(largura > 4 && altura > 2)) return
  const { texto, ...papel } = props
  const pedido = Object.fromEntries(Object.entries(papel).filter(([, v]) => v !== undefined))
  escrito.value = escrever(texto, { ...pedido, largura, altura })
}

let observador: ResizeObserver | undefined
onMounted(() => {
  encher()
  if (!caixa.value) return
  observador = new ResizeObserver(encher)
  observador.observe(caixa.value)
  window.addEventListener('resize', encher)
})
onUnmounted(() => {
  observador?.disconnect()
  window.removeEventListener('resize', encher)
})
watch(() => ({ ...props }), encher, { flush: 'post' })
</script>

<template>
  <!-- um nome com sinal que a caneta não conhece sai na letra do site -->
  <Letreiro v-if="!sabeEscrever(texto)" :texto :linhas />
  <span v-else ref="caixa" class="escrita">
    <span class="sr-only">{{ texto }}</span>
    <svg
      v-if="escrito"
      :viewBox="`0 0 ${escrito.largura} ${escrito.altura}`"
      :style="{ height: `${escrito.altura}px` }"
      aria-hidden="true"
    >
      <path :d="escrito.tinta" />
    </svg>
  </span>
</template>

<style scoped>
.escrita {
  position: relative;
  display: block;
  line-height: 0;
  contain: inline-size;
}

svg {
  display: block;
  width: 100%;
  overflow: visible;
  fill: currentColor;
  pointer-events: none;
}
</style>
