/**
 * A voz do próprio aparelho, para falar o que não dá para gravar antes, como
 * o nome das pessoas. Sem voz em português, não fala: uma estrangeira leria
 * tudo errado.
 */
export function criarNarrador() {
  const sintese = 'speechSynthesis' in window ? window.speechSynthesis : undefined
  // a lista de vozes chega depois em vários celulares; pedir já adianta
  sintese?.getVoices()
  let destravado = false

  function vozEmPortugues() {
    const vozes = sintese?.getVoices() ?? []
    const idioma = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase()
    return vozes.find((v) => idioma(v) === 'pt-br') ?? vozes.find((v) => idioma(v).startsWith('pt'))
  }

  /** O iPhone só deixa falar mais tarde se a primeira fala sair de um toque. */
  function destravar() {
    if (destravado || !sintese) return
    destravado = true
    sintese.speak(new SpeechSynthesisUtterance(''))
  }

  /** Devolve se conseguiu falar. */
  function falar(texto: string): boolean {
    const voz = vozEmPortugues()
    if (!sintese || !voz) return false
    const fala = new SpeechSynthesisUtterance(texto)
    fala.voice = voz
    fala.lang = voz.lang.replace('_', '-')
    fala.rate = 1.08
    fala.pitch = 1.05
    sintese.speak(fala)
    return true
  }

  function calar() {
    // cancelar à toa faz alguns navegadores engolirem a fala seguinte
    if (sintese?.speaking || sintese?.pending) sintese.cancel()
  }

  return { destravar, falar, calar }
}
