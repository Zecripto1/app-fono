import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Square } from 'lucide-react';
import { salvarRecordeJogo } from '../../db/progressoDb';
import { useVoiceEngine } from '../../hooks/useVoiceEngine';
import type { RecordeJogoRegistro } from '../../types/exercicio';
import { GameHeader } from './GameHeader';

interface JogoVooVozProps {
  recorde?: RecordeJogoRegistro;
  onRecordeSalvo: () => void;
  onSair: () => void;
}

const METAS_SEGUNDOS = [5, 7, 10];

export function JogoVooVoz({ recorde, onRecordeSalvo, onSair }: JogoVooVozProps) {
  const {
    ativo,
    nivelVocalSuavizado,
    erroMicrofone,
    iniciarCaptura,
    pararCaptura,
  } = useVoiceEngine();

  const [metaIdx, setMetaIdx] = useState(0);
  const [jogando, setJogando] = useState(false);
  const [concluido, setConcluido] = useState(false);
  const [pontos, setPontos] = useState(0);
  const [portaisAtravessados, setPortaisAtravessados] = useState(0);
  const [tempoRestante, setTempoRestante] = useState(METAS_SEGUNDOS[0]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nivelRef = useRef(0);
  useEffect(() => {
    nivelRef.current = nivelVocalSuavizado;
  }, [nivelVocalSuavizado]);

  const metaSegundos = METAS_SEGUNDOS[metaIdx];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let gliderY = 0.72;
    let scrollX = 0;
    let ultimoTs = performance.now();
    let inicioRodada = performance.now();
    let portaisContados = 0;
    let pontosAcumulados = 0;

    const portais = [0.42, 0.38, 0.45, 0.36, 0.44, 0.4, 0.43, 0.39];

    const desenhar = (agora: number) => {
      const dt = Math.min(0.05, (agora - ultimoTs) / 1000);
      ultimoTs = agora;

      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 340;
      const h = canvas.clientHeight || 240;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Fundo espacial escuro
      ctx.fillStyle = '#070D1A';
      ctx.fillRect(0, 0, w, h);

      // Faixa verde ideal (zona vocal firme: 22% a 78% do volume -> y entre 0.22 e 0.62)
      const zonaTop = h * 0.22;
      const zonaH = h * 0.40;
      ctx.fillStyle = 'rgba(16, 185, 129, 0.10)';
      ctx.fillRect(0, zonaTop, w, zonaH);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(0, zonaTop);
      ctx.lineTo(w, zonaTop);
      ctx.moveTo(0, zonaTop + zonaH);
      ctx.lineTo(w, zonaTop + zonaH);
      ctx.stroke();
      ctx.setLineDash([]);

      // Alvo do planador conforme volume da voz
      const nivel = jogando ? nivelRef.current : 0.15;
      const alvoY = 0.85 - Math.min(0.75, nivel * 0.82);
      gliderY += (alvoY - gliderY) * Math.min(1, dt * 8);

      if (jogando) {
        scrollX += dt * 135;
        const decorrido = (agora - inicioRodada) / 1000;
        const restante = Math.max(0, metaSegundos - decorrido);
        setTempoRestante(Number(restante.toFixed(1)));

        const naZona = gliderY >= 0.22 && gliderY <= 0.62;
        if (naZona) {
          pontosAcumulados += dt * 25;
          setPontos(Math.round(pontosAcumulados));
        }

        const novosPortais = Math.floor(scrollX / 170);
        if (novosPortais > portaisContados && naZona) {
          portaisContados = novosPortais;
          setPortaisAtravessados(portaisContados);
          pontosAcumulados += 15;
          setPontos(Math.round(pontosAcumulados));
        }

        if (decorrido >= metaSegundos) {
          setJogando(false);
          setConcluido(true);
          pararCaptura();
          const finalPts = Math.round(pontosAcumulados);
          salvarRecordeJogo('voo_da_voz', finalPts, metaSegundos).then(() =>
            onRecordeSalvo(),
          );
          return;
        }
      }

      // Portais de energia
      for (let i = 1; i <= 10; i++) {
        const px = i * 170 - (scrollX % 1700) + 120;
        if (px < -30 || px > w + 30) continue;
        const py = h * portais[i % portais.length];
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(px, py, 11, 34, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Planador luminoso
      const gx = w * 0.22;
      const gy = h * gliderY;
      const naZonaAtual = gliderY >= 0.22 && gliderY <= 0.62;

      ctx.save();
      ctx.translate(gx, gy);
      ctx.fillStyle = naZonaAtual ? '#10B981' : '#38BDF8';
      ctx.shadowColor = naZonaAtual ? '#10B981' : '#38BDF8';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(-14, -10);
      ctx.lineTo(-8, 0);
      ctx.lineTo(-14, 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      rafId = requestAnimationFrame(desenhar);
    };

    rafId = requestAnimationFrame(desenhar);
    return () => cancelAnimationFrame(rafId);
  }, [jogando, metaSegundos, onRecordeSalvo, pararCaptura]);

  const iniciarRodada = async () => {
    setPontos(0);
    setPortaisAtravessados(0);
    setConcluido(false);
    setTempoRestante(metaSegundos);
    const ok = await iniciarCaptura({ gravar: false });
    if (ok) {
      setJogando(true);
    }
  };

  const pararRodada = () => {
    setJogando(false);
    pararCaptura();
  };

  return (
    <div className="min-h-dvh bg-[#060A13] text-[#F8FAFC] flex flex-col pb-8">
      <GameHeader
        titulo="Voo da Voz"
        instrucao="Sustente uma vogal firme na faixa verde para guiar o planador pelos portais."
        pontos={pontos}
        recorde={recorde}
        onSair={() => {
          pararRodada();
          onSair();
        }}
      />

      <main className="w-full max-w-3xl mx-auto px-4 sm:px-5 space-y-4">
        {/* Seletor de duração (5s a 10s) */}
        <div className="flex items-center justify-center gap-2">
          {METAS_SEGUNDOS.map((seg, idx) => (
            <button
              key={seg}
              type="button"
              disabled={jogando}
              onClick={() => {
                setMetaIdx(idx);
                setTempoRestante(seg);
              }}
              className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold border transition-colors ${
                metaIdx === idx
                  ? 'bg-teal-400/20 border-teal-400 text-teal-100'
                  : 'bg-slate-900/80 border-white/10 text-[#94A3B8] disabled:opacity-50'
              }`}
            >
              Desafio {seg}s
            </button>
          ))}
        </div>

        {/* Canvas 60fps */}
        <div className="rounded-3xl bg-slate-900/80 border border-white/10 p-3 sm:p-4 space-y-3">
          <div className="flex items-center justify-between text-sm px-1">
            <span className="text-[#10B981] font-semibold">
              Portais: {portaisAtravessados}
            </span>
            <span className="text-teal-200 font-bold tabular-nums">
              {tempoRestante.toFixed(1)}s
            </span>
          </div>

          <canvas
            ref={canvasRef}
            className="w-full h-[240px] sm:h-[280px] rounded-2xl border border-white/10 block"
          />

          {concluido && (
            <div className="rounded-2xl bg-[#10B981]/15 border border-[#10B981]/40 px-4 py-3 text-center text-sm sm:text-base text-emerald-100 font-medium">
              Excelente controle! Você completou o voo de {metaSegundos}s com {pontos} pontos.
            </div>
          )}

          {erroMicrofone && (
            <p className="text-sm text-[#94A3B8] text-center">{erroMicrofone}</p>
          )}

          <button
            type="button"
            onClick={jogando || ativo ? pararRodada : iniciarRodada}
            className={`w-full min-h-[56px] rounded-2xl font-bold text-[18px] px-6 py-3.5 transition-all flex items-center justify-center gap-2 ${
              jogando
                ? 'bg-slate-800 border border-white/15 text-[#F8FAFC]'
                : 'bg-gradient-to-r from-teal-400 to-cyan-400 text-[#042F2E]'
            }`}
          >
            {jogando ? (
              <>
                <Square className="w-5 h-5 fill-current" />
                <span>Pausar voo</span>
              </>
            ) : concluido ? (
              <>
                <RotateCcw className="w-5 h-5" />
                <span>Voar novamente ({metaSegundos}s)</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>Iniciar voo ({metaSegundos}s)</span>
              </>
            )}
          </button>
        </div>
      </main>
    </div>
  );
}
