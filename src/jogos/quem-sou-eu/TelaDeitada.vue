<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { giroParaLer } from './inclinacao'

/**
 * Tela cheia sempre deitada e de pé para quem olha, mesmo com a rotação do
 * celular travada. Dentro dela, 100cqw é o lado comprido e 100cqh o curto.
 */
const { lado } = defineProps<{ lado: 'direito' | 'esquerdo' }>()

const angulo = ref(0)
const emPe = ref(false)

function medir() {
  angulo.value = screen.orientation?.angle ?? 0
  emPe.value = innerHeight > innerWidth
}

const giro = computed(() => {
  const certo = giroParaLer(lado, angulo.value)
  // computador ou navegador que não informa o ângulo: só importa caber deitado
  return emPe.value === (certo % 180 === 90) ? certo : emPe.value ? 90 : 0
})

onMounted(() => {
  medir()
  window.addEventListener('resize', medir)
  screen.orientation?.addEventListener('change', medir)
})
onUnmounted(() => {
  window.removeEventListener('resize', medir)
  screen.orientation?.removeEventListener('change', medir)
})
</script>

<template>
  <div class="tela" :class="{ girada: giro % 180 === 90 }" :style="{ rotate: `${giro}deg` }"><slot /></div>
</template>

<style scoped>
.tela {
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 10;
  width: 100dvw;
  height: 100dvh;
  overflow: hidden;
  container-type: size;
  translate: -50% -50%;
  user-select: none;
  -webkit-user-select: none;
}

.girada {
  width: 100dvh;
  height: 100dvw;
}
</style>
