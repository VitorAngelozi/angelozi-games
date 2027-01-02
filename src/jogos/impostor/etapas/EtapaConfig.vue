<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import {
  MAX_JOGADORES,
  MIN_JOGADORES,
  MIN_PARA_DOIS_IMPOSTORES,
  MINUTOS,
  problemaNaConfig,
  type Config,
} from '../regras'
import { temas } from '../../../palavras'
import { TEMA_GERAL } from '../../../palavras/sorteio'
import Rosto from '../Rosto.vue'
import TituloImpostor from '../TituloImpostor.vue'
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
  { valor: TEMA_GERAL, nome: 'Geral: tudo misturado' },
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
    <div class="colunas">
      <h1 tabindex="-1" class="lg:sticky lg:top-8 lg:self-start">
        <span class="sr-only">Impostor</span>
        <TituloImpostor formato="faixa" class="lg:hidden" />
        <TituloImpostor formato="pilha" class="hidden max-h-[calc(100svh-12rem)] lg:block" />
      </h1>

      <div class="grid grid-cols-1 gap-10">
        <section aria-labelledby="titulo-jogadores">
          <div class="flex items-baseline justify-between">
            <h2 id="titulo-jogadores" class="titulo">Quem vai jogar</h2>
            <span class="titulo">{{ config.nomes.length }}</span>
          </div>
          <ol>
            <li v-for="(_, i) in config.nomes" :key="i" class="linha">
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
                class="tirar"
                :aria-label="`Tirar ${config.nomes[i]?.trim() || `Jogador ${i + 1}`}`"
                @click="config.nomes.splice(i, 1)"
              >
                <svg viewBox="0 0 16 16" class="size-4" aria-hidden="true">
                  <path d="M2 2 14 14M14 2 2 14" stroke="currentColor" stroke-width="3.5" />
                </svg>
              </button>
            </li>
          </ol>
          <button
            v-if="config.nomes.length < MAX_JOGADORES"
            type="button"
            class="min-h-14 w-full text-left text-2xl font-black [font-stretch:72%]"
            @click="adicionar"
          >
            <span class="mais">+</span> Adicionar jogador
          </button>
        </section>

        <Opcoes v-model="config.impostores" titulo="Impostores" jeito="lado" :opcoes="opcoesImpostores">
          <template #desenho="{ opcao }">
            <span class="mb-2 flex gap-1"><Rosto v-for="n in opcao.valor" :key="n" class="h-12" /></span>
          </template>
          <p v-if="!podeDois" class="mt-3">
            Para ter 2, junte pelo menos {{ MIN_PARA_DOIS_IMPOSTORES }} jogadores.
          </p>
        </Opcoes>

        <Opcoes v-model="config.ajuda" titulo="O impostor recebe" jeito="faixas" :opcoes="opcoesAjuda">
          <label
            v-if="config.impostores === 2 && config.ajuda !== 'parecida'"
            class="mt-3 flex min-h-12 items-center gap-3 font-bold"
          >
            <input v-model="config.seConhecem" type="checkbox" class="marcar" />
            Um impostor sabe quem é o outro
          </label>
        </Opcoes>

        <Opcoes v-model="config.tema" titulo="Tema" jeito="soltas" :opcoes="opcoesTema" />

        <Opcoes v-model="config.minutos" titulo="Cronômetro" jeito="lado" :opcoes="opcoesMinutos" />
      </div>
    </div>

    <div class="sticky bottom-0">
      <p v-if="tentou && problema" role="alert" class="bg-vermelho px-margem py-3 text-lg leading-snug font-bold">
        {{ problema }}
      </p>
      <button type="submit" class="barra">Dar as cartas</button>
    </div>
  </form>
</template>

<style scoped>
.colunas {
  /* no celular, a opção escolhida vai até a borda da tela */
  --sangria: var(--spacing-margem);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 2rem;
  padding: 0.5rem var(--spacing-margem) 2.5rem;
}

@media (min-width: 64rem) {
  .colunas {
    --sangria: 1.25rem;
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    gap: 5rem;
  }
}

.linha {
  display: flex;
  align-items: center;
  border-bottom: 3px solid var(--color-tinta);
}

.campo {
  min-width: 0;
  flex: 1;
  min-height: 3.25rem;
  font-size: 1.625rem;
  font-weight: 900;
  font-stretch: 72%;
  background: transparent;
}

.campo::placeholder {
  color: var(--color-tinta);
  font-weight: 500;
  opacity: 1;
}

.campo:focus {
  outline: none;
}

.linha:has(.campo:focus) {
  background: var(--color-papel);
  box-shadow: 0 0 0 0.5rem var(--color-papel);
}

/* o sinal da fonte some nesta largura */
.mais {
  font-size: 1.35em;
  font-stretch: 150%;
}

.tirar {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  margin-right: -0.75rem;
}

.marcar {
  appearance: none;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 1.75rem;
  height: 1.75rem;
  border: 3px solid var(--color-tinta);
}

.marcar:checked {
  background: var(--color-tinta);
}

.marcar:checked::before {
  content: '';
  width: 1rem;
  height: 1rem;
  background: var(--color-amarelo);
  clip-path: polygon(0 52%, 16% 34%, 38% 56%, 82% 8%, 100% 24%, 40% 92%);
}
</style>
