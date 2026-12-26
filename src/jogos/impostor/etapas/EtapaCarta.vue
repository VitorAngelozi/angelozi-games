<script setup lang="ts">
import { computed, ref } from 'vue'
import Letreiro from '../../../componentes/Letreiro.vue'
import Olho from '../../../componentes/Olho.vue'
import { cartaDoJogador, type Rodada } from '../regras'

const { rodada, vez } = defineProps<{ rodada: Rodada; vez: number }>()
defineEmits<{ esconder: [] }>()

const aberto = ref(false)
const secreta = computed(() => cartaDoJogador(rodada, vez))
</script>

<template>
  <section class="etapa overflow-x-clip text-center">
    <div class="grid grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr] px-margem">
      <h1 tabindex="-1" class="nome"><Letreiro :texto="rodada.jogadores[vez]!" :estica="1" /></h1>
      <button
        type="button"
        class="espia"
        :disabled="aberto"
        :aria-label="aberto ? undefined : 'Virar a carta'"
        @click="aberto = true"
      >
        <Olho :aberto>
          <!--
            Mesmo desenho para todos: nada aqui pode denunciar o impostor de longe.
            Por isso a palavra, curta ou comprida, ocupa sempre o mesmo retângulo.
          -->
          <span class="segredo" data-carta-secreta>
            <span class="rotulo">{{ secreta.rotulo }}</span>
            <Letreiro class="palavra" :texto="secreta.principal" :aperto="0" :estica="Infinity" caixa-fixa />
            <span class="detalhes">
              <span v-for="linha in secreta.detalhes" :key="linha" class="block">{{ linha }}</span>
            </span>
          </span>
        </Olho>
      </button>
    </div>
    <div class="grid">
      <p v-if="!aberto" class="aviso">Só você pode olhar. Toque no olho.</p>
      <button v-else type="button" class="barra bg-amarelo! text-tinta! active:bg-papel!" @click="$emit('esconder')">
        Já vi, esconder
      </button>
    </div>
  </section>
</template>

<style scoped>
.etapa {
  /* em pé, o olho passa das bordas da tela */
  --olho: min(118vw, 60rem);
  /* o que sobra entre o nome e a barra, com folga para os cílios */
  --altura: min(0.9 * var(--olho), (87svh - 9.25rem) / 1.17);
  --palavra: min(0.74 * var(--olho), 1.5 * var(--altura), 100vw - 2 * var(--spacing-margem));
}

/* altura reservada: o olho fica no mesmo lugar para qualquer nome */
.nome {
  display: grid;
  align-content: center;
  height: 13svh;
  font-size: 12.5svh;
}

.espia {
  align-self: center;
  justify-self: center;
  width: var(--olho);
  height: var(--altura);
  /* centraliza mesmo sendo mais largo que a coluna */
  margin-inline: calc((100% - var(--olho)) / 2);
  border-radius: 50%;
}

.segredo {
  display: grid;
  grid-template-columns: var(--palavra);
  grid-template-rows: 1fr auto 1fr;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-weight: 700;
}

.rotulo {
  align-self: end;
  font-size: min(clamp(1.0625rem, 0.062 * var(--palavra), 2rem), 0.07 * var(--palavra));
}

.palavra {
  font-size: calc(0.27 * var(--palavra));
}

.detalhes {
  padding-top: 0.625rem;
  /* com a letra do aparelho aumentada, cresce só até onde ainda cabe no olho */
  font-size: min(clamp(0.9375rem, 0.047 * var(--palavra), 1.5rem), 0.057 * var(--palavra));
  font-stretch: 78%;
  line-height: 1.3;
}

/* mesma altura da barra que entra no lugar */
.aviso {
  display: grid;
  place-items: center;
  min-height: 5.5rem;
  padding: 0 var(--spacing-margem) env(safe-area-inset-bottom);
  font-size: 1.1875rem;
  font-weight: 700;
  line-height: 1.25;
  text-wrap: balance;
}

@media (max-height: 44rem) {
  .aviso {
    min-height: 4.5rem;
  }
}

@media (max-height: 30rem) {
  .etapa {
    --altura: calc((87svh - 7rem) / 1.12);
  }

  .palavra {
    font-size: calc(0.22 * var(--palavra));
  }

  .detalhes {
    padding-top: 0;
  }

  .aviso {
    min-height: 3.75rem;
  }
}
</style>
