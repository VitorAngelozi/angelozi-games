import { describe, expect, it } from 'vitest'
import { nomeDaDupla, novaDupla, problemaNasDuplas, trocarPerdedora } from './duplas'
import { falaDoPonto } from './falas'
import {
  aceitar,
  aumentar,
  aumentoNaResposta,
  correr,
  correrDaMaoDeOnze,
  ganharMao,
  novoJogo,
  pedir,
  podePedir,
  tipoDaMao,
  tirarPonto,
  valorDaMao,
  vencedor,
} from './regras'

describe('pedidos', () => {
  it('truco aceito: a mão vale 3 e só quem aceitou pode pedir 6', () => {
    const jogo = aceitar(pedir(novoJogo(), 0))
    expect(jogo.valor).toBe(3)
    expect(podePedir(jogo, 0)).toBeNull()
    expect(podePedir(jogo, 1)).toBe(6)
    expect(ganharMao(jogo, 0)).toEqual(novoJogo([3, 0]))
  })

  it('correr do truco entrega 1; do seis, 3; do nove, 6; do doze, 9', () => {
    let jogo = pedir(novoJogo(), 0)
    const entregues = []
    for (;;) {
      const quemPediu = jogo.pedido!.lado
      entregues.push([quemPediu, correr(jogo).pontos[quemPediu]])
      if (!aumentoNaResposta(jogo)) break
      jogo = aumentar(jogo)
    }
    expect(entregues).toEqual([[0, 1], [1, 3], [0, 6], [1, 9]])
    expect(aumentar(jogo)).toBe(jogo)
    expect(vencedor(ganharMao(aceitar(jogo), 1))).toBe(1)
  })

  it('não aceita pedido em cima de pedido, nem fora da vez', () => {
    const pedido = pedir(novoJogo(), 0)
    expect(podePedir(pedido, 1)).toBeNull()
    expect(pedir(pedido, 1)).toBe(pedido)
    const aceito = aceitar(pedido)
    expect(pedir(aceito, 0)).toBe(aceito)
  })

  it('a mão seguinte volta a valer 1 e qualquer dupla pode pedir', () => {
    const jogo = ganharMao(aceitar(pedir(novoJogo(), 1)), 1)
    expect(valorDaMao(jogo)).toBe(1)
    expect([podePedir(jogo, 0), podePedir(jogo, 1)]).toEqual([3, 3])
  })
})

describe('mão de onze e de ferro', () => {
  it('com uma dupla em 11, vale 3, sem truco, e ela pode correr por 1', () => {
    const jogo = novoJogo([11, 4])
    expect(tipoDaMao(jogo)).toBe('onze')
    expect([podePedir(jogo, 0), podePedir(jogo, 1)]).toEqual([null, null])
    expect(ganharMao(jogo, 1).pontos).toEqual([11, 7])
    expect(correrDaMaoDeOnze(jogo).pontos).toEqual([11, 5])
    expect(vencedor(ganharMao(jogo, 0))).toBe(0)
  })

  it('com as duas em 11, vale 1 e decide', () => {
    const jogo = novoJogo([11, 11])
    expect([tipoDaMao(jogo), valorDaMao(jogo), podePedir(jogo, 0)]).toEqual(['ferro', 1, null])
    expect(vencedor(ganharMao(jogo, 1))).toBe(1)
    expect(correrDaMaoDeOnze(jogo)).toBe(jogo)
  })
})

describe('placar', () => {
  it('para em 12, não passa disso e não muda depois de acabar', () => {
    const fim = ganharMao(aceitar(pedir(novoJogo([10, 2]), 0)), 0)
    expect(fim.pontos).toEqual([12, 2])
    expect(ganharMao(fim, 1)).toBe(fim)
    expect(podePedir(fim, 1)).toBeNull()
  })

  it('tirar ponto não desce de zero nem muda o valor da mão', () => {
    const jogo = { ...aceitar(pedir(novoJogo([2, 0]), 0)) }
    expect(tirarPonto(jogo, 0)).toMatchObject({ pontos: [1, 0], valor: 3 })
    expect(tirarPonto(jogo, 1)).toBe(jogo)
  })
})

describe('duplas', () => {
  const dupla = (id: number, nome = '', a = '', b = '') => ({ ...novaDupla(id), nome, pessoas: [a, b] as [string, string] })

  it('usa o nome, depois as pessoas, depois o de sempre', () => {
    expect(nomeDaDupla(dupla(1, ' Os Brabos ', 'Ana', 'Beto'), 0)).toBe('Os Brabos')
    expect(nomeDaDupla(dupla(1, '', 'Ana', 'Beto'), 0)).toBe('Ana e Beto')
    expect(nomeDaDupla(dupla(1, '', '', 'Beto'), 0)).toBe('Beto')
    expect([0, 1, 2].map((i) => nomeDaDupla(dupla(i), i))).toEqual(['Nós', 'Eles', 'Dupla 3'])
  })

  it('quem perde vai para o fim da fila e quem ganha não sai do lugar', () => {
    const duplas = [1, 2, 3, 4].map((id) => dupla(id))
    expect(trocarPerdedora(duplas, 0).map((d) => d.id)).toEqual([3, 2, 4, 1])
    expect(trocarPerdedora(duplas, 1).map((d) => d.id)).toEqual([1, 3, 4, 2])
    expect(trocarPerdedora(duplas.slice(0, 2), 1).map((d) => d.id)).toEqual([1, 2])
  })

  it('avisa quando duas duplas têm o mesmo nome', () => {
    expect(problemaNasDuplas([dupla(1), dupla(2)])).toBeNull()
    expect(problemaNasDuplas([dupla(1, 'eles'), dupla(2)])).toContain('Eles')
  })
})

describe('narrador', () => {
  const nomes = ['Ana e Beto', 'Eles'] as const
  it.each([
    [[3, 1], 0, 1, 'Ponto pra Ana e Beto! 3 a 1.'],
    [[1, 6], 1, 3, 'Três pontos pra Eles! 6 a 1.'],
    [[4, 4], 1, 1, 'Ponto pra Eles! Tudo igual: 4 a 4.'],
    [[11, 7], 0, 6, 'Seis pontos pra Ana e Beto! 11 a 7. Mão de onze!'],
    [[11, 11], 1, 3, 'Três pontos pra Eles! Tudo igual: 11 a 11. Mão de ferro!'],
    [[12, 7], 0, 1, 'Vitória da dupla Ana e Beto! Quem paga a próxima rodada: Eles.'],
  ] as const)('%j', (pontos, lado, ganhou, fala) => {
    expect(falaDoPonto(novoJogo([...pontos]), lado, ganhou, nomes)).toBe(fala)
  })
})
