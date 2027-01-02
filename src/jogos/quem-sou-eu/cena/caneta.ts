/**
 * A caneta do jogo: um pincel atômico de ponta chanfrada. Recebe o caminho da
 * mão e devolve o contorno da tinta, com a largura mudando conforme a direção
 * e um tremor que é sempre o mesmo para a mesma semente.
 */
export type Ponto = readonly [x: number, y: number]
export type Dado = () => number

/** Números de 0 a 1, sempre na mesma ordem para o mesmo texto. */
export function dadoDe(semente: string): Dado {
  let h = 2166136261
  for (let i = 0; i < semente.length; i++) h = Math.imul(h ^ semente.charCodeAt(i), 16777619)
  return () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const POR_CURVA = 14

/** Lê um caminho de SVG (só M, L, C e Q, maiúsculos) e devolve os pontos de cada risco. */
export function achatar(d: string): Ponto[][] {
  const riscos: Ponto[][] = []
  let atual: Ponto[] = []
  for (const [, letra, resto] of d.matchAll(/([MLCQ])([^MLCQ]*)/g)) {
    const n = (resto!.match(/-?\d*\.?\d+/g) ?? []).map(Number)
    if (letra === 'M') {
      atual = [[n[0]!, n[1]!]]
      riscos.push(atual)
      continue
    }
    const passo = letra === 'L' ? 2 : letra === 'Q' ? 4 : 6
    for (let i = 0; i + passo <= n.length; i += passo) {
      const [x0, y0] = atual.at(-1)!
      const p = n.slice(i, i + passo)
      if (letra === 'L') {
        atual.push([p[0]!, p[1]!])
        continue
      }
      for (let k = 1; k <= POR_CURVA; k++) {
        const t = k / POR_CURVA
        const u = 1 - t
        atual.push(
          letra === 'Q'
            ? [u * u * x0 + 2 * u * t * p[0]! + t * t * p[2]!, u * u * y0 + 2 * u * t * p[1]! + t * t * p[3]!]
            : [
                u ** 3 * x0 + 3 * u * u * t * p[0]! + 3 * u * t * t * p[2]! + t ** 3 * p[4]!,
                u ** 3 * y0 + 3 * u * u * t * p[1]! + 3 * u * t * t * p[3]! + t ** 3 * p[5]!,
              ],
        )
      }
    }
  }
  return riscos
}

/** Passando deste ângulo, a mão parou e mudou de direção. */
const QUINA = Math.cos(0.75)

/** Divide o risco nas quinas, para cada pedaço ser uma curva só. */
function pedacos(pontos: readonly Ponto[]): Ponto[][] {
  const limpos = pontos.filter((p, i) => !i || Math.hypot(p[0] - pontos[i - 1]![0], p[1] - pontos[i - 1]![1]) > 1e-6)
  const partes: Ponto[][] = [[limpos[0]!]]
  for (let i = 1; i < limpos.length; i++) {
    partes.at(-1)!.push(limpos[i]!)
    const [a, b, c] = [limpos[i - 1]!, limpos[i]!, limpos[i + 1]]
    if (!c) break
    const [ux, uy, vx, vy] = [b[0] - a[0], b[1] - a[1], c[0] - b[0], c[1] - b[1]]
    if ((ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy)) < QUINA) partes.push([b])
  }
  return partes.filter((p) => p.length > 1)
}

/** Pontos a distâncias iguais ao longo do caminho. */
function espacar(pontos: readonly Ponto[], passo: number): Ponto[] {
  const total = pontos.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pontos[i]![0], p[1] - pontos[i]![1]), 0)
  const n = Math.max(2, Math.round(total / passo))
  const saida: Ponto[] = [pontos[0]!]
  let i = 1
  let andado = 0
  for (let k = 1; k < n; k++) {
    const alvo = (total * k) / n
    for (;;) {
      const [a, b] = [pontos[i - 1]!, pontos[i]!]
      const trecho = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (andado + trecho >= alvo || i === pontos.length - 1) {
        const t = trecho ? Math.min(1, (alvo - andado) / trecho) : 0
        saida.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
        break
      }
      andado += trecho
      i++
    }
  }
  saida.push(pontos.at(-1)!)
  return saida
}

export interface Traco {
  largura: number
  dado: Dado
  /** Quanto a mão treme: 0 é régua, 1 é normal. */
  tremor?: number
  /** Ponta que afina no fim, para fio de cabelo e cílio. */
  afina?: boolean
}

/** Ondas lentas de -1 a 1 ao longo do risco. */
function onda(dado: Dado, comprimento: number) {
  const fases = [dado() * 6.28, dado() * 6.28]
  return (s: number) =>
    0.65 * Math.sin((s / comprimento) * 6.28 + fases[0]!) + 0.35 * Math.sin((s / comprimento) * 14.9 + fases[1]!)
}

const arredondar = (n: number) => Math.round(n * 10) / 10

/** Contorno fechado e macio passando entre os pontos. */
export function fechado(pontos: readonly Ponto[]): string {
  const meio = (a: Ponto, b: Ponto) => `${arredondar((a[0] + b[0]) / 2)} ${arredondar((a[1] + b[1]) / 2)}`
  let d = `M${meio(pontos.at(-1)!, pontos[0]!)}`
  pontos.forEach((p, i) => {
    d += `Q${arredondar(p[0])} ${arredondar(p[1])} ${meio(p, pontos[(i + 1) % pontos.length]!)}`
  })
  return `${d}Z`
}

function contorno(pontos: readonly Ponto[], quinaAntes: boolean, quinaDepois: boolean, traco: Traco): string {
  const { largura, dado, tremor = 1, afina } = traco
  const eixo = espacar(pontos, largura * 0.45)
  const desvio = onda(dado, largura * 9)
  const pressao = onda(dado, largura * 6)
  const esquerda: Ponto[] = []
  const direita: Ponto[] = []
  const ponta = { a: [0, 0] as Ponto, t: [0, 0] as Ponto, meia: 0 }
  const pontas = [{ ...ponta }, { ...ponta }]
  eixo.forEach((p, i) => {
    const antes = eixo[Math.max(0, i - 1)]!
    const depois = eixo[Math.min(eixo.length - 1, i + 1)]!
    const comprimento = Math.hypot(depois[0] - antes[0], depois[1] - antes[1]) || 1
    const [tx, ty] = [(depois[0] - antes[0]) / comprimento, (depois[1] - antes[1]) / comprimento]
    const s = i * largura * 0.45
    // a ponta chanfrada risca mais grosso para baixo do que para o lado
    const chanfro = 0.9 + 0.14 * Math.abs(tx * 0.5 + ty * 0.87)
    const fim = i / (eixo.length - 1)
    const afinado = afina ? Math.min(1, 1.25 - 0.95 * fim) : 1
    const meia = (largura / 2) * chanfro * afinado * (1 + 0.07 * tremor * pressao(s))
    const lado = largura * 0.055 * tremor * desvio(s)
    const [x, y] = [p[0] - ty * lado, p[1] + tx * lado]
    // por dentro de uma curva fechada a borda não passa do centro dela
    const giro = (depois[0] - p[0]) * (p[1] - antes[1]) - (depois[1] - p[1]) * (p[0] - antes[0])
    const raio = (comprimento / 2) ** 3 / (Math.abs(giro) || 1e-9)
    const dentro = Math.min(meia, raio * 0.95)
    const [e, r] = giro > 0 ? [dentro, meia] : [meia, dentro]
    esquerda.push([x + ty * e, y - tx * e])
    direita.push([x - ty * r, y + tx * r])
    if (!i) pontas[0] = { a: [x, y], t: [-tx, -ty], meia }
    if (i === eixo.length - 1) pontas[1] = { a: [x, y], t: [tx, ty], meia }
  })
  const fechar = ({ a, t, meia }: typeof ponta, quina: boolean): Ponto[] => {
    const [tx, ty] = t
    const em = (lado: number, frente: number): Ponto => [
      a[0] + tx * frente * meia + ty * lado * meia,
      a[1] + ty * frente * meia - tx * lado * meia,
    ]
    if (quina) return [em(0.92, 0.5), em(0.5, 0.95), em(-0.5, 0.95), em(-0.92, 0.5)]
    // o corte da ponta fica sempre para o mesmo lado, como quem não gira a caneta
    const corte = 0.16 * (tx * 0.87 - ty * 0.5)
    return [em(0.98, 0.1 + corte), em(0.72, 0.3 + corte), em(-0.72, 0.3 - corte), em(-0.98, 0.1 - corte)]
  }
  return fechado([
    ...esquerda,
    ...fechar(pontas[1]!, quinaDepois),
    ...direita.reverse(),
    ...fechar(pontas[0]!, quinaAntes),
  ])
}

/** A caneta encostada no papel sem andar: um pingo que não sai redondo. */
function pingo(x: number, y: number, { largura, dado }: Traco): string {
  const giro = dado() * 6
  return fechado(
    Array.from({ length: 7 }, (_, i): Ponto => {
      const raio = largura * (0.62 + 0.12 * dado())
      return [x + raio * Math.cos(giro + i * 0.898), y + raio * Math.sin(giro + i * 0.898)]
    }),
  )
}

/** O contorno da tinta de um risco, pronto para o `d` de um path. */
export function riscar(pontos: readonly Ponto[], traco: Traco): string {
  const [[x0, y0], [x1, y1]] = [pontos[0]!, pontos.at(-1)!]
  if (pontos.length === 2 && Math.hypot(x1 - x0, y1 - y0) < traco.largura * 0.6) return pingo((x0 + x1) / 2, (y0 + y1) / 2, traco)
  const partes = pedacos(pontos)
  return partes.map((p, i) => contorno(p, i > 0, i < partes.length - 1, traco)).join('')
}

/** Todos os riscos de um caminho de SVG. */
export const desenhar = (d: string, traco: Traco): string => achatar(d).map((p) => riscar(p, traco)).join('')
