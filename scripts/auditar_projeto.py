import json
import re
import sys
from collections import defaultdict
from pathlib import Path
from PIL import Image

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "src" / "data"
JOGOS_CATALOGO_TS = DATA_DIR / "jogosCatalogo.ts"
MEDIA_DIR = ROOT_DIR / "public" / "media"
IMG_DIR = MEDIA_DIR / "img"
AUDIO_DIR = MEDIA_DIR / "audio"

MODULOS_OFICIAIS = {
    "voz_folego.json",
    "coordenacao_ddk.json",
    "pares_minimos.json",
    "be_clear_frases.json",
    "textos_guiados.json",
    "entonacao.json",
    "fala_espontanea.json",
}
TOTAL_EXERCICIOS_ESPERADO = 320

PLACEHOLDER_CASE_REGEX = re.compile(r"\b(TODO|FIXME)\b")
PLACEHOLDER_TEXT_REGEX = re.compile(r"\b(Lorem\s+ipsum|Exemplo\s+\d+|placeholder)\b", re.IGNORECASE)
DEGLUTICAO_REGEX = re.compile(
    r"(degluti[çc][ãa]o|deglutir|engolir\s+(alimento|comida|saliva|líquido|agua|água))",
    re.IGNORECASE,
)


def listar_arquivos_json() -> list[Path]:
    return sorted(DATA_DIR.glob("*.json"))


def extrair_strings(obj) -> list[str]:
    textos: list[str] = []
    if isinstance(obj, str):
        textos.append(obj)
    elif isinstance(obj, dict):
        for v in obj.values():
            textos.extend(extrair_strings(v))
    elif isinstance(obj, list):
        for item in obj:
            textos.extend(extrair_strings(item))
    return textos


def main() -> None:
    arquivos = listar_arquivos_json()
    nomes_json = {p.name for p in arquivos}
    contagens_arquivo: dict[str, int] = {}
    contagens_modulo: dict[str, int] = defaultdict(int)
    ids_vistos: set[str] = set()
    ids_duplicados: list[str] = []
    placeholders_encontrados: list[str] = []
    degluticao_encontrados: list[str] = []
    audios_referenciados: set[Path] = set()
    imagens_referenciadas: set[Path] = set()
    total_exercicios = 0

    for arq in arquivos:
        dados = json.loads(arq.read_text(encoding="utf-8"))
        if not isinstance(dados, list):
            continue
        contagens_arquivo[arq.name] = len(dados)
        total_exercicios += len(dados)

        for item in dados:
            if not isinstance(item, dict):
                continue

            item_id = item.get("id")
            if item_id:
                if item_id in ids_vistos:
                    ids_duplicados.append(item_id)
                ids_vistos.add(item_id)

            if item.get("modulo"):
                contagens_modulo[item["modulo"]] += 1

            for s in extrair_strings(item):
                if s.strip() == "..." or "..." in s:
                    placeholders_encontrados.append(f"{item_id}: {s[:60]}")
                if PLACEHOLDER_CASE_REGEX.search(s) or PLACEHOLDER_TEXT_REGEX.search(s):
                    placeholders_encontrados.append(f"{item_id}: {s[:60]}")
                if DEGLUTICAO_REGEX.search(s):
                    degluticao_encontrados.append(f"{item_id}: {s[:60]}")

            for campo in ("audioNormal", "audioLento", "audioAfirmacao", "audioPergunta", "audioExclamacao", "audio", "audioUrl"):
                url = item.get(campo)
                if isinstance(url, str) and url.startswith("/media/audio/"):
                    audios_referenciados.add(ROOT_DIR / "public" / url.lstrip("/"))

            if isinstance(item.get("imagem"), str) and item["imagem"].startswith("/media/img/"):
                imagens_referenciadas.add(ROOT_DIR / "public" / item["imagem"].lstrip("/"))

            for chave in ("palavraA", "palavraB"):
                sub = item.get(chave)
                if isinstance(sub, dict):
                    if isinstance(sub.get("audio"), str) and sub["audio"].startswith("/media/audio/"):
                        audios_referenciados.add(ROOT_DIR / "public" / sub["audio"].lstrip("/"))
                    if isinstance(sub.get("imagem"), str) and sub["imagem"].startswith("/media/img/"):
                        imagens_referenciadas.add(ROOT_DIR / "public" / sub["imagem"].lstrip("/"))

    # Também verifica áudios dos jogos conectados em jogosCatalogo.ts
    if JOGOS_CATALOGO_TS.exists():
        conteudo_jogos = JOGOS_CATALOGO_TS.read_text(encoding="utf-8")
        for match in re.findall(r"/media/audio/[A-Za-z0-9_.\-]+\.mp3", conteudo_jogos):
            audios_referenciados.add(ROOT_DIR / "public" / match.lstrip("/"))

    imagens_invalidas: list[str] = []
    for img_path in sorted(imagens_referenciadas):
        if not img_path.exists():
            imagens_invalidas.append(f"Ausente: {img_path.relative_to(IMG_DIR)}")
            continue
        try:
            with Image.open(img_path) as im:
                im.verify()
        except Exception as exc:
            imagens_invalidas.append(f"Corrompida ({img_path.name}): {exc}")

    audios_invalidos: list[str] = []
    for audio_path in sorted(audios_referenciados):
        if not audio_path.exists():
            audios_invalidos.append(f"Ausente: {audio_path.name}")
        elif audio_path.stat().st_size < 1024:
            audios_invalidos.append(f"Menor que 1 KB ({audio_path.stat().st_size} B): {audio_path.name}")

    peso_img_bytes = sum(p.stat().st_size for p in IMG_DIR.rglob("*") if p.is_file()) if IMG_DIR.exists() else 0
    peso_audio_bytes = sum(p.stat().st_size for p in AUDIO_DIR.rglob("*") if p.is_file()) if AUDIO_DIR.exists() else 0
    peso_total_mb = (peso_img_bytes + peso_audio_bytes) / (1024 * 1024)

    print("=== RELATÓRIO DE AUDITORIA DO PROJETO ===")
    print("Contagem por módulo oficial:")
    for mod, qtd in sorted(contagens_modulo.items()):
        print(f"  - {mod}: {qtd}")
    print("Contagem por arquivo JSON:")
    for nome, qtd in contagens_arquivo.items():
        print(f"  - {nome}: {qtd}")
    print(f"Total de exercícios: {total_exercicios}")
    print(f"IDs duplicados: {len(ids_duplicados)}")
    print(f"Placeholders: {len(placeholders_encontrados)}")
    print(f"Itens de deglutição: {len(degluticao_encontrados)}")
    print(f"Imagens referenciadas: {len(imagens_referenciadas)} | Imagens faltando/quebradas: {len(imagens_invalidas)}")
    print(f"Áudios referenciados: {len(audios_referenciados)} | Áudios faltando/<1KB: {len(audios_invalidos)}")
    print(
        f"Peso total public/media/: {peso_total_mb:.2f} MB "
        f"(img: {peso_img_bytes / (1024 * 1024):.2f} MB | audio: {peso_audio_bytes / (1024 * 1024):.2f} MB)"
    )

    erros = []
    if nomes_json != MODULOS_OFICIAIS:
        erros.append(f"JSONs esperados={sorted(MODULOS_OFICIAIS)}, encontrados={sorted(nomes_json)}")
    if total_exercicios != TOTAL_EXERCICIOS_ESPERADO:
        erros.append(f"Total de exercícios ({total_exercicios}) != {TOTAL_EXERCICIOS_ESPERADO}")
    if ids_duplicados:
        erros.append(f"IDs duplicados: {ids_duplicados}")
    if placeholders_encontrados:
        erros.append(f"Placeholders: {placeholders_encontrados[:10]}")
    if degluticao_encontrados:
        erros.append(f"Deglutição: {degluticao_encontrados[:10]}")
    if imagens_invalidas:
        erros.append(f"Imagens faltando/quebradas: {imagens_invalidas[:15]} (total {len(imagens_invalidas)})")
    if audios_invalidos:
        erros.append(f"Áudios faltando/<1KB: {audios_invalidos[:15]} (total {len(audios_invalidos)})")

    if erros:
        print("AUDITORIA FALHOU:\n" + "\n".join(erros), file=sys.stderr)
        sys.exit(1)

    print("STATUS: 100% APROVADO!")


if __name__ == "__main__":
    main()
