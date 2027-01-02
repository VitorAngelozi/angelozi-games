# Angelozi Jogos

Jogos para jogar em turma

É um site estático: roda inteiro no navegador, sem banco de dados e sem servidor de aplicação.
Depois da primeira visita, funciona até sem internet.

**Feito com** Vue 3, TypeScript, Vite, Tailwind 4 e vue-router.

## Rodar no computador

Precisa do Node 22.12 ou mais novo.

```bash
npm install
```

```bash
npm run dev
```

| Comando | O que faz |
|---|---|
| `npm run dev` | Abre o site em modo de desenvolvimento |
| `npm test` | Testa o sorteio, as regras e a lista de palavras |
| `npm run build` | Confere os tipos e gera o site em `dist/` |
| `npm run preview` | Serve a pasta `dist/` para conferir antes de publicar |

## Publicar no servidor

Rode `npm run build` e copie **o conteúdo** da pasta `dist/` para a pasta pública do domínio,
incluindo o arquivo oculto `.htaccess`. O servidor não precisa de Node nem de PHP.

Use HTTPS: sem ele, o navegador não ativa o modo offline nem a instalação na tela inicial.

**Apache:** o `.htaccess` já vai pronto. Precisa do `mod_rewrite` ligado e de `AllowOverride All` na pasta.

**Nginx:** coloque no bloco `server` do domínio:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}

location ~* ^/(index\.html|sw\.js|registerSW\.js|manifest\.webmanifest)$ {
    add_header Cache-Control "no-cache";
}
```

**Em subpasta** (`exemplo.com/jogos/`), gere com o endereço dela. No Nginx, ajuste os caminhos acima.

```bash
BASE=/jogos/ npm run build
```

## Como está organizado

```
src/
  jogos/catalogo.ts       lista dos jogos: a rota e o cartaz da página inicial saem daqui
  jogos/impostor/
    regras.ts             sorteio da rodada e conteúdo das cartas, sem nada de tela
    usePartida.ts         etapas da partida e o que fica salvo no aparelho
    etapas/               uma tela por etapa, cada uma com a sua cor
  jogos/quem-sou-eu/
    regras.ts             pontos, correção e classificação, sem nada de tela
    inclinacao.ts         traduz a posição do celular em "acertou" e "pulou"
    useInclinacao.ts      o sensor de movimento e a permissão que o iPhone pede
    useRodada.ts          a vez de uma pessoa: contagem, tempo e palavras
    usePartida.ts         etapas da partida e o que fica salvo no aparelho
    useSons.ts            sons feitos na hora, sem arquivo
    TelaDeitada.vue       mantém a palavra de pé mesmo com a rotação travada
    cena/                 o papel, a letra de caneta e as carinhas dos jogadores
  jogos/truco/
    regras.ts             pontos, pedidos, mão de onze e de ferro, sem nada de tela
    duplas.ts             nome das duplas e a fila de quem espera a vez
    usePlacar.ts          a partida e o que fica salvo no aparelho
    useVoz.ts             os gritos gravados e a narração do placar
    cena/                 os desenhos do bar
    sons/                 os gritos
  palavras/               um arquivo por tema, para qualquer jogo usar, e o sorteio sem repetir
  componentes/
    Letreiro.vue          texto que enche a largura da tela, para usar em qualquer jogo
    Olho.vue              o olho que abre e mostra um segredo
    useCorDaTela.ts       pinta a tela inteira com uma das cores de estilo.css
    useFolgaDeToque.ts    impede que um toque duplo valha também para a tela seguinte
    useTelaAcesa.ts       não deixa a tela do celular apagar
  lib/                    sorteio, armazenamento, narrador e a troca automática pela versão nova
```

### Adicionar palavras

Abra o tema em `src/palavras/` e acrescente uma linha:

```ts
['Praia', 'Piscina', 'Areia'],  // palavra, palavra parecida, dica para o impostor
```

Depois rode `npm test`: ele avisa se a palavra já existe no tema ou se a dica entrega a resposta.
Tema novo também precisa entrar em `src/palavras/index.ts`, e o teste confere que são 21: mude o número lá.

### Trocar os gritos do truco

Os arquivos de `src/jogos/truco/sons/` foram gerados com o [Piper](https://github.com/OHF-Voice/piper1-gpl),
com as vozes cadu, faber e jeff, de domínio público (CC0). Para usar a voz da turma, grave um MP3 curto
e coloque no lugar com o mesmo nome: `truco.mp3`, `seis.mp3`, `nove.mp3`, `doze.mp3`.

### Adicionar um jogo

1. Crie a pasta `src/jogos/nome-do-jogo/` com a tela do jogo e a arte do cartaz.
2. Acrescente um item em `src/jogos/catalogo.ts`.

## Se um dia precisar de backend

Salas online, contas ou ranking pedem servidor. O caminho previsto é **Laravel com o starter kit de
Vue (Inertia)**: `src/` vai para `resources/js/`, as telas viram páginas Inertia, e `regras.ts` e os
temas vão junto sem mudança.
