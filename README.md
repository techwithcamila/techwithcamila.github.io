# Link na bio · @techwithcamila

Página estática de links do perfil `@techwithcamila`. O site reúne, em um só lugar, os endereços que entram na bio das redes.

O projeto usa HTML, CSS e JavaScript puros, sem etapa de build. O endereço previsto no GitHub Pages é `https://techwithcamila.github.io`.

O perfil é faceless: o avatar é a foto `assets/images/avatar.jpg`, um círculo com o gradiente lilás esfumado, sem rosto, texto, monograma ou borda. A página não mostra uma frase de bio abaixo do handle.

## Estrutura do projeto

```text
.
├── .cursor
│   ├── rules
│   │   └── identidade-visual.mdc
│   └── skills
│       └── verificar-site
│           └── SKILL.md
├── .github
│   └── workflows
│       ├── publicar-pages.yml
│       └── verificar-site.yml
├── .gitignore
├── .nojekyll
├── README.md
├── index.html
├── assets
│   ├── css
│   │   └── styles.css
│   ├── fonts
│   │   ├── OFL.txt
│   │   ├── outfit-latin-ext.woff2
│   │   └── outfit-latin.woff2
│   ├── images
│   │   ├── .gitkeep
│   │   ├── avatar.jpg
│   │   └── favicon.svg
│   └── js
│       └── main.js
├── data
│   └── links.json
├── docs
│   └── identidade-visual.md
└── scripts
    ├── capturar-telas.py
    └── checar-site.py
```

- `index.html`: página principal, com cabeçalho, área dos links e fallback para quando o JavaScript estiver desligado.
- `assets/css/styles.css`: visual calmo, com a paleta lilás suave e fundo em degradê esfumado.
- `assets/fonts/`: a fonte Outfit fica no próprio repositório, sem CDN de terceiros.
- `assets/js/main.js`: lê `data/links.json` e monta o cabeçalho, o destaque, as seções e os cards. Os ícones de marca (X, Instagram, LinkedIn, YouTube, GitHub e TikTok) usam os traçados do Simple Icons, gravados no próprio arquivo.
- `data/links.json`: textos do perfil, redes, destaque e seções de links.
- `assets/images/`: imagens do site. O `avatar.jpg` é a foto de perfil. O `favicon.svg` é o círculo com o mesmo gradiente lilás, sem letra.
- `.nojekyll`: pede ao GitHub Pages para servir os arquivos estáticos diretamente.
- `.cursor/rules/identidade-visual.mdc` e `docs/identidade-visual.md`: diretrizes de identidade visual do perfil.
- `scripts/checar-site.py`: checagens mecânicas do site, só com a biblioteca padrão do Python.
- `scripts/capturar-telas.py`: sobe o servidor local e grava screenshots de celular e desktop.
- `.github/workflows/verificar-site.yml`: roda a checagem e publica os screenshots no GitHub Actions.
- `.github/workflows/publicar-pages.yml`: publica os arquivos do site no GitHub Pages quando acionado manualmente a partir de `main`.
- `.cursor/skills/verificar-site/SKILL.md`: passo a passo para um agente verificar o próprio trabalho.

## Como editar `data/links.json`

Abra `data/links.json` e altere os blocos abaixo.

### `profile`

- `handle`: o @ do perfil.
- `bio`: texto curto abaixo do nome. Se ficar vazio, a linha da bio não aparece.
- `meta`: lista curta de contexto. Cada item tem `label` e, se quiser, `icon` e `url`.
- `contact`: linha copiável. Use `label` e `value`. O contato público da página é `Business and collabs:` com o e-mail `techwithcamila@gmail.com`.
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

Cada link precisa de `title` e `url`. Os campos `subtitle` e `icon` são opcionais. Use apenas endereços `https://` ou `mailto:`.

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

Adicione links a `data/links.json` quando os destinos finais estiverem prontos. O único e-mail permitido neste arquivo é o contato público `techwithcamila@gmail.com`.

Depois de salvar, recarregue a página no navegador.

## Como visualizar localmente

Como a página busca `data/links.json`, ela precisa ser aberta por um servidor HTTP. Abrir o `index.html` direto no navegador pode falhar.

Na pasta do projeto, rode um servidor HTTP preso à interface de loopback, na porta 8000. Depois abra no navegador a página servida nessa porta.

No VS Code, também dá para usar a extensão Live Server: clique com o botão direito em `index.html` e escolha **Open with Live Server**.

## Verificação

Antes de considerar uma mudança pronta, rode a checagem mecânica na pasta do projeto:

```bash
python3 scripts/checar-site.py
```

O script confere o JSON, o HTML, os arquivos locais, o formato dos links e as regras do site. Ele sai com erro se algo reprovar. A checagem HTTP dos links externos aparece só como aviso.

Em seguida, gere as capturas de celular e desktop:

```bash
python3 scripts/capturar-telas.py --saida screenshots
```

Compare as imagens com o estado anterior da página. No GitHub, o workflow `Verificar site` repete esses passos e guarda os screenshots como artifact.

## Como ativar o GitHub Pages depois

Para publicar de um repositório pessoal privado, a conta proprietária precisa do GitHub Pro. Repositórios privados de organizações precisam de GitHub Team ou Enterprise. O site publicado é público, enquanto o repositório pode permanecer privado. [Documentação do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

1. Em **Settings** → **Pages** → **Build and deployment**, selecione **GitHub Actions** como fonte.
2. Em **Actions** → **Publicar no GitHub Pages**, clique em **Run workflow** e selecione `main`.
3. Confirme a publicação pelo endereço mostrado no ambiente `github-pages`.

O workflow empacota `index.html`, `assets/` e `data/links.json` e só roda sob acionamento manual. Use o mesmo workflow para publicar atualizações.

O endereço esperado é `https://techwithcamila.github.io`.
