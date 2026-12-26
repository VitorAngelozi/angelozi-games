<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import { encaixar, type Linha } from './encaixe'

/**
 * Texto de cartaz: enche a largura que tiver. O tamanho da letra no CSS é o
 * total de altura que o texto pode usar, somando as linhas.
 */
const {
  texto,
  linhas: maximoDeLinhas = 1,
  aperto = 1.1,
  estica = 1.35,
  altura = 1,
  molde,
  caixaFixa = false,
} = defineProps<{
  texto: string
  /** Máximo de linhas. O texto só quebra se a letra ficar maior assim. */
  linhas?: number
  /**
   * Quanto a letra pode sair do que a fonte faz para encher a linha. Aperto
   * acima de 1 guarda folga: a letra fica mais baixa, com o miolo mais aberto.
   */
  aperto?: number
  estica?: number
  /** Até quanto a letra pode crescer só na altura, se sobrar espaço. */
  altura?: number
  /** Texto que dá as medidas, para a letra não dançar quando o texto muda. */
  molde?: string
  /** Mesma altura para qualquer texto, com ou sem acento e perna de letra. */
  caixaFixa?: boolean
}>()

const ACIMA_FIXO = 0.92
const ABAIXO_FIXO = 0.2

const caixa = useTemplateRef('caixa')
const prontas = ref<Linha[]>([])

function encaixarTexto() {
  if (!caixa.value) return
  const largura = caixa.value.clientWidth
  const corpo = parseFloat(getComputedStyle(caixa.value).fontSize)
  if (!largura || !corpo) return
  prontas.value = encaixar(texto, { largura, corpo, aperto, estica, altura, molde }, maximoDeLinhas)
}

const ENTRELINHA = 0.07

function estilo(linha: Linha, ultima: boolean) {
  const acima = caixaFixa ? ACIMA_FIXO : linha.acima
  const abaixo = caixaFixa ? ABAIXO_FIXO : linha.abaixo
  return {
    fontSize: `${linha.corpo}px`,
    fontStretch: `${linha.largura}%`,
    height: `${acima + abaixo}em`,
    // põe a linha de base exatamente a `acima` do topo da caixa
    lineHeight: `${2 * acima - linha.desvio}em`,
    transform: `scale(${linha.escala}, ${linha.altura})`,
    // a escala não muda o espaço reservado; as margens devolvem a diferença
    marginRight: `${linha.natural * (linha.escala - 1)}px`,
    marginBottom: `${(acima + abaixo) * (linha.altura - 1) + (ultima ? 0 : ENTRELINHA)}em`,
  }
}

let observador: ResizeObserver | undefined

onMounted(() => {
  encaixarTexto()
  observador = new ResizeObserver(encaixarTexto)
  observador.observe(caixa.value!)
  // a altura disponível também muda ao girar o celular
  window.addEventListener('resize', encaixarTexto)
  document.fonts.addEventListener('loadingdone', encaixarTexto)
})
onUnmounted(() => {
  observador?.disconnect()
  window.removeEventListener('resize', encaixarTexto)
  document.fonts.removeEventListener('loadingdone', encaixarTexto)
})
watch(() => texto, () => nextTick(encaixarTexto))
</script>

<template>
  <span ref="caixa" class="letreiro" :class="{ medido: prontas.length }">
    <template v-if="prontas.length">
      <template v-for="(linha, i) in prontas" :key="i"
        >{{ i ? ' ' : '' }}<span class="linha" :style="estilo(linha, i === prontas.length - 1)">{{ linha.texto }}</span></template
      >
    </template>
    <template v-else>{{ texto }}</template>
  </span>
</template>

<style scoped>
.letreiro {
  display: block;
  /* a largura vem de fora: o texto nunca empurra a coluna em que está */
  contain: inline-size;
  font-weight: 900;
}

.medido {
  line-height: 0;
}

.linha {
  display: inline-block;
  vertical-align: top;
  /* a área do texto é maior que a tinta e cobriria os botões vizinhos */
  pointer-events: none;
  white-space: pre;
  word-spacing: 0.06em;
  font-variant-numeric: tabular-nums;
  transform-origin: 0 0;
}
</style>
