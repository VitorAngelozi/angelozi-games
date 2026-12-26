/** [palavra, palavra parecida, dica para o impostor] */
export type Entrada = readonly [palavra: string, parecida: string, dica: string]

export interface Tema {
  id: string
  nome: string
  palavras: readonly Entrada[]
}
