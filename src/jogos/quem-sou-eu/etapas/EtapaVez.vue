<script setup lang="ts">
import Bilhete from '../cena/Bilhete.vue'
import Escrita from '../cena/Escrita.vue'
import Gesto from '../cena/Gesto.vue'
import Rosto from '../cena/Rosto.vue'

defineProps<{
  quem: string
  /** Esperando a permissão do sensor. */
  preparando: boolean
}>()
defineEmits<{ pronto: [] }>()
</script>

<template>
  <section class="etapa">
    <div class="colunas">
      <div class="cena">
        <div class="cara">
          <Rosto :nome="quem" :grossura="6.5" pisca />
          <h1 tabindex="-1" class="nome">
            <Bilhete>
              <Escrita :texto="quem" :linhas="2" class="quem" />
              <Escrita texto="sua vez!" class="vez" />
            </Bilhete>
          </h1>
        </div>
      </div>

      <div class="gestos">
        <p class="gesto acertou">
          <Gesto para="chao" />
          <Escrita texto="Acertou" class="rotulo" :grossura="1.15" />
          Tela pro chão
        </p>
        <p class="gesto pulou">
          <Gesto para="teto" />
          <Escrita texto="Pula" class="rotulo" :grossura="1.15" />
          Tela pro teto
        </p>
      </div>
    </div>
    <button type="button" class="barra" :disabled="preparando" @click="$emit('pronto')"><Escrita texto="Estou pronto" :espalha="0.85" so-corpo /></button>
  </section>
</template>

<style scoped>
.colunas {
  display: grid;
  grid-template-rows: minmax(13rem, 1fr) auto;
  grid-template-columns: minmax(0, 1fr);
}

.cena {
  position: relative;
  container-type: size;
}

/* --u é uma unidade do desenho da cara: o bilhete acompanha a testa em qualquer tela */
.cara {
  --u: min(100cqw / 196, 100cqh / 278);
  position: absolute;
  left: 50%;
  bottom: 0;
  width: calc(240 * var(--u));
  margin-left: calc(-120 * var(--u));
}

.nome {
  position: absolute;
  top: calc(34 * var(--u));
  left: calc(33 * var(--u));
  width: calc(174 * var(--u));
  rotate: -2.5deg;
}

.nome :deep(.bilhete) {
  padding: calc(10 * var(--u)) calc(11 * var(--u)) calc(8 * var(--u));
}

.quem {
  font-size: calc(50 * var(--u));
}

.vez {
  margin-top: calc(6 * var(--u));
  font-size: calc(13 * var(--u));
}

.gestos {
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin-bottom: -8px;
}

.gesto {
  display: grid;
  align-content: center;
  justify-items: center;
  padding: 0.625rem 0.5rem 1.25rem;
  font-weight: 800;
  line-height: 1.2;
}

.gesto svg {
  height: min(10rem, 18svh);
}

.acertou {
  --folha: var(--color-lima);
  background: var(--color-lima);
}

.pulou {
  --folha: var(--color-papel);
  background: var(--color-papel);
}

.rotulo {
  width: 100%;
  margin: 0.375rem 0 0.25rem;
  font-size: 1.625rem;
}

@media (min-width: 30rem) and (min-aspect-ratio: 1/1) {
  .colunas {
    grid-template-rows: minmax(13rem, 1fr);
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }

  .gesto svg {
    height: min(16rem, 34svh);
  }
}
</style>
