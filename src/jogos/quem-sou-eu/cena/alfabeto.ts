import { achatar, type Ponto } from './caneta'

/**
 * Letra de quem escreve com pressa e quer que a sala inteira leia: o caminho da
 * mão em cada letra, numa caixa de 100 por 100 que estica para encher o papel.
 */
const LETRAS: Record<string, readonly [largura: number, caminho: string]> = {
  A: [1.02, 'M3 100C16 66 30 32 47 0M46 1C62 32 79 66 97 99M19 69L83 65'],
  B: [0.92, 'M9 2L7 100M7 4C46 -5 86 2 84 25C82 44 48 49 11 50M12 50C56 45 96 54 95 76C92 102 46 103 6 97'],
  C: [0.94, 'M94 20C80 -3 44 -7 22 16C-3 44 1 82 28 96C52 107 80 100 96 82'],
  D: [1, 'M9 2L8 99M6 3C54 -5 96 16 95 50C93 86 52 104 6 98'],
  E: [0.82, 'M93 2C62 4 36 4 9 4L8 97C38 97 66 96 96 94M10 50L80 47'],
  F: [0.8, 'M95 2C62 4 36 4 9 4L8 100M10 51L80 48'],
  G: [1, 'M90 18C74 -4 40 -5 20 17C-3 46 1 84 28 97C54 107 80 100 93 84L93 54L56 55'],
  H: [1, 'M8 1L7 99M92 0L93 100M8 50L92 48'],
  I: [0.28, 'M50 0L48 100'],
  J: [0.72, 'M82 0C84 30 86 56 78 80C68 104 24 106 5 80'],
  K: [0.94, 'M9 0L8 100M91 1C64 22 40 40 14 55M34 43C56 62 78 82 97 100'],
  L: [0.78, 'M10 0L8 96C38 96 66 95 97 93'],
  M: [1.26, 'M5 100C8 66 11 34 14 1L50 68L86 0C89 34 92 66 95 100'],
  N: [1.04, 'M8 100L9 1L91 99L92 0'],
  O: [1.08, 'M54 1C20 -3 2 24 3 52C4 82 22 100 50 99C80 98 98 78 97 48C96 20 80 1 44 1'],
  P: [0.88, 'M9 2L7 100M7 4C52 -6 95 4 93 30C91 56 54 62 10 59'],
  Q: [1.1, 'M54 1C20 -3 2 24 3 52C4 82 22 98 50 97C80 96 98 78 97 48C96 20 80 1 44 1M58 68L98 105'],
  R: [0.94, 'M9 2L7 100M7 4C50 -5 92 2 90 27C88 50 52 56 10 55M42 55C60 68 80 84 98 100'],
  S: [0.88, 'M91 15C74 -5 22 -6 11 20C3 42 36 46 54 51C80 57 100 66 92 84C79 107 28 104 5 84'],
  T: [0.9, 'M2 4L98 3M51 4L49 100'],
  U: [1, 'M8 0C6 24 4 50 8 70C15 109 84 109 91 70C95 48 93 24 93 0'],
  V: [1, 'M3 0C17 34 33 68 49 99C65 66 83 32 97 0'],
  W: [1.34, 'M2 0C8 34 16 68 25 99L50 32L75 99C85 66 92 34 98 0'],
  X: [0.94, 'M5 1C34 32 66 68 96 100M94 0C64 34 34 66 4 99'],
  Y: [0.94, 'M3 0C17 20 33 38 50 54M97 0C82 20 66 38 50 54L48 100'],
  Z: [0.88, 'M6 4L93 3L6 97L97 95'],
  0: [0.86, 'M54 1C20 -3 2 24 3 52C4 82 22 100 50 99C80 98 98 78 97 48C96 20 80 1 44 1'],
  1: [0.5, 'M8 26C26 18 46 8 62 1L60 100'],
  2: [0.84, 'M8 24C14 -7 88 -10 87 26C86 52 40 76 8 96C36 96 66 95 96 94'],
  3: [0.84, 'M10 11C34 -5 87 -5 85 24C83 43 56 48 34 48C68 45 97 56 92 77C84 107 28 104 5 86'],
  4: [0.9, 'M60 0C42 24 24 46 5 69L97 67M72 38L70 100'],
  5: [0.84, 'M88 3L20 4L13 46C42 33 94 36 92 68C89 106 30 106 5 86'],
  6: [0.84, 'M80 3C40 14 5 44 7 72C9 106 90 107 92 72C92 42 30 40 11 68'],
  7: [0.84, 'M5 4L94 3C72 34 52 66 41 100M28 53L78 51'],
  8: [0.86, 'M50 48C6 40 4 1 50 1C96 2 94 40 50 48C-2 58 -2 99 50 99C102 100 102 58 50 48'],
  9: [0.84, 'M90 32C86 -7 9 -10 8 30C9 62 78 58 90 30C90 60 78 84 52 100'],
  '-': [0.42, 'M8 54L92 52'],
  '’': [0.22, 'M56 0L38 24'],
  ',': [0.24, 'M56 92L36 118'],
  '.': [0.22, 'M49 94L51 99'],
  ':': [0.22, 'M49 38L51 43M49 92L51 97'],
  '!': [0.26, 'M51 0L48 68M49 95L51 100'],
  '?': [0.78, 'M7 22C13 -7 90 -9 89 26C88 48 50 50 50 72M49 95L51 100'],
  '/': [0.5, 'M92 0L8 100'],
  '+': [0.7, 'M50 24L49 82M12 53L90 52'],
  '&': [1, 'M96 96C66 74 24 40 24 20C26 -6 70 -4 68 20C66 42 6 50 6 78C10 110 72 104 92 58'],
  º: [0.5, 'M54 1C20 -3 10 10 12 24C16 48 88 48 88 20C86 4 70 0 44 2M14 64L88 63'],
}

/** Em porcentagem da altura da letra, a partir do meio dela e do topo para cima. */
const ACENTOS: Record<string, string> = {
  '\u0301': 'M-7 -13L17 -30',
  '\u0300': 'M7 -13L-17 -30',
  '\u0302': 'M-23 -12L0 -29L23 -12',
  '\u0303': 'M-27 -14C-17 -31 -6 -29 1 -22C8 -15 18 -14 27 -30',
  '\u0308': 'M-17 -20L-15 -18M15 -20L17 -18',
  '\u0327': 'M3 104C0 110 -2 114 -5 117C22 115 20 138 -10 133',
}

export interface Letra {
  /** Largura em relação à altura, na letra de proporção normal. */
  largura: number
  riscos: readonly (readonly Ponto[])[]
  acentos: readonly (readonly Ponto[])[]
  /** Precisa de espaço em cima (acento) ou embaixo (cedilha). */
  acima: boolean
  abaixo: boolean
  /** Menor largura, em grossuras de caneta. */
  minima: number
}

const prontas = new Map<string, Letra | null>()

/** null quando a caneta não sabe escrever esse sinal. */
export function letra(sinal: string): Letra | null {
  const chave = sinal.toLocaleUpperCase('pt-BR')
  if (!prontas.has(chave)) {
    const [base = '', ...marcas] = chave.normalize('NFD').replace(/['`´]/, '’')
    const achada = LETRAS[base]
    const sabe = achada && marcas.every((m) => ACENTOS[m])
    prontas.set(
      chave,
      sabe
        ? {
            largura: achada[0],
            riscos: achatar(achada[1]),
            acentos: marcas.flatMap((m) => achatar(ACENTOS[m]!)),
            acima: marcas.some((m) => m !== '\u0327'),
            abaixo: marcas.includes('\u0327') || base === ',',
            minima: base === '-' ? 2.7 : 1,
          }
        : null,
    )
  }
  return prontas.get(chave)!
}

export const sabeEscrever = (texto: string) => [...texto.normalize('NFC')].every((s) => /\s/.test(s) || letra(s))
