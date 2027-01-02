import { animais } from './animais'
import { bebidas } from './bebidas'
import { brasil } from './brasil'
import { casa } from './casa'
import { comidas } from './comidas'
import { corpo } from './corpo'
import { cozinha } from './cozinha'
import { escola } from './escola'
import { esportes } from './esportes'
import { famosos } from './famosos'
import { filmes } from './filmes'
import { hortifruti } from './hortifruti'
import { lugares } from './lugares'
import { mundo } from './mundo'
import { musica } from './musica'
import { natureza } from './natureza'
import { personagens } from './personagens'
import { profissoes } from './profissoes'
import { roupas } from './roupas'
import { tecnologia } from './tecnologia'
import { transportes } from './transportes'
import type { Tema } from './tipos'

/** A ordem aqui é a ordem em que os temas aparecem na tela. */
export const temas: readonly Tema[] = [
  comidas,
  bebidas,
  hortifruti,
  animais,
  lugares,
  mundo,
  profissoes,
  esportes,
  casa,
  cozinha,
  escola,
  tecnologia,
  transportes,
  roupas,
  corpo,
  natureza,
  filmes,
  personagens,
  famosos,
  musica,
  brasil,
]
