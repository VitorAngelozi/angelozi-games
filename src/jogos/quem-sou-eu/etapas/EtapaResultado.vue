<script setup lang="ts">
import { computed } from 'vue'
import Bilhete from '../cena/Bilhete.vue'
import Escrita from '../cena/Escrita.vue'
import { folhaDaPalavra, tinta, useFolhas } from '../cena/folhas'
import PapelDaPalavra from '../cena/PapelDaPalavra.vue'
import Placar from '../cena/Placar.vue'
import Rosto from '../cena/Rosto.vue'
import { acertos, type Colocacao, type Resposta } from '../regras'

const { respostas } = defineProps<{
  quem: string
  proximo: string
  respostas: Resposta[]
  colocacoes: Colocacao[]
}>()
defineEmits<{ corrigir: [posicao: number]; proximo: [] }>()

const folhaDe = useFolhas()
const total = computed(() => acertos(respostas))
</script>

<template>
  <section class="etapa">
    <div class="parede">
      <div class="abre" :style="{ '--folha': tinta(folhaDe(quem)) }">
        <Rosto :nome="quem" :humor="total ? 'feliz' : 'susto'" class="cara" />
        <h1 tabindex="-1">
          <span class="sr-only">{{ quem }} acertou {{ total }}</span>
          <span aria-hidden="true" class="frase">
            <Escrita :texto="quem" alinhar="esquerda" :espalha="0.9" class="nome" />
            <span class="conta">
              <Escrita texto="acertou" alinhar="esquerda" :grossura="1.2" class="verbo" />
              <Bilhete cor="papel" class="total"><Escrita :texto="String(total)" :grossura="1.15" /></Bilhete>
            </span>
          </span>
        </h1>
      </div>

      <div v-if="respostas.length" class="papeis">
        <ol>
          <li v-for="(r, i) in respostas" :key="i">
            <PapelDaPalavra :palavra="r.palavra" :resultado="r.resultado" :cor="folhaDaPalavra(i)" @click="$emit('corrigir', i)" />
          </li>
        </ol>
        <p class="mt-5 font-bold">O celular errou? Toque no papel e troque.</p>
      </div>

      <section class="placar">
        <h2><Escrita texto="Placar" alinhar="esquerda" :grossura="1.25" class="text-[2.25rem]" /></h2>
        <Placar :colocacoes />
      </section>
    </div>
    <button type="button" class="barra" @click="$emit('proximo')"><Escrita :texto="`Vez de ${proximo}`" :espalha="0.85" so-corpo /></button>
  </section>
</template>

<style scoped>
.parede {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 1.75rem;
  padding: 0.25rem var(--spacing-margem) 2.5rem;
}

.abre {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 6fr);
  align-items: center;
  gap: 0.75rem;
}

.cara {
  width: 100%;
}

.frase {
  display: grid;
  gap: 0.5rem;
}

.nome {
  font-size: 3.5rem;
}

.conta {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.8fr);
  align-items: center;
  gap: 0.75rem;
}

.verbo {
  font-size: 1.75rem;
}

.total {
  padding: 0.75rem 0.5rem;
  font-size: 4.25rem;
  rotate: 3deg;
}

.papeis ol {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(8.25rem, 1fr));
  gap: 0.875rem 0.75rem;
}

.placar h2 {
  margin-bottom: 0.75rem;
}

@media (min-width: 30rem) and (min-aspect-ratio: 1/1) {
  .parede {
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    gap: 1.5rem 3rem;
  }

  .papeis ol {
    grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
  }

  .papeis {
    grid-area: 1 / 2 / 3 / 3;
  }

  .placar {
    grid-area: 2 / 1;
  }
}
</style>
