"""Junta numa imagem só as artes do Kaida que a fase do navegador usa.

Uso: python scripts/gerar-folha-do-kaida.py <pasta Assets/Art do repositório kaida>
Arte: Legacy Fantasy - High Forest, de Anokolisa.
"""

import json
import sys
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
FLORESTA = "Environment/Forest/"

# nome: (arquivo, recorte ou None para a folha inteira, quadros)
PECAS = {
    "parada": ("Player/Kaida/Kaida-Idle.png", None, 4),
    "corrida": ("Player/Kaida/Kaida-Run.png", None, 8),
    "golpe": ("Player/Kaida/Kaida-Attack.png", None, 8),
    "ar": ("Player/Kaida/Kaida-JumpAir.png", None, 15),
    "queda": ("Player/Kaida/Kaida-Dead.png", None, 8),
    "javaliParado": ("Enemies/Boar/Boar-Idle.png", None, 4),
    "javaliAndando": ("Enemies/Boar/Boar-Walk.png", None, 6),
    "javaliCorrendo": ("Enemies/Boar/Boar-Run.png", None, 6),
    "javaliFerido": ("Enemies/Boar/Boar-Hit.png", None, 4),
    "topo": (FLORESTA + "Tiles.png", (32, 16, 48, 32), 1),
    "miolo": (FLORESTA + "Tiles.png", (32, 32, 48, 48), 1),
    "laje": (FLORESTA + "Tiles.png", (16, 16, 64, 32), 1),
    "tocha": (FLORESTA + "Tiles.png", (336, 240, 352, 272), 1),
    "medalhao": (FLORESTA + "Tiles.png", (240, 335, 256, 351), 1),
    "frasco": (FLORESTA + "Tiles.png", (240, 352, 256, 368), 1),
    "lumen": (FLORESTA + "Tiles.png", (304, 352, 320, 368), 1),
    "casa": (FLORESTA + "Buildings.png", (238, 12, 314, 98), 1),
    "arbusto": (FLORESTA + "Tree-Assets.png", (210, 5, 334, 91), 1),
    "cogumelos": (FLORESTA + "Tree-Assets.png", (129, 0, 191, 32), 1),
    "arvore": (FLORESTA + "Trees/Green-Tree.png", (0, 0, 107, 368), 1),
    "mata": (FLORESTA + "Trees/TreeLine.png", None, 1),
}


def main(arte: Path) -> None:
    largura = 1024
    x = y = altura_da_linha = 0
    posicoes: dict[str, list[int]] = {}
    recortes = []
    for nome, (arquivo, caixa, quadros) in PECAS.items():
        imagem = Image.open(arte / arquivo).convert("RGBA")
        imagem = imagem.crop(caixa) if caixa else imagem
        if x + imagem.width > largura:
            x, y, altura_da_linha = 0, y + altura_da_linha + 2, 0
        recortes.append((imagem, (x, y)))
        # A última linha pintada do primeiro quadro é onde os pés tocam o chão.
        quadro = imagem.width // quadros
        pes = imagem.crop((0, 0, quadro, imagem.height)).getchannel("A").getbbox()[3]
        posicoes[nome] = [x, y, quadro, imagem.height, quadros, pes]
        x += imagem.width + 2
        altura_da_linha = max(altura_da_linha, imagem.height)

    folha = Image.new("RGBA", (largura, y + altura_da_linha))
    for imagem, ponto in recortes:
        folha.paste(imagem, ponto)
    folha.save(RAIZ / "public/img/kaida-folha.webp", lossless=True, method=6)
    destino = RAIZ / "src/pagina/kaida/folha.json"
    linhas = ",\n".join(f'  "{n}": {json.dumps(p)}' for n, p in posicoes.items())
    destino.write_text("{\n" + linhas + "\n}\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
