import { toValue, watchEffect, type MaybeRefOrGetter } from 'vue'

export type Cor =
  | 'tinta'
  | 'papel'
  | 'amarelo'
  | 'rosa'
  | 'verde'
  | 'vermelho'
  | 'azulejo'
  | 'espuma'
  | 'placa'
  | 'caneta'
  | 'chiclete'
  | 'lima'
  | 'ceu'
  | 'menta'
  | 'tangerina'
  | 'lilas'
  | 'papelao'

/** Pinta a tela inteira, incluindo a barra do navegador e o que aparece ao puxar a página. */
export function useCorDaTela(cor: MaybeRefOrGetter<Cor>) {
  watchEffect(() => {
    const raiz = document.documentElement
    const variavel = `--color-${toValue(cor)}`
    raiz.style.background = `var(${variavel})`
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', getComputedStyle(raiz).getPropertyValue(variavel).trim())
  })
}
