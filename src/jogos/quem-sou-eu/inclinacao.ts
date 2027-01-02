/**
 * De que lado fica o alto, nos eixos do aparelho em pé: x para a direita,
 * y para o topo e z saindo da tela. Com a tela para o teto, z = 1.
 */
export interface Alto {
  x: number
  y: number
  z: number
}

/** beta e gamma do DeviceOrientationEvent, em graus. Ao contrário do acelerômetro, valem igual no iPhone e no Android. */
export function alto(beta: number, gamma: number): Alto {
  const b = (beta * Math.PI) / 180
  const g = (gamma * Math.PI) / 180
  return { x: -Math.cos(b) * Math.sin(g), y: Math.sin(b), z: Math.cos(b) * Math.cos(g) }
}

/** baixo: tela virada para o chão (acertou). cima: tela virada para o teto (pulou). */
export type Gesto = 'neutro' | 'baixo' | 'cima'

/** Seno do ângulo: o gesto vale a partir de uns 37 graus e só termina abaixo de uns 27, porque testa nenhuma é reta. */
const VIROU = 0.6
const VOLTOU = 0.45

/** A folga entre virar e voltar impede que um tremor na beirada conte várias vezes. */
export function lerGesto({ z }: Alto, anterior: Gesto): Gesto {
  if (z <= -VIROU) return 'baixo'
  if (z >= VIROU) return 'cima'
  return Math.abs(z) < VOLTOU ? 'neutro' : anterior
}

/** Deitado e com a tela na vertical, como fica na testa. */
export const estaNaTesta = ({ x, z }: Alto) => Math.abs(x) > 0.7 && Math.abs(z) < VOLTOU

/** Qual lado comprido do aparelho está para cima; null quando não dá para saber. */
export const ladoDeCima = ({ x }: Alto): 'direito' | 'esquerdo' | null =>
  x > 0.5 ? 'direito' : x < -0.5 ? 'esquerdo' : null

/**
 * Quanto girar o que está na tela, em graus no sentido do relógio, para ser
 * lido de pé. `anguloDaTela` é o giro que o próprio celular já fez
 * (screen.orientation.angle): com a rotação travada, ele fica em 0.
 */
export function giroParaLer(lado: 'direito' | 'esquerdo', anguloDaTela: number): 0 | 90 | 180 | 270 {
  const preciso = lado === 'direito' ? 90 : 270
  return (((preciso - anguloDaTela) % 360) + 360) % 360 as 0 | 90 | 180 | 270
}
