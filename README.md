# Link na bio · @techwithcamila

Página estática de links do perfil `@techwithcamila`. O site reúne, em um só lugar, os endereços que entram na bio das redes.

Esta versão ainda usa placeholders: os textos, as imagens e os links finais serão enviados depois. Por isso, o arquivo de dados marca os conteúdos de exemplo com `[Exemplo]`.

O projeto usa HTML, CSS e JavaScript puros. Não há etapa de build, framework nem serviço pago. No futuro, a página poderá ser publicada no GitHub Pages em `https://techwithcamila.github.io`.

O perfil é faceless: o avatar é a foto `assets/images/avatar.jpg`, um círculo com o gradiente lilás esfumado, sem rosto, texto, monograma ou borda. A bio da página é mínima: `menos ruído, mais sinal.`

## Estrutura do projeto

```text
.
├── .cursor
│   └── rules
│       └── identidade-visual.mdc
├── .gitignore
├── .nojekyll
├── README.md
├── index.html
├── assets
│   ├── css
│   │   └── styles.css
│   ├── images
│   │   ├── .gitkeep
│   │   ├── avatar.jpg
│   │   └── favicon.svg
│   └── js
│       └── main.js
├── data
│   └── links.json
└── docs
    └── identidade-visual.md
```

- `index.html`: página principal, com cabeçalho, área dos links e fallback para quando o JavaScript estiver desligado.
- `assets/css/styles.css`: visual calmo, com a paleta lilás suave e fundo em degradê esfumado.
- `assets/js/main.js`: lê `data/links.json` e monta o cabeçalho, o destaque, as seções e os cards.
- `data/links.json`: textos do perfil, redes, destaque e seções de links.
- `assets/images/`: imagens do site. O `avatar.jpg` é a foto de perfil. O `favicon.svg` é o círculo com o mesmo gradiente lilás, sem letra.
- `.nojekyll`: pede ao GitHub Pages para servir os arquivos estáticos diretamente.
- `.cursor/rules/identidade-visual.mdc` e `docs/identidade-visual.md`: diretrizes de identidade visual do perfil.

## Como editar `data/links.json`

Abra `data/links.json` e altere os blocos abaixo.

### `profile`

- `handle`: o @ do perfil.
- `bio`: texto curto abaixo do nome. O padrão da página é `menos ruído, mais sinal.`
- `meta`: lista curta de contexto. Cada item tem `label` e, se quiser, `icon` e `url`.
- `contact`: linha copiável. Use `label` e `value`. Enquanto não houver um contato final, mantenha o placeholder de exemplo.
- `shareUrl`: endereço usado pelo botão de compartilhar.

### `socials`

Fileira de ícones abaixo do cabeçalho. Cada item precisa de `url` e `icon`. `label` vira o nome acessível do ícone.

Ícones aceitos: `spark`, `globe`, `instagram`, `youtube`, `github`, `tiktok`, `x`, `linkedin`, `folder`, `book`, `code`, `mail`, `link`, `play`.

### `highlight`

Bloco visual opcional, com composição abstrata da paleta. Se o objeto não existir, a seção não aparece.

- `section`: título da seção. A página acrescenta a numeração, como `01`.
- `title`, `description`, `badge`, `meta`, `actionLabel`
- `url`: destino do card
- `image`: caminho em `assets/images/` ou URL `https://`. Se estiver vazio, a página mostra um visual placeholder sem rosto.

### `sections`

Lista de grupos. Cada seção tem `id`, `title` e `links`. A página numera as seções automaticamente.

Cada link precisa de `title` e `url`. Os campos `subtitle` e `icon` são opcionais. Use apenas endereços `https://`, `http://` ou `mailto:`.

Exemplo de item:

```json
{
  "id": "projetos",
  "title": "[Exemplo] projetos em andamento",
  "subtitle": "[Exemplo] lista de projetos",
  "url": "https://example.com/projetos",
  "icon": "folder"
}
```

### `footer`

Texto do rodapé. O padrão da página é `@techwithcamila • 2026`.

Enquanto os links reais não chegarem, mantenha o marcador `[Exemplo]` nos títulos e descrições e use URLs de exemplo, como `https://example.com/...`. Não coloque e-mail pessoal, token ou outro dado privado neste arquivo.

Depois de salvar, recarregue a página no navegador.

## Como visualizar localmente

Como a página busca `data/links.json`, ela precisa ser aberta por um servidor HTTP. Abrir o `index.html` direto no navegador pode falhar.

Na pasta do projeto, rode:

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`.

No VS Code, também dá para usar a extensão Live Server: clique com o botão direito em `index.html` e escolha **Open with Live Server**.

## Como ativar o GitHub Pages depois

O repositório deve permanecer privado até a publicação. Quando for a hora de publicar:

1. Torne o repositório público.
2. Abra **Settings** → **Pages**.
3. Em **Build and deployment**, escolha **Deploy from a branch**.
4. Selecione a branch `main` e a pasta `/ (root)`.
5. Salve e aguarde a publicação.

O endereço esperado é `https://techwithcamila.github.io`.
