<script setup lang="ts">
import { computed, nextTick } from 'vue'
import type { Cor } from '../../../componentes/useCorDaTela'
import Bolinha from '../cena/Bolinha.vue'
import { dadoDe, desenhar } from '../cena/caneta'
import Certo from '../cena/Certo.vue'
import { amassar, arrancar, cair, colar } from '../cena/descolar'
import Escrita from '../cena/Escrita.vue'
import { folhaDaPalavra, tinta, useFolhas } from '../cena/folhas'
import Pilha from '../cena/Pilha.vue'
import Rosto from '../cena/Rosto.vue'
import type { Gesto } from '../inclinacao'
import type { Resposta } from '../regras'
import TelaDeitada from '../TelaDeitada.vue'
import { RETA_FINAL, useRodada } from '../useRodada'
import type { Som } from '../useSons'

const props = defineProps<{
  quem: string
  segundos: number
  temSensor: boolean
  gesto: Gesto
  naTesta: boolean
  lado: 'direito' | 'esquerdo'
  sortear: () => string
  tocar: (som: Som) => void
}>()
const emit = defineEmits<{ acabou: [respostas: Resposta[]]; saiu: [respostas: Resposta[]] }>()

const { fase, contagem, restante, palavra, resposta, respostas, certas, contar, responder, sair } = useRodada({
  segundos: props.segundos,
  temSensor: props.temSensor,
  gesto: () => props.gesto,
  naTesta: () => props.naTesta,
  sortear: props.sortear,
  tocar: props.tocar,
  aoAcabar: (respostas) => emit('acabou', respostas),
  aoSair: (respostas) => emit('saiu', respostas),
})

const folhaDe = useFolhas()
/** A tela de quem está com o celular na testa: só os outros leem. */
const PERGUNTA = desenhar('M84 62C88 50 114 50 112 66C111 76 99 74 99 86M99 95L100 97', { largura: 9, dado: dadoDe('pergunta') })
const FESTAS = ['Boa!', 'Isso!', 'Aí sim!', 'É esse!', 'Mandou!']

interface Folha {
  tipo: 'posicionar' | 'numero' | 'palavra' | 'certo' | 'pulou' | 'acabou'
  /** Muda a cada folha nova do bloco. */
  id: string
  cor: Cor
}

/** A tela é sempre a folha de cima de um bloco. */
const folha = computed<Folha>(() => {
  const n = respostas.value.length
  if (fase.value === 'posicionar') return { tipo: 'posicionar', id: 'posicionar', cor: folhaDe(props.quem) }
  if (fase.value === 'contagem') return { tipo: 'numero', id: `n${contagem.value}`, cor: folhaDaPalavra(-contagem.value) }
  if (fase.value === 'acabou') return { tipo: 'acabou', id: 'acabou', cor: 'papelao' }
  if (resposta.value === 'certo') return { tipo: 'certo', id: `r${n}`, cor: 'lima' }
  // a bolinha tem a cor da folha que foi amassada
  if (resposta.value) return { tipo: 'pulou', id: `r${n}`, cor: folhaDaPalavra(n - 1) }
  return { tipo: 'palavra', id: `p${n}`, cor: folhaDaPalavra(n) }
})

let saiu: string | undefined

async function aoSairFolha(el: Element, pronto: () => void) {
  const velha = el as HTMLElement
  saiu = velha.dataset.tipo
  velha.querySelector('[data-palavra]')?.removeAttribute('data-palavra')
  // a folha nova já precisa estar na página para a velha saber onde parar
  await nextTick()
  velha.style.zIndex = saiu === 'pulou' ? '0' : '2'
  if (folha.value.tipo === 'acabou') await cair(velha)
  else if (folha.value.tipo === 'pulou') await amassar(velha, velha.parentElement!.querySelector('.bolinha'))
  else if (saiu === 'pulou') await new Promise((r) => setTimeout(r, 240))
  else await arrancar(velha, saiu === 'certo' ? 260 : 340)
  pronto()
}

async function aoEntrarFolha(el: Element, pronto: () => void) {
  if (!saiu || saiu === 'pulou') await colar(el as HTMLElement)
  pronto()
}
</script>

<template>
  <TelaDeitada :lado>
    <div class="mesa" :class="{ toque: !temSensor }">
      <h1 tabindex="-1" class="sr-only">{{ quem }} está jogando</h1>

      <Transition :css="false" appear @enter="aoEntrarFolha" @leave="aoSairFolha">
        <section :key="folha.id" class="folha" :class="folha.tipo" :data-tipo="folha.tipo" :style="{ '--folha': tinta(folha.cor) }">
          <template v-if="folha.tipo === 'posicionar'">
            <div class="retrato">
              <Rosto :nome="quem" :grossura="7">
                <g class="celular">
                  <rect x="18" y="36" width="164" height="76" rx="10" fill="var(--color-caneta)" />
                  <rect x="27" y="44" width="146" height="60" rx="3" fill="var(--color-papel)" />
                  <path :d="PERGUNTA" />
                  <path
                    d="M4 62Q4 52 16 52H32Q40 52 40 59T32 66H24Q40 66 40 74T32 81H24Q38 82 38 89T30 96H16Q0 96 2 80Z"
                    class="mao"
                  />
                  <path
                    d="M196 62Q196 52 184 52H168Q160 52 160 59T168 66H176Q160 66 160 74T168 81H176Q162 82 162 89T170 96H184Q200 96 198 80Z"
                    class="mao"
                  />
                </g>
              </Rosto>
            </div>
            <div class="aviso">
              <Escrita :texto="`Põe\nna testa`" :linhas="2" class="chamada-grande" />
              <p>A tela fica virada pra turma.</p>
              <button type="button" class="ja" @click="contar">Começar já</button>
            </div>
          </template>

          <Escrita v-else-if="folha.tipo === 'numero'" :texto="String(contagem)" class="digito" :grossura="1.25" />

          <template v-else-if="folha.tipo === 'certo'">
            <Certo class="sinal" :grossura="30" />
            <Escrita :texto="FESTAS[(certas - 1) % FESTAS.length]!" class="reacao" :linhas="2" :aperta="0.4" />
          </template>

          <template v-else-if="folha.tipo === 'pulou'">
            <div class="sinal"><Bolinha class="bolinha" /></div>
            <Escrita texto="Pulou" class="reacao" :aperta="0.44" :grossura="1.1" />
          </template>

          <template v-else-if="folha.tipo === 'acabou'">
            <span class="restos" aria-hidden="true" />
            <Rosto :nome="quem" humor="susto" class="assustado" />
            <Escrita texto="Acabou o tempo!" :linhas="2" class="reacao" :grossura="1.1" />
          </template>

          <p v-else data-palavra class="texto"><Escrita :texto="palavra" :linhas="3" :grossura="1.06" :aperta="0.37" /></p>
        </section>
      </Transition>

      <template v-if="fase === 'valendo' && !resposta">
        <div class="placar" :class="{ final: restante <= RETA_FINAL }">
          <span :key="restante <= RETA_FINAL ? restante : 0" class="tempo">
            <span class="sr-only">Faltam</span>
            <Escrita :texto="String(restante)" alinhar="centro" :aperta="0.5" />
          </span>
          <span class="certas">
            <svg viewBox="0 0 188 168" aria-hidden="true"><path d="M14 92L62 146L172 14" /></svg>
            <span class="sr-only">Acertos:</span>
            <Escrita :texto="String(certas)" alinhar="esquerda" :aperta="0.5" />
          </span>
        </div>
      </template>
      <Pilha v-if="fase === 'contagem' || (fase === 'valendo' && resposta !== 'pulou')" :resta="fase === 'contagem' ? 1 : restante / segundos" class="pilha" />

      <div v-if="!temSensor && fase === 'valendo'" class="botoes">
        <button type="button" class="pular" @click="responder('pulou')"><Bolinha /><Escrita texto="Pular" alinhar="esquerda" :espalha="0.8" /></button>
        <button type="button" class="parar" @click="sair">Parar</button>
        <button type="button" class="acertar" @click="responder('certo')"><Certo /><Escrita texto="Acertou" alinhar="esquerda" :espalha="0.8" /></button>
      </div>
    </div>
  </TelaDeitada>
</template>

<style scoped>
.mesa {
  --pe: 0cqh;
  --borda: max(5cqw, env(safe-area-inset-left), env(safe-area-inset-top));
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: var(--color-caneta);
  color: var(--color-caneta);
}

.toque {
  --pe: 23cqh;
}

.folha {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: grid;
  align-items: center;
  padding: 0 var(--borda) var(--pe);
  background: var(--folha);
}

/* a faixa de cola, em cima de toda folha do bloco */
.folha::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 17cqh;
  background: color-mix(in srgb, var(--color-caneta) 9%, transparent);
}

.texto {
  position: absolute;
  inset: 20cqh var(--borda) calc(var(--pe) + 12.5cqh);
  display: grid;
  align-items: center;
  font-size: 67cqh;
}

.toque .texto {
  top: 19cqh;
  bottom: calc(var(--pe) + 13cqh);
  font-size: 45cqh;
}

.digito {
  width: 60cqw;
  margin: 0 auto;
  padding-top: 8cqh;
  font-size: 66cqh;
}

.toque .digito {
  font-size: 50cqh;
}

/* tempo e acertos: dentro da faixa de cola, longe dos dedos */
.placar {
  position: absolute;
  inset: 0 0 auto;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 17cqh;
  padding-inline: 16cqw;
  font-size: 12cqh;
}

/* nos últimos segundos a faixa fica em negativo e o número bate a cada tique */
.final {
  background: var(--color-caneta);
  color: var(--color-papel);
}

.tempo {
  position: relative;
  width: 14cqw;
}

.certas {
  display: grid;
  grid-template-columns: 13cqh 11cqw;
  align-items: center;
  gap: 1.5cqw;
}

.certas path {
  fill: none;
  stroke: currentColor;
  stroke-width: 34;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.pilha {
  position: absolute;
  inset: auto 0 var(--pe);
  z-index: 3;
}

.certo,
.pulou,
.acabou {
  grid-template-columns: 42cqw minmax(0, 1fr);
  gap: 3cqw;
}

.sinal {
  justify-self: center;
  width: min(40cqw, 78cqh);
}

.reacao {
  font-size: 66cqh;
}

.toque .reacao {
  font-size: 50cqh;
}

.toque .sinal {
  width: 52cqh;
}

.pulou {
  background: var(--color-caneta);
  color: var(--color-papel);
}

.pulou::before,
.acabou::before {
  content: none;
}

.pulou .sinal {
  width: min(36cqw, 70cqh);
}

.toque .pulou .sinal {
  width: 52cqh;
}

.assustado {
  height: 88cqh;
  justify-self: center;
  margin-top: 8cqh;
}

/* o fundo do bloco, com os restos de folha presos na cola */
.restos {
  position: absolute;
  inset: 0 0 auto;
  height: 11cqh;
  background: var(--color-lilas);
  clip-path: polygon(0 0, 100% 0, 100% 62%, 93% 80%, 86% 60%, 78% 74%, 70% 52%, 61% 88%, 53% 66%, 46% 78%, 38% 50%, 30% 72%, 22% 100%, 15% 70%, 8% 84%, 0 58%);
}

.posicionar {
  grid-template-columns: 46cqw minmax(0, 1fr);
  gap: 3cqw;
}

.retrato {
  align-self: end;
  justify-self: center;
  width: min(44cqw, 78cqh);
  margin-bottom: -6cqh;
}

.mao {
  fill: var(--folha);
  stroke: var(--color-caneta);
  stroke-width: 6;
  stroke-linejoin: round;
}

.aviso {
  position: relative;
  padding-bottom: 2cqh;
  font-size: max(1.125rem, 5.5cqh);
  font-weight: 800;
}

.chamada-grande {
  margin-bottom: 4cqh;
  font-size: 46cqh;
}

.ja {
  min-height: max(3.25rem, 15cqh);
  margin-top: 4cqh;
  padding: 0 1.5em;
  font-weight: 900;
  background: var(--color-caneta);
  color: var(--color-papel);
  clip-path: polygon(0 5%, 40% 0, 100% 4%, 99% 96%, 58% 100%, 1% 95%);
}

.ja:focus-visible,
.botoes button:focus-visible {
  outline-color: var(--color-lima);
  outline-offset: -8px;
}

.botoes {
  position: absolute;
  inset: auto 0 0;
  z-index: 4;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  height: var(--pe);
}

.botoes button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2cqw;
  padding: 0 2cqw;
  font-size: 11cqh;
}

.botoes svg {
  height: 15cqh;
}

.botoes .escrita {
  width: 24cqw;
}

.pular {
  --folha: var(--color-papel);
  background: var(--color-caneta);
  color: var(--color-papel);
}

.acertar {
  background: var(--color-lima);
}

.botoes .parar {
  min-width: 15cqw;
  font-size: max(1rem, 5cqh);
  font-weight: 800;
  background: var(--color-papel);
}

@media (prefers-reduced-motion: no-preference) {
  .celular {
    animation: por 2.4s cubic-bezier(0.3, 0, 0.2, 1) infinite;
  }

  .final .tempo {
    animation: bater 260ms cubic-bezier(0.2, 0.8, 0.3, 1);
  }
}

/* o celular sai da mão, lá embaixo, e para na testa */
@keyframes por {
  0% {
    transform: translateY(170px);
  }
  32%,
  100% {
    transform: none;
  }
}

@keyframes bater {
  from {
    scale: 1.35;
  }
}
</style>
