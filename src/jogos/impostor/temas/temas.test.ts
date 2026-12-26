import { describe, expect, it } from 'vitest'
import { temas } from '.'

const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

/** Começo de cada pedaço: na dica, o mesmo radical entregaria o jogo (Teclado → "Teclas"). */
const pedacos = (texto: string) => normalizar(texto).split(/[^a-z0-9]+/).filter((p) => p.length > 3).map((p) => p.slice(0, 4))

describe('temas', () => {
  it('são 20, com ids e nomes únicos, e passam de 1.000 palavras', () => {
    expect(temas).toHaveLength(20)
    expect(new Set(temas.map((t) => t.id)).size).toBe(20)
    expect(new Set(temas.map((t) => t.nome)).size).toBe(20)
    expect(temas.flatMap((t) => t.palavras).length).toBeGreaterThan(1000)
  })

  it.each(temas.map((t) => [t.nome, t] as const))('%s', (_, tema) => {
    expect(tema.palavras.length).toBeGreaterThanOrEqual(50)

    const problemas: string[] = []
    const vistas = new Set<string>()
    for (const entrada of tema.palavras) {
      const [palavra, parecida, dica] = entrada
      const nome = entrada.join(' / ')
      if (entrada.some((texto) => !texto || texto !== texto.trim())) problemas.push(`vazio ou com espaço sobrando: ${nome}`)
      if (vistas.has(normalizar(palavra))) problemas.push(`repetida: ${nome}`)
      vistas.add(normalizar(palavra))
      if (normalizar(palavra) === normalizar(parecida)) problemas.push(`parecida igual: ${nome}`)
      const naDica = pedacos(dica)
      if (pedacos(palavra).some((p) => naDica.includes(p))) problemas.push(`dica entrega: ${nome}`)
      if (normalizar(dica) === normalizar(palavra)) problemas.push(`dica igual: ${nome}`)
      if (Math.max(palavra.length, parecida.length) > 24) problemas.push(`longa demais: ${nome}`)
    }
    expect(problemas).toEqual([])
  })
})
