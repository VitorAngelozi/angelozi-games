<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import { temas } from '../../../palavras'
import { TEMA_GERAL } from '../../../palavras/sorteio'
import { caraEscolhida, passarCara, trocarCara } from '../cena/caras'
import { virar } from '../cena/descolar'
import Escrita from '../cena/Escrita.vue'
import { folhaDoJogador, tinta } from '../cena/folhas'
import Rosto from '../cena/Rosto.vue'
import Testa from '../cena/Testa.vue'
import {
  MAX_JOGADORES,
  MIN_JOGADORES,
  nomesDosJogadores,
  problemaNaConfig,
  SEGUNDOS,
  type Config,
} from '../regras'

const { config } = defineProps<{ config: Config }>()
const emit = defineEmits<{ comecar: [] }>()

const campos = useTemplateRef('campos')
const tentou = ref(false)
const problema = computed(() => problemaNaConfig(config))
const jogadores = computed(() => nomesDosJogadores(config.nomes))

/** Linha que estava sem nome e está ganhando um: a cara já escolhida fica nela. */
const batizando = ref(-1)
const semNome = (i: number) => `Jogador ${i + 1}`
const sementeDaLinha = (i: number) =>
  caraEscolhida(jogadores.value[i]!) ?? (batizando.value === i ? caraEscolhida(semNome(i)) : undefined)

function batizar() {
  const nome = jogadores.value[batizando.value]
  if (nome) passarCara(semNome(batizando.value), nome)
  batizando.value = -1
}

function trocar(i: number, toque: MouseEvent) {
  trocarCara(jogadores.value[i]!)
  const [cara, seta] = (toque.currentTarget as Element).children
  virar(cara!, seta!)
}

const opcoesTema = [
  { valor: TEMA_GERAL, nome: 'Tudo misturado' },
  ...temas.map((tema) => ({ valor: tema.id, nome: tema.nome })),
]

async function adicionar() {
  if (config.nomes.length >= MAX_JOGADORES) return
  config.nomes.push('')
  await nextTick()
  campos.value?.at(-1)?.focus()
}

function aoTeclarEnter(i: number) {
  if (i + 1 < config.nomes.length) campos.value?.[i + 1]?.focus()
  else adicionar()
}

function comecar() {
  tentou.value = true
  batizar()
  if (!problema.value) emit('comecar')
}
</script>

<template>
  <form class="etapa" novalidate @submit.prevent="comecar">
    <div class="colunas">
      <h1 tabindex="-1" class="titulo-do-jogo">
        <span class="sr-only">Quem Sou Eu</span>
        <span class="em-pe"><Testa formato="faixa" /></span>
        <span class="deitada"><Testa formato="cartaz" /></span>
      </h1>

      <div class="opcoes">
        <section aria-labelledby="titulo-jogadores">
          <h2 id="titulo-jogadores" class="sr-only">Quem vai jogar</h2>
          <ol>
            <li v-for="(_, i) in config.nomes" :key="i" class="linha" :style="{ '--folha': tinta(folhaDoJogador(i)) }">
              <!-- a cara muda enquanto o nome é escrito -->
              <button type="button" class="trocar" :aria-label="`Trocar a cara de ${jogadores[i]}`" @click="trocar(i, $event)">
                <Rosto :nome="jogadores[i]!" :semente="sementeDaLinha(i)" :grossura="10.5" class="cara" />
                <svg viewBox="0 0 24 24" class="seta" aria-hidden="true">
                  <path d="M18.500 8C15 3.500 8.500 4 6 8.500C3.500 13.500 6.500 19 12 19C16 19 18.500 16.500 19 13.500M19.500 3L19 8.800L13.500 8.300" />
                </svg>
              </button>
              <input
                ref="campos"
                v-model="config.nomes[i]"
                type="text"
                class="campo"
                :placeholder="semNome(i)"
                :aria-label="`Nome do jogador ${i + 1}`"
                maxlength="16"
                autocomplete="off"
                autocapitalize="words"
                :enterkeyhint="i + 1 < config.nomes.length ? 'next' : 'done'"
                @focus="batizando = config.nomes[i] ? -1 : i"
                @change="batizar"
                @keydown.enter.prevent="aoTeclarEnter(i)"
              />
              <button
                v-if="config.nomes.length > MIN_JOGADORES"
                type="button"
                class="tirar"
                :aria-label="`Tirar ${jogadores[i]}`"
                @click="config.nomes.splice(i, 1)"
              >
                <svg viewBox="0 0 24 24" class="size-5" aria-hidden="true"><path d="M4 4.500C9 9 15 15 20.500 20M20 4C15 9 9 15 4 20.500" /></svg>
              </button>
            </li>
          </ol>
          <button v-if="config.nomes.length < MAX_JOGADORES" type="button" class="mais" @click="adicionar">
            <svg viewBox="0 0 24 24" class="size-6" aria-hidden="true"><path d="M12 3C12.300 9 11.800 15 12 21M3 12.300C9 11.800 15 12.200 21 11.800" /></svg>
            Adicionar jogador
          </button>
        </section>

        <fieldset>
          <legend><Escrita texto="Tempo" alinhar="esquerda" :grossura="1.25" class="legenda" /></legend>
          <div class="tempos">
            <label v-for="(s, i) in SEGUNDOS" :key="s" class="bloco" :style="{ '--folhas': 3 + i * 3 }">
              <input v-model="config.segundos" type="radio" name="segundos" :value="s" class="sr-only" />
              <span class="capa"><Escrita :texto="String(s)" class="text-[2.75rem]" /><span>segundos</span></span>
              <span class="lombada" aria-hidden="true" />
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend><Escrita texto="Tema" alinhar="esquerda" :grossura="1.25" class="legenda" /></legend>
          <div class="temas">
            <label v-for="o in opcoesTema" :key="o.valor" class="tema">
              <input v-model="config.tema" type="radio" name="tema" :value="o.valor" class="sr-only" />
              <span>{{ o.nome }}</span>
            </label>
          </div>
        </fieldset>
      </div>
    </div>

    <div class="sticky bottom-0 z-1">
      <p v-if="tentou && problema" role="alert" class="erro">{{ problema }}</p>
      <button type="submit" class="barra"><Escrita texto="Começar" :espalha="0.85" so-corpo /></button>
    </div>
  </form>
</template>

<style scoped>
.colunas {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  padding: 0 var(--spacing-margem) 2.5rem;
}

.titulo-do-jogo {
  max-width: 30rem;
  width: 100%;
  margin-inline: auto;
}

.em-pe {
  display: block;
}

.deitada {
  display: none;
}

.opcoes {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2.25rem;
}

.linha {
  display: flex;
  align-items: center;
  height: 4rem;
  background: var(--folha);
  clip-path: polygon(0 2px, 42% 0, 100% 3px, 99.4% 100%, 50% calc(100% - 2px), 0.4% 100%);
}

.linha + .linha {
  margin-top: 0.375rem;
}

.trocar {
  position: relative;
  flex-shrink: 0;
  width: 4.75rem;
  height: 100%;
}

.cara {
  width: 3.75rem;
  margin: -0.125rem 0 0 0.125rem;
}

.seta {
  position: absolute;
  right: 0;
  bottom: 0.3125rem;
  width: 1.5rem;
  padding: 0.125rem;
  fill: none;
  stroke: var(--color-caneta);
  stroke-width: 3.4;
  stroke-linecap: round;
  stroke-linejoin: round;
  background: var(--color-papel);
  border-radius: 48% 52% 55% 45%;
}

.campo {
  flex: 1;
  min-width: 0;
  height: 100%;
  margin-left: 0.5rem;
  font-size: clamp(1.25rem, 6.4vw, 1.625rem);
  font-weight: 900;
  font-stretch: 72%;
  background: transparent;
}

.campo::placeholder {
  color: var(--color-caneta);
  font-weight: 500;
  opacity: 1;
}

.campo:focus {
  outline: none;
}

.linha:has(.campo:focus) {
  background: var(--color-papel);
}

.tirar {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 3rem;
  height: 100%;
}

.trocar:focus-visible,
.tirar:focus-visible {
  outline-offset: -6px;
}

.tirar path,
.mais path {
  fill: none;
  stroke: currentColor;
  stroke-width: 3.6;
  stroke-linecap: round;
}

.mais {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  min-height: 3.5rem;
  margin-top: 0.375rem;
  padding-left: 1.5rem;
  font-size: 1.5rem;
  font-weight: 900;
  font-stretch: 72%;
  text-align: left;
}

.legenda {
  margin-bottom: 0.75rem;
  font-size: 2rem;
}

fieldset {
  min-width: 0;
}

legend {
  width: 100%;
}

/* mais tempo, bloco mais grosso */
.tempos {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: end;
  gap: 0.75rem;
}

.bloco {
  --capa: var(--color-papel);
  display: block;
}

.capa {
  display: grid;
  gap: 0.25rem;
  padding: 0.875rem 0.5rem 0.625rem;
  font-weight: 800;
  text-align: center;
  background: var(--capa);
}

.lombada {
  display: block;
  height: calc(var(--folhas) * 4px);
  background: repeating-linear-gradient(var(--color-caneta) 0 2px, var(--capa) 2px 4px);
}

.bloco:has(:checked) {
  --capa: var(--color-lima);
}

.bloco:has(:focus-visible),
.tema:has(:focus-visible) {
  outline: 4px solid currentColor;
  outline-offset: 2px;
}

.temas {
  display: flex;
  flex-wrap: wrap;
  margin-inline: -0.625rem;
}

.tema {
  display: grid;
  align-items: center;
  min-height: 3rem;
  padding: 0 0.625rem;
  font-size: 1.5rem;
  font-weight: 900;
  font-stretch: 72%;
  line-height: 1.1;
}

@media (hover: hover) {
  .tema:not(:has(:checked)):hover,
  .mais:hover {
    text-decoration: underline;
    text-decoration-thickness: 0.12em;
  }
}

/* marca-texto */
.tema:has(:checked) {
  background: var(--color-lima);
  clip-path: polygon(1% 12%, 50% 7%, 99% 10%, 100% 52%, 98% 90%, 55% 94%, 0 90%, 1.5% 50%);
}

.erro {
  padding: 0.75rem var(--spacing-margem) 1rem;
  margin-bottom: -0.5rem;
  font-size: 1.125rem;
  font-weight: 800;
  line-height: 1.3;
  background: var(--color-papel);
}

@media (min-width: 30rem) and (min-aspect-ratio: 1/1) {
  .colunas {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: 3rem;
  }

  .titulo-do-jogo {
    position: sticky;
    top: 1rem;
    align-self: start;
    max-width: calc((100svh - 9rem) * 0.89);
  }

  .em-pe {
    display: none;
  }

  .deitada {
    display: block;
  }
}
</style>
