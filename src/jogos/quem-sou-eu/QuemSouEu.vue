<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useCorDaTela, type Cor } from '../../componentes/useCorDaTela'
import { useFolgaDeToque } from '../../componentes/useFolgaDeToque'
import { useTelaAcesa } from '../../componentes/useTelaAcesa'
import { darFolhas, folhaDoJogador, tinta } from './cena/folhas'
import EtapaConfig from './etapas/EtapaConfig.vue'
import EtapaFim from './etapas/EtapaFim.vue'
import EtapaResultado from './etapas/EtapaResultado.vue'
import EtapaRodada from './etapas/EtapaRodada.vue'
import EtapaVez from './etapas/EtapaVez.vue'
import { falaDoFim, type Resposta } from './regras'
import { entrarEmTelaCheia, sairDaTelaCheia } from './telaCheia'
import { useInclinacao } from './useInclinacao'
import { usePartida } from './usePartida'
import { useSons } from './useSons'

const {
  config,
  partida,
  quem,
  proximo,
  colocacoes,
  comecar,
  jogarDeNovo,
  sortear,
  irParaRodada,
  acabarRodada,
  corrigirResposta,
  passarAVez,
  encerrar,
  voltarParaConfig,
} = usePartida()
const inclinacao = useInclinacao()
const { gesto, naTesta, lado, temSensor } = inclinacao
const { ligado: somLigado, destravar, tocar, falar } = useSons()

const etapa = computed(() => partida.etapa)
const folhaDe = (nome: string) => folhaDoJogador(partida.jogadores.indexOf(nome))
darFolhas(folhaDe)

const cor = computed<Cor>(() => {
  // a vez é a cara da pessoa em tela inteira, no papel dela
  if (etapa.value === 'vez') return folhaDe(quem.value)
  return etapa.value === 'rodada' ? 'caneta' : 'lilas'
})
useCorDaTela(cor)
useTelaAcesa()

const segurarToqueRepetido = useFolgaDeToque(etapa)

const area = useTemplateRef('area')
watch(etapa, async () => {
  await nextTick()
  window.scrollTo(0, 0)
  area.value?.querySelector('h1')?.focus({ preventScroll: true })
})

const preparando = ref(false)
async function porNaTesta() {
  if (preparando.value) return
  preparando.value = true
  // as três coisas precisam sair do toque, antes de qualquer espera
  destravar()
  const sensor = inclinacao.ligar()
  entrarEmTelaCheia()
  await sensor
  preparando.value = false
  irParaRodada()
}

function aoAcabar(respostas: Resposta[]) {
  sairDaTelaCheia()
  falar(falaDoFim(quem.value, respostas))
  acabarRodada(respostas)
}

function aoSair(respostas: Resposta[]) {
  sairDaTelaCheia()
  acabarRodada(respostas)
}
onUnmounted(sairDaTelaCheia)
</script>

<template>
  <div class="jogo" :style="{ '--folha': tinta(cor) }">
    <header class="topo">
      <RouterLink to="/" class="-ml-2 gap-1.5 px-2">
        <svg viewBox="0 0 24 24" class="size-5" aria-hidden="true">
          <path d="M21.500 11.200C15 11.800 10 11.700 3.500 12M11 4C8.500 7 6 9.500 3.200 12C6 14.300 8.800 17 11.500 20.500" />
        </svg>
        Jogos
      </RouterLink>
      <button v-if="etapa === 'vez' || etapa === 'resultado'" type="button" class="ml-auto px-3" @click="encerrar">Encerrar o jogo</button>
      <button type="button" class="-mr-2 w-11 justify-center" aria-label="Som" :aria-pressed="somLigado" @click="somLigado = !somLigado">
        <svg viewBox="0 0 28 24" class="w-7" aria-hidden="true">
          <path d="M3 9L8 8.500L14 3.500L13.600 20.500L8 15.500L3.200 15.200Z" fill="currentColor" />
          <path v-if="somLigado" d="M18 8.500C20 10.500 20 13.500 18.200 15.600M22 5.500C26 9.500 25.800 15 22.200 18.800" />
          <path v-else d="M18.500 8.500L25.500 15.800M25.200 8.200L18.200 16" />
        </svg>
      </button>
    </header>

    <main ref="area" class="grid grid-cols-[minmax(0,1fr)]" @click.capture="segurarToqueRepetido">
      <EtapaConfig v-if="etapa === 'config'" :config @comecar="comecar" />
      <EtapaVez v-else-if="etapa === 'vez'" :key="quem" :quem :preparando @pronto="porNaTesta" />
      <EtapaRodada
        v-else-if="etapa === 'rodada'"
        :quem
        :segundos="config.segundos"
        :tem-sensor="temSensor"
        :gesto
        :na-testa="naTesta"
        :lado
        :sortear
        :tocar
        @acabou="aoAcabar"
        @saiu="aoSair"
      />
      <EtapaResultado
        v-else-if="etapa === 'resultado'"
        :quem
        :proximo
        :respostas="partida.respostas"
        :colocacoes
        @corrigir="corrigirResposta"
        @proximo="passarAVez"
      />
      <EtapaFim v-else :colocacoes @de-novo="jogarDeNovo" @mudar="voltarParaConfig" />
    </main>
  </div>
</template>

<style scoped>
.jogo {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto 1fr;
  color: var(--color-caneta);
  /* ninguém sai da tela: cabelo, bilhete torto e papel caindo são cortados na borda */
  overflow-x: clip;
}

.topo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: max(0.25rem, env(safe-area-inset-top)) var(--spacing-margem) 0;
  font-weight: 800;
}

.topo > * {
  display: flex;
  align-items: center;
  min-height: 2.75rem;
}

.topo path {
  fill: none;
  stroke: currentColor;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.topo path[fill] {
  fill: currentColor;
}

/* a barra é um risco grosso de caneta, com a borda de cima irregular */
.jogo :deep(.barra) {
  padding-top: 1.25rem;
  background: var(--color-caneta);
  color: var(--color-papel);
  clip-path: polygon(0 7px, 9% 4px, 21% 5px, 34% 1px, 47% 3px, 61% 0, 74% 3px, 88% 1px, 100% 4px, 100% 100%, 0 100%);
}

.jogo :deep(.barra:active) {
  background: var(--color-papel);
  color: var(--color-caneta);
}

.jogo :deep(.barra:focus-visible) {
  outline-color: var(--color-lima);
}
</style>
