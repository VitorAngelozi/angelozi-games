import type { Ponto } from './caneta'
import { AMASSADO } from './bolinha'

const QUADROS = 22

const poligono = (pontos: readonly Ponto[], total: number) => {
  // o navegador só anima entre polígonos com o mesmo número de pontas
  const todos = [...pontos]
  while (todos.length < total) todos.push(todos.at(-1) ?? [0, 0])
  return `polygon(${todos.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`
}

/** Parte do papel de um lado da dobra: todos os pontos em que x·nx + y·ny fica até `c`. */
function cortar(pontos: readonly Ponto[], nx: number, ny: number, c: number, avesso: boolean): Ponto[] {
  const falta = ([x, y]: Ponto) => (avesso ? c - (x * nx + y * ny) : x * nx + y * ny - c)
  return pontos.flatMap((a, i) => {
    const b = pontos[(i + 1) % pontos.length]!
    const [fa, fb] = [falta(a), falta(b)]
    const saida: Ponto[] = fa <= 0 ? [a] : []
    if (fa < 0 !== fb < 0 && fa !== fb) {
      const t = fa / (fa - fb)
      saida.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    }
    return saida
  })
}

const querMovimento = () => !matchMedia('(prefers-reduced-motion: reduce)').matches

function camada(folha: HTMLElement, fundo: string) {
  const el = document.createElement('div')
  el.style.cssText = `position:absolute;inset:0;z-index:3;pointer-events:none;background:${fundo}`
  folha.parentElement!.append(el)
  return el
}

/**
 * Arranca a folha puxando pela ponta de baixo: a dobra sobe na diagonal e o
 * avesso do papel aparece virado por cima. Acaba com a folha fora da tela.
 */
export async function arrancar(folha: HTMLElement, duracao = 340) {
  if (!querMovimento()) return
  const [L, A] = [folha.offsetWidth, folha.offsetHeight]
  const angulo = 1.12
  const [nx, ny] = [Math.cos(angulo), Math.sin(angulo)]
  const papel: Ponto[] = [[0, 0], [L, 0], [L, A], [0, A]]
  const comeco = L * nx + A * ny
  const frente: Keyframe[] = []
  const verso: Keyframe[] = []
  const sombra: Keyframe[] = []
  for (let q = 0; q <= QUADROS; q++) {
    const t = q / QUADROS
    const c = comeco * (1 - t ** 1.45)
    const virado = cortar(papel, nx, ny, c, true).map(([x, y]): Ponto => {
      const passou = 2 * (x * nx + y * ny - c)
      return [x - passou * nx, y - passou * ny]
    })
    frente.push({ clipPath: poligono(cortar(papel, nx, ny, c, false), 6) })
    verso.push({ clipPath: poligono(virado, 6) })
    sombra.push({ clipPath: poligono(virado.map(([x, y]) => [x - A * 0.03, y + A * 0.05]), 6) })
  }
  const cor = getComputedStyle(folha).getPropertyValue('--folha')
  const embaixo = camada(folha, 'color-mix(in srgb, var(--color-caneta) 30%, transparent)')
  const avesso = camada(folha, `color-mix(in srgb, ${cor} 50%, white)`)
  const opcoes = { duration: duracao, fill: 'forwards' } as const
  embaixo.animate(sombra, opcoes)
  avesso.animate(verso, opcoes)
  await folha.animate(frente, opcoes).finished.catch(() => {})
  embaixo.remove()
  avesso.remove()
}

/** Amassa a folha até ela virar a bolinha que já está desenhada na tela de baixo. */
export async function amassar(folha: HTMLElement, bolinha: Element | null, duracao = 260) {
  if (!querMovimento() || !bolinha) return
  // medidas de dentro da tela, que pode estar girada
  const [L, A] = [folha.offsetWidth, folha.offsetHeight]
  const caixa = bolinha.parentElement as HTMLElement
  const [x0, y0, lado] = [caixa.offsetLeft, caixa.offsetTop, caixa.offsetWidth]
  const n = AMASSADO.length
  const inteira = AMASSADO.map(([x, y]): Ponto => {
    // cada ponta da bolinha sai da borda do papel na mesma direção
    const [dx, dy] = [(x - 100) / 100, (y - 100) / 100]
    const k = Math.min(1 / Math.abs(dx || 1e-6), 1 / Math.abs(dy || 1e-6))
    return [(L / 2) * (1 + dx * k), (A / 2) * (1 + dy * k)]
  })
  const bola = AMASSADO.map(([x, y]): Ponto => [x0 + (x / 200) * lado, y0 + (y / 200) * lado])
  const meio = bola.map(([x, y], i): Ponto => {
    const puxa = i % 2 ? 0.45 : 0.78
    return [x + (inteira[i]![0] - x) * (1 - puxa), y + (inteira[i]![1] - y) * (1 - puxa)]
  })
  // a palavra encolhe junto com o papel
  for (const filho of folha.children as Iterable<HTMLElement>) {
    filho.style.transformOrigin = `${x0 + lado / 2 - filho.offsetLeft}px ${y0 + lado / 2 - filho.offsetTop}px`
    filho.animate([{ transform: 'none' }, { transform: 'scale(0.3) rotate(-16deg)' }], { duration: duracao, easing: 'ease-in', fill: 'forwards' })
  }
  await folha
    .animate([{ clipPath: poligono(inteira, n) }, { clipPath: poligono(meio, n), offset: 0.55 }, { clipPath: poligono(bola, n) }], {
      duration: duracao,
      easing: 'cubic-bezier(0.5, 0, 0.8, 0.6)',
      fill: 'forwards',
    })
    .finished.catch(() => {})
}

/** A última folha se solta e cai. */
export async function cair(folha: HTMLElement) {
  if (!querMovimento()) return
  folha.style.transformOrigin = '4% 0'
  await folha
    .animate(
      [
        { transform: 'none', easing: 'cubic-bezier(0.4, 0, 0.7, 1)' },
        { transform: 'rotate(9deg)', offset: 0.35, easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' },
        { transform: 'translateY(130%) rotate(26deg)' },
      ],
      { duration: 480, fill: 'forwards' },
    )
    .finished.catch(() => {})
}

/** A folha nova chega de cima e gruda. */
export async function colar(folha: HTMLElement) {
  if (!querMovimento()) return
  await folha
    .animate([{ transform: 'scale(1.35) rotate(-7deg)' }, { transform: 'scale(0.98) rotate(0.6deg)', offset: 0.75 }, { transform: 'none' }], {
      duration: 240,
      easing: 'cubic-bezier(0.3, 0, 0.4, 1)',
    })
    .finished.catch(() => {})
}

/** O papel vira num tapa e mostra a outra cara. */
export function virar(cara: Element, seta: Element) {
  if (!querMovimento()) return
  cara.animate(
    [
      { transform: 'scaleX(0.05) rotate(-10deg)' },
      { transform: 'scale(1.1, 1.04) rotate(5deg)', offset: 0.6 },
      { transform: 'none' },
    ],
    { duration: 260, easing: 'ease-out' },
  )
  seta.animate([{ transform: 'rotate(-200deg)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' })
}
