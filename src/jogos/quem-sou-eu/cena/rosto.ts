import { achatar, dadoDe, desenhar, fechado, type Dado, type Ponto } from './caneta'

/**
 * Cada cara sai de uma semente: a mesma semente dá sempre a mesma cara. Toda
 * peça serve para todo mundo; quem não gostar da sua troca com um toque.
 * Tudo cabe numa folha de 200 por 230, com a testa livre para o bilhete.
 */
export type Cor = 'tinta' | 'papel' | 'branco' | 'vermelho'
export interface Camada {
  d: string
  cor: Cor
}
/** pensa: tentando ler o que tem na própria testa. */
export type Humor = 'pensa' | 'feliz' | 'susto'

export interface Cara {
  /** O que fica atrás da cabeça. */
  tras: Camada[]
  cabeca: Camada[]
  olhos: Camada[]
  pupilas: Camada[]
  frente: Camada[]
}

const CABECAS = [
  { meia: 72, d: 'M28 100C22 44 58 24 100 24C146 24 178 50 173 104C172 162 142 206 100 206C56 206 30 156 28 96' },
  { meia: 62, d: 'M38 98C34 40 62 20 100 20C138 20 166 42 163 98C164 156 152 214 101 214C52 214 38 154 38 92' },
  { meia: 70, d: 'M31 98C26 42 44 26 100 25C158 25 174 46 170 98C170 146 172 180 156 195C138 208 64 208 46 196C30 182 31 138 31 92' },
  { meia: 64, d: 'M44 90C42 40 70 23 102 23C134 23 160 44 158 88C162 114 182 134 180 164C176 198 142 208 100 208C58 208 24 196 21 164C20 134 40 116 44 84' },
]

/** Espelha no eixo do rosto. */
const espelho = (d: string) =>
  d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${200 - Number(x)} ${y}`)
const dosDois = (d: string) => d + espelho(d)

interface Cabelo {
  /** Manchas cheias de tinta. */
  tras?: string
  frente?: string
  /** Riscos soltos da caneta. */
  riscos?: string
  /** Brilhos: falhas da tinta, na cor do papel. */
  falhas?: string
  vermelho?: string
  pingos?: readonly Ponto[]
  tapaOrelha?: boolean
}

const caracois = (() => {
  const pontos: string[] = []
  for (let i = 0; i <= 150; i++) {
    const t = i / 150
    const angulo = Math.PI * (1.06 - 1.12 * t)
    const volta = t * 11 * 2 * Math.PI
    const x = 100 + 76 * Math.cos(angulo) + 16 * Math.cos(volta)
    const y = 98 - 72 * Math.sin(angulo) + 16 * Math.sin(volta)
    pontos.push(`${x.toFixed(1)} ${y.toFixed(1)}`)
  }
  return `M${pontos[0]}L${pontos.slice(1).join(' ')}`
})()

const nuvem = (cx: number, cy: number, raio: number, gomos: number) => {
  const p = (i: number, r: number) => {
    const a = (i / gomos) * 2 * Math.PI
    return `${(cx + r * Math.cos(a)).toFixed(0)} ${(cy + r * Math.sin(a)).toFixed(0)}`
  }
  let d = `M${p(0, raio)}`
  for (let i = 0; i < gomos; i++) d += `Q${p(i + 0.5, raio * 1.22)} ${p(i + 1, raio)}`
  return d
}

const CABELOS: readonly Cabelo[] = [
  // franja com chanel
  {
    tras: 'M18 156C4 90 14 10 100 8C188 10 196 92 183 156C176 170 160 166 156 152L44 152C40 168 24 170 18 156',
    frente: 'M28 98C28 44 60 22 100 22C142 22 174 46 172 98C162 84 150 78 142 66C120 74 82 74 60 66C50 78 38 86 28 98',
    falhas: 'M44 52C54 38 66 32 78 30M26 96C22 108 24 124 26 136',
    tapaOrelha: true,
  },
  // black power
  { tras: nuvem(100, 72, 82, 11), frente: 'M28 96C34 62 58 46 100 46C142 46 166 62 172 96C192 60 160 8 100 8C40 8 8 60 28 96', falhas: 'M34 40C44 24 58 14 72 10M146 16C158 24 166 32 172 44', tapaOrelha: true },
  // coque
  {
    tras: nuvem(106, -2, 20, 6),
    frente: 'M28 100C24 42 60 16 100 16C144 16 178 44 172 100C162 66 138 50 100 50C64 50 40 68 28 100',
    falhas: 'M58 48C64 36 78 28 92 24M108 24C124 28 138 38 144 50M98 -8C102 -14 112 -14 116 -8',
  },
  // topete
  { frente: 'M32 88C22 58 40 32 58 34C54 2 112 -18 154 4C142 8 140 12 142 16C172 18 182 52 170 88C164 66 152 54 132 52C98 58 66 50 54 54C44 60 36 72 32 88', falhas: 'M72 30C80 14 102 6 122 8M84 38C96 26 112 22 128 24' },
  // caracóis
  { riscos: caracois },
  // comprido, com a ponta virada para fora
  {
    tras: 'M22 92C12 30 58 6 100 6C144 6 190 32 180 92L184 150C184 180 194 198 208 208C188 222 160 220 146 200L54 200C40 220 12 222 -8 208C6 198 16 180 16 150L22 92',
    frente: 'M72 18C72 52 54 84 27 114C6 60 34 8 100 7C168 8 194 60 173 114C160 84 102 76 72 18',
    falhas: 'M22 128C22 152 18 176 8 194M179 132C180 154 184 176 194 194M96 24C110 42 128 54 148 62',
    tapaOrelha: true,
  },
  // maria-chiquinha
  {
    tras: dosDois('M34 62C4 30 -24 52 -12 84C-22 108 0 132 14 120C12 102 20 84 36 78L34 62'),
    frente: 'M28 98C26 44 60 18 100 18C142 18 176 44 172 98C160 68 140 52 102 34C64 52 42 68 28 98',
    falhas: dosDois('M4 62C-2 70 -2 82 0 92'),
    pingos: [[30, 70], [170, 70]],
  },
  // espetado
  { frente: 'M30 98L10 66L34 64L22 28L52 40L58 2L84 28L106 -10L118 28L148 4L148 40L180 28L168 64L192 68L171 98C160 68 136 56 100 56C66 56 42 68 30 98', falhas: 'M62 40L64 26M106 28L106 12M140 42L144 28' },
  // boné para trás
  { vermelho: 'M30 84C30 36 62 12 101 12C142 12 172 38 171 84C140 66 64 66 30 84', riscos: 'M30 84C64 66 140 66 171 84M101 12C98 28 98 44 99 64M96 6L106 6' },
  // três fios
  { riscos: 'M90 24C82 12 90 2 82 -10M101 22C100 8 108 0 104 -14M112 25C118 14 128 10 128 -2' },
  // careca que penteia de lado
  { frente: dosDois('M30 124C2 118 4 72 34 68C30 86 30 104 30 124'), riscos: 'M32 66C54 22 124 12 166 50M36 56C62 14 126 6 160 36M30 78C48 34 120 20 172 64' },
  // ondas
  { frente: 'M26 112C4 92 12 60 32 54C26 24 62 6 82 18C98 -4 134 0 144 20C172 18 186 48 172 62C192 78 188 100 173 112C170 90 160 74 146 68C130 78 112 62 98 68C80 76 66 64 52 70C38 76 30 90 26 112', falhas: 'M46 40C54 28 66 26 74 30M108 22C118 14 130 18 134 26' },
  // moicano
  { frente: 'M70 42L58 8L74 14L70 -20L88 -6L92 -38L106 -12L124 -32L124 -2L142 -12L132 16L144 14L130 42C112 34 88 34 70 42', falhas: 'M86 20C84 8 86 -2 88 -8M104 18C104 4 106 -6 110 -14M120 20C122 10 126 4 128 0', riscos: 'M52 50L56 46M42 64L45 59M64 40L68 37M148 50L144 46M158 64L155 59M136 40L132 37' },
  // tranças
  {
    frente: 'M28 96C24 40 60 14 100 14C142 14 178 42 172 96C162 66 140 48 100 30C62 48 40 66 28 96',
    riscos: dosDois('M36 70C14 108 20 150 12 190M28 84C2 116 4 142 -6 176M44 56C24 94 30 120 30 130'),
    pingos: [[12, 194], [-7, 180], [188, 194], [207, 180]],
  },
  // laço
  {
    frente: 'M28 98C24 44 58 18 100 18C144 18 178 44 172 98C166 82 156 72 140 68C112 78 78 76 58 58C50 74 38 86 28 98',
    vermelho: 'M100 8C84 -12 62 -28 52 -18C44 -4 50 22 60 28C74 30 90 20 100 8C112 22 128 30 142 26C152 16 156 -8 148 -20C136 -28 114 -12 100 8',
    riscos: 'M70 -4L84 4M132 -6L117 3',
  },
  // touca de pompom
  {
    tras: nuvem(100, -12, 20, 8),
    vermelho: 'M34 66C34 26 66 8 100 8C136 8 168 26 167 66L34 66',
    frente: 'M26 62C66 54 136 54 175 62C178 72 177 82 174 90C136 80 64 80 27 90C24 82 24 72 26 62',
    falhas: 'M44 66L45 78M66 63L67 75M89 62L89 73M112 62L112 73M134 63L133 75M156 66L155 78',
  },
]

const NARIZES = [
  'M101 128C96 142 84 158 92 164C98 168 108 165 113 160',
  'M90 150C80 154 82 168 93 166C97 172 107 172 110 166C121 168 122 154 112 150',
  'M91 138C86 162 90 169 100 169C112 169 114 161 109 140',
  'M102 130L85 163L111 165',
  'M97 124C92 146 78 168 96 172C110 174 120 168 122 158',
  'M92 156C96 164 108 164 112 155',
]

const BOCAS_PENSANDO = [
  { riscos: 'M72 190C86 181 108 193 132 179' },
  // língua de quem faz força para pensar
  { riscos: 'M70 180C90 191 116 190 136 176', vermelho: 'M112 186C112 204 132 206 131 180C126 184 118 186 112 186' },
  { riscos: 'M108 178C95 175 92 192 105 193C118 193 118 178 104 178' },
  { branco: 'M72 178C90 174 112 174 130 177C134 184 133 192 128 196C110 199 90 199 74 196C68 190 68 184 72 178', riscos: 'M88 177L87 196M101 176L101 198M115 177L116 196' },
  { riscos: 'M78 187L124 184M126 176C131 181 131 188 127 193' },
  { riscos: 'M70 186C76 178 82 178 87 186C92 194 98 194 103 186C108 178 114 178 119 186C123 192 128 191 132 185' },
] as readonly { riscos: string; vermelho?: string; branco?: string }[]

const OCULOS = [
  'M72 102C50 100 46 150 72 151C98 152 96 102 70 102M128 102C106 100 102 150 128 151C154 152 152 102 126 102M94 122C98 117 102 117 106 122',
  'M50 106L95 104L94 148L53 150L50 106M105 104L150 106L147 150L106 148L105 104M95 118L105 118',
  'M42 100C60 108 80 104 95 110C98 130 90 150 72 150C54 150 50 128 42 100M158 100C140 108 120 104 105 110C102 130 110 150 128 150C146 150 150 128 158 100M95 116C98 113 102 113 105 116',
]

/** Escolhido a dedo: com ele, Jogador 1, 2, 3... já nascem bem diferentes. */
const SEMENTE = 'se:'

const cheia = (d: string, dado: Dado, cor: Cor): Camada[] => [
  { cor, d: achatar(d).map((p) => fechado(p)).join('') },
  { cor, d: desenhar(d, { largura: 5, dado }) },
]

function sortear(semente: string) {
  const dado = dadoDe(SEMENTE + semente)
  for (let i = 0; i < 4; i++) dado()
  const tirar = <T>(lista: readonly T[]): T => lista[Math.floor(dado() * lista.length)]!
  const tem = (chance: number) => dado() < chance
  return {
    dado,
    cabelo: tirar(CABELOS),
    cabeca: tirar(CABECAS),
    nariz: tirar(NARIZES),
    boca: tirar(BOCAS_PENSANDO),
    oculos: tem(0.38) ? tirar(OCULOS) : null,
    olho: { raio: 14 + dado() * 6, vao: 25 + dado() * 4, torto: tem(0.35) ? 4 : 0, cilios: tem(0.3), pesado: tem(0.28) },
    // mais raros que o resto: mudam a cara inteira
    pelos: tem(0.22) ? tirar(['bigode', 'barba', 'rala'] as const) : null,
    enfeite: tirar([null, null, 'sardas', 'rosado', 'pinta', 'brinco'] as const),
    sobrancelha: tirar([0, 1, 2, 3]),
  }
}

/** Cabelo e cabeça são o que se reconhece de longe. */
export function parecidas(uma: string, outra: string): boolean {
  const [a, b] = [sortear(uma), sortear(outra)]
  return a.cabelo === b.cabelo || a.cabeca === b.cabeca
}

export function caraDe(semente: string, humor: Humor = 'pensa', grossura = 8): Cara {
  const { dado, cabelo, cabeca, nariz, boca, oculos, olho, pelos, enfeite, sobrancelha } = sortear(semente)
  const risco = (d: string, largura = grossura): Camada => ({ cor: 'tinta', d: desenhar(d, { largura, dado, tremor: 1.2 }) })

  const tras: Camada[] = []
  const frente: Camada[] = []
  const olhos: Camada[] = []
  const pupilas: Camada[] = []
  const rosto: Camada[] = []

  // a cabeça mais estreita leva o cabelo junto
  const ajuste = (cabeca.meia + 4) / 76
  const noCabelo = (d: string) =>
    d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${(100 + (Number(x) - 100) * ajuste).toFixed(1)} ${y}`)

  if (cabelo.tras) tras.push(...cheia(noCabelo(cabelo.tras), dado, 'tinta'))

  const orelha = 100 - cabeca.meia
  const orelhas = dosDois(`M${orelha + 3} 116C${orelha - 15} 106 ${orelha - 20} 128 ${orelha - 11} 141C${orelha - 6} 150 ${orelha + 3} 147 ${orelha + 4} 142`)
  if (!cabelo.tapaOrelha) {
    rosto.push({ cor: 'papel', d: achatar(orelhas).map((p) => fechado(p)).join('') }, risco(orelhas))
  }
  rosto.push({ cor: 'papel', d: achatar(cabeca.d).map((p) => fechado(p)).join('') }, risco(cabeca.d, grossura * 1.1))

  // as duas primeiras voltas dos óculos são as lentes; a última, a ponte
  if (oculos) olhos.push({ cor: 'branco', d: achatar(oculos).slice(0, 2).map((p) => fechado(p)).join('') })
  // sempre de olho no bilhete
  for (const lado of [-1, 1]) {
    const cx = 100 + lado * olho.vao + 0.5
    const cy = 127
    const r = olho.raio + (lado > 0 ? olho.torto : 0) + (humor === 'susto' ? 3 : 0)
    if (humor === 'feliz') {
      // dentro dos óculos o olho fechado não pode encostar no aro
      const m = oculos ? 11 : r
      const y = oculos ? cy + 3 : cy
      pupilas.push(risco(`M${cx - m} ${y + 4}C${cx - m * 0.6} ${y - m} ${cx + m * 0.6} ${y - m} ${cx + m} ${y + 3}`, grossura * (oculos ? 0.9 : 1.1)))
      continue
    }
    const volta = `M${cx + 3} ${cy - r}C${cx - r * 1.2} ${cy - r * 1.1} ${cx - r * 1.3} ${cy + r} ${cx} ${cy + r}C${cx + r * 1.3} ${cy + r} ${cx + r * 1.25} ${cy - r} ${cx - 3} ${cy - r}`
    if (!oculos) olhos.push({ cor: 'branco', d: achatar(volta).map((p) => fechado(p)).join('') }, risco(volta, grossura * 0.8))
    const meia = r * 0.43
    const [px, py] = humor === 'susto' ? [cx, cy] : [cx - lado * r * 0.2, cy - r + meia + 2]
    pupilas.push({ cor: 'tinta', d: bolota(px, py, humor === 'susto' ? meia * 0.7 : meia, dado) })
    if (olho.pesado && humor === 'pensa' && !oculos) {
      frente.push(risco(`M${cx - r - 2} ${cy + r + 7}C${cx - r * 0.4} ${cy + r + 12} ${cx + r * 0.4} ${cy + r + 12} ${cx + r} ${cy + r + 6}`, grossura * 0.55))
    }
    if (olho.cilios && !oculos) {
      const fora = (x: number, y: number) => `${cx + lado * x} ${cy + y}`
      olhos.push({
        cor: 'tinta',
        d: desenhar(`M${fora(r * 0.75, -r * 0.7)}L${fora(r * 1.35, -r * 1.15)}M${fora(r * 1, -r * 0.2)}L${fora(r * 1.65, -r * 0.45)}`, { largura: grossura * 0.7, dado, afina: true }),
      })
    }
  }
  if (oculos) olhos.push(risco(oculos, grossura * 1.05))

  const cima = humor === 'pensa' ? 0 : -6
  const SOBRANCELHAS = [
    `M50 ${104 + cima}C58 ${95 + cima} 72 ${93 + cima} 84 ${99 + cima}M118 ${92 + cima}C130 ${84 + cima} 144 ${86 + cima} 152 ${95 + cima}`,
    `M48 ${100 + cima}C60 ${94 + cima} 74 ${95 + cima} 86 ${103 + cima}M114 ${103 + cima}C126 ${95 + cima} 140 ${94 + cima} 152 ${100 + cima}`,
    `M50 ${94 + cima}C62 ${84 + cima} 76 ${86 + cima} 84 ${94 + cima}M116 ${94 + cima}C124 ${86 + cima} 138 ${84 + cima} 150 ${94 + cima}`,
    `M52 ${102 + cima}L86 ${94 + cima}M116 ${98 + cima}C126 ${88 + cima} 142 ${88 + cima} 150 ${98 + cima}`,
  ]
  frente.push(risco(SOBRANCELHAS[sobrancelha]!, grossura * 1.15))

  if (enfeite === 'rosado' && pelos !== 'rala') {
    frente.push({ cor: 'vermelho', d: desenhar(dosDois(`M44 158L56 150M49 166L65 155M58 169L70 161`), { largura: 3.6, dado }) })
  }
  if (enfeite === 'sardas') {
    for (const [x, y] of [[52, 156], [62, 162], [58, 150], [140, 152], [148, 158], [137, 163]] as const) {
      frente.push({ cor: 'tinta', d: bolota(x, y, 2.6, dado) })
    }
  }
  if (enfeite === 'pinta') frente.push({ cor: 'tinta', d: bolota(140, 172, 4, dado) })

  if (pelos === 'barba') {
    frente.push(
      ...cheia(`M${orelha + 4} 138C${orelha + 4} 200 64 226 100 226C138 226 ${196 - orelha} 200 ${196 - orelha} 138C${190 - orelha} 160 142 170 132 168C112 164 90 164 70 168C58 170 ${orelha + 12} 160 ${orelha + 4} 138`, dado, 'tinta'),
    )
  }
  if (pelos === 'rala') {
    for (let i = 0; i < 44; i++) {
      const a = Math.PI * (0.08 + 0.84 * dado())
      const r = 0.78 + 0.17 * dado()
      const [x, y] = [100 + cabeca.meia * r * Math.cos(a), 130 + 79 * r * Math.sin(a)]
      // a boca fica limpa
      if (Math.abs(x - 101) < 38 && y < 198) continue
      frente.push({ cor: 'tinta', d: bolota(x, y, 1.9, dado) })
    }
  }
  const naBarba = pelos === 'barba'
  const desce = (d: string) =>
    pelos === 'bigode' ? d.replace(/(-?\d+) (-?\d+)/g, (_, x, y) => `${x} ${188 + (Number(y) - 188) * 0.8 + 6}`) : d

  if (humor === 'feliz') {
    frente.push(...cheia('M62 172C84 180 118 180 140 170C138 198 122 210 101 210C80 210 64 198 62 172', dado, naBarba ? 'branco' : 'tinta'))
    frente.push({ cor: 'vermelho', d: fechado(achatar('M78 197C88 188 114 188 124 196C118 206 84 207 78 197')[0]!) })
    frente.push({ cor: 'branco', d: fechado(achatar('M70 177C90 183 114 183 133 176L130 185C112 190 90 190 73 186L70 177')[0]!) })
  } else if (humor === 'susto') {
    frente.push(...cheia('M101 180C90 180 89 197 102 197C114 197 113 180 101 180', dado, naBarba ? 'branco' : 'tinta'))
  } else {
    for (const cor of ['branco', 'vermelho'] as const) {
      if (boca[cor]) frente.push({ cor, d: fechado(achatar(desce(boca[cor]))[0]!) }, risco(desce(boca[cor]), grossura * 0.75))
    }
    const aberta = boca.branco || boca.vermelho
    frente.push(
      naBarba && !aberta ? { cor: 'papel', d: desenhar(boca.riscos, { largura: grossura, dado }) } : risco(desce(boca.riscos), boca.branco ? grossura * 0.75 : grossura),
    )
  }
  frente.push(risco(nariz))
  if (pelos === 'bigode') {
    frente.push(...cheia('M100 168C88 162 66 166 56 182C70 184 88 186 100 176C112 186 132 184 146 181C136 166 112 162 100 168', dado, 'tinta'))
  }

  if (cabelo.frente) frente.push(...cheia(noCabelo(cabelo.frente), dado, 'tinta'))
  if (cabelo.vermelho) frente.push(...cheia(noCabelo(cabelo.vermelho), dado, 'vermelho'))
  if (cabelo.riscos) frente.push(risco(noCabelo(cabelo.riscos), grossura * (cabelo.frente || cabelo.vermelho ? 0.9 : 1.05)))
  if (cabelo.falhas) frente.push({ cor: 'papel', d: desenhar(noCabelo(cabelo.falhas), { largura: 3.4, dado, afina: true }) })
  for (const [x, y] of cabelo.pingos ?? []) frente.push({ cor: 'vermelho', d: bolota(100 + (x - 100) * ajuste, y, 8, dado) })
  if (enfeite === 'brinco') {
    for (const lado of [-1, 1]) frente.push({ cor: 'vermelho', d: bolota(100 + lado * (cabeca.meia + 9), 158, 8, dado) })
  }

  return { tras, cabeca: rosto, olhos, pupilas, frente }
}

function bolota(x: number, y: number, raio: number, dado: Dado): string {
  const giro = dado() * 6
  return fechado(
    Array.from({ length: 8 }, (_, i): Ponto => {
      const r = raio * (1.04 + 0.16 * dado())
      return [x + r * Math.cos(giro + i * 0.785), y + r * Math.sin(giro + i * 0.785)]
    }),
  )
}
