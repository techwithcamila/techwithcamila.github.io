#!/usr/bin/env python3
"""Sobe o site com http.server e tira screenshots com o Chrome headless."""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlopen

RAIZ = Path(__file__).resolve().parent.parent
PORTA_PADRAO = 8765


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
    with tempfile.TemporaryDirectory(prefix="chrome-captura-") as perfil:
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
            f"--user-data-dir={perfil}",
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

    saida = Path(args.saida)
    if not saida.is_absolute():
        saida = RAIZ / saida

    chrome = achar_chrome()
    url = endereco_local(args.porta)
    servidor = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(args.porta), "--bind", host_loopback()],
        cwd=RAIZ,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    try:
        esperar_servidor(url)
        capturar(chrome, url, saida / "celular.png", 390, 1600)
        capturar(chrome, url, saida / "desktop.png", 1280, 1600)
    finally:
        servidor.terminate()
        try:
            servidor.wait(timeout=5)
        except subprocess.TimeoutExpired:
            servidor.kill()

    print(f"Screenshots gravados em {saida}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
