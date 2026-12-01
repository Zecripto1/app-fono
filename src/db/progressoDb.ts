import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { MAPA_EXERCICIOS_POR_MODULO } from '../data/catalog';
import type {
  Exercicio,
  ExercicioConcluidoRegistro,
  JogoId,
  ModuloId,
  RecordeJogoRegistro,
  RecordeVocalRegistro,
  ResumoEvolucao,
  SensacaoVoz,
  SessaoRegistro,
} from '../types/exercicio';

interface EstadoUsuarioRegistro {
  chave: string;
  valor: string[];
}

interface FonoDB extends DBSchema {
  sessoes: {
    key: number;
    value: SessaoRegistro;
    indexes: { 'by-dia': string };
  };
  exerciciosConcluidos: {
    key: string;
    value: ExercicioConcluidoRegistro;
  };
  recordesVocais: {
    key: string;
    value: RecordeVocalRegistro;
  };
  estadoUsuario: {
    key: string;
    value: EstadoUsuarioRegistro;
  };
  recordesJogos: {
    key: JogoId;
    value: RecordeJogoRegistro;
  };
}

const DB_NAME = 'voz-serena-fono';
const DB_VERSION = 3;
const CHAVE_COMPLETED_IDS = 'completedExerciseIds';

let dbPromise: Promise<IDBPDatabase<FonoDB>> | null = null;

function getDb(): Promise<IDBPDatabase<FonoDB>> {
  if (!dbPromise) {
    dbPromise = openDB<FonoDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('sessoes')) {
          const store = db.createObjectStore('sessoes', {
            keyPath: 'id',
            autoIncrement: true,
          });
          store.createIndex('by-dia', 'dataDia');
        }
        if (!db.objectStoreNames.contains('exerciciosConcluidos')) {
          db.createObjectStore('exerciciosConcluidos', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('recordesVocais')) {
          db.createObjectStore('recordesVocais', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('estadoUsuario')) {
          db.createObjectStore('estadoUsuario', { keyPath: 'chave' });
        }
        if (!db.objectStoreNames.contains('recordesJogos')) {
          db.createObjectStore('recordesJogos', { keyPath: 'jogoId' });
        }
      },
    }).catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

export function obterDataDiaLocal(date = new Date()): string {
  const ano = date.getFullYear();
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const dia = String(date.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

/**
 * Calcula os 7 dias da semana atual (Segunda -> Domingo: S T Q Q S S D)
 */
function calcularDiasSemanaAtivos(diasComSessao: Set<string>): boolean[] {
  const hoje = new Date();
  const diaSemanaJs = hoje.getDay(); // 0=Dom, 1=Seg ... 6=Sab
  const offsetParaSegunda = diaSemanaJs === 0 ? -6 : 1 - diaSemanaJs;
  const segunda = new Date(
    hoje.getFullYear(),
    hoje.getMonth(),
    hoje.getDate() + offsetParaSegunda,
  );

  const resultado: boolean[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(
      segunda.getFullYear(),
      segunda.getMonth(),
      segunda.getDate() + i,
    );
    resultado.push(diasComSessao.has(obterDataDiaLocal(d)));
  }
  return resultado;
}

export async function salvarSessao(
  registro: Omit<SessaoRegistro, 'id' | 'dataDia' | 'dataIso'>,
  exerciciosPraticados: Exercicio[],
): Promise<number | null> {
  try {
    const db = await getDb();
    const agora = new Date();
    const dataIso = agora.toISOString();
    const dataDia = obterDataDiaLocal(agora);

    const sessaoId = await db.add('sessoes', {
      ...registro,
      dataIso,
      dataDia,
    });

    const tx = db.transaction(
      ['exerciciosConcluidos', 'estadoUsuario'],
      'readwrite',
    );
    const storeConcluidos = tx.objectStore('exerciciosConcluidos');
    const storeEstado = tx.objectStore('estadoUsuario');

    const estadoAtual = await storeEstado.get(CHAVE_COMPLETED_IDS);
    const cicloSet = new Set<string>(estadoAtual?.valor ?? []);

    for (const ex of exerciciosPraticados) {
      const existente = await storeConcluidos.get(ex.id);
      await storeConcluidos.put({
        id: ex.id,
        modulo: ex.modulo,
        nivel: ex.nivel,
        concluidosCount: (existente?.concluidosCount ?? 0) + 1,
        ultimaPraticaIso: dataIso,
      });
      cicloSet.add(ex.id);
    }

    await storeEstado.put({
      chave: CHAVE_COMPLETED_IDS,
      valor: Array.from(cicloSet),
    });

    await tx.done;
    return Number(sessaoId);
  } catch (err) {
    console.warn('Não foi possível salvar a sessão no IndexedDB:', err);
    return null;
  }
}

export async function reiniciarCicloModulos(modulos: ModuloId[]): Promise<void> {
  if (modulos.length === 0) return;
  try {
    const db = await getDb();
    const idsParaRemover = new Set<string>();
    for (const mod of modulos) {
      for (const ex of MAPA_EXERCICIOS_POR_MODULO[mod] ?? []) {
        idsParaRemover.add(ex.id);
      }
    }

    const estadoAtual = await db.get('estadoUsuario', CHAVE_COMPLETED_IDS);
    const atuais = estadoAtual?.valor ?? [];
    const filtrados = atuais.filter((id) => !idsParaRemover.has(id));
    await db.put('estadoUsuario', {
      chave: CHAVE_COMPLETED_IDS,
      valor: filtrados,
    });
  } catch (err) {
    console.warn('Não foi possível reiniciar ciclo do módulo:', err);
  }
}

export async function atualizarSensacaoSessao(
  sessaoId: number,
  sensacaoVoz: SensacaoVoz,
): Promise<void> {
  try {
    const db = await getDb();
    const sessao = await db.get('sessoes', sessaoId);
    if (!sessao) return;
    await db.put('sessoes', {
      ...sessao,
      sensacaoVoz,
    });
  } catch (err) {
    console.warn('Não foi possível atualizar a sensação vocal:', err);
  }
}

export async function salvarRecordeVocal(
  id: string,
  titulo: string,
  segundos: number,
): Promise<boolean> {
  try {
    const db = await getDb();
    const atual = await db.get('recordesVocais', id);
    if (atual && atual.melhorSegundos >= segundos) {
      return false;
    }
    await db.put('recordesVocais', {
      id,
      titulo,
      melhorSegundos: Number(segundos.toFixed(1)),
      dataIso: new Date().toISOString(),
    });
    return true;
  } catch (err) {
    console.warn('Não foi possível salvar recorde vocal:', err);
    return false;
  }
}

export async function salvarRecordeJogo(
  jogoId: JogoId,
  pontuacao: number,
  tempoSegundos = 0,
): Promise<{ novoRecorde: boolean; registro: RecordeJogoRegistro | null }> {
  try {
    const db = await getDb();
    const atual = await db.get('recordesJogos', jogoId);
    const agoraIso = new Date().toISOString();
    const pontuacaoNorm = Math.max(0, Math.round(pontuacao));
    const tempoNorm = Math.max(0, Number(tempoSegundos.toFixed(1)));

    const melhorPontuacao = Math.max(atual?.melhorPontuacao ?? 0, pontuacaoNorm);
    const melhorTempoSegundos = Math.max(atual?.melhorTempoSegundos ?? 0, tempoNorm);
    const novoRecorde =
      !atual ||
      pontuacaoNorm > atual.melhorPontuacao ||
      (pontuacaoNorm === atual.melhorPontuacao && tempoNorm > atual.melhorTempoSegundos);

    const registro: RecordeJogoRegistro = {
      jogoId,
      melhorPontuacao,
      melhorTempoSegundos,
      partidasJogadas: (atual?.partidasJogadas ?? 0) + 1,
      ultimaPartidaIso: agoraIso,
    };

    await db.put('recordesJogos', registro);
    return { novoRecorde, registro };
  } catch (err) {
    console.warn('Não foi possível salvar recorde do jogo:', err);
    return { novoRecorde: false, registro: null };
  }
}

export async function obterResumoEvolucao(): Promise<ResumoEvolucao> {
  const vazio: ResumoEvolucao = {
    sessoesHoje: 0,
    exerciciosHoje: 0,
    totalSessoes: 0,
    totalConcluidosUnicos: 0,
    diasSemanaAtivos: [false, false, false, false, false, false, false],
    recordeSustentacaoSegundos: 0,
    recordeExercicioTitulo: null,
    concluidosPorModulo: {
      voz_folego: 0,
      coordenacao_ddk: 0,
      pares_minimos: 0,
      be_clear_frases: 0,
      textos_guiados: 0,
      entonacao: 0,
      fala_espontanea: 0,
    },
    idsConcluidos: [],
    sessoesRecentes: [],
    recordesJogos: {},
  };

  try {
    const db = await getDb();
    const hoje = obterDataDiaLocal();
    const [
      todasSessoes,
      todosConcluidos,
      todosRecordes,
      estadoCompleted,
      todosJogos,
    ] = await Promise.all([
      db.getAll('sessoes'),
      db.getAll('exerciciosConcluidos'),
      db.getAll('recordesVocais'),
      db.get('estadoUsuario', CHAVE_COMPLETED_IDS),
      db.getAll('recordesJogos'),
    ]);

    const sessoesDeHoje = todasSessoes.filter((s) => s.dataDia === hoje);
    const exerciciosHoje = sessoesDeHoje.reduce(
      (acc, s) => acc + (s.concluidos || 0),
      0,
    );

    const diasComSessao = new Set(todasSessoes.map((s) => s.dataDia));
    const diasSemanaAtivos = calcularDiasSemanaAtivos(diasComSessao);

    const concluidosPorModulo: Record<ModuloId, number> = {
      voz_folego: 0,
      coordenacao_ddk: 0,
      pares_minimos: 0,
      be_clear_frases: 0,
      textos_guiados: 0,
      entonacao: 0,
      fala_espontanea: 0,
    };

    const idsLifetime: string[] = [];
    for (const item of todosConcluidos) {
      idsLifetime.push(item.id);
      if (item.modulo in concluidosPorModulo) {
        concluidosPorModulo[item.modulo] += 1;
      }
    }

    // Se completedExerciseIds ainda não existe (migração v2 -> v3), inicializa com os IDs já salvos
    let idsConcluidos = estadoCompleted?.valor;
    if (!idsConcluidos) {
      idsConcluidos = idsLifetime;
      if (idsLifetime.length > 0) {
        await db.put('estadoUsuario', {
          chave: CHAVE_COMPLETED_IDS,
          valor: idsLifetime,
        });
      }
    }

    let recordeSustentacaoSegundos = 0;
    let recordeExercicioTitulo: string | null = null;
    for (const rec of todosRecordes) {
      if (rec.melhorSegundos > recordeSustentacaoSegundos) {
        recordeSustentacaoSegundos = rec.melhorSegundos;
        recordeExercicioTitulo = rec.titulo;
      }
    }

    const recordesJogos: Partial<Record<JogoId, RecordeJogoRegistro>> = {};
    for (const rec of todosJogos) {
      recordesJogos[rec.jogoId] = rec;
    }

    const sessoesRecentes = [...todasSessoes]
      .sort((a, b) => b.dataIso.localeCompare(a.dataIso))
      .slice(0, 12);

    return {
      sessoesHoje: sessoesDeHoje.length,
      exerciciosHoje,
      totalSessoes: todasSessoes.length,
      totalConcluidosUnicos: idsLifetime.length,
      diasSemanaAtivos,
      recordeSustentacaoSegundos,
      recordeExercicioTitulo,
      concluidosPorModulo,
      idsConcluidos,
      sessoesRecentes,
      recordesJogos,
    };
  } catch (err) {
    console.warn('Não foi possível ler a evolução do IndexedDB:', err);
    return vazio;
  }
}
