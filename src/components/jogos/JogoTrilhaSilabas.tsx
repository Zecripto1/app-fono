import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import { PALAVRAS_LONGAS_JOGO } from '../../data/catalog';
import { salvarRecordeJogo } from '../../db/progressoDb';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import { useVoiceEngine } from '../../hooks/useVoiceEngine';
import type { RecordeJogoRegistro } from '../../types/exercicio';
import { GameHeader } from './GameHeader';

interface JogoTrilhaSilabasProps {
  recorde?: RecordeJogoRegistro;
  onRecordeSalvo: () => void;
  onSair: () => void;
}

export function JogoTrilhaSilabas({
  recorde,
  onRecordeSalvo,
  onSair,
}: JogoTrilhaSilabasProps) {
  const { ativo, contagemPulsos, erroMicrofone, iniciarCaptura, pararCaptura } =
    useVoiceEngine();
  const { tocar, parar } = useAudioPlayer();

  const [indicePalavra, setIndicePalavra] = useState(0);
  const [jogando, setJogando] = useState(false);
  const [silabasFeitas, setSilabasFeitas] = useState(0);
  const [pontos, setPontos] = useState(0);

  const item = PALAVRAS_LONGAS_JOGO[indicePalavra % PALAVRAS_LONGAS_JOGO.length];
  const pulsoRef = useRef(0);
  const completa = silabasFeitas >= item.silabas.length;

  useEffect(() => {
    if (!jogando) return;
    if (contagemPulsos > pulsoRef.current) {
      pulsoRef.current = contagemPulsos;
      const proximo = Math.min(item.silabas.length, silabasFeitas + 1);
      const novosPontos = pontos + 15;
      queueMicrotask(() => {
        setSilabasFeitas(proximo);
        setPontos(novosPontos);
        if (proximo >= item.silabas.length) {
          setJogando(false);
          pararCaptura();
          salvarRecordeJogo('trilha_silabas', novosPontos, 0).then(() =>
            onRecordeSalvo(),
          );
        }
      });
    }
  }, [contagemPulsos, jogando, item.silabas.length, onRecordeSalvo, pararCaptura, pontos, silabasFeitas]);

  const iniciar = async () => {
    parar();
    setSilabasFeitas(0);
    pulsoRef.current = contagemPulsos;
    const ok = await iniciarCaptura({ gravar: false, limiarPulso: 0.14 });
    if (ok) setJogando(true);
  };

  const pararTrilha = () => {
    setJogando(false);
    pararCaptura();
  };

  const proxima = () => {
    parar();
    pararTrilha();
    setSilabasFeitas(0);
    setIndicePalavra((i) => (i + 1) % PALAVRAS_LONGAS_JOGO.length);
  };

  return (
    <div className="min-h-dvh bg-[#060A13] text-[#F8FAFC] flex flex-col pb-8">
      <GameHeader
        titulo="Trilha das Sílabas"
        instrucao="Fale uma sílaba de cada vez para acender toda a trilha da palavra sem pular sons."
        pontos={pontos}
        recorde={recorde}
        onSair={() => {
          parar();
          pararTrilha();
          onSair();
        }}
      />

      <main className="w-full max-w-3xl mx-auto px-4 sm:px-5 space-y-4">
        <section className="rounded-3xl bg-slate-900/80 border border-white/10 p-6 space-y-5">
          <div className="text-center space-y-1">
            <span className="rounded-full bg-teal-500/15 border border-teal-400/30 px-3 py-1 text-xs font-semibold text-teal-200">
              {item.silabas.length} sílabas · {item.palavra}
            </span>
            <p className="text-base text-[#94A3B8] pt-2">{item.dica}</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 py-2">
            {item.silabas.map((sil, i) => {
              const acesa = i < silabasFeitas;
              const atual = jogando && i === silabasFeitas;
              return (
                <div
                  key={`${sil}-${i}`}
                  className={`min-w-[64px] h-16 px-4 rounded-2xl flex items-center justify-center text-[24px] sm:text-[28px] font-bold border transition-all ${
                    acesa
                      ? 'bg-[#10B981]/20 border-[#10B981] text-[#10B981]'
                      : atual
                        ? 'bg-teal-400/20 border-teal-400 text-teal-100 scale-105 shadow-[0_0_20px_rgba(45,212,191,0.3)]'
                        : 'bg-slate-950/70 border-white/10 text-[#94A3B8]'
                  }`}
                >
                  {sil}
                </div>
              );
            })}
          </div>

          {completa && (
            <div className="rounded-2xl bg-[#10B981]/15 border border-[#10B981]/40 px-4 py-3 text-center text-emerald-100 font-medium inline-flex w-full items-center justify-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
              <span>Palavra completa! Todas as {item.silabas.length} sílabas articuladas.</span>
            </div>
          )}

          {erroMicrofone && (
            <p className="text-sm text-[#94A3B8] text-center">{erroMicrofone}</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => tocar(item.audio, 'normal', { playbackRate: 0.85 })}
              className="min-h-[56px] rounded-2xl bg-slate-950 border border-white/10 text-teal-200 font-semibold text-base px-4 flex items-center justify-center gap-2"
            >
              <Volume2 className="w-5 h-5" />
              <span>Ouvir devagar</span>
            </button>

            <button
              type="button"
              onClick={jogando || ativo ? pararTrilha : iniciar}
              className={`min-h-[56px] rounded-2xl font-bold text-base px-4 flex items-center justify-center gap-2 ${
                jogando
                  ? 'bg-slate-800 border border-white/15 text-[#F8FAFC]'
                  : 'bg-gradient-to-r from-teal-400 to-cyan-400 text-[#042F2E]'
              }`}
            >
              {jogando ? (
                <>
                  <Square className="w-5 h-5 fill-current" />
                  <span>Pausar trilha</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current" />
                  <span>Iniciar sílabas</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={proxima}
              className="min-h-[56px] rounded-2xl bg-slate-950 border border-white/10 text-[#F8FAFC] font-semibold text-base px-4 flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Próxima palavra</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
