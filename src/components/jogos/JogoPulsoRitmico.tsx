import { useEffect, useMemo, useRef, useState } from 'react';
import { Gauge, Play, RotateCcw, Square } from 'lucide-react';
import { EXERCICIOS_BE_CLEAR, EXERCICIOS_DDK } from '../../data/catalog';
import { salvarRecordeJogo } from '../../db/progressoDb';
import { useVoiceEngine } from '../../hooks/useVoiceEngine';
import type { RecordeJogoRegistro } from '../../types/exercicio';
import { GameHeader } from './GameHeader';

interface JogoPulsoRitmicoProps {
  recorde?: RecordeJogoRegistro;
  onRecordeSalvo: () => void;
  onSair: () => void;
}

type ModoPulso = 'frases' | 'ddk';

export function JogoPulsoRitmico({
  recorde,
  onRecordeSalvo,
  onSair,
}: JogoPulsoRitmicoProps) {
  const { ativo, contagemPulsos, erroMicrofone, iniciarCaptura, pararCaptura } =
    useVoiceEngine();

  const [modo, setModo] = useState<ModoPulso>('frases');
  const [ritmo, setRitmo] = useState<'lento' | 'moderado'>('lento');
  const [indiceEx, setIndiceEx] = useState(0);
  const [jogando, setJogando] = useState(false);
  const [blocoAtual, setBlocoAtual] = useState(0);
  const [progressoBloco, setProgressoBloco] = useState(0);
  const [pontos, setPontos] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [concluido, setConcluido] = useState(false);

  const itemAtual = useMemo(() => {
    if (modo === 'ddk') {
      const ex = EXERCICIOS_DDK[indiceEx % EXERCICIOS_DDK.length];
      return {
        contexto: `DDK · ${ex.titulo}`,
        blocos: ex.silabas,
      };
    }
    const ex = EXERCICIOS_BE_CLEAR[indiceEx % EXERCICIOS_BE_CLEAR.length];
    return {
      contexto: `${ex.categoria} · ${ex.titulo}`,
      blocos: ex.blocos,
    };
  }, [indiceEx, modo]);

  const blocos = itemAtual.blocos;

  const pulsoAtualRef = useRef(0);
  const pulsoBaseRef = useRef(0);
  const blocoMarcadoRef = useRef(false);

  useEffect(() => {
    pulsoAtualRef.current = contagemPulsos;
  }, [contagemPulsos]);

  useEffect(() => {
    if (!jogando) return;

    const duracaoMs =
      modo === 'ddk'
        ? ritmo === 'lento'
          ? 1200
          : 780
        : ritmo === 'lento'
          ? 2500
          : 1750;
    let inicioBloco = performance.now();
    let idxLocal = 0;
    blocoMarcadoRef.current = false;
    pulsoBaseRef.current = pulsoAtualRef.current;

    const timer = window.setInterval(() => {
      const agora = performance.now();
      const frac = (agora - inicioBloco) / duracaoMs;

      if (!blocoMarcadoRef.current && pulsoAtualRef.current > pulsoBaseRef.current) {
        pulsoBaseRef.current = pulsoAtualRef.current;
        if (frac >= 0.45 && frac <= 0.99) {
          blocoMarcadoRef.current = true;
          setAcertos((a) => a + 1);
          setPontos((p) => p + 25);
        }
      }

      if (frac >= 1) {
        idxLocal += 1;
        if (idxLocal >= blocos.length) {
          setJogando(false);
          setConcluido(true);
          pararCaptura();
          setPontos((ptsAtual) => {
            salvarRecordeJogo('pulso_ritmico', ptsAtual, 0).then(() =>
              onRecordeSalvo(),
            );
            return ptsAtual;
          });
          return;
        }
        inicioBloco = agora;
        blocoMarcadoRef.current = false;
        setBlocoAtual(idxLocal);
        setProgressoBloco(0);
      } else {
        setProgressoBloco(frac);
      }
    }, 30);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jogando, ritmo, modo, blocos.length]);

  const iniciar = async () => {
    setPontos(0);
    setAcertos(0);
    setBlocoAtual(0);
    setProgressoBloco(0);
    setConcluido(false);
    const ok = await iniciarCaptura({ gravar: false, limiarPulso: 0.15 });
    if (ok) {
      setJogando(true);
    }
  };

  const parar = () => {
    setJogando(false);
    pararCaptura();
  };

  return (
    <div className="min-h-dvh bg-[#060A13] text-[#F8FAFC] flex flex-col pb-8">
      <GameHeader
        titulo="Pulso Rítmico"
        instrucao="Fale cada bloco no instante em que o cartão luminoso chegar à barra-alvo."
        pontos={pontos}
        recorde={recorde}
        onSair={() => {
          parar();
          onSair();
        }}
      />

      <main className="w-full max-w-3xl mx-auto px-4 sm:px-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900/80 border border-white/10 p-1">
            <button
              type="button"
              disabled={jogando}
              onClick={() => {
                setModo('frases');
                setIndiceEx(0);
                setConcluido(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold ${
                modo === 'frases'
                  ? 'bg-teal-400/20 text-teal-100 border border-teal-400/40'
                  : 'text-[#94A3B8]'
              }`}
            >
              Frases Be Clear ({EXERCICIOS_BE_CLEAR.length})
            </button>
            <button
              type="button"
              disabled={jogando}
              onClick={() => {
                setModo('ddk');
                setIndiceEx(0);
                setConcluido(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold ${
                modo === 'ddk'
                  ? 'bg-teal-400/20 text-teal-100 border border-teal-400/40'
                  : 'text-[#94A3B8]'
              }`}
            >
              Sílabas DDK ({EXERCICIOS_DDK.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-xl bg-slate-900/80 border border-white/10 p-1">
              <Gauge className="w-4 h-4 text-teal-300 ml-1.5" />
              {(['lento', 'moderado'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  disabled={jogando}
                  onClick={() => setRitmo(r)}
                  className={`px-3 py-1 rounded-lg text-xs sm:text-sm font-semibold ${
                    ritmo === r
                      ? 'bg-teal-400/20 text-teal-100 border border-teal-400/40'
                      : 'text-[#94A3B8]'
                  }`}
                >
                  {r === 'lento' ? 'Lento' : 'Moderado'}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={jogando}
              onClick={() => {
                setConcluido(false);
                setIndiceEx((i) => i + 1);
              }}
              className="min-h-[40px] px-3.5 rounded-xl bg-slate-900/80 border border-white/10 text-xs sm:text-sm font-semibold text-teal-200 disabled:opacity-50"
            >
              Trocar
            </button>
          </div>
        </div>

        <section className="rounded-3xl bg-slate-900/80 border border-white/10 p-5 space-y-5">
          <div className="flex items-center justify-between text-sm text-[#94A3B8]">
            <span>{itemAtual.contexto}</span>
            <span>
              Sincronias: <strong className="text-[#10B981]">{acertos}/{blocos.length}</strong>
            </span>
          </div>

          {/* Pista deslizante */}
          <div className="relative h-32 rounded-2xl bg-slate-950/80 border border-white/10 overflow-hidden flex items-center px-4">
            <div
              aria-hidden="true"
              className="absolute right-6 inset-y-3 w-2 rounded-full bg-gradient-to-b from-teal-400 to-cyan-400 shadow-[0_0_20px_rgba(45,212,191,0.5)]"
            />
            <div
              className="relative transition-transform duration-75 rounded-2xl bg-teal-500/20 border border-teal-400/60 px-5 py-3 text-[22px] sm:text-[26px] font-bold text-[#F8FAFC]"
              style={{
                transform: `translateX(${Math.round(progressoBloco * 180)}px)`,
              }}
            >
              {blocos[blocoAtual] ?? blocos[0]}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {blocos.map((b, i) => (
              <span
                key={`${b}-${i}`}
                className={`rounded-xl px-3 py-1.5 text-base font-semibold border ${
                  i === blocoAtual && jogando
                    ? 'bg-teal-400/20 border-teal-400 text-teal-100'
                    : 'bg-slate-950/60 border-white/10 text-[#94A3B8]'
                }`}
              >
                {b}
              </span>
            ))}
          </div>

          {concluido && (
            <div className="rounded-2xl bg-[#10B981]/15 border border-[#10B981]/40 px-4 py-3 text-center text-emerald-100 font-medium">
              Bloco concluído! Você sincronizou {acertos} de {blocos.length} trechos no ritmo {ritmo}.
            </div>
          )}

          {erroMicrofone && (
            <p className="text-sm text-[#94A3B8] text-center">{erroMicrofone}</p>
          )}

          <button
            type="button"
            onClick={jogando || ativo ? parar : iniciar}
            className={`w-full min-h-[56px] rounded-2xl font-bold text-[18px] px-6 py-3.5 flex items-center justify-center gap-2 ${
              jogando
                ? 'bg-slate-800 border border-white/15 text-[#F8FAFC]'
                : 'bg-gradient-to-r from-teal-400 to-cyan-400 text-[#042F2E]'
            }`}
          >
            {jogando ? (
              <>
                <Square className="w-5 h-5 fill-current" />
                <span>Parar ritmo</span>
              </>
            ) : concluido ? (
              <>
                <RotateCcw className="w-5 h-5" />
                <span>Praticar novamente</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>Iniciar pulso rítmico</span>
              </>
            )}
          </button>
        </section>
      </main>
    </div>
  );
}
