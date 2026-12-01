export type ModuloId =
  | 'voz_folego'
  | 'coordenacao_ddk'
  | 'pares_minimos'
  | 'be_clear_frases'
  | 'textos_guiados'
  | 'entonacao'
  | 'fala_espontanea';

export type NivelDificuldade = 'leve' | 'moderado' | 'avancado';

export type FiltroNivel = 'todos' | NivelDificuldade;

export type FocoTreinoDiario = 'equilibrado' | 'fala_clara' | 'folego';

export type SensacaoVoz = 'mais_clara' | 'normal' | 'cansada';

export interface ExercicioBase {
  id: string;
  modulo: ModuloId;
  nivel: NivelDificuldade;
  titulo: string;
  textoVisual: string;
  textoAudio: string;
  dicaFala: string;
  audioNormal: string;
  audioLento: string;
  categoria?: string;
}

export interface ExercicioVozFolego extends ExercicioBase {
  modulo: 'voz_folego';
  subtipo: 'sustentada' | 'transicao' | 'rampa';
  vogais: string[];
  metaSegundos: number;
}

export interface ExercicioDdk extends ExercicioBase {
  modulo: 'coordenacao_ddk';
  silabas: string[];
}

export interface PalavraParMinimo {
  texto: string;
  destaque: string;
  tipoVisual: 'foto' | 'tipografico';
  imagem?: string;
  imagemQueryEn?: string;
  subtitulo: string;
  textoAudio?: string;
  audio: string;
}

export interface ExercicioParMinimo {
  id: string;
  modulo: 'pares_minimos';
  nivel: NivelDificuldade;
  titulo: string;
  categoriaContraste: string;
  grupoMuda: string;
  palavraA: PalavraParMinimo;
  palavraB: PalavraParMinimo;
  dicaFala: string;
  textoAudio: string;
  textoAudioA?: string;
  textoAudioB?: string;
  audioNormal: string;
  audioLento: string;
}

export interface ExercicioBeClearFrase extends ExercicioBase {
  modulo: 'be_clear_frases';
  contexto: string;
  categoria: string;
  tipoFala?: 'cotidiano' | 'pedido';
  suporteDrillBeClear?: boolean;
  imagem?: string;
  blocos: string[];
}

export interface ExercicioTextoGuiado extends ExercicioBase {
  modulo: 'textos_guiados';
  categoria?: string;
  imagem?: string;
  blocos: string[];
}

export interface ExercicioEntonacao extends ExercicioBase {
  modulo: 'entonacao';
  subtipo: 'enfase' | 'contraste_pergunta' | 'trava_lingua';
  palavraDestaque?: string;
  fraseAfirmacao?: string;
  frasePergunta?: string;
  fraseExclamacao?: string;
  audioAfirmacao?: string;
  audioPergunta?: string;
  audioExclamacao?: string;
}

export interface ExercicioFalaEspontanea extends ExercicioBase {
  modulo: 'fala_espontanea';
  categoria: string;
  imagem: string;
  imagemQueryEn: string;
  perguntasGuia: string[];
  duracaoAlvoSegundos: 30 | 45 | 60;
}

export type Exercicio =
  | ExercicioVozFolego
  | ExercicioDdk
  | ExercicioParMinimo
  | ExercicioBeClearFrase
  | ExercicioTextoGuiado
  | ExercicioEntonacao
  | ExercicioFalaEspontanea;

export interface DialogoTurno {
  interlocutor: string;
  audioInterlocutor: string;
  respostaBlocos: string[];
  dica: string;
}

export interface DialogoSituacao {
  id: string;
  cenario: string;
  titulo: string;
  nivel: NivelDificuldade;
  papelInterlocutor: string;
  turnos: DialogoTurno[];
}

export interface PalavraLongaItem {
  id: string;
  palavra: string;
  silabas: string[];
  nivel: NivelDificuldade;
  audio: string;
  dica: string;
}

export interface MissaoReal {
  id: string;
  titulo: string;
  descricao: string;
}

export type JogoId =
  | 'voo_da_voz'
  | 'pulso_ritmico'
  | 'radar_de_sons'
  | 'escada_ddk'
  | 'curva_da_voz'
  | 'trilha_silabas'
  | 'dialogo_real'
  | 'farol_folego';

export interface RecordeJogoRegistro {
  jogoId: JogoId;
  melhorPontuacao: number;
  melhorTempoSegundos: number;
  partidasJogadas: number;
  ultimaPartidaIso: string;
}

export interface ModuloInfo {
  id: ModuloId;
  numero: number;
  titulo: string;
  tituloCurto: string;
  descricao: string;
  niveis: NivelDificuldade[];
  totalExercicios: number;
}

export interface SessaoRegistro {
  id?: number;
  dataIso: string;
  dataDia: string;
  modulo: ModuloId | 'treino_guiado';
  foco?: FocoTreinoDiario;
  tituloSessao: string;
  totalExercicios: number;
  concluidos: number;
  duracaoSegundos: number;
  exerciciosIds: string[];
  sensacaoVoz?: SensacaoVoz;
}

export interface ExercicioConcluidoRegistro {
  id: string;
  modulo: ModuloId;
  nivel: NivelDificuldade;
  concluidosCount: number;
  ultimaPraticaIso: string;
}

export interface RecordeVocalRegistro {
  id: string;
  titulo: string;
  melhorSegundos: number;
  dataIso: string;
}

export interface ResumoEvolucao {
  sessoesHoje: number;
  exerciciosHoje: number;
  totalSessoes: number;
  totalConcluidosUnicos: number;
  diasSemanaAtivos: boolean[];
  recordeSustentacaoSegundos: number;
  recordeExercicioTitulo: string | null;
  concluidosPorModulo: Record<ModuloId, number>;
  idsConcluidos: string[];
  sessoesRecentes: SessaoRegistro[];
  recordesJogos: Partial<Record<JogoId, RecordeJogoRegistro>>;
}
