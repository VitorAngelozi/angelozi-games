/** Some com as barras do navegador e trava o celular deitado, onde dá (no iPhone não dá). Chame dentro de um toque. */
export async function entrarEmTelaCheia() {
  try {
    await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
    await (screen.orientation as unknown as { lock(o: string): Promise<void> }).lock('landscape')
  } catch {
    // segue na tela normal
  }
}

export function sairDaTelaCheia() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
}
