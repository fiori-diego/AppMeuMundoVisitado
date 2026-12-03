# Gera o ícone do app a partir do próprio mapa (src/data/mapa.json):
# um globo (projeção ortográfica centrada no Atlântico) com alguns países em laranja.
# Uso: python scripts/gerar-icone.py   (precisa do Pillow: pip install pillow)
import json
import math
from pathlib import Path

from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parent.parent
ASSETS = RAIZ / "assets"
AZUL = (11, 83, 148)        # COR.principal do app
MAR = (220, 235, 247)
TERRA = (255, 255, 255)
LARANJA = (230, 145, 56)    # COR.visitado do app
VISITADOS = {"BRA", "ARG", "PER", "PRT", "ESP", "FRA", "ITA", "EGY", "MAR"}
LON0, LAT0 = math.radians(-25), math.radians(12)  # centro do globo

mapa = json.loads((RAIZ / "src" / "data" / "mapa.json").read_text(encoding="utf-8"))


def projetar(lon, lat):
    """Projeção ortográfica: devolve (x, y) no círculo de raio 1. Pontos atrás do globo vão para a borda."""
    lon, lat = math.radians(lon), math.radians(lat)
    x = math.cos(lat) * math.sin(lon - LON0)
    y = math.cos(LAT0) * math.sin(lat) - math.sin(LAT0) * math.cos(lat) * math.cos(lon - LON0)
    visivel = math.sin(LAT0) * math.sin(lat) + math.cos(LAT0) * math.cos(lat) * math.cos(lon - LON0) > 0
    if not visivel:
        n = math.hypot(x, y) or 1
        x, y = x / n, y / n
    return x, -y, visivel


def globo(tamanho, contorno=None, so_silhueta=False):
    """Desenha o globo num quadrado transparente (feito em 2x e reduzido, para bordas suaves)."""
    grande = tamanho * 2
    img = Image.new("RGBA", (grande, grande), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    r = grande / 2 - 4
    cx = cy = grande / 2
    branco = (255, 255, 255, 255)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=branco if so_silhueta else MAR + (255,))
    if not so_silhueta:
        for f in mapa["features"]:
            g = f["geometry"]
            poligonos = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
            cor = LARANJA if f["properties"]["iso"] in VISITADOS else TERRA
            for pol in poligonos:
                pts = [projetar(lon, lat) for lon, lat in pol[0]]
                if not any(v for _, _, v in pts) or len(pts) < 3:
                    continue
                d.polygon([(cx + x * r, cy + y * r) for x, y, _ in pts], fill=cor + (255,), outline=(150, 170, 190, 255))
        if contorno:
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=contorno + (255,), width=grande // 64)
    return img.resize((tamanho, tamanho), Image.LANCZOS)


def colar_no_centro(fundo, imagem):
    x = (fundo.width - imagem.width) // 2
    fundo.alpha_composite(imagem, (x, x))
    return fundo


# Ícone principal (iOS e lojas): fundo azul + globo
icone = colar_no_centro(Image.new("RGBA", (1024, 1024), AZUL + (255,)), globo(760, contorno=(255, 255, 255)))
icone.convert("RGB").save(ASSETS / "icon.png")

# Android (ícone adaptativo): o sistema recorta em círculo, quadrado etc.;
# o desenho precisa caber no centro (cerca de 66% da largura).
colar_no_centro(Image.new("RGBA", (1024, 1024), (0, 0, 0, 0)), globo(600, contorno=(255, 255, 255))).save(ASSETS / "android-icon-foreground.png")
Image.new("RGBA", (1024, 1024), AZUL + (255,)).save(ASSETS / "android-icon-background.png")
colar_no_centro(Image.new("RGBA", (1024, 1024), (0, 0, 0, 0)), globo(600, so_silhueta=True)).save(ASSETS / "android-icon-monochrome.png")

# Tela de abertura e favicon
globo(512, contorno=AZUL).save(ASSETS / "splash-icon.png")
icone.resize((48, 48), Image.LANCZOS).save(ASSETS / "favicon.png")
print("Ícones gerados em", ASSETS)
