<script setup lang="ts" generic="T extends string | number">
import { useId } from 'vue'

interface Opcao {
  valor: T
  nome: string
  explica?: string
  travada?: boolean
}

/**
 * - faixas: uma por linha, com explicação
 * - lado: todas lado a lado, em partes iguais
 * - soltas: correndo como as atrações de um cartaz
 */
defineProps<{ titulo: string; jeito: 'faixas' | 'lado' | 'soltas'; opcoes: readonly Opcao[] }>()
defineSlots<{ default?(): unknown; desenho?(props: { opcao: Opcao }): unknown }>()
const escolha = defineModel<T>({ required: true })
const grupo = useId()
</script>

<template>
  <fieldset class="min-w-0">
    <legend class="titulo">{{ titulo }}</legend>
    <div class="opcoes" :class="jeito">
      <label v-for="opcao in opcoes" :key="opcao.valor" class="opcao">
        <input
          v-model="escolha"
          type="radio"
          class="sr-only"
          :name="grupo"
          :value="opcao.valor"
          :disabled="opcao.travada"
        />
        <slot name="desenho" :opcao />
        <span class="nome">{{ opcao.nome }}</span>
        <span v-if="opcao.explica" class="block leading-snug">{{ opcao.explica }}</span>
      </label>
    </div>
    <slot />
  </fieldset>
</template>

<style scoped>
.opcao {
  position: relative;
  display: grid;
  align-content: center;
  min-height: 3rem;
}

.nome {
  font-size: 1.5rem;
  font-weight: 900;
  font-stretch: 72%;
  line-height: 1.1;
}

/* a escolhida fica impressa em negativo, de borda a borda */
.opcao:has(:checked) {
  background: var(--color-tinta);
  color: var(--color-amarelo);
}

@media (hover: hover) {
  .opcao:not(:has(:checked, :disabled)):hover > .nome {
    text-decoration: underline;
    text-decoration-thickness: 0.12em;
  }
}

.opcao:has(:disabled) {
  cursor: not-allowed;
  opacity: 0.45;
}

.opcao:has(:focus-visible) {
  outline: 4px solid currentColor;
  outline-offset: -8px;
}

.faixas,
.lado {
  margin-inline: calc(-1 * var(--sangria));
}

.faixas .opcao {
  padding: 0.75rem var(--sangria);
}

.lado {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
}

.lado .opcao {
  justify-items: center;
  padding: 0.75rem 0.25rem;
  text-align: center;
}

.soltas {
  display: flex;
  flex-wrap: wrap;
  margin-inline: -0.625rem;
}

.soltas .opcao {
  padding: 0.25rem 0.625rem;
}
</style>
