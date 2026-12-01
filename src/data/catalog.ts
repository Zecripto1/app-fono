import beClearFrasesRaw from './be_clear_frases.json';
import coordenacaoDdkRaw from './coordenacao_ddk.json';
import entonacaoRaw from './entonacao.json';
import falaEspontaneaRaw from './fala_espontanea.json';
import paresMinimosRaw from './pares_minimos.json';
import textosGuiadosRaw from './textos_guiados.json';
import vozFolegoRaw from './voz_folego.json';
import { DIALOGOS_JOGO_BASE, PALAVRAS_LONGAS_BASE } from './jogosCatalogo';
import type {
  DialogoSituacao,
  Exercicio,
  ExercicioBeClearFrase,
  ExercicioDdk,
  ExercicioEntonacao,
  ExercicioFalaEspontanea,
  ExercicioParMinimo,
  ExercicioTextoGuiado,
  ExercicioVozFolego,
  FiltroNivel,
  FocoTreinoDiario,
  MissaoReal,
  ModuloId,
  ModuloInfo,
  PalavraLongaItem,
} from '../types/exercicio';

function normalizarTexto(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function chaveTextoExercicio(ex: Exercicio): string {
  if (ex.modulo === 'pares_minimos') {
    return `${ex.modulo}:${normalizarTexto(ex.palavraA.texto)}|${normalizarTexto(ex.palavraB.texto)}`;
  }
  if (ex.modulo === 'fala_espontanea') {
    return `${ex.modulo}:${normalizarTexto(ex.titulo)}`;
  }
  const base = ex.textoVisual || ex.textoAudio || ex.titulo;
  if (ex.modulo === 'entonacao') {
    return `${ex.modulo}:${ex.subtipo}:${normalizarTexto(ex.palavraDestaque || '')}:${normalizarTexto(base)}`;
  }
  return `${ex.modulo}:${normalizarTexto(base)}`;
}

function deduplicarExercicios(lista: Exercicio[]): Exercicio[] {
  const idsVistos = new Set<string>();
  const textosVistos = new Set<string>();
  const resultado: Exercicio[] = [];

  for (const item of lista) {
    if (!item.id || idsVistos.has(item.id)) continue;
    const chaveTexto = chaveTextoExercicio(item);
    if (chaveTexto && textosVistos.has(chaveTexto)) continue;
    idsVistos.add(item.id);
    if (chaveTexto) textosVistos.add(chaveTexto);
    resultado.push(item);
  }

  return resultado;
}

const modulosPack = import.meta.glob<{ default?: Exercicio[] } | Exercicio[]>(
  './packs/*.json',
  { eager: true },
);

const extrasPacks: Exercicio[] = Object.values(modulosPack).flatMap((mod) => {
  const lista = Array.isArray(mod) ? mod : mod?.default;
  return Array.isArray(lista) ? lista : [];
});

const todosBrutos: Exercicio[] = [
  ...(vozFolegoRaw as ExercicioVozFolego[]),
  ...(coordenacaoDdkRaw as ExercicioDdk[]),
  ...(paresMinimosRaw as ExercicioParMinimo[]),
  ...(beClearFrasesRaw as ExercicioBeClearFrase[]),
  ...(textosGuiadosRaw as ExercicioTextoGuiado[]),
  ...(entonacaoRaw as ExercicioEntonacao[]),
  ...(falaEspontaneaRaw as ExercicioFalaEspontanea[]),
  ...extrasPacks,
];

export const TODOS_EXERCICIOS: Exercicio[] = deduplicarExercicios(todosBrutos);

export const EXERCICIOS_VOZ_FOLEGO = TODOS_EXERCICIOS.filter(
  (e): e is ExercicioVozFolego => e.modulo === 'voz_folego',
);
export const EXERCICIOS_DDK = TODOS_EXERCICIOS.filter(
  (e): e is ExercicioDdk => e.modulo === 'coordenacao_ddk',
);
export const EXERCICIOS_PARES_MINIMOS = TODOS_EXERCICIOS.filter(
  (e): e is ExercicioParMinimo => e.modulo === 'pares_minimos',
);
export const EXERCICIOS_BE_CLEAR = TODOS_EXERCICIOS.filter(
  (e): e is ExercicioBeClearFrase => e.modulo === 'be_clear_frases',
);
export const EXERCICIOS_TEXTOS_GUIADOS = TODOS_EXERCICIOS.filter(
  (e): e is ExercicioTextoGuiado => e.modulo === 'textos_guiados',
);
export const EXERCICIOS_ENTONACAO = TODOS_EXERCICIOS.filter(
  (e): e is ExercicioEntonacao => e.modulo === 'entonacao',
);
export const EXERCICIOS_FALA_ESPONTANEA = TODOS_EXERCICIOS.filter(
  (e): e is ExercicioFalaEspontanea => e.modulo === 'fala_espontanea',
);

export const DIALOGOS_REAIS: DialogoSituacao[] = DIALOGOS_JOGO_BASE;
export const PALAVRAS_LONGAS_JOGO: PalavraLongaItem[] = PALAVRAS_LONGAS_BASE;

export const MAPA_EXERCICIOS_POR_MODULO: Record<ModuloId, Exercicio[]> = {
  voz_folego: EXERCICIOS_VOZ_FOLEGO,
  coordenacao_ddk: EXERCICIOS_DDK,
  pares_minimos: EXERCICIOS_PARES_MINIMOS,
  be_clear_frases: EXERCICIOS_BE_CLEAR,
  textos_guiados: EXERCICIOS_TEXTOS_GUIADOS,
  entonacao: EXERCICIOS_ENTONACAO,
  fala_espontanea: EXERCICIOS_FALA_ESPONTANEA,
};

function niveisDisponiveis(lista: Exercicio[]) {
  const ordem = ['leve', 'moderado', 'avancado'] as const;
  return ordem.filter((n) => lista.some((ex) => ex.nivel === n));
}

export const MODULOS: ModuloInfo[] = [
  {
    id: 'voz_folego',
    numero: 1,
    titulo: 'Fôlego e Voz Firme',
    tituloCurto: 'Voz Firme',
    descricao: 'Sustentação de vogais, fricativas e transições para ganhar apoio respiratório.',
    niveis: niveisDisponiveis(EXERCICIOS_VOZ_FOLEGO),
    totalExercicios: EXERCICIOS_VOZ_FOLEGO.length,
  },
  {
    id: 'coordenacao_ddk',
    numero: 2,
    titulo: 'Coordenação Articulatória (DDK)',
    tituloCurto: 'Agilidade DDK',
    descricao: 'Sequências rítmicas de sílabas com metrônomo para lábios e língua ágeis.',
    niveis: niveisDisponiveis(EXERCICIOS_DDK),
    totalExercicios: EXERCICIOS_DDK.length,
  },
  {
    id: 'pares_minimos',
    numero: 3,
    titulo: 'Fala Clara e Pares Mínimos',
    tituloCurto: 'Pares Mínimos',
    descricao: '50 contrastes sonoros com 100 fotografias reais e foco articulatório.',
    niveis: niveisDisponiveis(EXERCICIOS_PARES_MINIMOS),
    totalExercicios: EXERCICIOS_PARES_MINIMOS.length,
  },
  {
    id: 'be_clear_frases',
    numero: 4,
    titulo: 'Ritmo, Fôlego e Fala Clara (Be Clear)',
    tituloCurto: 'Frases Be Clear',
    descricao: '100 frases funcionais e pedidos reais com pausas ‖ e Pacing Board tátil.',
    niveis: niveisDisponiveis(EXERCICIOS_BE_CLEAR),
    totalExercicios: EXERCICIOS_BE_CLEAR.length,
  },
  {
    id: 'textos_guiados',
    numero: 5,
    titulo: 'Leitura Guiada e Fôlego Contínuo',
    tituloCurto: 'Textos Guiados',
    descricao: '40 textos e diálogos curtos com marcações ‖ e destaque por bloco.',
    niveis: niveisDisponiveis(EXERCICIOS_TEXTOS_GUIADOS),
    totalExercicios: EXERCICIOS_TEXTOS_GUIADOS.length,
  },
  {
    id: 'entonacao',
    numero: 6,
    titulo: 'Entonação, Ênfase e Trava-línguas',
    tituloCurto: 'Entonação',
    descricao: 'Melodia da fala, perguntas, afirmações e trava-línguas lentos articulados.',
    niveis: niveisDisponiveis(EXERCICIOS_ENTONACAO),
    totalExercicios: EXERCICIOS_ENTONACAO.length,
  },
  {
    id: 'fala_espontanea',
    numero: 7,
    titulo: 'Fala Espontânea (Be Clear)',
    tituloCurto: 'Fala Espontânea',
    descricao: '30 cenas fotográficas reais com perguntas-guia e cronômetro de 30s a 60s.',
    niveis: niveisDisponiveis(EXERCICIOS_FALA_ESPONTANEA),
    totalExercicios: EXERCICIOS_FALA_ESPONTANEA.length,
  },
];

export const MAPA_MODULOS: Record<ModuloId, ModuloInfo> = Object.fromEntries(
  MODULOS.map((m) => [m.id, m]),
) as Record<ModuloId, ModuloInfo>;

export const MISSOES_REAIS_DIA: MissaoReal[] = [
  { id: 'mr-01', titulo: 'Pedido na padaria', descricao: 'Peça seu pão ou café olhando para o atendente e marcando uma pausa antes do sabor.' },
  { id: 'mr-02', titulo: 'Primeiro alô firme', descricao: 'Ao atender o telefone hoje, respire pelo nariz antes de dizer o primeiro alô.' },
  { id: 'mr-03', titulo: 'Dizer o nome completo', descricao: 'Fale seu nome e sobrenome em dois blocos separados, sem acelerar no final.' },
  { id: 'mr-04', titulo: 'Pergunta com melodia', descricao: 'Em uma dúvida do dia, suba levemente o tom na última palavra da pergunta.' },
  { id: 'mr-05', titulo: 'Número por telefone', descricao: 'Ao informar seu telefone ou endereço, dite dois ou três dígitos por bloco com calma.' },
  { id: 'mr-06', titulo: 'Pausa antes de responder', descricao: 'Conte mentalmente até um antes de responder em uma conversa rápida em família.' },
  { id: 'mr-07', titulo: 'Beber água antes de falar', descricao: 'Tome dois goles de água antes de iniciar uma ligação ou conversa mais longa.' },
  { id: 'mr-08', titulo: 'Ler uma manchete em voz alta', descricao: 'Escolha uma notícia curta e leia em voz alta respeitando as vírgulas como pausas.' },
  { id: 'mr-09', titulo: 'Agradecimento claro', descricao: 'Diga muito obrigado ou muito obrigada articulando todas as sílabas até o fim.' },
  { id: 'mr-10', titulo: 'Conversa em ambiente quieto', descricao: 'Se houver TV ou rádio ligado durante uma conversa, abaixe o volume para não forçar a voz.' },
  { id: 'mr-11', titulo: 'Lista no mercado', descricao: 'Pergunte o corredor ou preço de um item marcando uma pausa após "Com licença".' },
  { id: 'mr-12', titulo: 'Recado de voz nítido', descricao: 'Envie um áudio curto para alguém querido usando frases de até cinco palavras por fôlego.' },
  { id: 'mr-13', titulo: 'Bom dia projetado', descricao: 'Cumprimente o vizinho ou porteiro com voz firme e sorriso leve pela manhã.' },
  { id: 'mr-14', titulo: 'Explicar uma receita', descricao: 'Conte em voz alta os três primeiros passos de uma refeição que você gosta de fazer.' },
  { id: 'mr-15', titulo: 'Confirmar horário', descricao: 'Ao combinar um compromisso, repita o dia e a hora bem devagar para confirmar.' },
  { id: 'mr-16', titulo: 'Falar sem pressa à mesa', descricao: 'Durante o almoço ou jantar, faça uma pausa respiratória antes de contar uma novidade.' },
  { id: 'mr-17', titulo: 'Pedir no restaurante ou balcão', descricao: 'Fale primeiro o prato e, após respirar, diga o acompanhamento ou bebida.' },
  { id: 'mr-18', titulo: 'Articular consoantes finais', descricao: 'Preste atenção nos esses e érres no fim das palavras durante três frases seguidas hoje.' },
  { id: 'mr-19', titulo: 'Relatar o dia em 30 segundos', descricao: 'Conte a alguém três coisas boas do seu dia, respirando entre cada uma delas.' },
  { id: 'mr-20', titulo: 'Postura aberta ao conversar', descricao: 'Sente-se ou fique ereto, solte os ombros e fale olhando para quem escuta.' },
];

export function obterMissaoRealDoDia(data = new Date()): MissaoReal {
  const inicioAno = new Date(data.getFullYear(), 0, 0);
  const diffDias = Math.floor(
    (data.getTime() - inicioAno.getTime()) / (1000 * 60 * 60 * 24),
  );
  return MISSOES_REAIS_DIA[Math.abs(diffDias) % MISSOES_REAIS_DIA.length];
}

export function obterCategoriaExercicio(ex: Exercicio): string {
  if (ex.modulo === 'pares_minimos') return ex.categoriaContraste;
  if (ex.modulo === 'be_clear_frases') return ex.categoria || ex.contexto;
  if (ex.modulo === 'textos_guiados') return ex.categoria || 'Leitura guiada';
  if (ex.modulo === 'fala_espontanea') return ex.categoria;
  if (ex.modulo === 'entonacao') {
    if (ex.subtipo === 'enfase') return 'Ênfase';
    if (ex.subtipo === 'contraste_pergunta') return 'Pergunta × Afirmação';
    return 'Trava-língua lento';
  }
  if (ex.modulo === 'voz_folego') {
    if (ex.subtipo === 'sustentada') return 'Vogal/Som sustentado';
    if (ex.subtipo === 'rampa') return 'Rampa de controle';
    return 'Transição ligada';
  }
  return ex.categoria || 'Geral';
}

export function obterCategoriasModulo(moduloId: ModuloId): string[] {
  const lista = MAPA_EXERCICIOS_POR_MODULO[moduloId] ?? [];
  const categorias = new Set<string>();
  for (const item of lista) {
    const cat = obterCategoriaExercicio(item);
    if (cat && cat !== 'Geral') {
      categorias.add(cat);
    }
  }
  return Array.from(categorias);
}

export function filtrarExerciciosModulo(
  moduloId: ModuloId,
  filtroNivel: FiltroNivel,
  categoria = 'todas',
  busca = '',
): Exercicio[] {
  const todos = MAPA_EXERCICIOS_POR_MODULO[moduloId] ?? [];
  const buscaNorm = normalizarTexto(busca);

  return todos.filter((ex) => {
    if (filtroNivel !== 'todos' && ex.nivel !== filtroNivel) return false;
    if (categoria !== 'todas' && obterCategoriaExercicio(ex) !== categoria) return false;
    if (buscaNorm) {
      const textoBusca =
        ex.modulo === 'pares_minimos'
          ? `${ex.titulo} ${ex.palavraA.texto} ${ex.palavraB.texto} ${ex.categoriaContraste} ${ex.grupoMuda}`
          : ex.modulo === 'fala_espontanea'
            ? `${ex.titulo} ${ex.categoria} ${ex.perguntasGuia.join(' ')}`
            : `${ex.titulo} ${ex.textoVisual} ${obterCategoriaExercicio(ex)}`;
      if (!normalizarTexto(textoBusca).includes(buscaNorm)) return false;
    }
    return true;
  });
}

function selecionarExclusivoPendentes<T extends Exercicio>(
  lista: T[],
  idsConcluidos: Set<string>,
  quantidade: number,
): { selecionados: T[]; cicloReiniciado: boolean } {
  if (lista.length === 0) {
    return { selecionados: [], cicloReiniciado: false };
  }
  const pendentes = lista.filter((item) => !idsConcluidos.has(item.id));
  if (pendentes.length > 0) {
    return {
      selecionados: pendentes.slice(0, quantidade),
      cicloReiniciado: false,
    };
  }
  return {
    selecionados: lista.slice(0, quantidade),
    cicloReiniciado: true,
  };
}

export interface ResultadoMontagemSessao {
  exercicios: Exercicio[];
  cicloReiniciado: boolean;
  totalFiltrado: number;
  pendentesAntes: number;
}

export function montarSessaoModulo(
  moduloId: ModuloId,
  filtroNivel: FiltroNivel,
  idsConcluidos: Set<string>,
  opcoes?: { categoria?: string; busca?: string },
): ResultadoMontagemSessao {
  const filtrados = filtrarExerciciosModulo(
    moduloId,
    filtroNivel,
    opcoes?.categoria ?? 'todas',
    opcoes?.busca ?? '',
  );

  if (filtrados.length === 0) {
    return {
      exercicios: [],
      cicloReiniciado: false,
      totalFiltrado: 0,
      pendentesAntes: 0,
    };
  }

  const pendentes = filtrados.filter((ex) => !idsConcluidos.has(ex.id));
  const tamanhoBloco = filtrados.length >= 18 ? 6 : 5;
  const { selecionados, cicloReiniciado } = selecionarExclusivoPendentes(
    filtrados,
    idsConcluidos,
    Math.min(tamanhoBloco, filtrados.length),
  );

  return {
    exercicios: selecionados,
    cicloReiniciado,
    totalFiltrado: filtrados.length,
    pendentesAntes: pendentes.length,
  };
}

export function montarTreinoGuiado(
  foco: FocoTreinoDiario,
  idsConcluidos: Set<string>,
): { exercicios: Exercicio[]; modulosReiniciados: ModuloId[] } {
  const modulosReiniciados: ModuloId[] = [];

  const pegar = <T extends Exercicio>(moduloId: ModuloId, lista: T[], qtd: number): T[] => {
    const { selecionados, cicloReiniciado } = selecionarExclusivoPendentes(
      lista,
      idsConcluidos,
      qtd,
    );
    if (cicloReiniciado && !modulosReiniciados.includes(moduloId)) {
      modulosReiniciados.push(moduloId);
    }
    return selecionados;
  };

  if (foco === 'fala_clara') {
    const ddk = pegar('coordenacao_ddk', EXERCICIOS_DDK, 2);
    const pares = pegar('pares_minimos', EXERCICIOS_PARES_MINIMOS, 2);
    const beClear = pegar('be_clear_frases', EXERCICIOS_BE_CLEAR, 2);
    const travaLinguas = EXERCICIOS_ENTONACAO.filter((e) => e.subtipo === 'trava_lingua');
    const enfases = EXERCICIOS_ENTONACAO.filter((e) => e.subtipo !== 'trava_lingua');
    const entonacao = pegar('entonacao', [...travaLinguas, ...enfases], 1);
    return {
      exercicios: [...ddk, ...pares, ...beClear, ...entonacao],
      modulosReiniciados,
    };
  }

  if (foco === 'folego') {
    const voz = pegar('voz_folego', EXERCICIOS_VOZ_FOLEGO, 2);
    const beClear = pegar('be_clear_frases', EXERCICIOS_BE_CLEAR, 3);
    const textos = pegar('textos_guiados', EXERCICIOS_TEXTOS_GUIADOS, 1);
    const espontanea = pegar('fala_espontanea', EXERCICIOS_FALA_ESPONTANEA, 1);
    return {
      exercicios: [...voz, ...beClear, ...textos, ...espontanea],
      modulosReiniciados,
    };
  }

  // Sessão Clínica do Dia (Be Clear ~10 min):
  // 1 Fôlego -> 2 Pares Mínimos -> 3 Frases Be Clear -> 1 Texto ou Cena Espontânea
  const voz = pegar('voz_folego', EXERCICIOS_VOZ_FOLEGO, 1);
  const pares = pegar('pares_minimos', EXERCICIOS_PARES_MINIMOS, 2);
  const beClear = pegar('be_clear_frases', EXERCICIOS_BE_CLEAR, 3);

  const textosPendentes = EXERCICIOS_TEXTOS_GUIADOS.some((e) => !idsConcluidos.has(e.id));
  const cenasPendentes = EXERCICIOS_FALA_ESPONTANEA.some((e) => !idsConcluidos.has(e.id));
  const usarCena = !textosPendentes || (cenasPendentes && new Date().getDate() % 2 === 0);

  const fechamento = usarCena
    ? pegar('fala_espontanea', EXERCICIOS_FALA_ESPONTANEA, 1)
    : pegar('textos_guiados', EXERCICIOS_TEXTOS_GUIADOS, 1);

  return {
    exercicios: [...voz, ...pares, ...beClear, ...fechamento],
    modulosReiniciados,
  };
}
