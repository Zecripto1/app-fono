import { Mic, Pause, Play, Square, Volume2 } from 'lucide-react';
import type { TipoAudio } from '../hooks/useAudioPlayer';

interface ComparadorAudioProps {
  gravando: boolean;
  audioGravadoUrl: string | null;
  erroMicrofone: string | null;
  niveisOnda: number[];
  tocandoTipo: TipoAudio | null;
  progressoAudio: number;
  audioModeloUrl: string;
  textoBotaoGravar?: string;
  onToggleGravacao: () => void;
  onTocar: (src: string, tipo: TipoAudio) => void;
}

export function ComparadorAudio({
  gravando,
  audioGravadoUrl,
  erroMicrofone,
  niveisOnda,
  tocandoTipo,
  progressoAudio,
  audioModeloUrl,
  textoBotaoGravar,
  onToggleGravacao,
  onTocar,
}: ComparadorAudioProps) {
  const tocandoModelo = tocandoTipo === 'normal';
  const tocandoGravacao = tocandoTipo === 'gravacao';

  return (
    <div className="pt-4 border-t border-white/10 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[18px] font-semibold text-[#F8FAFC]">
          Sua vez de praticar
        </p>
        {gravando && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/40 px-3 py-1 text-sm font-medium text-[#10B981]">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
            Ouvindo sua voz
          </span>
        )}
      </div>

      {/* Visualizador de onda sonora real */}
      <div
        aria-hidden="true"
        className="h-14 rounded-2xl bg-slate-950/75 border border-white/10 px-4 flex items-center justify-center gap-1.5"
      >
        {niveisOnda.map((nivel, i) => (
          <span
            key={i}
            className={`w-1.5 rounded-full transition-all duration-75 ${
              gravando
                ? 'bg-gradient-to-t from-teal-400 to-cyan-300'
                : 'bg-slate-700'
            }`}
            style={{
              height: `${Math.round(nivel * 40)}px`,
            }}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={onToggleGravacao}
        className={`w-full min-h-[56px] rounded-2xl font-semibold text-[18px] px-5 py-3.5 transition-all flex items-center justify-center gap-2.5 border ${
          gravando
            ? 'bg-gradient-to-r from-emerald-400 to-teal-400 border-emerald-300 text-[#042F2E]'
            : 'bg-teal-950/60 border-teal-400/30 text-teal-200 hover:border-teal-400/60 hover:bg-teal-950/80'
        }`}
      >
        {gravando ? (
          <>
            <Square className="w-5 h-5 fill-current" aria-hidden="true" />
            <span>Parar gravação</span>
          </>
        ) : (
          <>
            <Mic className="w-5 h-5" aria-hidden="true" />
            <span>
              {audioGravadoUrl
                ? 'Gravar novamente'
                : textoBotaoGravar || 'Gravar minha voz'}
            </span>
          </>
        )}
      </button>

      {/* Comparador lado a lado após gravar */}
      {audioGravadoUrl && !gravando && (
        <div className="rounded-2xl bg-slate-950/70 border border-white/10 p-3.5 space-y-2.5">
          <p className="text-sm font-medium text-[#94A3B8] text-center">
            Compare o modelo com a sua gravação
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => onTocar(audioModeloUrl, 'normal')}
                className={`w-full min-h-[56px] rounded-2xl font-semibold text-[17px] px-4 py-3 transition-colors flex items-center justify-center gap-2 border ${
                  tocandoModelo
                    ? 'bg-gradient-to-r from-teal-400 to-cyan-400 border-teal-300 text-[#042F2E]'
                    : 'bg-slate-900 border-white/10 text-[#F8FAFC] hover:border-teal-400/50'
                }`}
              >
                {tocandoModelo ? (
                  <Pause className="w-5 h-5 shrink-0" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                )}
                <span>Ouvir Modelo</span>
              </button>
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-teal-400 rounded-full transition-[width] duration-75"
                  style={{
                    width: `${tocandoModelo ? Math.round(progressoAudio * 100) : 0}%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => onTocar(audioGravadoUrl, 'gravacao')}
                className={`w-full min-h-[56px] rounded-2xl font-semibold text-[17px] px-4 py-3 transition-colors flex items-center justify-center gap-2 border ${
                  tocandoGravacao
                    ? 'bg-[#10B981] border-emerald-300 text-[#042F2E]'
                    : 'bg-slate-900 border-emerald-400/35 text-[#10B981] hover:border-emerald-400/70'
                }`}
              >
                {tocandoGravacao ? (
                  <Pause className="w-5 h-5 shrink-0" aria-hidden="true" />
                ) : (
                  <Play className="w-5 h-5 fill-current shrink-0" aria-hidden="true" />
                )}
                <span>Ouvir Minha Voz</span>
              </button>
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-[#10B981] rounded-full transition-[width] duration-75"
                  style={{
                    width: `${tocandoGravacao ? Math.round(progressoAudio * 100) : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {erroMicrofone && (
        <p
          role="status"
          className="text-[16px] leading-relaxed text-[#94A3B8] bg-slate-950/70 border border-white/10 rounded-xl px-4 py-3"
        >
          {erroMicrofone}
        </p>
      )}
    </div>
  );
}
