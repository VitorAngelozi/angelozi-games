import { outro, tipoDaMao, vencedor, type Jogo, type Lado, type Valor } from './regras'

/** O que se grita em cada pedido. */
export const GRITOS: Record<Exclude<Valor, 1>, string> = {
  3: 'Truco',
  6: 'Seis',
  9: 'Nove',
  12: 'Doze',
}

const PONTOS: Record<number, string> = {
  1: 'Ponto',
  2: 'Dois pontos',
  3: 'Três pontos',
  6: 'Seis pontos',
  9: 'Nove pontos',
  12: 'Doze pontos',
}

/** O que o narrador fala depois que `lado` ganhou pontos. */
export function falaDoPonto(
  jogo: Jogo,
  lado: Lado,
  ganhou: number,
  nomes: readonly [string, string],
): string {
  const dele = jogo.pontos[lado]
  const doOutro = jogo.pontos[outro(lado)]
  if (vencedor(jogo) === lado) {
    return `Vitória da dupla ${nomes[lado]}! Quem paga a próxima rodada: ${nomes[outro(lado)]}.`
  }
  const ponto = `${PONTOS[ganhou] ?? `${ganhou} pontos`} pra ${nomes[lado]}!`
  const placar = dele === doOutro ? `Tudo igual: ${dele} a ${dele}.` : `${dele} a ${doOutro}.`
  const mao = { normal: '', onze: ' Mão de onze!', ferro: ' Mão de ferro!' }[tipoDaMao(jogo)]
  return `${ponto} ${placar}${mao}`
}
