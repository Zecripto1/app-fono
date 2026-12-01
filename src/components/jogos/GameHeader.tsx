import { Award, X } from 'lucide-react';
import type { RecordeJogoRegistro } from '../../types/exercicio';

interface GameHeaderProps {
  titulo: string;
  instrucao: string;
  pontos?: number;
  recorde?: RecordeJogoRegistro;
  onSair: () => void;
}

export function GameHeader({
  titulo,
  instrucao,
  pontos,
  recorde,
  onSair,
}: GameHeaderProps) {
  return (
    <header className="w-full max-w-3xl mx-auto px-4 sm:px-5 pt-4 pb-2 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onSair}
          aria-label={`Sair de ${titulo}`}
          className="min-h-[44px] px-3.5 rounded-xl bg-slate-900/80 border border-white/10 text-[#94A3B8] hover:text-[#F8FAFC] hover:border-teal-400/40 transition-colors inline-flex items-center gap-1.5 text-sm font-medium"
        >
          <X className="w-5 h-5" aria-hidden="true" />
          <span>Sair</span>
        </button>

        <div className="flex items-center gap-2">
          {typeof pontos === 'number' && (
            <span className="rounded-full bg-teal-500/15 border border-teal-400/30 px-3 py-1 text-xs font-semibold text-teal-200 tabular-nums">
              {pontos} pts
            </span>
          )}
          {recorde && recorde.melhorPontuacao > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 border border-white/10 px-3 py-1 text-xs font-semibold text-[#94A3B8] tabular-nums">
              <Award className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              Recorde: {recorde.melhorPontuacao}
            </span>
          )}
        </div>
      </div>

      <div className="text-center space-y-1">
        <h1 className="text-[24px] sm:text-[28px] font-bold text-[#F8FAFC] leading-tight">
          {titulo}
        </h1>
        <p className="text-[16px] sm:text-[18px] text-[#94A3B8] leading-snug">
          {instrucao}
        </p>
      </div>
    </header>
  );
}
