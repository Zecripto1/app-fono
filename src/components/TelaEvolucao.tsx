import { Award, CalendarCheck2, Clock, Gamepad2, Sparkles } from 'lucide-react';
import { MODULOS, TODOS_EXERCICIOS } from '../data/catalog';
import type { JogoId, ResumoEvolucao, SensacaoVoz } from '../types/exercicio';

interface TelaEvolucaoProps {
  resumo: ResumoEvolucao;
}

const DIAS_SEMANA_LABELS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

const ROTULO_SENSACAO: Record<SensacaoVoz, string> = {
  mais_clara: 'Mais clara',
  normal: 'Normal',
  cansada: 'Cansada',
};

const NOMES_JOGOS: Record<JogoId, string> = {
  voo_da_voz: 'Voo da Voz',
  pulso_ritmico: 'Pulso Rítmico',
  radar_de_sons: 'Radar de Sons',
  escada_ddk: 'Escada Articulatória',
  curva_da_voz: 'Curva da Voz',
  trilha_silabas: 'Trilha das Sílabas',
  dialogo_real: 'Diálogo Real',
  farol_folego: 'Farol do Fôlego',
};

function formatarDataCurta(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function TelaEvolucao({ resumo }: TelaEvolucaoProps) {
  const diasAtivosSemana = resumo.diasSemanaAtivos.filter(Boolean).length;
  const recordesJogosLista = Object.values(resumo.recordesJogos).filter(Boolean);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-28 md:pb-12 space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-[26px] sm:text-[32px] font-bold tracking-tight text-[#F8FAFC]">
          Minha Evolução
        </h1>
        <p className="text-[18px] text-[#94A3B8]">
          Progresso salvo localmente no aparelho com total privacidade.
        </p>
      </header>

      {/* Indicadores principais */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-slate-900/80 backdrop-blur-md border border-white/10 p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-teal-300">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Exercícios concluídos</span>
          </div>
          <p className="text-[28px] font-bold text-[#F8FAFC] tabular-nums">
            {resumo.totalConcluidosUnicos}
            <span className="text-base font-medium text-[#94A3B8]">
              {' '}
              / {TODOS_EXERCICIOS.length}
            </span>
          </p>
          <p className="text-sm text-[#94A3B8]">
            {resumo.totalSessoes}{' '}
            {resumo.totalSessoes === 1 ? 'sessão salva' : 'sessões salvas'}
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900/80 backdrop-blur-md border border-white/10 p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-teal-300">
            <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
            <span>Semana atual</span>
          </div>
          <p className="text-[28px] font-bold text-[#F8FAFC] tabular-nums">
            {diasAtivosSemana}
            <span className="text-base font-medium text-[#94A3B8]"> / 7 dias</span>
          </p>
          <div className="flex items-center gap-1.5 pt-1">
            {DIAS_SEMANA_LABELS.map((letra, idx) => (
              <span
                key={idx}
                className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center ${
                  resumo.diasSemanaAtivos[idx]
                    ? 'bg-gradient-to-br from-teal-400 to-cyan-400 text-[#042F2E]'
                    : 'bg-slate-800 text-[#94A3B8] border border-white/10'
                }`}
              >
                {letra}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/80 backdrop-blur-md border border-white/10 p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#10B981]">
            <Award className="w-4 h-4" aria-hidden="true" />
            <span>Recorde de sustentação</span>
          </div>
          <p className="text-[28px] font-bold text-[#F8FAFC] tabular-nums">
            {resumo.recordeSustentacaoSegundos > 0
              ? `${resumo.recordeSustentacaoSegundos.toFixed(1)}s`
              : '—'}
          </p>
          <p className="text-sm text-[#94A3B8] truncate">
            {resumo.recordeExercicioTitulo ?? 'Pratique o Módulo 1 para registrar'}
          </p>
        </div>
      </section>

      {/* Progresso por módulo */}
      <section className="rounded-3xl bg-slate-900/80 backdrop-blur-md border border-white/10 p-5 sm:p-6 space-y-4">
        <h2 className="text-[18px] font-bold text-[#F8FAFC]">
          Progresso nos {MODULOS.length} módulos de treino
        </h2>

        <div className="space-y-3.5">
          {MODULOS.map((mod) => {
            const feitos = resumo.concluidosPorModulo[mod.id] || 0;
            const perc = Math.min(
              100,
              Math.round((feitos / Math.max(1, mod.totalExercicios)) * 100),
            );
            return (
              <div key={mod.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#F8FAFC]">
                    Módulo {mod.numero} · {mod.titulo}
                  </span>
                  <span className="font-semibold text-teal-300 tabular-nums">
                    {feitos}/{mod.totalExercicios}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-teal-400 to-cyan-400 rounded-full transition-all"
                    style={{ width: `${perc}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recordes dos jogos terapêuticos */}
      <section className="rounded-3xl bg-slate-900/80 backdrop-blur-md border border-white/10 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Gamepad2 className="w-5 h-5 text-cyan-300" aria-hidden="true" />
          <h2 className="text-[18px] font-bold text-[#F8FAFC]">
            Recordes nos Jogos Terapêuticos
          </h2>
        </div>

        {recordesJogosLista.length === 0 ? (
          <p className="text-[16px] text-[#94A3B8]">
            Seus recordes nos 8 jogos vocais aparecerão aqui assim que você concluir a primeira partida.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recordesJogosLista.map((rec) =>
              rec ? (
                <div
                  key={rec.jogoId}
                  className="rounded-2xl bg-slate-950/70 border border-white/10 p-4 space-y-1"
                >
                  <p className="text-sm font-semibold text-teal-300">
                    {NOMES_JOGOS[rec.jogoId]}
                  </p>
                  <p className="text-xl font-bold text-[#F8FAFC] tabular-nums">
                    {rec.melhorPontuacao} pts
                  </p>
                  <p className="text-xs text-[#94A3B8] tabular-nums">
                    {rec.melhorTempoSegundos > 0
                      ? `Melhor tempo: ${rec.melhorTempoSegundos.toFixed(1)}s · `
                      : ''}
                    {rec.partidasJogadas}{' '}
                    {rec.partidasJogadas === 1 ? 'partida' : 'partidas'}
                  </p>
                </div>
              ) : null,
            )}
          </div>
        )}
      </section>

      {/* Histórico recente */}
      <section className="rounded-3xl bg-slate-900/80 backdrop-blur-md border border-white/10 p-5 sm:p-6 space-y-4">
        <h2 className="text-[18px] font-bold text-[#F8FAFC]">
          Histórico recente
        </h2>

        {resumo.sessoesRecentes.length === 0 ? (
          <p className="text-[16px] text-[#94A3B8]">
            Suas sessões concluídas aparecerão aqui, salvas com privacidade apenas neste aparelho.
          </p>
        ) : (
          <ul className="divide-y divide-white/10">
            {resumo.sessoesRecentes.map((sessao) => (
              <li
                key={sessao.id ?? sessao.dataIso}
                className="py-3.5 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <p className="font-semibold text-[16px] text-[#F8FAFC]">
                    {sessao.tituloSessao || 'Sessão de treino'}
                  </p>
                  <p className="text-sm text-[#94A3B8] flex items-center gap-2 mt-0.5">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{formatarDataCurta(sessao.dataIso)}</span>
                    <span>·</span>
                    <span>{sessao.concluidos} exercícios</span>
                  </p>
                </div>

                {sessao.sensacaoVoz && (
                  <span className="rounded-full bg-teal-500/15 border border-teal-400/30 px-3 py-1 text-xs font-semibold text-teal-200">
                    Voz: {ROTULO_SENSACAO[sessao.sensacaoVoz]}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
