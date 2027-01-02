import { describe, expect, it } from 'vitest'
import { alto, estaNaTesta, giroParaLer, ladoDeCima, lerGesto } from './inclinacao'

const arredondado = (beta: number, gamma: number) => {
  const { x, y, z } = alto(beta, gamma)
  return [x, y, z].map((n) => Math.round(n * 100) / 100 + 0)
}

describe('inclinação', () => {
  it('sabe de que lado fica o alto', () => {
    expect(arredondado(0, 0)).toEqual([0, 0, 1]) // na mesa, tela para o teto
    expect(arredondado(180, 0)).toEqual([0, 0, -1]) // tela para o chão
    expect(arredondado(90, 0)).toEqual([0, 1, 0]) // em pé
    expect(arredondado(0, -90)).toEqual([1, 0, 0]) // deitado, lado direito para cima
    expect(arredondado(0, 90)).toEqual([-1, 0, 0]) // deitado, lado esquerdo para cima
  })

  it('tela para o chão é baixo, para o teto é cima', () => {
    expect(lerGesto(alto(0, -90), 'neutro')).toBe('neutro')
    expect(lerGesto(alto(180, -50), 'neutro')).toBe('baixo')
    expect(lerGesto(alto(0, -45), 'neutro')).toBe('cima')
  })

  it('um tremor na beirada não conta duas vezes', () => {
    const z = (z: number) => ({ x: 0.8, y: 0, z })
    let gesto = lerGesto(z(-0.62), 'neutro')
    for (const tremor of [-0.55, -0.61, -0.5, -0.59]) gesto = lerGesto(z(tremor), gesto)
    expect(gesto).toBe('baixo')
    expect(lerGesto(z(-0.3), gesto)).toBe('neutro')
    expect(lerGesto(z(-0.5), 'neutro')).toBe('neutro')
    // cabeça um pouco para trás ainda é voltar
    expect(lerGesto(z(0.4), 'cima')).toBe('neutro')
  })

  it('só está na testa deitado e com a tela na vertical', () => {
    expect(estaNaTesta(alto(0, -90))).toBe(true)
    expect(estaNaTesta(alto(5, 80))).toBe(true)
    expect(estaNaTesta(alto(90, 0))).toBe(false)
    expect(estaNaTesta(alto(20, 0))).toBe(false)
  })

  it('gira a tela só quando o celular não girou sozinho', () => {
    expect(ladoDeCima(alto(0, -90))).toBe('direito')
    expect(ladoDeCima(alto(0, 90))).toBe('esquerdo')
    expect(ladoDeCima(alto(90, 0))).toBeNull()
    // rotação travada em pé
    expect([giroParaLer('direito', 0), giroParaLer('esquerdo', 0)]).toEqual([90, 270])
    // rotação automática
    expect([giroParaLer('direito', 90), giroParaLer('esquerdo', 270)]).toEqual([0, 0])
    // travada deitada, segurando ao contrário
    expect(giroParaLer('esquerdo', 90)).toBe(180)
  })
})
