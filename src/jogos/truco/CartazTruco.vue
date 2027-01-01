<script setup lang="ts">
import Copo from './cena/Copo.vue'
import LetreiroTruco from './cena/LetreiroTruco.vue'
import Zap from './cena/Zap.vue'
</script>

<template>
  <span class="cena">
    <Zap class="zap" />
    <Copo :pontos="12" sem-numero class="copo" />
    <LetreiroTruco class="nome" />
  </span>
</template>

<style scoped>
.cena {
  position: relative;
  display: block;
  aspect-ratio: 360 / 404;
  color: var(--color-amarelo);
}

.copo {
  position: absolute;
  top: 13%;
  left: 6%;
  width: 50%;
}

.zap {
  position: absolute;
  top: 9%;
  right: 9%;
  width: 40%;
  rotate: 11deg;
}

.nome {
  position: absolute;
  inset: auto 0 2%;
  rotate: -4deg;
}
</style>
