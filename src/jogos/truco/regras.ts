/** Truco paulista: partida de 12, com a mão valendo 1, 3, 6, 9 ou 12. */
export const PONTOS_DA_PARTIDA = 12
export const VALORES = [1, 3, 6, 9, 12] as const
export type Valor = (typeof VALORES)[number]

/** Quem está na esquerda (0) ou na direita (1) do placar. */
export type Lado = 0 | 1
export const LADOS = [0, 1] as const
export const outro = (lado: Lado): Lado => (lado === 0 ? 1 : 0)

export interface Pedido {
  lado: Lado
  valor: Valor
}

export interface Jogo {
  pontos: [number, number]
  /** Quanto vale a mão que está sendo jogada. */
  valor: Valor
  /** Aumento esperando resposta. */
  pedido: Pedido | null
  /** Quem pode pedir o próximo aumento; null enquanto ninguém pediu nada. */
  vezDePedir: Lado | null
}

export const novoJogo = (pontos: [number, number] = [0, 0]): Jogo => ({
  pontos,
  valor: 1,
  pedido: null,
  vezDePedir: null,
})

/**
 * - onze: uma dupla tem 11. Ela olha as cartas do parceiro e decide se joga,
 *   valendo 3, ou se corre e entrega 1 ponto
 * - ferro: as duas têm 11. Vale 1 e decide a partida
 */
export type TipoDeMao = 'normal' | 'onze' | 'ferro'

export function tipoDaMao({ pontos }: Jogo): TipoDeMao {
  const comOnze = pontos.filter((p) => p === PONTOS_DA_PARTIDA - 1).length
  return comOnze === 2 ? 'ferro' : comOnze === 1 ? 'onze' : 'normal'
}

export function vencedor({ pontos }: Jogo): Lado | null {
  return LADOS.find((lado) => pontos[lado] >= PONTOS_DA_PARTIDA) ?? null
}

/** Quantos pontos entram para quem ganhar a mão. */
export const valorDaMao = (jogo: Jogo): Valor => (tipoDaMao(jogo) === 'onze' ? 3 : jogo.valor)

const seguinte = (valor: Valor): Valor | null => VALORES[VALORES.indexOf(valor) + 1] ?? null

/** O aumento que esta dupla pode pedir agora, ou null. */
export function podePedir(jogo: Jogo, lado: Lado): Valor | null {
  if (jogo.pedido || vencedor(jogo) !== null || tipoDaMao(jogo) !== 'normal') return null
  if (jogo.vezDePedir !== null && jogo.vezDePedir !== lado) return null
  return seguinte(jogo.valor)
}

export function pedir(jogo: Jogo, lado: Lado): Jogo {
  const valor = podePedir(jogo, lado)
  return valor ? { ...jogo, pedido: { lado, valor } } : jogo
}

/** Quem aceitou é quem pode pedir o próximo aumento. */
export function aceitar(jogo: Jogo): Jogo {
  if (!jogo.pedido) return jogo
  const { lado, valor } = jogo.pedido
  return { ...jogo, valor, pedido: null, vezDePedir: outro(lado) }
}

/** O que dá para responder em cima do pedido, ou null se ele já vale a partida. */
export const aumentoNaResposta = (jogo: Jogo): Valor | null =>
  jogo.pedido && seguinte(jogo.pedido.valor)

/** Responder pedindo mais: aceita o que foi pedido e devolve a pergunta. */
export function aumentar(jogo: Jogo): Jogo {
  const valor = aumentoNaResposta(jogo)
  if (!jogo.pedido || !valor) return jogo
  return { ...jogo, valor: jogo.pedido.valor, pedido: { lado: outro(jogo.pedido.lado), valor } }
}

/** Soma os pontos da mão e começa outra. */
export function ganharMao(jogo: Jogo, lado: Lado, valor: number = valorDaMao(jogo)): Jogo {
  if (vencedor(jogo) !== null) return jogo
  const pontos: [number, number] = [...jogo.pontos]
  pontos[lado] = Math.min(PONTOS_DA_PARTIDA, pontos[lado] + valor)
  return novoJogo(pontos)
}

/** Quem corre do pedido entrega o que a mão já valia antes dele. */
export function correr(jogo: Jogo): Jogo {
  return jogo.pedido ? ganharMao(jogo, jogo.pedido.lado, jogo.valor) : jogo
}

/** Na mão de onze, quem tem 11 pode não jogar: entrega 1 ponto. */
export function correrDaMaoDeOnze(jogo: Jogo): Jogo {
  if (tipoDaMao(jogo) !== 'onze') return jogo
  return ganharMao(jogo, jogo.pontos[0] === PONTOS_DA_PARTIDA - 1 ? 1 : 0, 1)
}

/** Correção do placar: a mão em andamento continua valendo o mesmo. */
export function tirarPonto(jogo: Jogo, lado: Lado): Jogo {
  if (jogo.pontos[lado] === 0) return jogo
  const pontos: [number, number] = [...jogo.pontos]
  pontos[lado]--
  return { ...jogo, pontos }
}
