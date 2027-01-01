<div align="center">

🇧🇷 **Português (Brasil)** · 🇺🇸 [English](README.en.md)

# ✦ Tech with Camila

**Um link na bio. Um lugar para tudo que compartilho.**

Uma página estática para o perfil Tech with Camila, feita com HTML, CSS e JavaScript.

![HTML](https://img.shields.io/badge/HTML-Est%C3%A1tico-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-Responsivo-663399?style=for-the-badge&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Puro-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-Hospedagem-A78BFA?style=for-the-badge&logo=github&logoColor=white)

[Sobre](#sobre) · [Demonstração](#demonstração) · [Primeiros passos](#primeiros-passos) · [Arquitetura](#arquitetura) · [Personalização](#personalização) · [Verificação](#verificação) · [Publicação](#publicação) · [Autora](#autora)

</div>

---

## Sobre

**Tech with Camila** reúne perfis nas redes, um conteúdo em destaque e grupos de links em uma só página. O degradê lilás suave, o avatar abstrato e a fonte Outfit, servida pelo próprio site, compõem a identidade visual do perfil.

A página carrega o conteúdo de um único arquivo JSON e roda direto no navegador, sem etapa de build.

## Demonstração

<div align="center">

[**Visite a página de link na bio ↗**](https://techwithcamila.github.io/)

</div>

O site tem grupos de links, um card em destaque, um botão para compartilhar a página e um contato comercial copiável.

## Primeiros passos

Use Python 3 na pasta do projeto para servir os mesmos arquivos públicos usados pelo site. O servidor escuta na interface de loopback, então a prévia fica restrita à sua máquina.

```bash
python3 - <<'PY'
import runpy
from http.server import ThreadingHTTPServer

preview = runpy.run_path("scripts/capturar-telas.py")
host = preview["host_loopback"]()
with ThreadingHTTPServer((host, 8000), preview["HandlerSite"]) as server:
    print(f"Prévia: http://{host}:8000/", flush=True)
    server.serve_forever()
PY
```

Abra o endereço exibido pelo servidor. A página precisa de acesso via HTTP para carregar o JSON. Pressione Ctrl+C para parar o servidor.

## Arquitetura

```text
.
├── index.html
├── .nojekyll
├── assets/
│   ├── css/styles.css
│   ├── fonts/
│   ├── images/
│   └── js/main.js
├── data/links.json
├── docs/identidade-visual.md
├── scripts/
│   ├── capturar-telas.py
│   └── checar-site.py
├── .github/workflows/
│   ├── publicar-pages.yml
│   └── verificar-site.yml
├── README.md
└── README.en.md
```

| Arquivo ou pasta | Responsabilidade |
| :--- | :--- |
| [`index.html`](index.html) | Estrutura da página e mensagem para visitantes com JavaScript desativado |
| [`styles.css`](assets/css/styles.css), [fontes](assets/fonts/) e [imagens](assets/images/) | Estilo responsivo, arquivos locais da fonte Outfit, avatar abstrato, capa do artigo e favicon |
| [`main.js`](assets/js/main.js) | Monta o perfil, o destaque e os grupos de links. Também cuida do compartilhamento e da cópia do contato. Os ícones sociais usam traçados do Simple Icons no próprio arquivo |
| [`links.json`](data/links.json) | Conteúdo do perfil, das redes, do destaque, dos grupos de links e do rodapé |
| [Scripts de verificação](scripts/) | Checagens do site e capturas de tela em celular e desktop |
| [Workflows do GitHub Actions](.github/workflows/) | Verificação do site e publicação manual no GitHub Pages |

### Fluxo de renderização

```mermaid
flowchart LR
    HTML["index.html"] --> JS["assets/js/main.js"]
    JSON["data/links.json"] --> JS
    JS --> PAGE["Perfil, destaque e grupos de links"]
    CSS["Estilos, fontes e imagens"] --> PAGE
```

## Personalização

Edite [`data/links.json`](data/links.json) e recarregue a página.

| Campo | O que controla |
| :--- | :--- |
| `profile` | `handle`, `bio` opcional (vazia por padrão), itens de `meta` com `label` e `icon` e `url` opcionais, `contact` copiável com `label` e `value`, e `shareUrl` |
| `socials` | Ícones no cabeçalho. Cada item usa `label` como nome acessível e tem `icon` e `url` |
| `highlight` | Card opcional com `section`, `title`, `description`, `badge`, `meta`, `actionLabel`, `url` e `image` opcional. Use um arquivo em `assets/images/` ou uma URL HTTPS de imagem. Com o campo vazio, o card usa o visual abstrato |
| `sections` | Grupos com `id`, `title` e `links`. Cada link tem `title` e `url`, com `subtitle` e `icon` opcionais. A página numera as seções automaticamente |
| `footer` | Texto do rodapé. O padrão é `@techwithcamila • 2027` |

Use HTTPS ou `mailto:` como destino dos links. Nos links de e-mail e campos de contato, use apenas o endereço comercial público do perfil.

Os ícones disponíveis são `spark`, `globe`, `instagram`, `youtube`, `github`, `tiktok`, `x`, `linkedin`, `folder`, `book`, `code`, `mail`, `link` e `play`.

Exemplo de item no array `links` de uma seção.

```json
{
  "title": "Projetos em andamento",
  "subtitle": "Veja os projetos atuais",
  "url": "https://example.com/projects",
  "icon": "folder"
}
```

Consulte o [guia de identidade visual](docs/identidade-visual.md) para ver a paleta, a tipografia e o estilo das imagens.

## Verificação

```bash
python3 scripts/checar-site.py --sem-rede
```

O script confere o JSON, o HTML, o CSS, o JavaScript, os arquivos locais e as regras de conteúdo. Execute sem `--sem-rede` para incluir as checagens HTTP externas, cujas falhas aparecem como avisos.

O [workflow de verificação](.github/workflows/verificar-site.yml) também roda `python3 scripts/capturar-telas.py --saida screenshots` com Chrome ou Chromium e envia as capturas de celular e desktop como artefato.

## Publicação

Camila revisa as alterações e faz o commit e o push pelo GitHub Desktop. O [workflow de publicação](.github/workflows/publicar-pages.yml) roda por acionamento manual em `main`, com GitHub Actions configurado como fonte do Pages. Ele empacota `index.html`, `.nojekyll`, `assets/` e `data/links.json`. Consulte a [documentação do GitHub Pages](https://docs.github.com/pt/pages/getting-started-with-github-pages/about-github-pages) para ver os requisitos de plano e visibilidade do repositório.

## Autora

<div align="center">

### Camila Sanchez

**Tech with Camila · Brasil 🇧🇷**

[![GitHub](https://img.shields.io/badge/GitHub-camilaasanchez-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/camilaasanchez)

</div>
