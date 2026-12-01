import { useState } from 'react';
import {
  Activity,
  AudioLines,
  BookOpen,
  ChevronRight,
  Compass,
  Droplets,
  Gamepad2,
  Layers,
  MessageSquare,
  PauseCircle,
  Play,
  Sparkles,
  Wind,
  X,
} from 'lucide-react';
import {
  MODULOS,
  TODOS_EXERCICIOS,
  montarSessaoModulo,
  obterMissaoRealDoDia,
} from '../data/catalog';
import type {
  FiltroNivel,
  FocoTreinoDiario,
  ModuloId,
  ModuloInfo,
  ResumoEvolucao,
} from '../types/exercicio';

interface TelaInicialProps {
  resumo: ResumoEvolucao;
  carregandoResumo: boolean;
  avisoCiclo: string | null;
  onFecharAvisoCiclo: () => void;
  onIniciarTreinoGuiado: (foco: FocoTreinoDiario) => void;
  onIniciarModulo: (moduloId: ModuloId, nivel: FiltroNivel) => void;
  onAbrirJogos: () => void;
  onAbrirModulos: () => void;
}

const DIAS_SEMANA_LABELS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const DIAS_SEMANA_NOMES = [
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
  'Domingo',
];

const FOCOS_GUIADOS: { id: FocoTreinoDiario; titulo: string; resumo: string }[] = [
  {
    id: 'equilibrado',
    titulo: 'Sessão Clínica (Be Clear)',
    resumo:
      'Sequência recomendada (~10 min): 1 Fôlego → 2 Pares Mínimos → 3 Frases Be Clear → 1 Texto ou Cena Espontânea.',
  },
  {
    id: 'fala_clara',
    titulo: 'Foco em Fala Clara',
    resumo: 'Prioriza agilidade DDK, pares mínimos, frases funcionais e trava-línguas bem devagar.',
  },
  {
    id: 'folego',
    titulo: 'Foco em Fôlego',
    resumo: 'Prioriza voz firme, frases Be Clear com pausas ‖, leitura guiada e fala espontânea.',
  },
];

const ICONES_MODULO: Record<ModuloId, typeof Wind> = {
  voz_folego: Wind,
  coordenacao_ddk: Activity,
  pares_minimos: Layers,
  be_clear_frases: PauseCircle,
  textos_guiados: BookOpen,
  entonacao: AudioLines,
  fala_espontanea: MessageSquare,
};

const ROTULOS_FILTRO: { id: FiltroNivel; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'leve', label: 'Leve' },
  { id: 'moderado', label: 'Moderado' },
  { id: 'avancado', label: 'Avançado' },
];

function obterSaudacao(): string {
  const hora = new Date().getHours();
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

export function TelaInicial({
  resumo,
  carregandoResumo,
  avisoCiclo,
  onFecharAvisoCiclo,
  onIniciarTreinoGuiado,
  onIniciarModulo,
  onAbrirJogos,
  onAbrirModulos,
}: TelaInicialProps) {
  const [focoSelecionado, setFocoSelecionado] =
    useState<FocoTreinoDiario>('equilibrado');
  const [moduloModal, setModuloModal] = useState<ModuloInfo | null>(null);
  const [nivelSelecionado, setNivelSelecionado] = useState<FiltroNivel>('todos');

  const saudacao = obterSaudacao();
  const idsConcluidosSet = new Set(resumo.idsConcluidos);
  const focoAtualInfo = FOCOS_GUIADOS.find((f) => f.id === focoSelecionado)!;
  const missaoDoDia = obterMissaoRealDoDia();

  const abrirModalModulo = (mod: ModuloInfo) => {
    setNivelSelecionado('todos');
    setModuloModal(mod);
  };

  const previewModal = moduloModal
    ? montarSessaoModulo(moduloModal.id, nivelSelecionado, idsConcluidosSet)
    : null;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-28 md:pb-12 space-y-6">
      {avisoCiclo && (
        <div
          role="status"
          className="rounded-2xl bg-teal-950/70 border border-teal-400/35 px-4 py-3.5 flex items-center justify-between gap-3 backdrop-blur-md"
        >
          <p className="text-sm sm:text-base text-teal-100 font-medium">
            {avisoCiclo}
          </p>
          <button
            type="button"
            onClick={onFecharAvisoCiclo}
            aria-label="Fechar aviso"
            className="min-h-[36px] min-w-[36px] rounded-lg text-teal-200 hover:bg-teal-400/15 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Cabeçalho + Constância Semanal */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/10 border border-teal-400/25 px-3.5 py-1 text-xs font-semibold text-teal-300 md:hidden">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Voz Serena · Neuro-Tech Fono</span>
          </div>

          <h1 className="text-[28px] sm:text-[34px] font-bold tracking-tight text-[#F8FAFC] leading-tight">
            {saudacao}! Vamos treinar com calma.
          </h1>
          <p className="text-[18px] leading-relaxed text-[#94A3B8]">
            {carregandoResumo
              ? 'Carregando seu ritmo semanal...'
              : resumo.sessoesHoje === 0
                ? `${TODOS_EXERCICIOS.length} exercícios clínicos em 7 módulos e 8 jogos terapêuticos.`
                : `Hoje você já concluiu ${resumo.sessoesHoje} ${
                    resumo.sessoesHoje === 1 ? 'bloco' : 'blocos'
                  } (${resumo.exerciciosHoje} exercícios de ${TODOS_EXERCICIOS.length}).`}
          </p>
        </div>

        {/* Constância semanal (S T Q Q S S D) */}
        <div
          aria-label="Constância desta semana"
          className="inline-flex items-center gap-1.5 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-white/10 px-3.5 py-2.5 self-start sm:self-auto"
        >
          {DIAS_SEMANA_LABELS.map((letra, idx) => {
            const ativo = resumo.diasSemanaAtivos[idx];
            return (
              <div
                key={DIAS_SEMANA_NOMES[idx]}
                title={`${DIAS_SEMANA_NOMES[idx]}: ${ativo ? 'Dia com treino' : 'Sem registro'}`}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  ativo
                    ? 'bg-gradient-to-br from-teal-400 to-cyan-400 text-[#042F2E] shadow-[0_0_14px_rgba(45,212,191,0.35)]'
                    : 'bg-slate-800/80 text-[#94A3B8] border border-white/10'
                }`}
              >
                {letra}
              </div>
            );
          })}
        </div>
      </header>

      {/* Hero Card: Dark Neuro-Tech com borda luminosa suave */}
      <section
        aria-label="Treino Guiado do Dia"
        className="relative overflow-hidden rounded-3xl bg-slate-900/85 backdrop-blur-md border border-teal-400/30 shadow-[0_0_50px_rgba(20,184,166,0.12)] p-6 sm:p-7 space-y-5"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-teal-500/10 blur-3xl"
        />

        <div className="relative space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-400/15 border border-teal-400/30 px-3 py-1 text-xs font-semibold tracking-wide text-teal-200">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Be Clear · ~10 min
          </span>
          <h2 className="text-[24px] sm:text-[28px] font-bold tracking-tight text-[#F8FAFC] leading-snug">
            Sessão Clínica do Dia
          </h2>
          <p className="text-[18px] text-[#94A3B8] leading-relaxed">
            {focoAtualInfo.resumo}
          </p>
        </div>

        {/* 3 chips selecionáveis */}
        <div
          role="radiogroup"
          aria-label="Escolha o foco do treino guiado"
          className="relative flex flex-wrap gap-2.5"
        >
          {FOCOS_GUIADOS.map((chip) => {
            const selecionado = focoSelecionado === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                role="radio"
                aria-checked={selecionado}
                onClick={() => setFocoSelecionado(chip.id)}
                className={`min-h-[44px] rounded-full px-4 py-2 text-sm sm:text-base font-semibold transition-all border ${
                  selecionado
                    ? 'bg-teal-400/20 text-teal-100 border-teal-400/60 shadow-[0_0_16px_rgba(45,212,191,0.18)]'
                    : 'bg-slate-800/70 text-[#94A3B8] border-white/10 hover:border-teal-400/40 hover:text-[#F8FAFC]'
                }`}
              >
                {chip.titulo}
              </button>
            );
          })}
        </div>

        <div className="relative flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => onIniciarTreinoGuiado(focoSelecionado)}
            className="w-full sm:w-auto min-h-[56px] rounded-2xl bg-gradient-to-r from-teal-400 to-cyan-400 hover:brightness-105 active:scale-[0.99] text-[#042F2E] font-bold text-[18px] px-7 py-3.5 transition-all flex items-center justify-center gap-2.5 shadow-[0_0_24px_rgba(45,212,191,0.25)]"
          >
            <Play className="w-5 h-5 fill-current" aria-hidden="true" />
            <span>Começar Sessão Clínica (7 itens)</span>
          </button>

          <button
            type="button"
            onClick={onAbrirJogos}
            className="w-full sm:w-auto min-h-[56px] rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-white/10 hover:border-cyan-400/40 text-cyan-200 font-semibold text-[17px] px-6 py-3.5 transition-all flex items-center justify-center gap-2"
          >
            <Gamepad2 className="w-5 h-5" aria-hidden="true" />
            <span>Abrir 8 Jogos Vocais</span>
          </button>
        </div>
      </section>

      {/* Missão Real do Dia (Carry-over) + Nota discreta de conforto */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="rounded-2xl bg-slate-900/80 backdrop-blur-md border border-teal-400/20 px-4 py-3.5 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/25 text-cyan-300 flex items-center justify-center shrink-0 mt-0.5">
            <Compass className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Missão Real do Dia · {missaoDoDia.titulo}
            </p>
            <p className="text-[15px] leading-snug text-[#F8FAFC] mt-0.5">
              {missaoDoDia.descricao}
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/80 backdrop-blur-md border border-white/10 px-4 py-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-400/25 text-teal-300 flex items-center justify-center shrink-0">
            <Droplets className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-[15px] leading-snug text-[#94A3B8]">
            Deixe um copo d&apos;água por perto. Se sentir cansaço na voz, faça uma pausa.
          </p>
        </div>
      </div>

      {/* Grade dos Módulos */}
      <section aria-label="Módulos de prática" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[20px] font-bold text-[#F8FAFC]">
            Praticar por Módulo
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-[#94A3B8] tabular-nums">
              {resumo.totalConcluidosUnicos}/{TODOS_EXERCICIOS.length} concluídos
            </span>
            <button
              type="button"
              onClick={onAbrirModulos}
              className="text-sm font-semibold text-teal-300 hover:text-teal-200 underline underline-offset-4"
            >
              Ver filtros e busca
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MODULOS.map((mod) => {
            const Icone = ICONES_MODULO[mod.id];
            const concluidos = resumo.concluidosPorModulo[mod.id] || 0;
            const perc = Math.min(
              100,
              Math.round((concluidos / Math.max(1, mod.totalExercicios)) * 100),
            );

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => abrirModalModulo(mod)}
                className="text-left rounded-2xl bg-slate-900/80 backdrop-blur-md border border-white/10 hover:border-teal-400/40 p-5 transition-all flex flex-col justify-between gap-4 min-h-[168px]"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-teal-500/15 border border-teal-400/25 text-teal-300 flex items-center justify-center shrink-0">
                        <Icone className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                          Módulo {mod.numero}
                        </span>
                        <h3 className="text-[18px] font-bold text-[#F8FAFC] leading-snug">
                          {mod.titulo}
                        </h3>
                      </div>
                    </div>

                    <ChevronRight
                      className="w-5 h-5 text-[#94A3B8] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                  </div>

                  <p className="text-[15px] leading-relaxed text-[#94A3B8]">
                    {mod.descricao}
                  </p>
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#94A3B8]">Progresso</span>
                    <span className="text-teal-300 tabular-nums">
                      {concluidos}/{mod.totalExercicios}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-teal-400 to-cyan-400 rounded-full transition-all duration-300"
                      style={{ width: `${perc}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sheet / Modal de Filtro por Nível */}
      {moduloModal && previewModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-modulo"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-5"
        >
          <div className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#0F172A] border border-white/15 shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                  Módulo {moduloModal.numero}
                </p>
                <h2
                  id="titulo-modal-modulo"
                  className="text-[22px] font-bold text-[#F8FAFC] leading-snug mt-0.5"
                >
                  {moduloModal.titulo}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModuloModal(null)}
                aria-label="Fechar seleção de nível"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-800/80 border border-white/10 text-[#94A3B8] hover:text-[#F8FAFC] flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <p className="text-[16px] leading-relaxed text-[#94A3B8]">
              {moduloModal.descricao}
            </p>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#F8FAFC]">
                Filtrar por nível
              </p>
              <div className="flex flex-wrap gap-2">
                {ROTULOS_FILTRO.map((filtro) => {
                  const disponivel =
                    filtro.id === 'todos' || moduloModal.niveis.includes(filtro.id);
                  if (!disponivel) return null;
                  const ativo = nivelSelecionado === filtro.id;
                  return (
                    <button
                      key={filtro.id}
                      type="button"
                      onClick={() => setNivelSelecionado(filtro.id)}
                      className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                        ativo
                          ? 'bg-teal-400/20 border-teal-400 text-teal-100'
                          : 'bg-slate-800/70 border-white/10 text-[#94A3B8] hover:border-teal-400/40 hover:text-[#F8FAFC]'
                      }`}
                    >
                      {filtro.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-950/60 border border-white/10 p-4 text-sm text-[#94A3B8] space-y-1">
              <p className="font-semibold text-[#F8FAFC]">
                Sessão curta de {previewModal.exercicios.length}{' '}
                {previewModal.exercicios.length === 1 ? 'exercício' : 'exercícios'}
              </p>
              <p>
                {previewModal.cicloReiniciado
                  ? 'Você já completou 100% deste filtro! Ao iniciar, começaremos um novo ciclo de revisão.'
                  : `Puxando exclusivamente itens ainda não concluídos (${previewModal.pendentesAntes} pendentes de ${previewModal.totalFiltrado}).`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                const modId = moduloModal.id;
                setModuloModal(null);
                onIniciarModulo(modId, nivelSelecionado);
              }}
              className="w-full min-h-[56px] rounded-2xl bg-gradient-to-r from-teal-400 to-cyan-400 hover:brightness-105 text-[#042F2E] font-bold text-[18px] px-6 py-4 transition-all flex items-center justify-center gap-2.5"
            >
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              <span>Iniciar bloco agora</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
