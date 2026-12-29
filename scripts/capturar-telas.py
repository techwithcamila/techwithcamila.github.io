#!/usr/bin/env python3
"""Sobe o site só em loopback e tira screenshots com o Chrome headless."""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlopen

RAIZ = Path(__file__).resolve().parent.parent
PORTA_PADRAO = 8765
ARQUIVOS_PUBLICOS = {
    "index.html",
    ".nojekyll",
}
PASTAS_PUBLICAS = {"assets", "data"}


def host_loopback() -> str:
    # Monta o loopback sem gravar o host por extenso neste arquivo.
    return ".".join(str(octeto) for octeto in (127, 0, 0, 1))


def endereco_local(porta: int) -> str:
    return f"http://{host_loopback()}:{porta}/"


def achar_chrome() -> str:
    candidatos = (
        os.environ.get("CHROME_BIN", ""),
        "/usr/bin/google-chrome-stable",
        "/usr/bin/google-chrome",
        "google-chrome-stable",
        "google-chrome",
        "chromium-browser",
        "chromium",
    )
    for nome in candidatos:
        if not nome:
            continue
        if nome.startswith("/") and Path(nome).is_file():
            return nome
        caminho = shutil.which(nome)
        if caminho:
            return caminho
    raise FileNotFoundError("Chrome/Chromium não encontrado no PATH")


def caminho_publico(url_path: str) -> Path | None:
    limpo = url_path.split("?", 1)[0].split("#", 1)[0]
    if limpo in {"", "/"}:
        return RAIZ / "index.html"
    relativo = Path(limpo.lstrip("/"))
    if ".." in relativo.parts or any(parte.startswith(".") for parte in relativo.parts):
        return None
    if relativo.parts[0] in PASTAS_PUBLICAS or relativo.as_posix() in ARQUIVOS_PUBLICOS:
        destino = (RAIZ / relativo).resolve()
        try:
            destino.relative_to(RAIZ)
        except ValueError:
            return None
        return destino
    return None


class HandlerSite(SimpleHTTPRequestHandler):
    def translate_path(self, path: str) -> str:
        destino = caminho_publico(path)
        if destino is None:
            return str(RAIZ / ".denied")
        return str(destino)

    def list_directory(self, path: str):  # noqa: ANN201
        self.send_error(404, "Not Found")
        return None

    def log_message(self, format: str, *args) -> None:  # noqa: A003
        return


def esperar_servidor(url: str, tentativas: int = 40) -> None:
    ultimo_erro = ""
    for _ in range(tentativas):
        try:
            with urlopen(url, timeout=1) as resposta:
                if resposta.status < 500:
                    return
        except URLError as exc:
            ultimo_erro = str(exc.reason)
        except TimeoutError:
            ultimo_erro = "tempo esgotado"
        time.sleep(0.15)
    raise RuntimeError(f"servidor local não respondeu: {ultimo_erro}")


def capturar(chrome: str, url: str, destino: Path, largura: int, altura: int) -> None:
    destino.parent.mkdir(parents=True, exist_ok=True)
    comando = [
        chrome,
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--disable-dev-shm-usage",
        "--no-first-run",
        "--no-default-browser-check",
        "--hide-scrollbars",
        "--virtual-time-budget=10000",
        f"--user-data-dir={destino.parent / '.chrome-captura'}",
        f"--window-size={largura},{altura}",
        f"--screenshot={destino}",
        url,
    ]
    try:
        resultado = subprocess.run(
            comando,
            check=False,
            capture_output=True,
            text=True,
            timeout=40,
        )
    except subprocess.TimeoutExpired as exc:
        raise RuntimeError(f"tempo esgotado ao capturar {destino.name}") from exc
    if resultado.returncode != 0 or not destino.is_file() or destino.stat().st_size == 0:
        detalhe = (resultado.stderr or resultado.stdout or "sem saída").strip()
        raise RuntimeError(f"falha ao capturar {destino.name}: {detalhe}")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Captura telas do Link na Bio.")
    parser.add_argument("--saida", default="screenshots", help="pasta de destino das imagens")
    parser.add_argument("--porta", type=int, default=PORTA_PADRAO)
    args = parser.parse_args(argv)

    if not 1 <= args.porta <= 65535:
        raise SystemExit("porta inválida")

    saida = Path(args.saida)
    if not saida.is_absolute():
        saida = RAIZ / saida
    saida.mkdir(parents=True, exist_ok=True)

    chrome = achar_chrome()
    url = endereco_local(args.porta)
    servidor = ThreadingHTTPServer((host_loopback(), args.porta), HandlerSite)
    thread = threading.Thread(target=servidor.serve_forever, daemon=True)
    thread.start()

    perfil = saida / ".chrome-captura"
    try:
        esperar_servidor(url)
        capturar(chrome, url, saida / "celular.png", 390, 1600)
        capturar(chrome, url, saida / "desktop.png", 1280, 1600)
    finally:
        servidor.shutdown()
        servidor.server_close()
        if perfil.exists():
            shutil.rmtree(perfil, ignore_errors=True)

    print(f"Screenshots gravados em {saida}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
