<script setup lang="ts">
import '@fontsource/shrikhand/latin-400.css'
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useCorDaTela, type Cor } from '../../componentes/useCorDaTela'
import { useFolgaDeToque } from '../../componentes/useFolgaDeToque'
import { useTelaAcesa } from '../../componentes/useTelaAcesa'
import { nomesNaMesa } from './duplas'
import TelaDuplas from './etapas/TelaDuplas.vue'
import TelaMesa from './etapas/TelaMesa.vue'
import TelaPedido from './etapas/TelaPedido.vue'
import TelaVitoria from './etapas/TelaVitoria.vue'
import { falaDoPonto, GRITOS } from './falas'
import {
  aceitar,
  aumentar,
  correr,
  correrDaMaoDeOnze,
  ganharMao,
  outro,
  pedir,
  tirarPonto,
  vencedor,
  type Jogo,
  type Lado,
} from './regras'
import { usePlacar, type Tela } from './usePlacar'
import { useVoz, type Som } from './useVoz'

const {
  placar,
  tela,
  jogar,
  desfazer,
  zerarTudo,
  abrirMesa,
  adicionarDupla,
  tirarDupla,
  outraPartida,
} = usePlacar()
const { ligada: vozLigada, narrar, gritar, tocar, calar } = useVoz()

const nomes = computed(() => nomesNaMesa(placar.duplas))
/** O que foi narrado, também por escrito para o leitor de tela. */
const narrado = ref('')

const CORES: Record<Tela, Cor> = {
  duplas: 'amarelo',
  mesa: 'azulejo',
  pedido: 'placa',
  // a espuma do copo cheio
  vitoria: 'espuma',
}
useCorDaTela(() => CORES[tela.value])
// o celular fica em cima da mesa a partida toda
useTelaAcesa()

// sem a folga, um toque duplo em "Truco!" já responderia o pedido
const segurarToqueRepetido = useFolgaDeToque(() => `${tela.value} ${placar.jogo.pedido?.valor}`)

const area = useTemplateRef('area')
watch(tela, async () => {
  await nextTick()
  window.scrollTo(0, 0)
  area.value?.querySelector('h1')?.focus({ preventScroll: true })
})

/** Jogada que dá ponto para `lado`: enche o copo, grita se for o caso e narra o placar. */
function pontuar(lado: Lado, jogada: (jogo: Jogo) => Jogo, grito?: Som) {
  const antes = placar.jogo.pontos[lado]
  if (!jogar(jogada)) return
  const ganhou = placar.jogo.pontos[lado] - antes
  narrado.value = falaDoPonto(placar.jogo, lado, ganhou, nomes.value)
  const acabou = vencedor(placar.jogo) !== null
  const reservas: Partial<Record<number, Som>> = {
    3: 'tres-pontos',
    6: 'seis-pontos',
    9: 'nove-pontos',
  }
  narrar(narrado.value, reservas[ganhou] ?? 'ponto', acabou ? 'ganhou' : grito)
  if (!acabou) tocar('cerveja')
}

const SOM_DO_PEDIDO: Record<number, Som> = { 3: 'truco', 6: 'seis', 9: 'nove', 12: 'doze' }

function gritarPedido() {
  const pedido = placar.jogo.pedido
  if (!pedido || pedido.valor === 1) return
  narrado.value = `${GRITOS[pedido.valor]}! ${nomes.value[pedido.lado]}`
  gritar(SOM_DO_PEDIDO[pedido.valor]!)
  navigator.vibrate?.([70, 40, 160])
}

function pedirTruco(lado: Lado) {
  if (jogar((jogo) => pedir(jogo, lado))) gritarPedido()
}

function responderComAumento() {
  if (jogar(aumentar)) gritarPedido()
}

function aceitarPedido() {
  if (jogar(aceitar)) gritar('aceito')
}

function correrDoPedido() {
  const pedido = placar.jogo.pedido
  if (pedido) pontuar(pedido.lado, correr, 'correu')
}

function correrDoOnze(lado: Lado) {
  pontuar(outro(lado), correrDaMaoDeOnze, 'correu')
}

const anunciarPlacar = () => (narrado.value = placar.jogo.pontos.join(' a '))

function corrigir(lado: Lado) {
  if (jogar((jogo) => tirarPonto(jogo, lado))) anunciarPlacar()
}

function voltarJogada() {
  calar()
  desfazer()
  anunciarPlacar()
}

function editarDuplas() {
  calar()
  // saindo da tela de vitória, a partida que acabou entra na conta
  outraPartida()
  placar.editando = true
}

function recomecar(trocarDupla: boolean) {
  calar()
  outraPartida({ trocarDupla })
}
</script>

<template>
  <div class="bar" :class="tela">
    <header class="topo">
      <RouterLink to="/" class="acao" aria-label="Todos os jogos">
        <svg viewBox="0 0 16 16" class="size-4" aria-hidden="true">
          <path d="M8 1 1 8l7 7M2 8h14" fill="none" stroke="currentColor" stroke-width="3" />
        </svg>
        Jogos
      </RouterLink>
      <div class="flex items-center gap-4">
        <template v-if="tela !== 'duplas'">
          <button type="button" class="acao" :disabled="!placar.historico.length" @click="voltarJogada">Desfazer</button>
          <button v-if="tela === 'mesa'" type="button" class="acao" @click="editarDuplas">Duplas</button>
        </template>
        <button type="button" class="acao" :aria-pressed="vozLigada" @click="vozLigada = !vozLigada">
          <svg viewBox="0 0 24 24" class="size-6" aria-hidden="true">
            <path d="M2 8.5H7L13.5 3V21L7 15.5H2Z" fill="currentColor" />
            <path
              :d="vozLigada ? 'M17 8Q19.5 12 17 16M20 5Q24.5 12 20 19' : 'M17 9 23 15M23 9 17 15'"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
            />
          </svg>
          <span class="sr-only">Voz</span>
        </button>
      </div>
    </header>

    <p class="sr-only" role="status">{{ narrado }}</p>

    <main ref="area" class="grid grid-cols-[minmax(0,1fr)]" @click.capture="segurarToqueRepetido">
      <TelaDuplas
        v-if="tela === 'duplas'"
        :duplas="placar.duplas"
        :em-jogo="placar.aberta"
        :pontos="placar.jogo.pontos"
        @abrir="abrirMesa"
        @adicionar="adicionarDupla"
        @tirar="tirarDupla"
        @zerar="zerarTudo"
      />
      <TelaMesa
        v-else-if="tela === 'mesa'"
        :jogo="placar.jogo"
        :nomes
        :vitorias="[placar.duplas[0]!.vitorias, placar.duplas[1]!.vitorias]"
        @ganhou="(lado) => pontuar(lado, (jogo) => ganharMao(jogo, lado))"
        @tirou="corrigir"
        @pediu="pedirTruco"
        @correu="correrDoOnze"
      />
      <TelaPedido
        v-else-if="tela === 'pedido'"
        :jogo="placar.jogo"
        :nomes
        @aceitou="aceitarPedido"
        @aumentou="responderComAumento"
        @correu="correrDoPedido"
      />
      <TelaVitoria
        v-else
        :jogo="placar.jogo"
        :duplas="placar.duplas"
        @de-novo="recomecar(false)"
        @entrar="recomecar(true)"
        @duplas="editarDuplas"
      />
    </main>
  </div>
</template>

<style scoped>
.bar {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto 1fr;
  color: var(--color-garrafa);
}

.mesa,
.pedido {
  color: var(--color-papel);
}

.topo {
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 2.75rem;
  padding: max(0.25rem, env(safe-area-inset-top)) var(--spacing-margem) 0;
  font-weight: 700;
}

.acao {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-width: 2.75rem;
  min-height: 2.75rem;
}

.acao:disabled {
  visibility: hidden;
}

@media (hover: hover) {
  .acao:hover {
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-offset: 4px;
  }
}
</style>
