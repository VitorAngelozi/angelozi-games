/**
 * Leitura e gravação que nunca derrubam o jogo: em aba anônima, com o
 * armazenamento bloqueado ou cheio, tudo segue funcionando sem lembrar nada.
 */
function criar(obter: () => Storage) {
  return {
    ler(chave: string): unknown {
      try {
        const texto = obter().getItem(chave)
        return texto === null ? null : JSON.parse(texto)
      } catch {
        return null
      }
    },
    gravar(chave: string, valor: unknown) {
      try {
        obter().setItem(chave, JSON.stringify(valor))
      } catch {
        // sem armazenamento disponível
      }
    },
  }
}

/** Fica salvo no aparelho entre visitas. */
export const duravel = criar(() => localStorage)
/** Some quando a aba é fechada. */
export const daSessao = criar(() => sessionStorage)
