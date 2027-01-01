<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import LetreiroTruco from '../cena/LetreiroTruco.vue'
import Tampinha from '../cena/Tampinha.vue'
import { MAX_DUPLAS, nomeDaDupla, problemaNasDuplas, type Dupla } from '../duplas'

const { duplas, emJogo, pontos } = defineProps<{
  duplas: Dupla[]
  /** Tem partida em andamento: só estão corrigindo os nomes. */
  emJogo: boolean
  pontos: [number, number]
}>()
const emit = defineEmits<{ abrir: []; adicionar: []; tirar: [posicao: number]; zerar: [] }>()

const lista = useTemplateRef('lista')
const tentou = ref(false)
const confirmandoZerar = ref(false)
const problema = computed(() => problemaNasDuplas(duplas))

async function adicionar() {
  emit('adicionar')
  await nextTick()
  lista.value?.querySelector<HTMLInputElement>('li:last-child input')?.focus()
}

/** O nome que a dupla terá se o campo ficar em branco. */
const sugestao = (dupla: Dupla, i: number) => nomeDaDupla({ ...dupla, nome: '' }, i)

function aoTeclarEnter(evento: KeyboardEvent) {
  const campos = [...lista.value!.querySelectorAll('input')]
  const proximo = campos[campos.indexOf(evento.target as HTMLInputElement) + 1]
  if (proximo) proximo.focus()
  else (evento.target as HTMLInputElement).blur()
}

function zerar() {
  confirmandoZerar.value = false
  emit('zerar')
}

function abrir() {
  tentou.value = true
  if (!problema.value) emit('abrir')
}
</script>

<template>
  <form class="etapa" novalidate @submit.prevent="abrir">
    <div class="corpo">
      <h1 tabindex="-1" class="text-placa">
        <span class="sr-only">Truco</span>
        <LetreiroTruco class="max-w-96 -rotate-2" />
      </h1>
      <p class="text-lg/snug font-bold text-balance">
        Anote as duplas que vão pra mesa. Nome e pessoas são opcionais.
      </p>

      <ol ref="lista" class="comandas">
        <li v-for="(dupla, i) in duplas" :key="dupla.id" class="comanda">
          <div class="flex min-h-11 items-center gap-3">
            <h2 class="mr-auto text-lg font-extrabold">{{ i < 2 ? 'Na mesa' : i === 2 ? 'Próxima' : 'Esperando' }}</h2>
            <span v-if="dupla.vitorias" class="flex items-center gap-1.5 font-extrabold">
              <Tampinha class="size-5 text-placa" />{{ dupla.vitorias }}<span class="sr-only"> {{ dupla.vitorias === 1 ? 'partida ganha' : 'partidas ganhas' }}</span>
            </span>
            <span v-if="emJogo && i < 2" class="font-extrabold tabular-nums">{{ pontos[i as 0 | 1] }} {{ pontos[i as 0 | 1] === 1 ? 'ponto' : 'pontos' }}</span>
            <button
              v-if="i >= 2"
              type="button"
              class="-mr-2 grid size-11 place-items-center"
              :aria-label="`Tirar ${nomeDaDupla(dupla, i)}`"
              @click="$emit('tirar', i)"
            >
              <svg viewBox="0 0 16 16" class="size-4" aria-hidden="true">
                <path d="M2 2 14 14M14 2 2 14" stroke="currentColor" stroke-width="3" />
              </svg>
            </button>
          </div>
          <input
            v-model="dupla.nome"
            type="text"
            class="campo nome"
            :placeholder="sugestao(dupla, i)"
            :aria-label="`Nome da dupla ${i + 1}`"
            maxlength="18"
            autocomplete="off"
            autocapitalize="words"
            enterkeyhint="next"
            @keydown.enter.prevent="aoTeclarEnter"
          />
          <div class="grid grid-cols-2 gap-x-4">
            <input
              v-for="n in [0, 1] as const"
              :key="n"
              v-model="dupla.pessoas[n]"
              type="text"
              class="campo"
              :placeholder="`Pessoa ${n + 1}`"
              :aria-label="`Pessoa ${n + 1} da dupla ${i + 1}`"
              maxlength="12"
              autocomplete="off"
              autocapitalize="words"
              :enterkeyhint="i === duplas.length - 1 && n === 1 ? 'done' : 'next'"
              @keydown.enter.prevent="aoTeclarEnter"
            />
          </div>
        </li>
      </ol>

      <div>
        <button v-if="duplas.length < MAX_DUPLAS" type="button" class="adicionar" @click="adicionar">+ Adicionar dupla</button>
        <p class="mt-3 font-bold text-balance">
          Com mais de duas, quem ganha fica na mesa e quem perde vai pro fim da fila.
        </p>
      </div>
      <p class="font-bold">Truco paulista: partida de 12 pontos.</p>
    </div>

    <div class="rodape">
      <p v-if="tentou && problema" role="alert" class="aviso">{{ problema }}</p>
      <template v-if="confirmandoZerar">
        <button type="button" class="barra zerar" @click="confirmandoZerar = false">Não</button>
        <button type="button" class="barra abrir" @click="zerar">Zerar pontos e vitórias</button>
      </template>
      <template v-else>
        <button v-if="emJogo" type="button" class="barra zerar" @click="confirmandoZerar = true">Zerar</button>
        <button type="submit" class="barra abrir" :class="{ 'col-span-full': !emJogo }">
          {{ emJogo ? 'Voltar pra mesa' : 'Abrir a mesa' }}
        </button>
      </template>
    </div>
  </form>
</template>

<style scoped>
.corpo {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 1.25rem;
  padding: 0.75rem var(--spacing-margem) 2rem;
}

.comandas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
  gap: 1.125rem;
}

/* comanda de garçom: papel pautado de vermelho e picotado embaixo */
.comanda {
  padding: 0.375rem 1.125rem 2rem;
  background: var(--color-papel);
  border-top: 0.5rem solid var(--color-placa);
  mask: conic-gradient(from -45deg at 50% 100%, #000 90deg, transparent 0) 50% 100% / 1rem 100%;
}

.campo {
  width: 100%;
  min-width: 0;
  min-height: 3rem;
  font-size: 1.1875rem;
  font-weight: 700;
  background: transparent;
  border-bottom: 2px solid var(--color-placa);
  border-radius: 0;
}

.campo.nome {
  font-size: 1.75rem;
  font-weight: 900;
}

.campo::placeholder {
  color: color-mix(in srgb, var(--color-garrafa) 68%, var(--color-papel));
  opacity: 1;
}

.campo:focus {
  outline: none;
  border-bottom-width: 4px;
  border-bottom-color: var(--color-azulejo);
}

.adicionar {
  width: 100%;
  min-height: 3.5rem;
  font-size: 1.3125rem;
  font-weight: 900;
  border: 3px dashed currentColor;
}

.rodape {
  position: sticky;
  bottom: 0;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
}

.rodape .barra {
  position: static;
}

.aviso {
  grid-column: 1 / -1;
  padding: 0.75rem var(--spacing-margem);
  font-weight: 800;
  color: var(--color-papel);
  background: var(--color-garrafa);
}

.abrir {
  background: var(--color-placa);
  font-family: var(--font-placa);
  font-weight: 400;
}

.zerar {
  width: auto;
  background: var(--color-garrafa);
  font-size: 1.25rem;
}
</style>
