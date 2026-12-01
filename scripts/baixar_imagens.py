import io
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image, ImageOps

ROOT_DIR = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT_DIR / "public" / "media" / "img"
DATA_DIR = ROOT_DIR / "src" / "data"

MAX_WIDTH = 640
WEBP_QUALITY = 78
ALLOWED_MIMES = {"image/jpeg", "image/png"}
REJECTED_EXTS = (".svg", ".gif", ".pdf", ".tif", ".tiff")
REQUEST_PAUSE_SECONDS = 0.3
HEADERS = {
    "User-Agent": "VozSerenaFonoApp/2.0 (https://github.com/voz-serena; fonoaudiologia-clinica) Python/3.12"
}


def eh_webp_valido(path: Path) -> bool:
    if not path.exists() or path.stat().st_size < 1024:
        return False
    try:
        with Image.open(path) as im:
            im.verify()
        return True
    except Exception:
        return False


def http_get_json(url: str) -> dict | None:
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except Exception:
        return None


def http_get_bytes(url: str) -> bytes | None:
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            return resp.read()
    except Exception:
        return None


def salvar_bytes_como_webp(raw: bytes, destino: Path) -> bool:
    try:
        with Image.open(io.BytesIO(raw)) as im:
            im = ImageOps.exif_transpose(im)
            if im.mode in ("RGBA", "LA", "P"):
                im = im.convert("RGB")
            elif im.mode != "RGB":
                im = im.convert("RGB")
            if im.width > MAX_WIDTH:
                ratio = MAX_WIDTH / float(im.width)
                new_h = max(1, int(round(im.height * ratio)))
                im = im.resize((MAX_WIDTH, new_h), Image.Resampling.LANCZOS)
            destino.parent.mkdir(parents=True, exist_ok=True)
            im.save(destino, format="WEBP", quality=WEBP_QUALITY, method=6)
        return eh_webp_valido(destino)
    except Exception:
        destino.unlink(missing_ok=True)
        return False


def buscar_wikimedia_commons(query: str) -> list[str]:
    """Busca na API pública da Wikimedia Commons filtrando estritamente image/jpeg e image/png."""
    q = urllib.parse.quote(query)
    api_url = (
        "https://commons.wikimedia.org/w/api.php"
        "?action=query&generator=search&gsrnamespace=6"
        f"&gsrsearch={q}&gsrlimit=8"
        "&prop=imageinfo&iiprop=url|mime&iiurlwidth=640&format=json"
    )
    data = http_get_json(api_url)
    time.sleep(REQUEST_PAUSE_SECONDS)
    if not data or "query" not in data:
        return []

    urls: list[str] = []
    pages = sorted(
        data["query"].get("pages", {}).values(),
        key=lambda p: p.get("index", 99),
    )
    for page in pages:
        infos = page.get("imageinfo", [])
        if not infos:
            continue
        info = infos[0]
        mime = (info.get("mime") or "").lower()
        if mime not in ALLOWED_MIMES:
            continue
        candidato = info.get("thumburl") or info.get("url") or ""
        if not candidato:
            continue
        lower = candidato.lower().split("?")[0]
        if any(lower.endswith(ext) for ext in REJECTED_EXTS):
            continue
        urls.append(candidato)
    return urls


def extrair_chave_img(url_img: str) -> str | None:
    if not isinstance(url_img, str) or "/media/img/" not in url_img:
        return None
    rel = url_img.split("/media/img/", 1)[1]
    p = Path(rel)
    return str(p.with_suffix("")).replace("\\", "/")


def coletar_imagens_referenciadas() -> dict[str, tuple[str, str]]:
    """Retorna {chave_relativa: (query_en, fallback_label)} de todos os JSONs oficiais."""
    arquivos = sorted(DATA_DIR.glob("*.json"))
    mapa: dict[str, tuple[str, str]] = {}

    for arq in arquivos:
        dados = json.loads(arq.read_text(encoding="utf-8"))
        if not isinstance(dados, list):
            continue
        for item in dados:
            if not isinstance(item, dict):
                continue

            if item.get("imagem"):
                chave = extrair_chave_img(item["imagem"])
                if chave:
                    query_en = (item.get("imagemQueryEn") or "").strip()
                    label = (item.get("titulo") or item.get("categoria") or chave).strip()
                    mapa.setdefault(chave, (query_en, label))

            for k_sub in ("palavraA", "palavraB"):
                sub = item.get(k_sub)
                if isinstance(sub, dict) and sub.get("imagem"):
                    chave = extrair_chave_img(sub["imagem"])
                    if chave:
                        query_en = (sub.get("imagemQueryEn") or "").strip()
                        label = (sub.get("texto") or chave).strip()
                        mapa.setdefault(chave, (query_en, label))

    return mapa


def gerar_consultas_fallback(query_en: str, chave: str, label: str) -> list[str]:
    consultas: list[str] = []
    if query_en:
        consultas.append(query_en)
        palavras = [w for w in query_en.split() if len(w) >= 3]
        if len(palavras) >= 2:
            consultas.append(" ".join(palavras[:2]))
        if palavras:
            consultas.append(f"{palavras[0]} photo")
            consultas.append(palavras[0])
    base = chave.split("/")[-1].replace("_", " ")
    if base and base not in consultas:
        consultas.append(f"{base} photo")
    if label and label not in consultas:
        consultas.append(label)
    # Remove duplicados preservando ordem
    visto = set()
    final = []
    for c in consultas:
        if c not in visto:
            visto.add(c)
            final.append(c)
    return final


def main() -> None:
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    mapa_refs = coletar_imagens_referenciadas()

    faltando = [
        (chave, query_en, label)
        for chave, (query_en, label) in sorted(mapa_refs.items())
        if not eh_webp_valido(IMG_DIR / f"{chave}.webp")
    ]
    print(
        f"Total de imagens referenciadas: {len(mapa_refs)} | "
        f"Em cache válido: {len(mapa_refs) - len(faltando)} | Faltando baixar: {len(faltando)}"
    )

    baixadas = 0
    falhas: list[str] = []

    for idx, (chave, query_en, label) in enumerate(faltando, start=1):
        destino = IMG_DIR / f"{chave}.webp"
        consultas = gerar_consultas_fallback(query_en, chave, label)

        sucesso = False
        for consulta in consultas:
            urls = buscar_wikimedia_commons(consulta)
            for url in urls[:4]:
                raw = http_get_bytes(url)
                time.sleep(REQUEST_PAUSE_SECONDS)
                if raw and salvar_bytes_como_webp(raw, destino):
                    kb = destino.stat().st_size / 1024
                    print(f"[{idx}/{len(faltando)}] Baixada: {chave}.webp ({kb:.1f} KB) <- {consulta}")
                    baixadas += 1
                    sucesso = True
                    break
            if sucesso:
                break

        if not sucesso:
            falhas.append(f"{chave} ({query_en or label})")
            print(f"[{idx}/{len(faltando)}] FALHA: {chave} ({query_en or label})")

    todas_webp = list(IMG_DIR.rglob("*.webp"))
    peso_total_mb = sum(p.stat().st_size for p in todas_webp) / (1024 * 1024)
    print(
        f"Concluído! Baixadas agora: {baixadas} | Total .webp no disco: {len(todas_webp)} "
        f"({peso_total_mb:.2f} MB)"
    )
    if falhas:
        raise SystemExit(f"Falha ao baixar {len(falhas)} imagens: {falhas}")


if __name__ == "__main__":
    main()
