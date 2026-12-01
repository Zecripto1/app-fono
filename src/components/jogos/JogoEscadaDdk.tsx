import { useEffect, useRef, useState } from 'react';
import { Gauge, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import { EXERCICIOS_DDK } from '../../data/catalog';
import { salvarRecordeJogo } from '../../db/progressoDb';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import { useVoiceEngine } from '../../hooks/useVoiceEngine';
import type { RecordeJogoRegistro } from '../../types/exercicio';
import { GameHeader } from './GameHeader';

interface JogoEscadaDdkProps {
  recorde?: RecordeJogoRegistro;
  onRecordeSalvo: () => void;
  onSair: () => void;
}

export function JogoEscadaDdk({
  recorde,
  onRecordeSalvo,
  onSair,
}: JogoEscadaDdkProps) {
  const { ativo, contagemPulsos, erroMicrofone, iniciarCaptura, pararCaptura } =
    useVoiceEngine();
  const { tocar, parar } = useAudioPlayer();

  const [degrau, setDegrau] = useState(0);
  const [ritmo, setRitmo] = useState<'lento' | 'moderado'>('lento');
  const [jogando, setJogando] = useState(false);
  const [silabaAtiva, setSilabaAtiva] = useState(-1);
  const [pontos, setPontos] = useState(0);
  const [ciclosFeitos, setCiclosFeitos] = useState(0);

  const exercicio = EXERCICIOS_DDK[degrau % EXERCICIOS_DDK.length];
  const pulsoRef = useRef(0);

  useEffect(() => {
    if (!jogando) return;
    const intervalo = ritmo === 'lento' ? 880 : 540;
    let idx = 0;
    let ciclos = 0;

    const timer = window.setInterval(() => {
      idx += 1;
      if (idx >= exercicio.silabas.length) {
        idx = 0;
        ciclos += 1;
        setCiclosFeitos(ciclos);
        if (ciclos >= 4) {
          setJogando(false);
          setSilabaAtiva(-1);
          pararCaptura();
          setPontos((pts) => {
            salvarRecordeJogo('escada_ddk', pts, 0).then(() => onRecordeSalvo());
            return pts;
          });
          return;
        }
      }
      setSilabaAtiva(idx);
    }, intervalo);

    return () => window.clearInterval(timer);
  }, [jogando, ritmo, exercicio.silabas.length, pararCaptura, onRecordeSalvo]);

  useEffect(() => {
    if (!jogando) return;
    if (contagemPulsos > pulsoRef.current) {
      pulsoRef.current = contagemPulsos;
      setPontos((p) => p + 10);
    }
  }, [contagemPulsos, jogando]);

  const iniciar = async () => {
    parar();
    setCiclosFeitos(0);
    setSilabaAtiva(0);
    pulsoRef.current = contagemPulsos;
    const ok = await iniciarCaptura({ gravar: false, limiarPulso: 0.16 });
    if (ok) setJogando(true);
  };

  const pararJogo = () => {
    setJogando(false);
    setSilabaAtiva(-1);
    pararCaptura();
  };

  return (
    <div className="min-h-dvh bg-[#060A13] text-[#F8FAFC] flex flex-col pb-8">
      <GameHeader
        titulo="Escada Articulatória"
        instrucao="Acompanhe o metrônomo luminoso articulando cada sílaba com nitidez."
        pontos={pontos}
        recorde={recorde}
        onSair={() => {
          parar();
          pararJogo();
          onSair();
        }}
      />

      <main className="w-full max-w-3xl mx-auto px-4 sm:px-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-teal-500/15 border border-teal-400/30 px-3.5 py-1 text-sm font-semibold text-teal-200">
            Degrau {degrau + 1} de {EXERCICIOS_DDK.length} · {exercicio.titulo}
          </span>

          <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 border border-white/10 p-1">
            <Gauge className="w-4 h-4 text-teal-300 ml-2" />
            {(['lento', 'moderado'] as const).map((r) => (
              <button
                key={r}
                type="button"
                disabled={jogando}
                onClick={() => setRitmo(r)}
                className={`px-3 py-1 rounded-lg text-sm font-semibold ${
                  ritmo === r
                    ? 'bg-teal-400/20 text-teal-100 border border-teal-400/40'
                    : 'text-[#94A3B8]'
                }`}
              >
                {r === 'lento' ? 'Lento' : 'Moderado'}
              </button>
            ))}
          </div>
        </div>

        <section className="rounded-3xl bg-slate-900/80 border border-white/10 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-center gap-3 py-3">
            {exercicio.silabas.map((sil, i) => {
              const ativa = silabaAtiva === i;
              return (
                <span
                  key={`${sil}-${i}`}
                  className={`min-w-[80px] h-20 px-5 rounded-2xl flex items-center justify-center text-[34px] font-bold border transition-all ${
                    ativa
                      ? 'bg-gradient-to-br from-teal-400 to-cyan-400 text-[#042F2E] border-teal-300 scale-110 shadow-[0_0_26px_rgba(45,212,191,0.45)]'
                      : 'bg-slate-950/70 text-[#F8FAFC] border-white/10'
                  }`}
                >
                  {sil}
                </span>
              );
            })}
          </div>

          <p className="text-center text-sm text-[#94A3B8]">
            Repetições no degrau: <strong className="text-teal-200">{ciclosFeitos}/4</strong> ·{' '}
            {exercicio.dicaFala}
          </p>

          {erroMicrofone && (
            <p className="text-sm text-[#94A3B8] text-center">{erroMicrofone}</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() =>
                tocar(exercicio.audioNormal, 'normal', {
                  playbackRate: ritmo === 'lento' ? 0.85 : 1,
                })
              }
              className="min-h-[56px] rounded-2xl bg-slate-950 border border-white/10 text-teal-200 font-semibold text-base px-4 flex items-center justify-center gap-2"
            >
              <Volume2 className="w-5 h-5" />
              <span>Ouvir modelo</span>
            </button>

            <button
              type="button"
              onClick={jogando || ativo ? pararJogo : iniciar}
              className={`min-h-[56px] rounded-2xl font-bold text-base px-4 flex items-center justify-center gap-2 ${
                jogando
                  ? 'bg-slate-800 border border-white/15 text-[#F8FAFC]'
                  : 'bg-gradient-to-r from-teal-400 to-cyan-400 text-[#042F2E]'
              }`}
            >
              {jogando ? (
                <>
                  <Square className="w-5 h-5 fill-current" />
                  <span>Parar</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current" />
                  <span>Iniciar metrônomo</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={jogando}
              onClick={() => setDegrau((d) => (d + 1) % EXERCICIOS_DDK.length)}
              className="min-h-[56px] rounded-2xl bg-slate-950 border border-white/10 text-[#F8FAFC] font-semibold text-base px-4 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Próximo degrau</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
