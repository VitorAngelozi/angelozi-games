<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import {
  MAX_JOGADORES,
  MIN_JOGADORES,
  MIN_PARA_DOIS_IMPOSTORES,
  MINUTOS,
  problemaNaConfig,
  TEMA_GERAL,
  type Config,
} from '../regras'
import { temas } from '../temas'
import Opcoes from './Opcoes.vue'

const { config } = defineProps<{ config: Config }>()
const emit = defineEmits<{ comecar: [] }>()

const campos = useTemplateRef('campos')
const tentou = ref(false)

const problema = computed(() => problemaNaConfig(config))
const podeDois = computed(() => config.nomes.length >= MIN_PARA_DOIS_IMPOSTORES)

watch(podeDois, (pode) => {
  if (!pode) config.impostores = 1
})

const opcoesImpostores = computed(() => [
  { valor: 1 as const, nome: '1 impostor' },
  { valor: 2 as const, nome: '2 impostores', travada: !podeDois.value },
])

const opcoesAjuda = [
  { valor: 'nada', nome: 'Nada', explica: 'Sabe que é o impostor e tem que se virar.' },
  { valor: 'dica', nome: 'Uma dica', explica: 'Sabe que é o impostor e recebe uma pista da palavra.' },
  {
    valor: 'parecida',
    nome: 'Uma palavra parecida',
    explica: 'Não sabe que é o impostor. Vai descobrir na conversa.',
  },
] as const

const opcoesTema = [
  { valor: TEMA_GERAL, nome: 'Geral: tudo misturado', larga: true },
  ...temas.map((tema) => ({ valor: tema.id, nome: tema.nome })),
]

const opcoesMinutos = MINUTOS.map((m) => ({ valor: m, nome: m === 0 ? 'Sem' : `${m} min` }))

function focarCampo(i: number) {
  campos.value?.[i]?.focus()
}

async function adicionar() {
  if (config.nomes.length >= MAX_JOGADORES) return
  config.nomes.push('')
  await nextTick()
  focarCampo(config.nomes.length - 1)
}

function aoTeclarEnter(i: number) {
  if (i + 1 < config.nomes.length) focarCampo(i + 1)
  else adicionar()
}

function comecar() {
  tentou.value = true
  if (!problema.value) emit('comecar')
}
</script>

<template>
  <form class="etapa" novalidate @submit.prevent="comecar">
    <div class="grid grid-cols-1 content-start gap-9 pt-4">
      <h1 tabindex="-1" class="text-5xl text-giz">Impostor</h1>

      <!-- bloco de anotar pontos -->
      <section class="rounded-2xl bg-papel px-5 pt-4 pb-3 text-tinta shadow-lg" aria-labelledby="titulo-jogadores">
        <div class="flex items-baseline justify-between">
          <h2 id="titulo-jogadores" class="text-2xl">Quem vai jogar</h2>
          <span class="font-bold tabular-nums">{{ config.nomes.length }}</span>
        </div>
        <ol class="mt-1">
          <li v-for="(_, i) in config.nomes" :key="i" class="linha">
            <span class="w-6 shrink-0 text-right font-bold text-vermelho tabular-nums" aria-hidden="true">{{ i + 1 }}</span>
            <input
              ref="campos"
              v-model="config.nomes[i]"
              type="text"
              class="campo"
              :placeholder="`Jogador ${i + 1}`"
              :aria-label="`Nome do jogador ${i + 1}`"
              maxlength="16"
              autocomplete="off"
              autocapitalize="words"
              :enterkeyhint="i + 1 < config.nomes.length ? 'next' : 'done'"
              @keydown.enter.prevent="aoTeclarEnter(i)"
            />
            <button
              v-if="config.nomes.length > MIN_JOGADORES"
              type="button"
              class="size-11 shrink-0 rounded-full text-xl text-tinta-fraca hover:text-vermelho"
              :aria-label="`Tirar ${config.nomes[i]?.trim() || `Jogador ${i + 1}`}`"
              @click="config.nomes.splice(i, 1)"
            >
              ×
            </button>
          </li>
        </ol>
        <button
          v-if="config.nomes.length < MAX_JOGADORES"
          type="button"
          class="min-h-12 w-full rounded text-left font-bold text-vermelho"
          @click="adicionar"
        >
          + Adicionar jogador
        </button>
      </section>

      <Opcoes v-model="config.impostores" titulo="Impostores" :opcoes="opcoesImpostores" colunas="grid-cols-2">
        <p v-if="!podeDois" class="mt-2.5 text-papel/80">
          Para ter 2, junte pelo menos {{ MIN_PARA_DOIS_IMPOSTORES }} jogadores.
        </p>
      </Opcoes>

      <Opcoes v-model="config.ajuda" titulo="O impostor recebe" :opcoes="opcoesAjuda">
        <label
          v-if="config.impostores === 2 && config.ajuda !== 'parecida'"
          class="mt-3 flex min-h-11 cursor-pointer items-center gap-3"
        >
          <input v-model="config.seConhecem" type="checkbox" class="size-6 shrink-0 accent-vermelho" />
          Um impostor sabe quem é o outro
        </label>
      </Opcoes>

      <Opcoes v-model="config.tema" titulo="Tema" :opcoes="opcoesTema" colunas="grid-cols-2" />

      <Opcoes v-model="config.minutos" titulo="Cronômetro" :opcoes="opcoesMinutos" colunas="grid-cols-4" />
    </div>

    <div class="sticky bottom-0 -mx-5 -mb-6 bg-mesa-funda px-5 pt-4 pb-6 shadow-[0_-1px_0_rgb(249_248_243/0.15)]">
      <p v-if="tentou && problema" role="alert" class="mb-3 font-bold text-giz">{{ problema }}</p>
      <button type="submit" class="botao">Dar as cartas</button>
    </div>
  </form>
</template>

<style scoped>
.linha {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 3rem;
  border-bottom: 1px solid rgb(23 37 77 / 0.18);
}

.campo {
  min-width: 0;
  flex: 1;
  min-height: 2.75rem;
  font-size: 1.125rem;
  background: transparent;
}

.campo::placeholder {
  color: var(--color-tinta-fraca);
  opacity: 1;
}

.campo:focus {
  outline: none;
}

.linha:has(.campo:focus) {
  border-bottom-color: var(--color-vermelho);
  box-shadow: 0 1px 0 var(--color-vermelho);
}

.linha button:focus-visible,
section > button:focus-visible {
  outline-color: var(--color-vermelho);
}
</style>
