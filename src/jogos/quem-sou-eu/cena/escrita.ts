import { letra, type Letra } from './alfabeto'
import { dadoDe, riscar, type Ponto } from './caneta'

/**
 * Escreve como gente num papel: uma caneta só, e a letra se aperta ou se
 * espalha para caber. Ao contrário de uma fonte esticada, a grossura do traço
 * não muda com a largura da letra.
 */
export interface Papel {
  largura: number
  /** Altura que o texto todo pode usar. */
  altura: number
  /** Máximo de linhas. Uma quebra no texto manda mais que isso. */
  linhas?: number
  /** Multiplica a grossura da caneta. */
  grossura?: number
  /** Largura da letra em relação à altura: até onde aperta e até onde se espalha. */
  aperta?: number
  espalha?: number
  alinhar?: 'esquerda' | 'centro' | 'direita'
  /** Mesmo corpo com ou sem acento e cedilha: eles passam da borda. */
  soCorpo?: boolean
  semente?: string
}

export interface Escrito {
  /** O contorno de todos os riscos, para o `d` de um path. */
  tinta: string
  largura: number
  /** Quanto usou de verdade. */
  altura: number
}

const ESPACO = 0.47
const ENTRELINHA = 0.15
const ACIMA = 0.34
const ABAIXO = 0.32
/** Espaço entre letras, em grossuras de caneta. */
const FOLGA = 0.5
const FAIXAS = 12

type Item = { letra: Letra; antes: number; largura: number }

const perfis = new WeakMap<Letra, { esquerda: number[]; direita: number[] }>()

/** Até onde a letra vai de cada lado, em faixas de cima a baixo. */
function perfil(l: Letra) {
  let p = perfis.get(l)
  if (p) return p
  p = { esquerda: Array(FAIXAS).fill(9), direita: Array(FAIXAS).fill(-9) }
  for (const risco of l.riscos) {
    for (let i = 1; i < risco.length; i++) {
      const [a, b] = [risco[i - 1]!, risco[i]!]
      for (let k = 0; k <= 12; k++) {
        const x = ((a[0] + ((b[0] - a[0]) * k) / 12) / 100) * l.largura
        const y = a[1] + ((b[1] - a[1]) * k) / 12
        // a caneta tem corpo: a faixa vizinha também conta
        for (const f of [-1, 0, 1]) {
          const faixa = Math.min(FAIXAS - 1, Math.max(0, Math.floor((y / 100) * FAIXAS) + f))
          p.esquerda[faixa] = Math.min(p.esquerda[faixa]!, x)
          p.direita[faixa] = Math.max(p.direita[faixa]!, x)
        }
      }
    }
  }
  perfis.set(l, p)
  return p
}

/** Quanto a letra pode entrar no vão da anterior: o A embaixo do T. */
function encaixe(a: Letra, b: Letra): number {
  // o I é só o traço, sem folga dos lados para devolver
  if (a.largura < 0.4 || b.largura < 0.4) return -0.05
  const [pa, pb] = [perfil(a), perfil(b)]
  let vao = 1
  for (let f = 0; f < FAIXAS; f++) {
    if (pa.direita[f]! > -9 && pb.esquerda[f]! < 9) vao = Math.min(vao, a.largura - pa.direita[f]! + pb.esquerda[f]!)
  }
  return Math.min(0.3, Math.max(0, vao - 0.14)) * 0.8
}

function compor(texto: string) {
  const itens: Item[] = []
  let solta = 0
  const letras = [...texto].map((s) => (s === ' ' ? null : letra(s)))
  const total = letras.filter(Boolean).length
  letras.forEach((l) => {
    if (!l) {
      solta = ESPACO
      return
    }
    const anterior = itens.at(-1)
    const antes = solta || (anterior ? -encaixe(anterior.letra, l) : 0)
    solta = 0
    // palavra comprida: quem escreve começa folgado e espreme no fim
    const espreme = total > 8 && !texto.includes(' ') ? 1.1 - (0.2 * itens.length) / (total - 1) : 1
    itens.push({ letra: l, antes, largura: l.largura * espreme })
  })
  return {
    itens,
    corpo: itens.reduce((s, i) => s + i.antes + i.largura, 0),
    acima: itens.some((i) => i.letra.acima),
    abaixo: itens.some((i) => i.letra.abaixo),
  }
}

type Linha = ReturnType<typeof compor> & { altura: number; unidade: number }

/** Menor largura de uma letra, em grossuras de caneta. */
const minima = ({ letra: l }: Item) => l.minima

function medir(textos: readonly string[], papel: Required<Papel>) {
  const linhas: Linha[] = textos.map((t) => ({ ...compor(t), altura: 0, unidade: 0 }))
  const sobra = (l: Linha, i: number) =>
    1 + (i ? ENTRELINHA : 0) + (papel.soCorpo ? 0 : (l.acima ? (i ? ACIMA - 0.08 : ACIMA) : 0) + (l.abaixo ? ABAIXO : 0))
  let caneta = 0
  let teto = papel.altura / linhas.reduce((s, l, i) => s + sobra(l, i), 0)
  for (let volta = 0; volta < 4; volta++) {
    let grossura = Infinity
    for (const l of linhas) {
      const livre = papel.largura - (l.itens.length - 1) * caneta * FOLGA
      // o I não fica mais fino que a caneta: o que ele ocupa sai das outras
      for (let i = 0; i < 3; i++) {
        const finas = l.itens.filter((item) => item.largura * l.unidade < minima(item) * caneta)
        const corpo = l.corpo - finas.reduce((s, item) => s + item.largura, 0)
        const presa = finas.reduce((s, item) => s + minima(item) * caneta, 0)
        l.unidade = Math.max(0.01, (livre - presa) / (corpo || 1))
      }
      l.altura = Math.min(teto, l.unidade / papel.aperta)
      l.unidade = Math.min(l.unidade, l.altura * papel.espalha)
      grossura = Math.min(grossura, 0.172 * l.altura, 0.31 * l.unidade)
    }
    caneta = grossura * papel.grossura
    // o que uma linha espremida não usa de altura fica para as outras
    const presas = linhas.filter((l) => l.altura < teto * 0.999)
    if (presas.length && presas.length < linhas.length) {
      const usado = linhas.reduce((s, l, i) => s + (presas.includes(l) ? l.altura * sobra(l, i) : 0), 0)
      const soltas = linhas.reduce((s, l, i) => s + (presas.includes(l) ? 0 : sobra(l, i)), 0)
      teto = Math.min((papel.altura - usado) / soltas, teto * 1.5)
    }
  }
  const usada = linhas.reduce((s, l, i) => s + l.altura * sobra(l, i), 0)
  return { linhas, caneta, usada, nota: Math.min(...linhas.map((l) => Math.sqrt(l.altura * l.unidade))) }
}

/** Todas as formas de dividir em até `maximo` linhas; o hífen também quebra. */
function quebras(partes: readonly string[], maximo: number): string[][] {
  const inteira = [partes.join('').trim()]
  if (maximo === 1 || partes.length === 1) return [inteira]
  return [
    inteira,
    ...partes.slice(1).flatMap((_, i) => {
      const primeira = partes.slice(0, i + 1).join('').trim()
      return quebras(partes.slice(i + 1), maximo - 1).map((resto) => [primeira, ...resto])
    }),
  ]
}

const temCorpo = (linha: string) => linha.split(' ').some((p) => p.length > 2)

export function escrever(texto: string, pedido: Papel): Escrito {
  const papel: Required<Papel> = {
    linhas: 1,
    grossura: 1,
    aperta: 0.31,
    espalha: 1.05,
    alinhar: 'centro',
    soCorpo: false,
    semente: texto,
    ...pedido,
  }
  const partes = texto.normalize('NFC').match(/[^\s-]*-|\S+\s*|\s+/g) ?? [texto]
  const opcoes = texto.includes('\n')
    ? [texto.normalize('NFC').split('\n')]
    : quebras(partes, papel.linhas).filter((o) => o.length === 1 || o.every(temCorpo))
  const melhor = opcoes
    .map((o) => medir(o, papel))
    .reduce((a, b) => (b.nota > a.nota * 1.04 ? b : a))

  const { linhas, caneta } = melhor
  const dado = dadoDe(papel.semente)
  const varia = (quanto: number) => (dado() * 2 - 1) * quanto
  const tinta: string[] = []
  let y = 0
  linhas.forEach((linha, n) => {
    const { altura: h, unidade: u } = linha
    if (n) y += h * ENTRELINHA
    if (linha.acima && !papel.soCorpo) y += h * (n ? ACIMA - 0.08 : ACIMA)
    const larguraDe = (item: Item) => Math.max(minima(item) * caneta, item.largura * u)
    const ocupada = linha.itens.reduce((s, i) => s + i.antes * u + larguraDe(i), (linha.itens.length - 1) * caneta * FOLGA)
    let x = { esquerda: 0, centro: 0.5, direita: 1 }[papel.alinhar] * (papel.largura - ocupada)
    linha.itens.forEach((item, i) => {
      x += item.antes * u + (i ? caneta * FOLGA : 0)
      const largura = larguraDe(item)
      const [giro, sobe, cresce] = [varia(0.022), varia(0.014) * h, 1 + varia(0.02)]
      const [cx, cy] = [x + largura / 2, y + h / 2 + sobe]
      const girar = (px: number, py: number): Ponto => {
        const [dx, dy] = [px - cx, (py - cy) * cresce]
        return [cx + dx - dy * giro, cy + dy + dx * giro]
      }
      // o eixo do risco fica meia caneta para dentro, e a tinta vai até a borda
      const dentro = Math.max(0, largura - caneta)
      for (const risco of item.letra.riscos) {
        const pontos = risco.map(([px, py]) =>
          girar(x + caneta / 2 + (px / 100) * dentro, y + caneta / 2 + sobe + (py / 100) * (h - caneta)),
        )
        tinta.push(riscar(pontos, { largura: caneta, dado }))
      }
      // o til e o circunflexo não podem passar das letras vizinhas
      const estreita = Math.min(1, (largura * 1.05) / (0.6 * h))
      for (const risco of item.letra.acentos) {
        const pontos = risco.map(([px, py]) => girar(cx + (px / 100) * h * estreita, y + sobe + (py / 100) * h))
        tinta.push(riscar(pontos, { largura: caneta * 0.78, dado }))
      }
      x += largura
    })
    y += h + (linha.abaixo && !papel.soCorpo ? h * ABAIXO : 0)
  })
  return { tinta: tinta.join(''), largura: papel.largura, altura: y }
}
