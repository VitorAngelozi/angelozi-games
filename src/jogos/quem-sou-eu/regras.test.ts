import { describe, expect, it } from 'vitest'
import {
  acertos,
  classificacao,
  configPadrao,
  corrigir,
  falaDoFim,
  problemaNaConfig,
  type Resposta,
} from './regras'

const respostas: Resposta[] = [
  { palavra: 'Praia', resultado: 'certo' },
  { palavra: 'Gato', resultado: 'pulou' },
  { palavra: 'Bola', resultado: 'tempo' },
]

describe('quem sou eu', () => {
  it('só o certo vale ponto, e dá para corrigir', () => {
    expect(acertos(respostas)).toBe(1)
    expect(acertos(corrigir(respostas, 1))).toBe(2)
    expect(acertos(corrigir(respostas, 2))).toBe(2)
    expect(corrigir(respostas, 0)[0]!.resultado).toBe('pulou')
    expect(respostas[0]!.resultado).toBe('certo')
  })

  it('classifica com empate no mesmo lugar', () => {
    const lugares = classificacao(['Ana', 'Bia', 'Caio', 'Duda'], [3, 7, 3, 0])
    expect(lugares.map((c) => [c.lugar, c.nome, c.pontos])).toEqual([
      [1, 'Bia', 7],
      [2, 'Ana', 3],
      [2, 'Caio', 3],
      [4, 'Duda', 0],
    ])
  })

  it('aponta o que impede de começar', () => {
    const config = (nomes: string[]) => ({ ...configPadrao(), nomes })
    expect(problemaNaConfig(configPadrao())).toBeNull()
    expect(problemaNaConfig(config(['Ana']))).toContain('pelo menos 2')
    expect(problemaNaConfig(config(['Ana', ' ana ']))).toContain('ana')
    expect(problemaNaConfig(config(Array(21).fill('')))).toContain('20')
  })

  it('fala o resultado', () => {
    expect(falaDoFim('Bia', respostas)).toBe('Acabou o tempo! Bia acertou uma.')
    expect(falaDoFim('Bia', [])).toBe('Acabou o tempo! Bia não acertou nenhuma.')
    expect(falaDoFim('Bia', [respostas[0]!, respostas[0]!])).toBe('Acabou o tempo! Bia acertou 2.')
  })
})
