#!/usr/bin/env python3
"""Checagens mecânicas do Link na Bio. Só biblioteca padrão. Sai com código 1 se algo reprovar."""

from __future__ import annotations

import argparse
import json
import re
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from html.parser import HTMLParser
from pathlib import Path
from typing import Iterable
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urlparse
from urllib.request import Request, urlopen

RAIZ = Path(__file__).resolve().parent.parent

# Arquivos em que os termos de marca aparecem só para documentar a proibição.
EXCECOES_TERMOS_MARCA = (
    ".cursor/rules/identidade-visual.mdc",
    "docs/identidade-visual.md",
    "scripts/checar-site.py",
)

# O próprio script precisa citar os padrões que procura.
EXCECOES_DADOS_LOCAIS = ("scripts/checar-site.py",)

# Marcador opcional: /* checagem:permitir-hex */ na mesma linha libera um hex fora de :root.
MARCADOR_PERMITIR_HEX = "checagem:permitir-hex"

TERMOS_MARCA_REJEITADOS = (
    "building on the internet",
    "obsessions",
    "founder",
    "fundadora",
    "dev profissional",
    "Shopee",
    "Achados das Três",
    "Canva Creators",
)

ICONES_ACEITOS = {
    "spark",
    "globe",
    "instagram",
    "youtube",
    "github",
    "tiktok",
    "x",
    "linkedin",
    "folder",
    "book",
    "code",
    "mail",
    "link",
    "play",
}

ESQUEMAS_URL = {"https", "mailto"}
TAGS_VAZIAS = {
    "area",
    "base",
    "br",
    "col",
    "embed",
    "hr",
    "img",
    "input",
    "link",
    "meta",
    "param",
    "source",
    "track",
    "wbr",
}
TAGS_OPCIONAIS_HTML: set[str] = set()

ARQUIVOS_SITE = (
    "index.html",
    "assets/css/styles.css",
    "assets/js/main.js",
    "data/links.json",
    "assets/images/favicon.svg",
    "assets/fonts/outfit-latin.woff2",
    "assets/fonts/outfit-latin-ext.woff2",
)

EXTENSOES_TEXTO = {
    ".css",
    ".html",
    ".js",
    ".json",
    ".md",
    ".mdc",
    ".svg",
    ".txt",
    ".yml",
    ".yaml",
    ".py",
    ".gitignore",
    ".nojekyll",
}

HEX_RE = re.compile(r"#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b")
ROOT_BLOCO_RE = re.compile(r":root\s*\{", re.IGNORECASE)
CUSTOM_PROP_RE = re.compile(r"(--[A-Za-z0-9_-]+)\s*:\s*([^;]+);")
URL_CSS_RE = re.compile(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)", re.IGNORECASE)
JS_PERIGOSO_RE = re.compile(r"\b(?:innerHTML|outerHTML|document\.write)\b")
CAMINHO_IMAGEM_RE = re.compile(r"^(\./)?assets/images/[A-Za-z0-9._/-]+$")
# Octetos 0-255, isolados de cadeias tipo 1.2.8.7 dos paths SVG.
IPV4_RE = re.compile(
    r"(?<![\d.])(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)"
    r"(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}(?![\d.])"
)
HOST_LOCAL_RE = re.compile(r"\blocalhost\b", re.IGNORECASE)
CAMINHO_USUARIO_RE = re.compile(
    r"(?:/home/|/Users/|/root/|[A-Za-z]:\\Users\\|[A-Za-z]:/Users/)",
    re.IGNORECASE,
)
EMAIL_PESSOAL_RE = re.compile(
    r"\b[A-Z0-9._%+-]+@(?!example\.com\b)[A-Z0-9.-]+\.[A-Z]{2,}\b",
    re.IGNORECASE,
)
EMAIL_CONTATO_PUBLICO = "techwithcamila@gmail.com"


def parece_ip(linha: str) -> bool:
    for match in IPV4_RE.finditer(linha):
        octetos = match.group(0).split(".")
        # Paths SVG compactam decimais de um dígito; um IP real quase sempre tem octeto com 2+ dígitos
        # ou aparece depois de ://.
        inicio = match.start()
        if any(len(parte) >= 2 for parte in octetos) or linha[max(0, inicio - 3) : inicio] == "://":
            return True
        if match.group(0) == ".".join(["0", "0", "0", "0"]):
            return True
    return False


class Relatorio:
    def __init__(self) -> None:
        self.erros: list[str] = []
        self.avisos: list[str] = []

    def erro(self, mensagem: str) -> None:
        self.erros.append(mensagem)

    def aviso(self, mensagem: str) -> None:
        self.avisos.append(mensagem)


def relativo(caminho: Path) -> str:
    try:
        return caminho.resolve().relative_to(RAIZ).as_posix()
    except ValueError:
        return caminho.as_posix()


def ler_texto(caminho: Path, relatorio: Relatorio) -> str | None:
    try:
        return caminho.read_text(encoding="utf-8")
    except FileNotFoundError:
        relatorio.erro(f"arquivo ausente: {relativo(caminho)}")
        return None
    except UnicodeDecodeError:
        relatorio.erro(f"arquivo não está em UTF-8: {relativo(caminho)}")
        return None


def arquivos_texto() -> Iterable[Path]:
    ignorar_dirs = {".git", "__pycache__", ".cache"}
    for caminho in sorted(RAIZ.rglob("*")):
        if not caminho.is_file():
            continue
        if any(parte in ignorar_dirs for parte in caminho.parts):
            continue
        if caminho.suffix.lower() in EXTENSOES_TEXTO or caminho.name in {".gitignore", ".nojekyll"}:
            yield caminho


def url_permitida(valor: str) -> bool:
    bruto = valor.strip()
    if not bruto:
        return False
    parsed = urlparse(bruto)
    if parsed.scheme not in ESQUEMAS_URL:
        return False
    if parsed.scheme == "https":
        return bool(parsed.netloc)
    return bool(parsed.path)


def coletar_urls_json(dados: object) -> list[tuple[str, str]]:
    encontradas: list[tuple[str, str]] = []

    def visitar(no: object, trilha: str) -> None:
        if isinstance(no, dict):
            for chave, valor in no.items():
                caminho = f"{trilha}.{chave}" if trilha else chave
                if chave in {"url", "shareUrl"} and isinstance(valor, str) and valor.strip():
                    encontradas.append((caminho, valor.strip()))
                elif chave == "image" and isinstance(valor, str) and valor.strip():
                    if valor.strip().startswith("https:") or valor.strip().startswith("mailto:"):
                        encontradas.append((caminho, valor.strip()))
                else:
                    visitar(valor, caminho)
        elif isinstance(no, list):
            for indice, item in enumerate(no):
                visitar(item, f"{trilha}[{indice}]")

    visitar(dados, "")
    return encontradas


def exigir_texto(relatorio: Relatorio, valor: object, campo: str, obrigatorio: bool = True) -> str:
    if valor is None:
        if obrigatorio:
            relatorio.erro(f"data/links.json: campo obrigatório ausente: {campo}")
        return ""
    if not isinstance(valor, str):
        relatorio.erro(f"data/links.json: {campo} deve ser texto")
        return ""
    texto = valor.strip()
    if obrigatorio and not texto:
        relatorio.erro(f"data/links.json: {campo} não pode ficar vazio")
    return texto


def checar_icone(relatorio: Relatorio, valor: object, campo: str) -> None:
    if valor is None or valor == "":
        return
    if not isinstance(valor, str):
        relatorio.erro(f"data/links.json: {campo} deve ser texto")
        return
    if valor.strip() not in ICONES_ACEITOS:
        relatorio.erro(
            f"data/links.json: {campo} usa ícone desconhecido '{valor}'. "
            f"Aceitos: {', '.join(sorted(ICONES_ACEITOS))}"
        )


def checar_url_campo(relatorio: Relatorio, valor: object, campo: str, obrigatorio: bool = True) -> None:
    texto = exigir_texto(relatorio, valor, campo, obrigatorio=obrigatorio)
    if not texto:
        return
    if not url_permitida(texto):
        relatorio.erro(
            f"data/links.json: {campo} deve ser URL https: ou mailto: (recebido: {texto})"
        )


def checar_imagem_campo(relatorio: Relatorio, valor: object, campo: str) -> None:
    if valor is None or valor == "":
        return
    if not isinstance(valor, str):
        relatorio.erro(f"data/links.json: {campo} deve ser texto")
        return
    bruto = valor.strip()
    if CAMINHO_IMAGEM_RE.match(bruto) and ".." not in bruto:
        destino = (RAIZ / bruto.lstrip("./")).resolve()
        if not destino.is_file():
            relatorio.erro(f"data/links.json: {campo} aponta para arquivo inexistente: {bruto}")
        return
    if url_permitida(bruto) and urlparse(bruto).scheme == "https":
        return
    relatorio.erro(
        f"data/links.json: {campo} deve estar vazio, ser caminho em assets/images/ ou URL https:"
    )


def checar_json(relatorio: Relatorio) -> dict | None:
    caminho = RAIZ / "data" / "links.json"
    texto = ler_texto(caminho, relatorio)
    if texto is None:
        return None

    try:
        dados = json.loads(texto)
    except json.JSONDecodeError as exc:
        relatorio.erro(f"data/links.json: JSON inválido ({exc.msg} na linha {exc.lineno})")
        return None

    if not isinstance(dados, dict):
        relatorio.erro("data/links.json: a raiz deve ser um objeto")
        return None

    perfil = dados.get("profile")
    if not isinstance(perfil, dict):
        relatorio.erro("data/links.json: profile deve ser um objeto")
    else:
        exigir_texto(relatorio, perfil.get("handle"), "profile.handle")
        if "bio" in perfil:
            exigir_texto(relatorio, perfil.get("bio"), "profile.bio", obrigatorio=False)
        checar_url_campo(relatorio, perfil.get("shareUrl"), "profile.shareUrl")

        meta = perfil.get("meta")
        if meta is None:
            relatorio.erro("data/links.json: campo obrigatório ausente: profile.meta")
        elif not isinstance(meta, list):
            relatorio.erro("data/links.json: profile.meta deve ser uma lista")
        else:
            for indice, item in enumerate(meta):
                prefixo = f"profile.meta[{indice}]"
                if not isinstance(item, dict):
                    relatorio.erro(f"data/links.json: {prefixo} deve ser um objeto")
                    continue
                exigir_texto(relatorio, item.get("label"), f"{prefixo}.label")
                if "url" in item and item.get("url") not in (None, ""):
                    checar_url_campo(relatorio, item.get("url"), f"{prefixo}.url")
                checar_icone(relatorio, item.get("icon"), f"{prefixo}.icon")

        contato = perfil.get("contact")
        if contato is not None:
            if not isinstance(contato, dict):
                relatorio.erro("data/links.json: profile.contact deve ser um objeto")
            else:
                if "label" in contato:
                    exigir_texto(relatorio, contato.get("label"), "profile.contact.label", obrigatorio=False)
                if "value" in contato:
                    exigir_texto(relatorio, contato.get("value"), "profile.contact.value", obrigatorio=False)

    redes = dados.get("socials")
    if not isinstance(redes, list):
        relatorio.erro("data/links.json: socials deve ser uma lista")
    else:
        for indice, item in enumerate(redes):
            prefixo = f"socials[{indice}]"
            if not isinstance(item, dict):
                relatorio.erro(f"data/links.json: {prefixo} deve ser um objeto")
                continue
            if not (isinstance(item.get("label"), str) and item.get("label").strip()) and not (
                isinstance(item.get("name"), str) and item.get("name").strip()
            ):
                relatorio.erro(f"data/links.json: {prefixo} precisa de label ou name")
            checar_url_campo(relatorio, item.get("url"), f"{prefixo}.url")
            checar_icone(relatorio, item.get("icon"), f"{prefixo}.icon")

    destaque = dados.get("highlight")
    if destaque is not None:
        if not isinstance(destaque, dict):
            relatorio.erro("data/links.json: highlight deve ser um objeto")
        else:
            exigir_texto(relatorio, destaque.get("title"), "highlight.title")
            checar_url_campo(relatorio, destaque.get("url"), "highlight.url")
            checar_imagem_campo(relatorio, destaque.get("image"), "highlight.image")

    secoes = dados.get("sections")
    if not isinstance(secoes, list) or not secoes:
        relatorio.erro("data/links.json: sections deve ser uma lista com pelo menos uma seção")
    else:
        for indice, secao in enumerate(secoes):
            prefixo = f"sections[{indice}]"
            if not isinstance(secao, dict):
                relatorio.erro(f"data/links.json: {prefixo} deve ser um objeto")
                continue
            exigir_texto(relatorio, secao.get("title"), f"{prefixo}.title")
            links = secao.get("links")
            if not isinstance(links, list) or not links:
                relatorio.erro(f"data/links.json: {prefixo}.links deve ser uma lista com itens")
                continue
            for j, link in enumerate(links):
                item = f"{prefixo}.links[{j}]"
                if not isinstance(link, dict):
                    relatorio.erro(f"data/links.json: {item} deve ser um objeto")
                    continue
                exigir_texto(relatorio, link.get("title"), f"{item}.title")
                checar_url_campo(relatorio, link.get("url"), f"{item}.url")
                if "subtitle" in link:
                    exigir_texto(relatorio, link.get("subtitle"), f"{item}.subtitle", obrigatorio=False)
                checar_icone(relatorio, link.get("icon"), f"{item}.icon")

    exigir_texto(relatorio, dados.get("footer"), "footer")
    return dados


class AnalisadorHtml(HTMLParser):
    def __init__(self, relatorio: Relatorio, origem: Path) -> None:
        super().__init__(convert_charrefs=True)
        self.relatorio = relatorio
        self.origem = origem
        self.pilha: list[tuple[str, int]] = []
        self.lang = ""
        self.viu_html = False
        self.viu_csp = False
        self.referencias: list[tuple[str, str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self._abrir(tag, attrs, vazia=tag in TAGS_VAZIAS)

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self._abrir(tag, attrs, vazia=True)

    def handle_endtag(self, tag: str) -> None:
        if tag in TAGS_VAZIAS:
            return
        if not self.pilha:
            self.relatorio.erro(
                f"{relativo(self.origem)}:{self.getpos()[0]}: tag </{tag}> sem abertura correspondente"
            )
            return
        aberto, linha = self.pilha[-1]
        if aberto == tag:
            self.pilha.pop()
            return
        nomes = [nome for nome, _ in self.pilha]
        if tag in nomes:
            while self.pilha and self.pilha[-1][0] != tag:
                extra, linha_extra = self.pilha.pop()
                if extra not in TAGS_OPCIONAIS_HTML:
                    self.relatorio.erro(
                        f"{relativo(self.origem)}:{linha_extra}: tag <{extra}> ficou aberta"
                    )
            if self.pilha and self.pilha[-1][0] == tag:
                self.pilha.pop()
            return
        self.relatorio.erro(
            f"{relativo(self.origem)}:{self.getpos()[0]}: tag </{tag}> fecha <{aberto}> aberto na linha {linha}"
        )

    def _abrir(self, tag: str, attrs: list[tuple[str, str | None]], vazia: bool) -> None:
        atributos = {chave: (valor if valor is not None else "") for chave, valor in attrs}
        linha = self.getpos()[0]

        if tag == "html":
            self.viu_html = True
            self.lang = atributos.get("lang", "")

        if tag == "img" and "alt" not in atributos:
            self.relatorio.erro(f"{relativo(self.origem)}:{linha}: imagem sem atributo alt")

        if tag == "meta" and atributos.get("http-equiv", "").lower() == "content-security-policy":
            self.viu_csp = True
            politica = atributos.get("content", "")
            if "default-src 'self'" not in politica or "script-src 'self'" not in politica:
                self.relatorio.erro(
                    f"{relativo(self.origem)}:{linha}: Content-Security-Policy precisa restringir default-src e script-src a 'self'"
                )
            if "https://fonts.googleapis.com" in politica or "https://fonts.gstatic.com" in politica:
                self.relatorio.erro(
                    f"{relativo(self.origem)}:{linha}: Content-Security-Policy não deve liberar CDN de fonte"
                )

        recurso = ""
        if tag == "script":
            recurso = atributos.get("src", "")
        elif tag == "link" and atributos.get("rel", "").lower() in {
            "stylesheet",
            "preload",
            "modulepreload",
            "preconnect",
            "dns-prefetch",
        }:
            recurso = atributos.get("href", "")
        if recurso:
            parsed_recurso = urlparse(recurso)
            if parsed_recurso.scheme in {"http", "https"} or recurso.startswith("//"):
                self.relatorio.erro(
                    f"{relativo(self.origem)}:{linha}: recurso externo não permitido: {recurso}"
                )

        if tag == "a" and atributos.get("target", "").lower() == "_blank":
            rel = {parte.lower() for parte in atributos.get("rel", "").split()}
            if "noopener" not in rel or "noreferrer" not in rel:
                self.relatorio.erro(
                    f"{relativo(self.origem)}:{linha}: link externo com target=\"_blank\" "
                    "precisa de rel=\"noopener noreferrer\""
                )

        relacao = atributos.get("rel", "").lower()
        for chave in ("href", "src"):
            if chave in atributos and atributos[chave]:
                self.referencias.append(
                    (atributos[chave], f"{relativo(self.origem)}:{linha}", relacao)
                )

        if not vazia:
            self.pilha.append((tag, linha))

    def finalizar(self) -> None:
        if not self.viu_html:
            self.relatorio.erro(f"{relativo(self.origem)}: falta a tag <html>")
        elif self.lang != "pt-BR":
            self.relatorio.erro(
                f"{relativo(self.origem)}: html precisa de lang=\"pt-BR\" (encontrado: {self.lang or 'ausente'})"
            )
        if not self.viu_csp:
            self.relatorio.erro(f"{relativo(self.origem)}: falta Content-Security-Policy em meta http-equiv")
        while self.pilha:
            tag, linha = self.pilha.pop()
            if tag not in TAGS_OPCIONAIS_HTML:
                self.relatorio.erro(f"{relativo(self.origem)}:{linha}: tag <{tag}> ficou aberta")


def eh_referencia_local(valor: str) -> bool:
    bruto = valor.strip()
    if not bruto or bruto.startswith("#"):
        return False
    parsed = urlparse(bruto)
    if parsed.scheme in {"https", "http", "mailto", "data", "javascript"}:
        return False
    if bruto.startswith("//"):
        return False
    return True


def resolver_local(origem: Path, referencia: str) -> Path:
    limpo = unquote(referencia.split("#", 1)[0].split("?", 1)[0])
    if limpo.startswith("/"):
        return (RAIZ / limpo.lstrip("/")).resolve()
    return (origem.parent / limpo).resolve()


def checar_html(relatorio: Relatorio) -> list[tuple[str, str]]:
    caminho = RAIZ / "index.html"
    texto = ler_texto(caminho, relatorio)
    urls_externas: list[tuple[str, str]] = []
    if texto is None:
        return urls_externas

    analisador = AnalisadorHtml(relatorio, caminho)
    try:
        analisador.feed(texto)
        analisador.close()
    except Exception as exc:  # html.parser raramente levanta, mas a checagem não pode silenciar
        relatorio.erro(f"index.html: falha ao analisar HTML ({exc})")
        return urls_externas
    analisador.finalizar()

    for referencia, origem, relacao in analisador.referencias:
        if eh_referencia_local(referencia):
            destino = resolver_local(caminho, referencia)
            try:
                destino.relative_to(RAIZ)
            except ValueError:
                relatorio.erro(f"{origem}: referência sai da pasta do site: {referencia}")
                continue
            if not destino.is_file():
                relatorio.erro(f"{origem}: arquivo local inexistente: {referencia}")
        else:
            parsed = urlparse(referencia)
            if parsed.scheme in {"http", "https", "mailto"}:
                if parsed.scheme == "http":
                    relatorio.erro(f"{origem}: URL http: não permitida: {referencia}")
                elif parsed.scheme in ESQUEMAS_URL and not url_permitida(referencia):
                    relatorio.erro(f"{origem}: URL malformada: {referencia}")
                elif parsed.scheme == "https" and "preconnect" not in relacao.split():
                    urls_externas.append((origem, referencia))
            elif parsed.scheme:
                relatorio.erro(f"{origem}: esquema de URL não permitido: {referencia}")

    return urls_externas


def _blocos_root(css: str) -> list[tuple[int, int]]:
    blocos: list[tuple[int, int]] = []
    for match in ROOT_BLOCO_RE.finditer(css):
        inicio = match.end() - 1
        profundidade = 0
        for indice in range(inicio, len(css)):
            if css[indice] == "{":
                profundidade += 1
            elif css[indice] == "}":
                profundidade -= 1
                if profundidade == 0:
                    blocos.append((match.start(), indice + 1))
                    break
    return blocos


def _dentro(posicao: int, blocos: list[tuple[int, int]]) -> bool:
    return any(inicio <= posicao < fim for inicio, fim in blocos)


def checar_css(relatorio: Relatorio) -> None:
    caminho = RAIZ / "assets" / "css" / "styles.css"
    texto = ler_texto(caminho, relatorio)
    if texto is None:
        return

    blocos = _blocos_root(texto)
    if not blocos:
        relatorio.erro("assets/css/styles.css: falta o bloco :root com as custom properties")
        return

    vistos: dict[str, str] = {}
    inicios_linha = [0]
    for indice, caractere in enumerate(texto):
        if caractere == "\n":
            inicios_linha.append(indice + 1)

    def numero_linha(posicao: int) -> int:
        linha = 1
        for inicio in inicios_linha:
            if inicio > posicao:
                break
            linha = inicios_linha.index(inicio) + 1
        return linha

    for match in HEX_RE.finditer(texto):
        linha = numero_linha(match.start())
        trecho = texto.splitlines()[linha - 1] if texto.splitlines() else ""
        if MARCADOR_PERMITIR_HEX in trecho:
            continue
        if not _dentro(match.start(), blocos):
            relatorio.erro(
                f"assets/css/styles.css:{linha}: cor hex {match.group(0)} fora de :root. "
                "Declare o valor numa custom property e use var(--...)."
            )

    for inicio, fim in blocos:
        bloco = texto[inicio:fim]
        for prop, valor in CUSTOM_PROP_RE.findall(bloco):
            hexes = HEX_RE.findall(valor)
            for cor in hexes:
                chave = cor.lower()
                if chave in vistos and vistos[chave] != prop:
                    relatorio.erro(
                        f"assets/css/styles.css: o valor {cor} já está em {vistos[chave]}. "
                        f"Reutilize essa custom property em {prop}."
                    )
                else:
                    vistos[chave] = prop

        if HEX_RE.search(bloco):
            # Hex em :root só pode viver no valor de uma custom property.
            sem_props = CUSTOM_PROP_RE.sub("", bloco)
            if HEX_RE.search(sem_props) and MARCADOR_PERMITIR_HEX not in bloco:
                relatorio.erro(
                    "assets/css/styles.css: há cor hex em :root fora de uma custom property --*"
                )

    for match in URL_CSS_RE.finditer(texto):
        referencia = match.group(1).strip()
        if referencia.startswith("data:") or referencia.startswith("#"):
            continue
        if eh_referencia_local(referencia):
            destino = resolver_local(caminho, referencia)
            if not destino.is_file():
                relatorio.erro(f"assets/css/styles.css: arquivo local inexistente em url(): {referencia}")


def checar_js(relatorio: Relatorio) -> None:
    caminho = RAIZ / "assets" / "js" / "main.js"
    texto = ler_texto(caminho, relatorio)
    if texto is None:
        return

    for numero, linha in enumerate(texto.splitlines(), start=1):
        if JS_PERIGOSO_RE.search(linha):
            relatorio.erro(
                f"assets/js/main.js:{numero}: uso proibido de innerHTML/outerHTML/document.write"
            )

    if "data/links.json" not in texto:
        relatorio.erro("assets/js/main.js: precisa carregar data/links.json")
    if "noopener" not in texto or "noreferrer" not in texto:
        relatorio.erro("assets/js/main.js: links externos precisam definir rel noopener noreferrer")
    if '"http:"' in texto or "'http:'" in texto:
        relatorio.erro("assets/js/main.js: protocolo http: não pode ser aceito")

    json_path = RAIZ / "data" / "links.json"
    if not json_path.is_file():
        relatorio.erro("assets/js/main.js: data/links.json não existe")


def checar_arquivos_site(relatorio: Relatorio) -> None:
    for relativo_arquivo in ARQUIVOS_SITE:
        caminho = RAIZ / relativo_arquivo
        if not caminho.is_file():
            relatorio.erro(f"arquivo do site ausente: {relativo_arquivo}")
    avatar = RAIZ / "assets" / "images" / "avatar.jpg"
    if not avatar.is_file():
        relatorio.erro("arquivo do site ausente: assets/images/avatar.jpg")


def checar_termos_marca(relatorio: Relatorio) -> None:
    alvos = [
        RAIZ / "index.html",
        RAIZ / "assets" / "css" / "styles.css",
        RAIZ / "assets" / "js" / "main.js",
        RAIZ / "data" / "links.json",
        RAIZ / "assets" / "images" / "favicon.svg",
        RAIZ / "README.md",
    ]
    for caminho in alvos:
        rel = relativo(caminho)
        if rel in EXCECOES_TERMOS_MARCA or not caminho.is_file():
            continue
        texto = ler_texto(caminho, relatorio)
        if texto is None:
            continue
        baixo = texto.lower()
        for termo in TERMOS_MARCA_REJEITADOS:
            if termo.lower() in baixo:
                relatorio.erro(f"{rel}: termo de marca rejeitado encontrado: {termo}")


def checar_dados_locais(relatorio: Relatorio) -> None:
    for caminho in arquivos_texto():
        rel = relativo(caminho)
        if rel in EXCECOES_DADOS_LOCAIS:
            continue
        texto = ler_texto(caminho, relatorio)
        if texto is None:
            continue
        for numero, linha in enumerate(texto.splitlines(), start=1):
            if HOST_LOCAL_RE.search(linha):
                relatorio.erro(f"{rel}:{numero}: host local não pode aparecer em arquivo versionado")
            if parece_ip(linha):
                relatorio.erro(f"{rel}:{numero}: endereço IP não pode aparecer em arquivo versionado")
            if CAMINHO_USUARIO_RE.search(linha):
                relatorio.erro(f"{rel}:{numero}: caminho local de usuário não pode aparecer em arquivo versionado")
            linha_sem_contato = linha.replace(EMAIL_CONTATO_PUBLICO, "")
            if EMAIL_PESSOAL_RE.search(linha_sem_contato):
                relatorio.erro(f"{rel}:{numero}: e-mail pessoal não pode aparecer em arquivo versionado")


def _status_http(url: str, timeout: float) -> str:
    if urlparse(url).scheme != "https":
        return "esquema recusado"
    pedido = Request(
        url,
        method="HEAD",
        headers={"User-Agent": "techwithcamila-site-check/1.0"},
    )
    try:
        with urlopen(pedido, timeout=timeout) as resposta:
            final = resposta.geturl()
            if urlparse(final).scheme != "https":
                return "redirecionamento fora de https"
            return str(resposta.status)
    except HTTPError as exc:
        if exc.code in {403, 404, 405, 429, 999}:
            pedido_get = Request(
                url,
                method="GET",
                headers={"User-Agent": "techwithcamila-site-check/1.0"},
            )
            try:
                with urlopen(pedido_get, timeout=timeout) as resposta:
                    final = resposta.geturl()
                    if urlparse(final).scheme != "https":
                        return "redirecionamento fora de https"
                    return str(resposta.status)
            except HTTPError as get_exc:
                return str(get_exc.code)
            except URLError as get_exc:
                return f"falha de rede ({get_exc.reason})"
        return str(exc.code)
    except URLError as exc:
        return f"falha de rede ({exc.reason})"
    except TimeoutError:
        return "tempo esgotado"


def checar_rede(relatorio: Relatorio, urls: list[tuple[str, str]], timeout: float) -> None:
    unicas: dict[str, str] = {}
    for origem, url in urls:
        if urlparse(url).scheme == "https":
            unicas.setdefault(url, origem)

    if not unicas:
        return

    with ThreadPoolExecutor(max_workers=6) as pool:
        futuros = {pool.submit(_status_http, url, timeout): url for url in unicas}
        for futuro in as_completed(futuros):
            url = futuros[futuro]
            origem = unicas[url]
            try:
                status = futuro.result()
            except Exception as exc:
                relatorio.aviso(f"{origem}: não foi possível checar {url} ({exc})")
                continue
            if status.isdigit() and int(status) < 400:
                continue
            relatorio.aviso(
                f"{origem}: {url} respondeu {status}. "
                "A checagem de rede não bloqueia; X e LinkedIn costumam recusar robôs."
            )


def imprimir(relatorio: Relatorio) -> int:
    if relatorio.avisos:
        print("Avisos (não bloqueiam):")
        for aviso in relatorio.avisos:
            print(f"  - {aviso}")
        print()

    if relatorio.erros:
        print("Reprovado:")
        for erro in relatorio.erros:
            print(f"  - {erro}")
        print(f"\n{len(relatorio.erros)} erro(s).")
        return 1

    print("Aprovado: o site passou nas checagens mecânicas.")
    if relatorio.avisos:
        print(f"{len(relatorio.avisos)} aviso(s) de rede, sem bloquear.")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Checa o Link na Bio com regras mecânicas.")
    parser.add_argument(
        "--sem-rede",
        action="store_true",
        help="pula a checagem HTTP dos links externos",
    )
    parser.add_argument(
        "--timeout-rede",
        type=float,
        default=6.0,
        help="tempo máximo, em segundos, de cada pedido HTTP",
    )
    args = parser.parse_args(argv)

    relatorio = Relatorio()
    checar_arquivos_site(relatorio)
    dados = checar_json(relatorio)
    urls = checar_html(relatorio)
    checar_css(relatorio)
    checar_js(relatorio)
    checar_termos_marca(relatorio)
    checar_dados_locais(relatorio)

    if dados is not None:
        urls.extend((f"data/links.json:{campo}", url) for campo, url in coletar_urls_json(dados))

    if not args.sem_rede:
        checar_rede(relatorio, urls, args.timeout_rede)

    return imprimir(relatorio)


if __name__ == "__main__":
    sys.exit(main())
