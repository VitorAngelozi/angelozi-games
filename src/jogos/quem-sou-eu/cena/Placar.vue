<script setup lang="ts">
import { computed } from 'vue'
import type { Colocacao } from '../regras'
import Escrita from './Escrita.vue'
import { tinta, useFolhas } from './folhas'
import Rosto from './Rosto.vue'

/** Uma tira de papel por jogador: quanto mais pontos, mais comprida. */
const { colocacoes } = defineProps<{ colocacoes: Colocacao[] }>()
const folhaDe = useFolhas()
const maior = computed(() => Math.max(1, ...colocacoes.map((c) => c.pontos)))
</script>

<template>
  <ol class="placar">
    <li v-for="c in colocacoes" :key="c.jogador" class="linha">
      <span class="lugar">{{ c.lugar }}º</span>
      <span class="tira" :style="{ '--folha': tinta(folhaDe(c.nome)), '--parte': c.pontos / maior }">
        <Rosto :nome="c.nome" :grossura="11" class="cara" :humor="c.lugar === 1 && c.pontos ? 'feliz' : 'pensa'" />
        <Escrita :texto="c.nome" :linhas="2" alinhar="esquerda" :espalha="0.8" so-corpo class="nome" />
        <Escrita :texto="String(c.pontos)" alinhar="direita" class="pontos" />
      </span>
    </li>
  </ol>
</template>

<style scoped>
.placar {
  display: grid;
  gap: 0.5rem;
  container-type: inline-size;
}

.linha {
  display: grid;
  grid-template-columns: 2.25rem minmax(0, 1fr);
  align-items: center;
}

.lugar {
  font-size: 1.25rem;
  font-weight: 900;
  font-stretch: 72%;
}

.tira {
  display: grid;
  grid-template-columns: 3rem minmax(0, 1fr) 2.5rem;
  align-items: center;
  gap: 0.625rem;
  width: calc(74% + 26% * var(--parte));
  height: 3.25rem;
  padding-inline: 0.5rem 0.875rem;
  background: var(--folha);
  clip-path: polygon(0 3%, 100% 0, 99% 30%, 100% 55%, 98.5% 78%, 99.5% 100%, 0.5% 98%);
}

.cara {
  width: 3.25rem;
  margin-bottom: -0.5rem;
}

.nome {
  font-size: 1.625rem;
}

.pontos {
  font-size: 2rem;
}

/* meia tela de um celular pequeno deitado: o espaço é do nome */
@container (width < 17rem) {
  .linha {
    grid-template-columns: 1.625rem minmax(0, 1fr);
  }

  .tira {
    grid-template-columns: 2rem minmax(0, 1fr) 1.75rem;
    gap: 0.375rem;
    width: calc(90% + 10% * var(--parte));
    padding-inline: 0.375rem 0.625rem;
  }

  .cara {
    width: 2.25rem;
  }

  .pontos {
    font-size: 1.5rem;
  }
}
</style>
