import argparse
import asyncio
import hashlib
import json
import shutil
from dataclasses import dataclass
from pathlib import Path

import edge_tts

VOICE = "pt-BR-AntonioNeural"
NORMAL_RATE = "+0%"
VOICE_VERSION = f"{VOICE}|rate={NORMAL_RATE}|hash-v3"

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "src" / "data"
JOGOS_CATALOGO_TS = DATA_DIR / "jogosCatalogo.ts"
AUDIO_DIR = ROOT_DIR / "public" / "media" / "audio"
VERSION_FILE = AUDIO_DIR / ".voice_version"
MANIFEST_FILE = AUDIO_DIR / ".audio_manifest.json"

MAX_RETRIES = 3
CONCURRENCY = 2
REQUEST_DELAY_SECONDS = 0.3
MIN_AUDIO_BYTES = 1024


@dataclass(frozen=True)
class AudioTask:
    modulo: str
    texto: str
    destino: Path
    rate: str
    chave_dedup: str


def hash_texto_curto(texto: str, rate: str = NORMAL_RATE) -> str:
    return hashlib.sha1(
        f"{VOICE}|{rate}|{texto.strip()}".encode("utf-8")
    ).hexdigest()[:6]


def chave_texto_rate(texto: str, rate: str = NORMAL_RATE) -> str:
    return hashlib.sha1(
        f"{VOICE}|{rate}|{texto.strip()}".encode("utf-8")
    ).hexdigest()[:16]


def url_e_destino_com_hash(prefixo: str, texto: str, rate: str = NORMAL_RATE) -> tuple[str, Path]:
    curto = hash_texto_curto(texto, rate)
    nome_arquivo = f"{prefixo}_{curto}.mp3"
    url = f"/media/audio/{nome_arquivo}"
    destino = AUDIO_DIR / nome_arquivo
    return url, destino


def listar_arquivos_json() -> list[Path]:
    return sorted(DATA_DIR.glob("*.json"))


def coletar_destinos_jogos_ts() -> set[Path]:
    destinos: set[Path] = set()
    if not JOGOS_CATALOGO_TS.exists():
        return destinos
    conteudo = JOGOS_CATALOGO_TS.read_text(encoding="utf-8")
    import re
    for match in re.findall(r"/media/audio/[A-Za-z0-9_.\-]+\.mp3", conteudo):
        destinos.add(ROOT_DIR / "public" / match.lstrip("/"))
    return destinos


def adicionar_tarefa(
    tarefas: list[AudioTask],
    destinos_vistos: set[Path],
    modulo: str,
    texto: str,
    destino: Path,
    rate: str = NORMAL_RATE,
) -> None:
    limpo = texto.strip()
    if not limpo:
        return
    if destino in destinos_vistos:
        return
    destinos_vistos.add(destino)
    tarefas.append(
        AudioTask(
            modulo=modulo,
            texto=limpo,
            destino=destino,
            rate=rate,
            chave_dedup=chave_texto_rate(limpo, rate),
        )
    )


def texto_par_minimo(item: dict, bloco: dict, chave_item: str) -> str:
    """Usa textoAudioA/B com artigo se existir; senão usa frase-moldura neutra."""
    candidato = (item.get(chave_item) or bloco.get("textoAudio") or "").strip()
    if candidato:
        return candidato
    palavra = (bloco.get("texto") or "").strip()
    return f"A palavra é: {palavra}."


def preparar_tarefas_e_atualizar_jsons(
    filtro_modulo: str | None = None,
) -> tuple[list[AudioTask], set[Path], int]:
    tarefas: list[AudioTask] = []
    destinos_vistos: set[Path] = set()
    jsons_alterados = 0

    for caminho in listar_arquivos_json():
        itens = json.loads(caminho.read_text(encoding="utf-8"))
        if not isinstance(itens, list):
            continue

        nome_arq = caminho.stem
        modificou = False

        for item in itens:
            if not isinstance(item, dict):
                continue

            item_id = str(item.get("id") or nome_arq)

            # Formato 1: Diálogos Reais (array turnos)
            if "turnos" in item and isinstance(item["turnos"], list):
                modulo = "dialogos_jogo"
                for idx_t, turno in enumerate(item["turnos"], start=1):
                    texto_t = (turno.get("interlocutor") or "").strip()
                    if not texto_t:
                        continue
                    url_t, dest_t = url_e_destino_com_hash(f"{item_id}_t{idx_t}", texto_t)
                    if turno.get("audioInterlocutor") != url_t:
                        turno["audioInterlocutor"] = url_t
                        modificou = True
                    if not filtro_modulo or filtro_modulo == modulo:
                        adicionar_tarefa(tarefas, destinos_vistos, modulo, texto_t, dest_t)
                continue

            # Formato 2: Palavras Longas Jogo
            if "palavra" in item and "silabas" in item and "modulo" not in item:
                modulo = "palavras_longas_jogo"
                texto_pl = (item.get("textoAudio") or f"{item.get('palavra', '')}.").strip()
                url_pl, dest_pl = url_e_destino_com_hash(item_id, texto_pl)
                if item.get("audio") != url_pl:
                    item["audio"] = url_pl
                    modificou = True
                if not filtro_modulo or filtro_modulo == modulo:
                    adicionar_tarefa(tarefas, destinos_vistos, modulo, texto_pl, dest_pl)
                continue

            # Formato 3: Módulo 7 (Palavras de Alta Precisão)
            if item.get("modulo") == "palavras_precisao":
                modulo = "palavras_precisao"
                texto_p = (item.get("textoAudio") or f"{item.get('palavra', '')}.").strip()
                url_p, dest_p = url_e_destino_com_hash(item_id, texto_p)
                if item.get("audioUrl") != url_p:
                    item["audioUrl"] = url_p
                    modificou = True
                if "audioNormal" in item and item["audioNormal"] != url_p:
                    item["audioNormal"] = url_p
                    modificou = True
                if not filtro_modulo or filtro_modulo == modulo:
                    adicionar_tarefa(tarefas, destinos_vistos, modulo, texto_p, dest_p)
                continue

            # Formato 4: Demais módulos (1 a 6)
            modulo = str(item.get("modulo") or nome_arq)
            texto_base = (item.get("textoAudio") or item.get("textoVisual") or "").strip()

            if texto_base:
                url_n, dest_n = url_e_destino_com_hash(item_id, texto_base)
                if "audioNormal" in item and item["audioNormal"] != url_n:
                    item["audioNormal"] = url_n
                    modificou = True
                if "audioLento" in item and item["audioLento"] != url_n:
                    item["audioLento"] = url_n
                    modificou = True
                if not filtro_modulo or filtro_modulo == modulo:
                    adicionar_tarefa(tarefas, destinos_vistos, modulo, texto_base, dest_n)

            if modulo == "pares_minimos":
                for sufixo, chave_bloco, chave_texto_item in (
                    ("a", "palavraA", "textoAudioA"),
                    ("b", "palavraB", "textoAudioB"),
                ):
                    bloco = item.get(chave_bloco)
                    if isinstance(bloco, dict) and bloco.get("texto"):
                        texto_pm = texto_par_minimo(item, bloco, chave_texto_item)
                        url_pm, dest_pm = url_e_destino_com_hash(
                            f"{item_id}_{sufixo}", texto_pm
                        )
                        if bloco.get("audio") != url_pm:
                            bloco["audio"] = url_pm
                            modificou = True
                        if not filtro_modulo or filtro_modulo == modulo:
                            adicionar_tarefa(
                                tarefas, destinos_vistos, modulo, texto_pm, dest_pm
                            )

            if modulo == "entonacao" and item.get("subtipo") == "contraste_pergunta":
                for sufixo, campo_frase, campo_audio in (
                    ("a", "fraseAfirmacao", "audioAfirmacao"),
                    ("b", "frasePergunta", "audioPergunta"),
                    ("c", "fraseExclamacao", "audioExclamacao"),
                ):
                    frase = (item.get(campo_frase) or "").strip()
                    if frase and campo_audio in item:
                        url_e, dest_e = url_e_destino_com_hash(f"{item_id}_{sufixo}", frase)
                        if item.get(campo_audio) != url_e:
                            item[campo_audio] = url_e
                            modificou = True
                        if not filtro_modulo or filtro_modulo == modulo:
                            adicionar_tarefa(
                                tarefas, destinos_vistos, modulo, frase, dest_e
                            )

        if modificou:
            caminho.write_text(
                json.dumps(itens, ensure_ascii=False, indent=2) + "\n",
                encoding="utf-8",
            )
            jsons_alterados += 1

    return tarefas, destinos_vistos, jsons_alterados


def aplicar_controle_versao_e_limpeza(destinos_validos: set[Path], limpar_orfaos: bool) -> int:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    versao_atual = (
        VERSION_FILE.read_text(encoding="utf-8").strip()
        if VERSION_FILE.exists()
        else ""
    )

    removidos = 0
    if versao_atual != VOICE_VERSION:
        antigos = list(AUDIO_DIR.glob("*.mp3"))
        if antigos:
            print(
                f"Nova versão de áudio ({VOICE_VERSION}). "
                f"Limpando {len(antigos)} arquivos antigos sem hash..."
            )
            for arquivo in antigos:
                arquivo.unlink(missing_ok=True)
                removidos += 1
        MANIFEST_FILE.unlink(missing_ok=True)
        VERSION_FILE.write_text(VOICE_VERSION + "\n", encoding="utf-8")
        return removidos

    for mp3 in AUDIO_DIR.glob("*.mp3"):
        if mp3.stat().st_size < MIN_AUDIO_BYTES:
            mp3.unlink(missing_ok=True)
            removidos += 1
        elif limpar_orfaos and mp3 not in destinos_validos:
            mp3.unlink(missing_ok=True)
            removidos += 1

    return removidos


def carregar_manifest() -> dict[str, str]:
    if not MANIFEST_FILE.exists():
        return {}
    try:
        return json.loads(MANIFEST_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}


def salvar_manifest(manifest: dict[str, str]) -> None:
    MANIFEST_FILE.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


async def gerar_via_edge_tts(texto: str, destino: Path, rate: str) -> None:
    communicate = edge_tts.Communicate(texto, voice=VOICE, rate=rate)
    await communicate.save(str(destino))


async def gerar_com_retentativa(
    tarefa: AudioTask,
    indice: int,
    total: int,
    semaphore: asyncio.Semaphore,
    cache_dedup: dict[str, Path],
    manifest: dict[str, str],
    dedup_lock: asyncio.Lock,
) -> None:
    if tarefa.destino.exists() and tarefa.destino.stat().st_size >= MIN_AUDIO_BYTES:
        async with dedup_lock:
            cache_dedup.setdefault(tarefa.chave_dedup, tarefa.destino)
            manifest[tarefa.destino.name] = tarefa.chave_dedup
        return

    async with dedup_lock:
        existente = cache_dedup.get(tarefa.chave_dedup)
        if existente and existente.exists() and existente.stat().st_size >= MIN_AUDIO_BYTES:
            tarefa.destino.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(existente, tarefa.destino)
            manifest[tarefa.destino.name] = tarefa.chave_dedup
            print(f"[{indice}/{total}] Deduplicado {existente.name} -> {tarefa.destino.name}")
            return

    tarefa.destino.parent.mkdir(parents=True, exist_ok=True)

    async with semaphore:
        async with dedup_lock:
            existente = cache_dedup.get(tarefa.chave_dedup)
            if existente and existente.exists() and existente.stat().st_size >= MIN_AUDIO_BYTES:
                shutil.copy2(existente, tarefa.destino)
                manifest[tarefa.destino.name] = tarefa.chave_dedup
                print(f"[{indice}/{total}] Deduplicado {existente.name} -> {tarefa.destino.name}")
                return

        ultimo_erro: Exception | None = None
        for tentativa in range(1, MAX_RETRIES + 1):
            try:
                print(
                    f"[{indice}/{total}] Gerando {tarefa.destino.name} "
                    f"(voz={VOICE}, tentativa {tentativa}/{MAX_RETRIES})..."
                )
                await gerar_via_edge_tts(tarefa.texto, tarefa.destino, tarefa.rate)
                if not tarefa.destino.exists() or tarefa.destino.stat().st_size < MIN_AUDIO_BYTES:
                    tarefa.destino.unlink(missing_ok=True)
                    raise RuntimeError("Arquivo gerado menor que 1 KB")
                async with dedup_lock:
                    cache_dedup[tarefa.chave_dedup] = tarefa.destino
                    manifest[tarefa.destino.name] = tarefa.chave_dedup
                await asyncio.sleep(REQUEST_DELAY_SECONDS)
                return
            except Exception as exc:
                ultimo_erro = exc
                tarefa.destino.unlink(missing_ok=True)
                print(
                    f"[{indice}/{total}] Falha temporária em {tarefa.destino.name} "
                    f"(tentativa {tentativa}): {exc}"
                )
                await asyncio.sleep(0.8 * tentativa)

        raise RuntimeError(
            f"Não foi possível gerar {tarefa.destino.name} após {MAX_RETRIES} tentativas: {ultimo_erro}"
        )


async def main() -> None:
    parser = argparse.ArgumentParser(description="Gerador de áudios PT-BR zero-erro para Voz Serena")
    parser.add_argument("--modulo", type=str, default=None, help="Filtrar geração para um módulo específico")
    parser.add_argument("--auditar", action="store_true", help="Remove órfãos/<1KB e gera faltantes")
    args = parser.parse_args()

    tarefas, destinos_validos, jsons_alterados = preparar_tarefas_e_atualizar_jsons(
        filtro_modulo=args.modulo
    )
    destinos_jogos = coletar_destinos_jogos_ts()
    removidos = aplicar_controle_versao_e_limpeza(
        destinos_validos | destinos_jogos,
        limpar_orfaos=(args.modulo is None),
    )

    manifest = carregar_manifest()
    # Pré-popula cache de deduplicação com arquivos válidos já no disco
    cache_dedup: dict[str, Path] = {}
    for t in tarefas:
        if t.destino.exists() and t.destino.stat().st_size >= MIN_AUDIO_BYTES:
            cache_dedup.setdefault(t.chave_dedup, t.destino)

    total = len(tarefas)
    pendentes = [
        t for t in tarefas
        if not (t.destino.exists() and t.destino.stat().st_size >= MIN_AUDIO_BYTES)
    ]
    print(
        f"Voz: {VOICE} | JSONs atualizados: {jsons_alterados} | "
        f"Removidos/limpos: {removidos} | Total: {total} | Pendentes: {len(pendentes)}"
    )

    semaphore = asyncio.Semaphore(CONCURRENCY)
    dedup_lock = asyncio.Lock()

    corrotinas = [
        gerar_com_retentativa(
            tarefa,
            idx,
            total,
            semaphore,
            cache_dedup,
            manifest,
            dedup_lock,
        )
        for idx, tarefa in enumerate(tarefas, start=1)
    ]
    await asyncio.gather(*corrotinas)

    # Limpa entradas antigas do manifest que não existem mais
    nomes_ativos = {t.destino.name for t in tarefas}
    manifest_limpo = {
        k: v for k, v in manifest.items()
        if (AUDIO_DIR / k).exists() and (args.modulo is not None or k in nomes_ativos)
    }
    salvar_manifest(manifest_limpo)

    faltando = [
        t.destino.name
        for t in tarefas
        if not (t.destino.exists() and t.destino.stat().st_size >= MIN_AUDIO_BYTES)
    ]
    if faltando:
        raise RuntimeError(f"Arquivos ausentes ou inválidos (< 1 KB): {faltando}")

    print(f"Concluído! Todos os {total} arquivos .mp3 estão prontos e válidos (>= 1 KB).")


if __name__ == "__main__":
    asyncio.run(main())
