import { dadoDe, desenhar, type Ponto } from './caneta'

/** O papel amassado, numa caixa de 200 por 200: as pontas da borda e os nós de onde saem as dobras. */
const P: Record<string, Ponto> = {
  a: [48, 22], b: [84, 5], c: [110, 17], d: [146, 10], e: [168, 38], f: [193, 62], g: [185, 97], h: [197, 127], i: [173, 149],
  j: [158, 185], k: [120, 177], l: [92, 196], m: [60, 181], n: [25, 171], o: [19, 137], p: [4, 103], q: [21, 77], r: [20, 44],
  V: [72, 66], W: [132, 58], X: [106, 114], Y: [54, 130], Z: [150, 138],
}

/** Cada face, com a luz que pega: mais clara ou mais escura que a folha. */
const FACES: readonly [pontas: string, luz: number][] = [
  ['raV', -0.3], ['abV', 0.3], ['bWV', 0], ['bcW', -0.34], ['cdW', 0.36], ['deW', -0.12], ['efW', 0.12], ['fgW', -0.4],
  ['qrV', 0.08], ['pqV', -0.16], ['pVY', 0.32], ['VXY', -0.1], ['VWX', 0.22], ['WgX', -0.22], ['gZX', 0.1], ['ghZ', 0.34],
  ['hiZ', -0.14], ['ijZ', -0.46], ['jkZ', -0.24], ['XZk', -0.36], ['XklY', 0.14], ['lmY', -0.28], ['mnY', 0.26], ['noY', -0.38], ['opY', -0.08],
]
/** Só as dobras mais fundas viram risco. */
const VINCOS = ['bWX', 'VXYn', 'XZi', 'VX', 'Yp', 'Wf', 'Xk']

const caminho = (pontas: string) => `M${[...pontas].map((ponta) => P[ponta]!.join(' ')).join('L')}`
const BORDA = 'abcdefghijklmnopqr'

export const AMASSADO: readonly Ponto[] = [...BORDA].map((ponta) => P[ponta]!)

const dado = dadoDe('amassado')
export const bolinha = {
  papel: `${caminho(BORDA)}Z`,
  faces: FACES.map(([pontas, luz]) => ({
    d: `${caminho(pontas)}Z`,
    luz: Math.abs(luz),
    cor: luz > 0 ? 'var(--color-papel)' : 'var(--color-caneta)',
  })),
  vincos: VINCOS.map((pontas) => desenhar(caminho(pontas), { largura: 4.5, dado, afina: true })).join(''),
}
