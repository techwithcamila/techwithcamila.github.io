<div align="center">

🇺🇸 **English** · 🇧🇷 [Português (Brasil)](README.pt-BR.md)

# ✦ Tech with Camila

**One link in bio. A home for everything I share.**

A static page for the Tech with Camila profile, built with HTML, CSS and JavaScript.

![HTML](https://img.shields.io/badge/HTML-Static-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-Responsive-663399?style=for-the-badge&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-Hosting-A78BFA?style=for-the-badge&logo=github&logoColor=white)

[About](#about) · [Showcase](#showcase) · [Getting Started](#getting-started) · [Architecture](#architecture) · [Customization](#customization) · [Verification](#verification) · [Publishing](#publishing) · [Author](#author)

</div>

---

## About

**Tech with Camila** brings social profiles, a featured resource and groups of links together on one page. A soft lilac gradient, an abstract avatar and the self-hosted Outfit font carry the profile’s visual identity.

The page loads its content from a single JSON file and runs directly in the browser without a build step.

## Showcase

<div align="center">

[**Explore the live link-in-bio page ↗**](https://techwithcamila.github.io/)

</div>

The live site includes grouped links, a featured card, a share button and a copyable business contact.

## Getting Started

Use Python 3 from the project directory to serve the same public files used by the site. The server binds to loopback so the preview stays on your machine.

```bash
python3 - <<'PY'
import runpy
from http.server import ThreadingHTTPServer

preview = runpy.run_path("scripts/capturar-telas.py")
host = preview["host_loopback"]()
with ThreadingHTTPServer((host, 8000), preview["HandlerSite"]) as server:
    print(f"Preview: http://{host}:8000/", flush=True)
    server.serve_forever()
PY
```

Open the address printed by the server. The page needs HTTP access to load its JSON. Press Ctrl+C to stop the server.

## Architecture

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
└── README.pt-BR.md
```

| File or directory | Responsibility |
| :--- | :--- |
| [`index.html`](index.html) | Page structure and a fallback when JavaScript is disabled |
| [`styles.css`](assets/css/styles.css), [fonts](assets/fonts/) and [images](assets/images/) | Responsive styling, local Outfit font files, abstract avatar, article cover and favicon |
| [`main.js`](assets/js/main.js) | Renders the profile, featured card and grouped links, and handles sharing and copying the contact. Social icons use inline Simple Icons paths |
| [`links.json`](data/links.json) | Content for the profile, social icons, featured card, link groups and footer |
| [Verification scripts](scripts/) | Site checks and mobile and desktop screenshots |
| [GitHub Actions workflows](.github/workflows/) | Site verification and manual GitHub Pages publishing |

### Rendering flow

```mermaid
flowchart LR
    HTML["index.html"] --> JS["assets/js/main.js"]
    JSON["data/links.json"] --> JS
    JS --> PAGE["Profile, featured card and link groups"]
    CSS["Styles, fonts and images"] --> PAGE
```

## Customization

Edit [`data/links.json`](data/links.json) and reload the page.

| Field | What it controls |
| :--- | :--- |
| `profile` | `handle`, optional `bio` (empty by default), `meta` entries with a `label` and optional `icon` and `url`, copyable `contact` with `label` and `value`, and `shareUrl` |
| `socials` | Header icons. Each item uses `label` as its accessible name and provides an `icon` and a `url` |
| `highlight` | Optional featured card with `section`, `title`, `description`, `badge`, `meta`, `actionLabel`, `url` and optional `image`. Use a file in `assets/images/` or an HTTPS image URL. An empty image uses the abstract placeholder |
| `sections` | Groups with `id`, `title` and `links`. Each link has a `title` and `url`, with optional `subtitle` and `icon`. The page numbers sections automatically |
| `footer` | Footer text. The default is `@techwithcamila • 2027` |

Use HTTPS or `mailto:` for link destinations. Keep email links and contact fields limited to the profile’s public business address.

Supported icons are `spark`, `globe`, `instagram`, `youtube`, `github`, `tiktok`, `x`, `linkedin`, `folder`, `book`, `code`, `mail`, `link` and `play`.

An example item inside a section’s `links` array.

```json
{
  "title": "Projects in progress",
  "subtitle": "Browse current projects",
  "url": "https://example.com/projects",
  "icon": "folder"
}
```

See the [visual identity guide](docs/identidade-visual.md) for the palette, typography and image style.

## Verification

```bash
python3 scripts/checar-site.py --sem-rede
```

The script checks the site’s JSON, HTML, CSS, JavaScript, local files and content rules. Run it without `--sem-rede` to include external HTTP checks, which report failures as warnings.

The [verification workflow](.github/workflows/verificar-site.yml) also runs `python3 scripts/capturar-telas.py --saida screenshots` with Chrome or Chromium and uploads mobile and desktop captures as an artifact.

## Publishing

Camila reviews, commits and pushes changes in GitHub Desktop. The [publishing workflow](.github/workflows/publicar-pages.yml) runs manually from `main` with GitHub Actions configured as the Pages source. It packages `index.html`, `.nojekyll`, `assets/` and `data/links.json`. See the [GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages) for repository visibility and plan requirements.

## Author

<div align="center">

### Camila Sanchez

**Tech with Camila · Brazil 🇧🇷**

[![GitHub](https://img.shields.io/badge/GitHub-camilaasanchez-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/camilaasanchez)

</div>
