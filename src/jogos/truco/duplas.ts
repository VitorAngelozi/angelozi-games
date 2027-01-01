import { LADOS, type Lado } from './regras'

export const MAX_DUPLAS = 8

export interface Dupla {
  id: number
  nome: string
  pessoas: [string, string]
  /** Partidas ganhas desde que a mesa abriu. */
  vitorias: number
}

export const novaDupla = (id: number): Dupla => ({ id, nome: '', pessoas: ['', ''], vitorias: 0 })

/** Como todo mundo anota no papel quando ninguém inventa nome. */
const NOMES_DE_SEMPRE = ['Nós', 'Eles']

export const nomeDeReserva = (posicao: number) => NOMES_DE_SEMPRE[posicao] ?? `Dupla ${posicao + 1}`

/** O nome escolhido; sem ele, o das pessoas; sem nenhum, o de sempre. */
export function nomeDaDupla(dupla: Dupla, posicao: number): string {
  const pessoas = dupla.pessoas.map((p) => p.trim()).filter(Boolean)
  return dupla.nome.trim() || pessoas.join(' e ') || nomeDeReserva(posicao)
}

/** As duas primeiras da lista estão na mesa; as outras esperam a vez. */
export const nomesNaMesa = (duplas: readonly Dupla[]) =>
  LADOS.map((lado) => nomeDaDupla(duplas[lado]!, lado)) as [string, string]

/** Quem ganha fica: a dupla que perdeu vai para o fim da fila e a próxima senta no lugar dela. */
export function trocarPerdedora(duplas: readonly Dupla[], perdeu: Lado): Dupla[] {
  const [proxima, ...fila] = duplas.slice(2)
  if (!proxima) return [...duplas]
  const mesa = duplas.slice(0, 2)
  const saiu = mesa[perdeu]!
  mesa[perdeu] = proxima
  return [...mesa, ...fila, saiu]
}

export function problemaNasDuplas(duplas: readonly Dupla[]): string | null {
  const vistos = new Set<string>()
  for (const [i, dupla] of duplas.entries()) {
    const nome = nomeDaDupla(dupla, i)
    const chave = nome.toLocaleLowerCase('pt-BR')
    if (vistos.has(chave)) return `Tem duas duplas com o nome ${nome}. Mude um deles.`
    vistos.add(chave)
  }
  return null
}
