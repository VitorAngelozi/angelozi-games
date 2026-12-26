/** Devolve um inteiro em [0, max). Trocável nos testes. */
export type Sorteador = (max: number) => number

const LIMITE = 2 ** 32

/**
 * Inteiro aleatório em [0, max), sem viés: descarta os valores que sobram
 * no fim da faixa em vez de deixar o `%` favorecer os números menores.
 */
export const inteiroAleatorio: Sorteador = (max) => {
  if (!Number.isInteger(max) || max < 1 || max > LIMITE) {
    throw new RangeError(`max inválido: ${max}`)
  }
  const teto = LIMITE - (LIMITE % max)
  const buffer = new Uint32Array(1)
  let valor: number
  do {
    crypto.getRandomValues(buffer)
    valor = buffer[0]!
  } while (valor >= teto)
  return valor % max
}

export function sortear<T>(lista: readonly T[], sorteador: Sorteador = inteiroAleatorio): T {
  if (lista.length === 0) throw new RangeError('lista vazia')
  return lista[sorteador(lista.length)]!
}

/** Fisher-Yates. Não altera a lista recebida. */
export function embaralhar<T>(lista: readonly T[], sorteador: Sorteador = inteiroAleatorio): T[] {
  const copia = [...lista]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = sorteador(i + 1)
    ;[copia[i], copia[j]] = [copia[j]!, copia[i]!]
  }
  return copia
}
