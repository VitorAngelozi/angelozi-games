import { describe, expect, it } from 'vitest'
import { passarCara, sementeDe, trocarCara } from './caras'
import { parecidas } from './rosto'

describe('caras', () => {
  it('sem escolha, sai do nome, sem ligar para maiúscula e espaço', () => {
    expect(sementeDe(' Ana ')).toBe(sementeDe('ana'))
    expect(sementeDe('Ana')).not.toBe(sementeDe('Bia'))
  })

  it('cada troca traz uma cara bem diferente, e só para aquele nome', () => {
    const bia = sementeDe('Bia')
    for (let i = 0; i < 20; i++) {
      const antes = sementeDe('Ana')
      trocarCara('Ana')
      expect(parecidas(antes, sementeDe('Ana'))).toBe(false)
    }
    expect(sementeDe('Bia')).toBe(bia)
  })

  it('a cara escolhida sem nome vai para o nome escrito depois', () => {
    trocarCara('Jogador 1')
    const escolhida = sementeDe('Jogador 1')
    passarCara('Jogador 1', 'Caio')
    expect(sementeDe('Caio')).toBe(escolhida)
    expect(sementeDe('Jogador 1')).toBe('jogador 1')
  })

  it('quem já tem cara guardada fica com a sua', () => {
    trocarCara('Duda')
    const dela = sementeDe('Duda')
    trocarCara('Jogador 2')
    passarCara('Jogador 2', 'Duda')
    expect(sementeDe('Duda')).toBe(dela)
  })
})
