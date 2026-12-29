---
name: verificar-site
description: Verificar o Link na Bio antes de dar qualquer mudança como pronta. Rodar o script de checagem, subir o servidor, capturar celular e desktop, comparar com o estado anterior e só então concluir.
---

# Verificar o site

Use esta skill antes de considerar pronta qualquer mudança no Link na Bio do `@techwithcamila`.

Não declare o trabalho concluído só porque o código parece certo. A mudança só está pronta depois destas etapas.

## 1. Rodar a checagem mecânica

Na pasta do projeto:

```bash
python3 scripts/checar-site.py
```

O script usa só a biblioteca padrão do Python 3. Ele precisa sair com código 0.

Se reprovar, corrija o site ou os dados e rode de novo. Não ignore erro de JSON, HTML, arquivo ausente, URL, hex fora de `:root`, `innerHTML`/`outerHTML`/`document.write`, termo de marca rejeitado ou dado local em arquivo versionado.

Avisos de rede (status HTTP de links externos) não bloqueiam. X e LinkedIn costumam recusar robôs. A URL ainda precisa ter formato `https:` ou `mailto:`.

Para pular só a rede, em ambiente sem saída HTTP:

```bash
python3 scripts/checar-site.py --sem-rede
```

## 2. Subir o servidor e capturar as telas

A página busca `data/links.json`, então precisa de um servidor HTTP.

```bash
python3 scripts/capturar-telas.py --saida screenshots
```

O script sobe um servidor HTTP só em loopback, abre o Chrome headless e grava:

- `screenshots/celular.png` com largura 390px
- `screenshots/desktop.png` com largura 1280px

Se o Chrome não estiver no `PATH`, defina `CHROME_BIN` com o executável disponível.

## 3. Comparar com o estado anterior

Abra as duas capturas e compare com o visual anterior da mesma página:

- avatar circular, bio `menos ruído, mais sinal.` e handle `@techwithcamila`
- lista de links carregada, sem a mensagem de erro
- layout legível no celular e no desktop
- nenhum termo rejeitado, placeholder quebrado ou regressão visual óbvia

Se a mudança for só de texto ou de link, confira se o item novo aparece nas duas larguras.

## 4. Só então concluir

Conclua apenas se:

1. `python3 scripts/checar-site.py` passou
2. as capturas de celular e desktop foram geradas
3. a comparação visual não mostrou regressão

No GitHub, o workflow `.github/workflows/verificar-site.yml` repete a checagem e publica as capturas como artifact.
