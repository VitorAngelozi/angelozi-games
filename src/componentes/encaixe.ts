/**
 * Encaixe do letreiro: a fonte tem um eixo de largura (de 50% a 150%), então
 * uma palavra pode encher a linha sem mudar de altura. Primeiro mexe na
 * largura da letra; só o que faltar é esticado ou apertado de verdade.
 */

export interface Linha {
  texto: string
  /** Tamanho da letra em px. */
  corpo: number
  /** font-stretch em % */
  largura: number
  /** Escala horizontal do que o eixo da fonte não alcançou. */
  escala: number
  /** Escala vertical, para usar a altura que sobrou. */
  altura: number
  /** Quanto a linha ocuparia sem a escala, em px. */
  natural: number
  /** Da linha de base até o topo e até o pé da tinta, em em. */
  acima: number
  abaixo: number
  /** Altura da caixa da fonte acima menos abaixo da linha de base, em em. */
  desvio: number
}

const APERTADA = 50
const NORMAL = 100
const LARGA = 150
const CORPO_DE_PROVA = 100

const familia = () => getComputedStyle(document.documentElement).getPropertyValue('--font-letra')

/**
 * Largura do texto, em em, em cada `font-stretch` pedido. O elemento de prova
 * entra e sai da página na mesma tarefa: nunca chega a ser desenhado.
 */
function medir(texto: string, larguras: readonly number[]): number[] {
  const prova = document.createElement('span')
  prova.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font:900 ${CORPO_DE_PROVA}px ${familia()};font-variant-numeric:tabular-nums;word-spacing:0.06em`
  prova.textContent = texto
  document.body.append(prova)
  const medidas = larguras.map((l) => {
    prova.style.fontStretch = `${l}%`
    return prova.getBoundingClientRect().width / CORPO_DE_PROVA
  })
  prova.remove()
  return medidas
}

let caneta: CanvasRenderingContext2D | null = null

function medirAltura(texto: string) {
  caneta ??= document.createElement('canvas').getContext('2d')!
  caneta.font = `900 ${CORPO_DE_PROVA}px ${familia()}`
  const m = caneta.measureText(texto)
  return {
    acima: m.actualBoundingBoxAscent / CORPO_DE_PROVA,
    abaixo: Math.max(0, m.actualBoundingBoxDescent / CORPO_DE_PROVA),
    desvio: (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / CORPO_DE_PROVA,
  }
}

interface Limites {
  /** Largura a preencher, em px. */
  largura: number
  /** Maior corpo de letra que cabe, em px. */
  corpo: number
  /** Até quanto dá para apertar e esticar além do que a fonte já faz. */
  aperto: number
  estica: number
  /** Até quanto a letra pode crescer só na altura, quando sobra espaço. */
  altura: number
  /** Usa este texto para as medidas: a caixa não muda quando o texto muda. */
  molde?: string
}

function encaixarLinha(texto: string, { largura, corpo: teto, aperto, estica, molde = texto }: Limites): Linha {
  const [min, meio, max] = medir(molde, [APERTADA, NORMAL, LARGA]) as [number, number, number]
  const corpo = Math.min(teto, largura / (min * aperto))
  const pedida = largura / corpo
  const eixo =
    pedida <= meio
      ? APERTADA + ((pedida - min) / (meio - min)) * (NORMAL - APERTADA)
      : NORMAL + ((pedida - meio) / (max - meio)) * (LARGA - NORMAL)
  const larguraDaLetra = Math.round(Math.min(LARGA, Math.max(APERTADA, eixo)) * 10) / 10
  const natural = medir(molde, [larguraDaLetra])[0]!
  return {
    texto,
    corpo,
    largura: larguraDaLetra,
    escala: Math.min(estica, pedida / natural),
    altura: 1,
    natural: natural * corpo,
    ...medirAltura(molde),
  }
}

/** Todas as formas de dividir as palavras em até `maximo` linhas, das com menos linhas para as com mais. */
function quebras(palavras: readonly string[], maximo: number): string[][] {
  const inteira = [palavras.join(' ')]
  if (maximo === 1) return [inteira]
  const divididas = palavras.slice(1).flatMap((_, i) => {
    const primeira = palavras.slice(0, i + 1).join(' ')
    return quebras(palavras.slice(i + 1), maximo - 1).map((resto) => [primeira, ...resto])
  })
  return [inteira, ...divididas].sort((a, b) => a.length - b.length)
}

/** Uma linha só com "1" ou "e" fica solta demais: pelo menos uma palavra precisa ter corpo. */
const temCorpo = (linha: string) => linha.split(' ').some((palavra) => palavra.length > 2)

/** Quebra o texto do jeito que deixa a menor letra o maior possível. */
export function encaixar(texto: string, limites: Limites, maximoDeLinhas = 1): Linha[] {
  const minimas = new Map<string, number>()
  const corpoDe = (linha: string, linhas: number) => {
    if (!minimas.has(linha)) minimas.set(linha, medir(linha, [APERTADA])[0]!)
    return Math.min(limites.corpo / linhas, limites.largura / (minimas.get(linha)! * limites.aperto))
  }

  let melhor = [texto]
  let menorCorpo = 0
  if (maximoDeLinhas > 1) {
    for (const opcao of quebras(texto.split(/\s+/), maximoDeLinhas)) {
      if (opcao.length > 1 && !opcao.every(temCorpo)) continue
      const corpo = Math.min(...opcao.map((linha) => corpoDe(linha, opcao.length)))
      if (corpo > menorCorpo) [melhor, menorCorpo] = [opcao, corpo]
    }
  }
  const corpo = limites.corpo / melhor.length
  const linhas = melhor.map((linha) => encaixarLinha(linha, { ...limites, corpo }))
  // a mesma escala em todas, para o traço combinar de uma linha para a outra
  const altura = Math.min(limites.altura, ...linhas.map((linha) => corpo / linha.corpo))
  return linhas.map((linha) => ({ ...linha, altura }))
}
