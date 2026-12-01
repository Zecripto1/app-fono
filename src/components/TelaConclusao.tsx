import { useState } from 'react';
import { Check, CheckCircle2, Home, RotateCcw } from 'lucide-react';
import { atualizarSensacaoSessao } from '../db/progressoDb';
import type { ResumoEvolucao, SensacaoVoz } from '../types/exercicio';

interface TelaConclusaoProps {
  sessaoId: number | null;
  tituloSessao: string;
  totalPraticados: number;
  duracaoSegundos: number;
  resumo: ResumoEvolucao;
  onSensacaoSalva: () => void;
  onVoltarInicio: () => void;
  onRefazer: () => void;
}

const OPCOES_SENSACAO: { id: SensacaoVoz; label: string }[] = [
  { id: 'mais_clara', label: 'Mais clara' },
  { id: 'normal', label: 'Normal' },
  { id: 'cansada', label: 'Cansada' },
];

function formatarDuracao(segundos: number): string {
  const min = Math.floor(segundos / 60);
  const seg = segundos % 60;
  if (min === 0) return `${seg}s`;
  return `${min} min ${seg > 0 ? `${seg}s` : ''}`.trim();
}

export function TelaConclusao({
  sessaoId,
  tituloSessao,
  totalPraticados,
  duracaoSegundos,
  resumo,
  onSensacaoSalva,
  onVoltarInicio,
  onRefazer,
}: TelaConclusaoProps) {
  const [sensacaoSelecionada, setSensacaoSelecionada] =
    useState<SensacaoVoz | null>(null);

  const handleSelecionarSensacao = async (sensacao: SensacaoVoz) => {
    setSensacaoSelecionada(sensacao);
    if (sessaoId !== null) {
      await atualizarSensacaoSessao(sessaoId, sensacao);
      onSensacaoSalva();
    }
  };

  return (
    <div className="min-h-dvh bg-[#060A13] text-[#F8FAFC] flex flex-col">
      <main className="flex-1 w-full max-w-xl mx-auto px-5 py-8 sm:py-12 flex flex-col justify-center gap-6">
        <section className="rounded-3xl bg-slate-900/85 backdrop-blur-md border border-teal-400/25 shadow-[0_0_45px_rgba(16,185,129,0.12)] p-6 sm:p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#10B981]/15 border border-[#10B981]/35 text-[#10B981] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
              {tituloSessao}
            </p>
            <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight text-[#F8FAFC] leading-tight">
              Treino concluído com calma
            </h1>
            <p className="text-[18px] leading-relaxed text-[#94A3B8]">
              Muito bem! Cada prática tranquila fortalece o controle do fôlego e a clareza da fala.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            <div className="rounded-2xl bg-slate-950/70 border border-white/10 p-4">
              <p className="text-xs font-medium text-[#94A3B8]">Nesta sessão</p>
              <p className="text-[22px] font-bold text-[#F8FAFC] mt-1 tabular-nums">
                {totalPraticados} {totalPraticados === 1 ? 'exercício' : 'exercícios'}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-950/70 border border-white/10 p-4">
              <p className="text-xs font-medium text-[#94A3B8]">Tempo dedicado</p>
              <p className="text-[22px] font-bold text-[#F8FAFC] mt-1 tabular-nums">
                {formatarDuracao(duracaoSegundos)}
              </p>
            </div>

            <div className="rounded-2xl bg-teal-950/50 border border-teal-400/25 p-4">
              <p className="text-xs font-medium text-teal-300">Hoje</p>
              <p className="text-[22px] font-bold text-teal-200 mt-1 tabular-nums">
                {resumo.sessoesHoje}{' '}
                {resumo.sessoesHoje === 1 ? 'bloco' : 'blocos'}
              </p>
            </div>
          </div>

          {/* Check-in rápido opcional */}
          <div className="rounded-2xl bg-slate-950/70 border border-white/10 p-4 space-y-3">
            <p className="text-[16px] font-semibold text-[#F8FAFC]">
              Como está sua voz agora?{' '}
              <span className="font-normal text-[#94A3B8]">(opcional)</span>
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {OPCOES_SENSACAO.map((opcao) => {
                const selecionada = sensacaoSelecionada === opcao.id;
                return (
                  <button
                    key={opcao.id}
                    type="button"
                    onClick={() => handleSelecionarSensacao(opcao.id)}
                    className={`min-h-[56px] rounded-2xl px-3 py-2.5 text-sm sm:text-base font-semibold border transition-all flex items-center justify-center gap-1.5 ${
                      selecionada
                        ? 'bg-teal-400/20 border-teal-400 text-teal-100'
                        : 'bg-slate-900 border-white/10 text-[#94A3B8] hover:border-teal-400/40 hover:text-[#F8FAFC]'
                    }`}
                  >
                    {selecionada && (
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{opcao.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-1">
            <button
              type="button"
              onClick={onVoltarInicio}
              className="w-full min-h-[56px] rounded-2xl bg-gradient-to-r from-teal-400 to-cyan-400 hover:brightness-105 text-[#042F2E] font-bold text-[18px] px-6 py-4 transition-all flex items-center justify-center gap-2.5"
            >
              <Home className="w-5 h-5" aria-hidden="true" />
              <span>Voltar ao início</span>
            </button>

            <button
              type="button"
              onClick={onRefazer}
              className="w-full min-h-[56px] rounded-2xl bg-teal-950/60 hover:bg-teal-950/80 text-teal-200 border border-teal-400/30 font-semibold text-[18px] px-6 py-4 transition-colors flex items-center justify-center gap-2.5"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>Praticar este bloco novamente</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
