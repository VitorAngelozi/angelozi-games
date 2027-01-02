import { inteiroAleatorio, sortear, type Sorteador } from '../lib/aleatorio'
import type { Entrada, Tema } from './tipos'

/** Todos os temas misturados. */
export const TEMA_GERAL = 'geral'

export function entradasDoTema(temas: readonly Tema[], id: string): readonly Entrada[] {
  return temas.find((t) => t.id === id)?.palavras ?? temas.flatMap((t) => t.palavras)
}

/**
 * Sorteia uma palavra que ainda não saiu. Quando todas já saíram, libera as
 * palavras do tema de novo, menos a última, para ela não vir duas vezes seguidas.
 */
export function escolherEntrada(
  entradas: readonly Entrada[],
  usadas: readonly string[],
  sorteador: Sorteador = inteiroAleatorio,
): { entrada: Entrada; usadas: string[] } {
  let historico = [...usadas]
  let livres = entradas.filter(([palavra]) => !historico.includes(palavra))
  if (livres.length === 0) {
    const ultima = historico.at(-1)
    const doTema = new Set(entradas.map(([palavra]) => palavra))
    historico = historico.filter((palavra) => palavra === ultima || !doTema.has(palavra))
    livres = entradas.filter(([palavra]) => palavra !== ultima)
    if (livres.length === 0) livres = [...entradas]
  }
  const entrada = sortear(livres, sorteador)
  return { entrada, usadas: [...historico.filter((p) => p !== entrada[0]), entrada[0]] }
}
