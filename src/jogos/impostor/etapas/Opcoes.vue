<script setup lang="ts" generic="T extends string | number">
import { useId } from 'vue'

defineProps<{
  titulo: string
  opcoes: readonly { valor: T; nome: string; explica?: string; travada?: boolean; larga?: boolean }[]
  colunas?: string
}>()
const escolha = defineModel<T>({ required: true })
const grupo = useId()
</script>

<template>
  <fieldset class="min-w-0">
    <legend class="mb-3 font-titulo text-2xl">{{ titulo }}</legend>
    <div class="grid gap-2.5" :class="colunas">
      <label
        v-for="opcao in opcoes"
        :key="opcao.valor"
        class="opcao"
        :class="{ curta: !opcao.explica, 'col-span-full': opcao.larga }"
      >
        <input
          v-model="escolha"
          type="radio"
          class="sr-only"
          :name="grupo"
          :value="opcao.valor"
          :disabled="opcao.travada"
        />
        <span class="font-bold">{{ opcao.nome }}</span>
        <span v-if="opcao.explica" class="block text-[0.95rem] leading-snug opacity-80">{{ opcao.explica }}</span>
      </label>
    </div>
    <slot />
  </fieldset>
</template>

<style scoped>
/* opção escolhida = carta virada para cima; as outras ficam marcadas no feltro */
.opcao {
  display: grid;
  align-content: center;
  min-height: 3rem;
  padding: 0.625rem 0.875rem;
  border-radius: 0.75rem;
  cursor: pointer;
  box-shadow: inset 0 0 0 1.5px rgb(249 248 243 / 0.4);
}

/* sem explicação: só o nome, centralizado, cabendo até 4 lado a lado */
.opcao.curta {
  padding-inline: 0.375rem;
  text-align: center;
}

.opcao:has(:checked) {
  background: var(--color-papel);
  color: var(--color-tinta);
  box-shadow: 0 3px 0 rgb(5 25 28 / 0.4);
}

.opcao:has(:disabled) {
  cursor: not-allowed;
  color: rgb(249 248 243 / 0.55);
  box-shadow: inset 0 0 0 1.5px rgb(249 248 243 / 0.2);
}

.opcao:has(:focus-visible) {
  outline: 3px solid var(--color-giz);
  outline-offset: 3px;
}
</style>
