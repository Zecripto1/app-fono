import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Square } from 'lucide-react';
import { salvarRecordeJogo } from '../../db/progressoDb';
import { useVoiceEngine } from '../../hooks/useVoiceEngine';
import type { RecordeJogoRegistro } from '../../types/exercicio';
import { GameHeader } from './GameHeader';

interface JogoFarolFolegoProps {
  recorde?: RecordeJogoRegistro;
  onRecordeSalvo: () => void;
  onSair: () => void;
}

type ModoFarol = 'rampa' | 'sopro';
const FONEMAS_SOPRO = ['/s/', '/z/', '/f/'];

export function JogoFarolFolego({
  recorde,
  onRecordeSalvo,
  onSair,
}: JogoFarolFolegoProps) {
  const {
    ativo,
    nivelVocalSuavizado,
    erroMicrofone,
    iniciarCaptura,
    pararCaptura,
  } = useVoiceEngine();

  const [modo, setModo] = useState<ModoFarol>('rampa');
  const [duracaoAlvo, setDuracaoAlvo] = useState<number>(8);
  const [fonemaIdx, setFonemaIdx] = useState(0);
  const [jogando, setJogando] = useState(false);
  const [concluido, setConcluido] = useState(false);
  const [tempoDecorrido, setTempoDecorrido] = useState(0);
  const [pontos, setPontos] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nivelRef = useRef(0);
  useEffect(() => {
    nivelRef.current = nivelVocalSuavizado;
  }, [nivelVocalSuavizado]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const inicio = performance.now();
    let ultimo = inicio;
    let aberturaAtual = 0.2;
    let pontosAcumulados = 0;

    const desenhar = (agora: number) => {
      const dt = Math.min(0.05, (agora - ultimo) / 1000);
      ultimo = agora;

      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 340;
      const h = canvas.clientHeight || 230;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = '#070D1A';
      ctx.fillRect(0, 0, w, h);

      const t = jogando ? Math.min(1, (agora - inicio) / (duracaoAlvo * 1000)) : 0;
      // Alvo: Rampa controlada (suave -> firme -> suave) ou Sopro fino constante
      const alvoAbertura =
        modo === 'rampa'
          ? 0.22 + Math.sin(t * Math.PI) * 0.56
          : 0.44;

      const voz = jogando ? nivelRef.current : 0.15;
      aberturaAtual += (voz - aberturaAtual) * Math.min(1, dt * 8);

      const naFaixa = Math.abs(aberturaAtual - alvoAbertura) <= 0.22;

      if (jogando) {
        const sec = (agora - inicio) / 1000;
        setTempoDecorrido(Number(Math.min(duracaoAlvo, sec).toFixed(1)));
        if (naFaixa && voz >= 0.12) {
          pontosAcumulados += dt * 30;
          setPontos(Math.round(pontosAcumulados));
        }
        if (sec >= duracaoAlvo) {
          setJogando(false);
          setConcluido(true);
          pararCaptura();
          const finalPts = Math.round(pontosAcumulados);
          salvarRecordeJogo('farol_folego', finalPts, duracaoAlvo).then(() =>
            onRecordeSalvo(),
          );
          return;
        }
      }

      const cx = 42;
      const cy = h / 2;

      // Feixe-guia tracejado
      const guiaSpread = 22 + alvoAbertura * (h * 0.36);
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(w - 16, cy - guiaSpread);
      ctx.moveTo(cx, cy);
      ctx.lineTo(w - 16, cy + guiaSpread);
      ctx.stroke();
      ctx.setLineDash([]);

      // Feixe de luz controlado pela voz
      const beamSpread = 14 + Math.min(0.95, aberturaAtual) * (h * 0.40);
      const grad = ctx.createLinearGradient(cx, cy, w, cy);
      grad.addColorStop(
        0,
        naFaixa ? 'rgba(16, 185, 129, 0.55)' : 'rgba(56, 189, 248, 0.40)',
      );
      grad.addColorStop(1, 'rgba(16, 185, 129, 0.03)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(w, cy - beamSpread);
      ctx.lineTo(w, cy + beamSpread);
      ctx.closePath();
      ctx.fill();

      // Torre do Farol
      ctx.fillStyle = naFaixa ? '#10B981' : '#38BDF8';
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fill();

      rafId = requestAnimationFrame(desenhar);
    };

    rafId = requestAnimationFrame(desenhar);
    return () => cancelAnimationFrame(rafId);
  }, [jogando, modo, duracaoAlvo, onRecordeSalvo, pararCaptura]);

  const iniciar = async () => {
    setPontos(0);
    setTempoDecorrido(0);
    setConcluido(false);
    const ok = await iniciarCaptura({ gravar: false });
    if (ok) setJogando(true);
  };

  const pararFarol = () => {
    setJogando(false);
    pararCaptura();
  };

  return (
    <div className="min-h-dvh bg-[#060A13] text-[#F8FAFC] flex flex-col pb-8">
      <GameHeader
        titulo="Farol do Fôlego"
        instrucao="Controle a abertura do feixe de luz ajustando a intensidade e a estabilidade do seu sopro."
        pontos={pontos}
        recorde={recorde}
        onSair={() => {
          pararFarol();
          onSair();
        }}
      />

      <main className="w-full max-w-3xl mx-auto px-4 sm:px-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              disabled={jogando}
              onClick={() => setModo('rampa')}
              className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold border ${
                modo === 'rampa'
                  ? 'bg-teal-400/20 border-teal-400 text-teal-100'
                  : 'bg-slate-900 border-white/10 text-[#94A3B8]'
              }`}
            >
              Rampa Controlada
            </button>
            <button
              type="button"
              disabled={jogando}
              onClick={() => setModo('sopro')}
              className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold border ${
                modo === 'sopro'
                  ? 'bg-teal-400/20 border-teal-400 text-teal-100'
                  : 'bg-slate-900 border-white/10 text-[#94A3B8]'
              }`}
            >
              Sopro Fino ({FONEMAS_SOPRO[fonemaIdx]})
            </button>
          </div>

          <div className="flex gap-2">
            {[6, 9, 12].map((seg) => (
              <button
                key={seg}
                type="button"
                disabled={jogando}
                onClick={() => setDuracaoAlvo(seg)}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border ${
                  duracaoAlvo === seg
                    ? 'bg-cyan-400/20 border-cyan-400 text-cyan-100'
                    : 'bg-slate-900 border-white/10 text-[#94A3B8]'
                }`}
              >
                {seg}s
              </button>
            ))}
          </div>
        </div>

        <section className="rounded-3xl bg-slate-900/80 border border-white/10 p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#94A3B8]">
              {modo === 'rampa'
                ? 'Suave → Firme → Suave (vogal /a/ ou /u/)'
                : `Sopro contínuo em ${FONEMAS_SOPRO[fonemaIdx]} sem tremer`}
            </span>
            <span className="font-bold text-teal-200 tabular-nums">
              {tempoDecorrido.toFixed(1)}s / {duracaoAlvo}s
            </span>
          </div>

          {modo === 'sopro' && (
            <div className="flex items-center justify-center gap-2">
              {FONEMAS_SOPRO.map((f, i) => (
                <button
                  key={f}
                  type="button"
                  disabled={jogando}
                  onClick={() => setFonemaIdx(i)}
                  className={`px-3.5 py-1.5 rounded-xl text-sm font-bold border ${
                    fonemaIdx === i
                      ? 'bg-teal-400/20 border-teal-400 text-teal-100'
                      : 'bg-slate-950 border-white/10 text-[#94A3B8]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          )}

          <canvas
            ref={canvasRef}
            className="w-full h-[220px] sm:h-[250px] rounded-2xl border border-white/10 block"
          />

          {concluido && (
            <div className="rounded-2xl bg-[#10B981]/15 border border-[#10B981]/40 px-4 py-3 text-center text-emerald-100 font-medium">
              Desafio concluído! Você sustentou o feixe por {duracaoAlvo}s com {pontos} pontos.
            </div>
          )}

          {erroMicrofone && (
            <p className="text-sm text-[#94A3B8] text-center">{erroMicrofone}</p>
          )}

          <button
            type="button"
            onClick={jogando || ativo ? pararFarol : iniciar}
            className={`w-full min-h-[56px] rounded-2xl font-bold text-[18px] px-6 py-3.5 flex items-center justify-center gap-2 ${
              jogando
                ? 'bg-slate-800 border border-white/15 text-[#F8FAFC]'
                : 'bg-gradient-to-r from-teal-400 to-cyan-400 text-[#042F2E]'
            }`}
          >
            {jogando ? (
              <>
                <Square className="w-5 h-5 fill-current" />
                <span>Pausar farol</span>
              </>
            ) : concluido ? (
              <>
                <RotateCcw className="w-5 h-5" />
                <span>Repetir desafio ({duracaoAlvo}s)</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>Acender farol ({duracaoAlvo}s)</span>
              </>
            )}
          </button>
        </section>
      </main>
    </div>
  );
}
