import { describe, expect, it } from 'vitest'
import { embaralhar, inteiroAleatorio } from '../../lib/aleatorio'
import {
  cartaDoJogador,
  configPadrao,
  criarRodada,
  problemaNaConfig,
  type Config,
} from './regras'
import { escolherEntrada } from '../../palavras/sorteio'
import type { Entrada, Tema } from '../../palavras/tipos'

const temas: Tema[] = [
  { id: 'a', nome: 'Tema A', palavras: [['Praia', 'Piscina', 'Areia'], ['Gato', 'Cachorro', 'Bigode']] },
  { id: 'b', nome: 'Tema B', palavras: [['Bola', 'Peteca', 'Chute']] },
]

const cinco = ['Ana', 'Bia', 'Caio', 'Duda', 'Enzo']
const config = (mudancas: Partial<Config> = {}): Config => ({
  ...configPadrao(),
  nomes: cinco,
  ...mudancas,
})
const rodada = (mudancas: Partial<Config> = {}) => criarRodada(config(mudancas), temas, []).rodada
const cartas = (r: ReturnType<typeof rodada>) => r.jogadores.map((_, i) => cartaDoJogador(r, i))

/** Cada opção deve sair perto do esperado: 5 desvios-padrão de folga. */
function esperaEquilibrio(contagem: number[], total: number, chance: number) {
  const folga = 5 * Math.sqrt(total * chance * (1 - chance))
  for (const n of contagem) expect(Math.abs(n - total * chance)).toBeLessThan(folga)
}

describe('sorteio', () => {
  it('fica dentro da faixa e equilibrado', () => {
    const contagem = Array(7).fill(0)
    for (let i = 0; i < 20_000; i++) contagem[inteiroAleatorio(7)]++
    expect(contagem).toHaveLength(7)
    esperaEquilibrio(contagem, 20_000, 1 / 7)
  })

  it('embaralha sem perder itens nem mexer na lista original', () => {
    const lista = [1, 2, 3, 4, 5]
    expect(embaralhar(lista).sort()).toEqual([1, 2, 3, 4, 5])
    expect(lista).toEqual([1, 2, 3, 4, 5])
  })

  it('todos têm a mesma chance de ser impostor e de começar', () => {
    const total = 10_000
    const impostor = Array(5).fill(0)
    const comeca = Array(5).fill(0)
    let impostorComeca = 0
    for (let i = 0; i < total; i++) {
      const r = rodada({ impostores: 2 })
      for (const p of r.impostores) impostor[p]++
      comeca[r.comeca]++
      if (r.impostores.includes(r.comeca)) impostorComeca++
    }
    esperaEquilibrio(impostor, total, 2 / 5)
    esperaEquilibrio(comeca, total, 1 / 5)
    esperaEquilibrio([impostorComeca], total, 2 / 5)
  })
})

describe('papéis', () => {
  it.each([1, 2] as const)('com %i impostor(es), só eles recebem a carta de impostor', (n) => {
    for (let i = 0; i < 200; i++) {
      const r = rodada({ impostores: n, ajuda: 'nada' })
      expect(new Set(r.impostores).size).toBe(n)
      const impostores = cartas(r).flatMap((c, p) => (c.principal === 'Impostor' ? [p] : []))
      expect(impostores).toEqual(r.impostores)
      for (const c of cartas(r)) expect(['Impostor', r.palavra]).toContain(c.principal)
    }
  })

  it('sem ajuda, a carta do impostor não traz a dica nem a palavra', () => {
    const r = rodada({ ajuda: 'nada' })
    const texto = JSON.stringify(cartaDoJogador(r, r.impostores[0]!))
    for (const segredo of [r.palavra, r.parecida, r.dica]) expect(texto).not.toContain(segredo)
  })

  it('com dica, o impostor recebe a dica e não a palavra', () => {
    const r = rodada({ ajuda: 'dica' })
    const texto = JSON.stringify(cartaDoJogador(r, r.impostores[0]!))
    expect(texto).toContain(r.dica)
    expect(texto).not.toContain(r.palavra)
  })

  it('com palavra parecida, a carta só muda na palavra e os impostores recebem a mesma', () => {
    const maioria = new Set<string>()
    for (let i = 0; i < 200; i++) {
      const r = rodada({ ajuda: 'parecida', impostores: 2, seConhecem: true, tema: 'b' })
      maioria.add(r.palavra)
      const todas = cartas(r)
      const formatos = new Set(todas.map((c) => JSON.stringify({ ...c, principal: '' })))
      expect(formatos.size).toBe(1)
      expect(JSON.stringify(todas).toLowerCase()).not.toContain('impostor')
      todas.forEach((c, p) =>
        expect(c.principal).toBe(r.impostores.includes(p) ? r.parecida : r.palavra),
      )
    }
    expect(maioria).toEqual(new Set(['Bola', 'Peteca']))
  })

  it('os impostores só se conhecem se a opção estiver ligada', () => {
    const ligada = rodada({ impostores: 2, seConhecem: true })
    const [a, b] = ligada.impostores as [number, number]
    expect(cartaDoJogador(ligada, a).detalhes.join()).toContain(ligada.jogadores[b])
    const desligada = rodada({ impostores: 2, seConhecem: false })
    const texto = cartaDoJogador(desligada, desligada.impostores[0]!).detalhes.join()
    expect(texto).not.toContain('O outro é')
  })

  it.each(['nada', 'dica', 'parecida'] as const)('com "%s", todas as cartas têm o mesmo número de linhas', (ajuda) => {
    for (const seConhecem of [true, false]) {
      for (const c of cartas(rodada({ ajuda, seConhecem, impostores: 2 }))) {
        expect(c.detalhes.filter(Boolean)).toHaveLength(2)
      }
    }
  })

  it('só diz o tema quando a turma escolheu um', () => {
    expect(rodada({ tema: 'b' })).toMatchObject({ tema: 'Tema B', palavra: 'Bola' })
    expect(rodada({ tema: 'geral' }).tema).toBeNull()
  })
})

describe('palavras já usadas', () => {
  const entradas: Entrada[] = Array.from({ length: 10 }, (_, i) => [`p${i}`, `q${i}`, `d${i}`])

  it('não repete até esgotar o tema, nem na virada', () => {
    let usadas: string[] = ['de outro tema']
    let anterior = ''
    for (let volta = 0; volta < 20; volta++) {
      const saiu: string[] = []
      for (let i = 0; i < (volta === 0 ? 10 : 9); i++) {
        const escolha = escolherEntrada(entradas, usadas)
        usadas = escolha.usadas
        expect(escolha.entrada[0]).not.toBe(anterior)
        anterior = escolha.entrada[0]
        saiu.push(anterior)
      }
      expect(new Set(saiu).size).toBe(saiu.length)
    }
    expect(usadas).toContain('de outro tema')
    expect(new Set(usadas).size).toBe(usadas.length)
  })

  it('funciona com um tema de uma palavra só', () => {
    expect(escolherEntrada([['x', 'y', 'z']], ['x']).entrada[0]).toBe('x')
  })
})

describe('configuração', () => {
  it('aceita a padrão e recusa o que não dá para jogar', () => {
    expect(problemaNaConfig(configPadrao())).toBeNull()
    expect(problemaNaConfig(config({ nomes: ['A', 'B'] }))).toContain('pelo menos 3')
    expect(problemaNaConfig(config({ nomes: ['A', 'B', 'C', 'D'], impostores: 2 }))).toContain('5')
    expect(problemaNaConfig(config({ nomes: ['Ana', 'ana ', 'Bia'] }))).toContain('ana')
    expect(problemaNaConfig(config({ nomes: ['', 'Jogador 1', ''] }))).toContain('Jogador 1')
  })
})
