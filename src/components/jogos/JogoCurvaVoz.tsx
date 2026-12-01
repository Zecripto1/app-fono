import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import { EXERCICIOS_ENTONACAO } from '../../data/catalog';
import { salvarRecordeJogo } from '../../db/progressoDb';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import { useVoiceEngine } from '../../hooks/useVoiceEngine';
import type { RecordeJogoRegistro } from '../../types/exercicio';
import { GameHeader } from './GameHeader';

interface JogoCurvaVozProps {
  recorde?: RecordeJogoRegistro;
  onRecordeSalvo: () => void;
  onSair: () => void;
}

type ModoCurva = 'pergunta' | 'afirmacao' | 'enfase';

export function JogoCurvaVoz({
  recorde,
  onRecordeSalvo,
  onSair,
}: JogoCurvaVozProps) {
  const itensEntonacao = useMemo(
    () => EXERCICIOS_ENTONACAO.filter((e) => e.subtipo !== 'trava_lingua'),
    [],
  );

  const [indice, setIndice] = useState(0);
  const [modoPergunta, setModoPergunta] = useState<'pergunta' | 'afirmacao'>('pergunta');
  const [jogando, setJogando] = useState(false);
  const [pontos, setPontos] = useState(0);

  const {
    ativo,
    calibrando,
    progressoCalibracao,
    pitchHz,
    pitchNormalizado,
    erroMicrofone,
    iniciarCaptura,
    pararCaptura,
  } = useVoiceEngine();

  const { tocar, parar } = useAudioPlayer();

  const itemAtual = itensEntonacao[indice % itensEntonacao.length];
  const modoCurva: ModoCurva =
    itemAtual.subtipo === 'contraste_pergunta' ? modoPergunta : 'enfase';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pontosVozRef = useRef<(number | null)[]>([]);
  const pitchNormRef = useRef<number | null>(null);
  const calibrandoRef = useRef(false);
  const jogandoRef = useRef(false);

  useEffect(() => {
    pitchNormRef.current = pitchNormalizado;
    calibrandoRef.current = calibrando;
    jogandoRef.current = jogando;
  }, [pitchNormalizado, calibrando, jogando]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const calcularGuiaY = (t: number, h: number): number => {
      if (modoCurva === 'pergunta') {
        // Sobe no final
        const val = 0.35 + Math.pow(t, 2.2) * 0.45;
        return h * (1 - val);
      }
      if (modoCurva === 'afirmacao') {
        // Desce suavemente no final
        const val = 0.62 - Math.pow(t, 1.5) * 0.36;
        return h * (1 - val);
      }
      // Ênfase: pico suave no meio/alvo
      const val = 0.36 + Math.exp(-Math.pow((t - 0.52) / 0.18, 2)) * 0.42;
      return h * (1 - val);
    };

    const desenhar = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 340;
      const h = canvas.clientHeight || 220;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = '#070D1A';
      ctx.fillRect(0, 0, w, h);

      // Grade sutil
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      for (let g = 1; g <= 3; g++) {
        const y = (h / 4) * g;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Curva-guia tracejada
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const y = calcularGuiaY(x / w, h);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Atualiza buffer de pontos do contorno vocal (após calibragem)
      if (jogandoRef.current && !calibrandoRef.current) {
        pontosVozRef.current.push(pitchNormRef.current);
        if (pontosVozRef.current.length > 140) {
          pontosVozRef.current.shift();
        }
      }

      // Desenha contorno vocal estabilizado do usuário
      const pts = pontosVozRef.current;
      if (pts.length > 1) {
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        let desenhandoSegmento = false;
        for (let i = 0; i < pts.length; i++) {
          const val = pts[i];
          const x = (i / Math.max(1, pts.length - 1)) * w;
          if (val === null) {
            desenhandoSegmento = false;
            continue;
          }
          const y = h * (0.86 - val * 0.72);
          if (!desenhandoSegmento) {
            ctx.moveTo(x, y);
            desenhandoSegmento = true;
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }

      rafId = requestAnimationFrame(desenhar);
    };

    rafId = requestAnimationFrame(desenhar);
    return () => cancelAnimationFrame(rafId);
  }, [modoCurva]);

  // Pontua quando pitch válido acompanha após calibragem
  useEffect(() => {
    if (!jogando || calibrando || pitchHz === null) return;
    const timer = window.setTimeout(() => {
      setPontos((p) => p + 5);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [jogando, calibrando, pitchHz]);

  const iniciar = async () => {
    parar();
    pontosVozRef.current = [];
    const ok = await iniciarCaptura({ gravar: false, calibrar: true });
    if (ok) {
      setJogando(true);
    }
  };

  const pararJogo = () => {
    setJogando(false);
    pararCaptura();
    if (pontos > 0) {
      salvarRecordeJogo('curva_da_voz', pontos, 0).then(() => onRecordeSalvo());
    }
  };

  const fraseExibida =
    itemAtual.subtipo === 'contraste_pergunta'
      ? modoPergunta === 'pergunta'
        ? itemAtual.frasePergunta
        : itemAtual.fraseAfirmacao
      : itemAtual.textoVisual;

  const audioModelo =
    itemAtual.subtipo === 'contraste_pergunta'
      ? modoPergunta === 'pergunta'
        ? itemAtual.audioPergunta || itemAtual.audioNormal
        : itemAtual.audioAfirmacao || itemAtual.audioNormal
      : itemAtual.audioNormal;

  return (
    <div className="min-h-dvh bg-[#060A13] text-[#F8FAFC] flex flex-col pb-8">
      <GameHeader
        titulo="Curva da Voz"
        instrucao="Siga a linha guia com a melodia da sua voz: subindo na pergunta ou destacando a palavra."
        pontos={pontos}
        recorde={recorde}
        onSair={() => {
          parar();
          pararJogo();
          onSair();
        }}
      />

      <main className="w-full max-w-3xl mx-auto px-4 sm:px-5 space-y-4">
        <section className="rounded-3xl bg-slate-900/80 border border-white/10 p-5 space-y-4">
          {itemAtual.subtipo === 'contraste_pergunta' && (
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setModoPergunta('afirmacao')}
                className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold border ${
                  modoPergunta === 'afirmacao'
                    ? 'bg-teal-400/20 border-teal-400 text-teal-100'
                    : 'bg-slate-950 border-white/10 text-[#94A3B8]'
                }`}
              >
                Afirmação (desce)
              </button>
              <button
                type="button"
                onClick={() => setModoPergunta('pergunta')}
                className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold border ${
                  modoPergunta === 'pergunta'
                    ? 'bg-teal-400/20 border-teal-400 text-teal-100'
                    : 'bg-slate-950 border-white/10 text-[#94A3B8]'
                }`}
              >
                Pergunta (sobe)
              </button>
            </div>
          )}

          <div className="rounded-2xl bg-slate-950/70 border border-white/10 p-4 text-center space-y-1">
            <p className="text-[24px] sm:text-[28px] font-bold text-[#F8FAFC]">
              {fraseExibida}
            </p>
            {itemAtual.palavraDestaque && (
              <p className="text-sm text-teal-300 font-medium">
                Destaque: {itemAtual.palavraDestaque}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between text-xs sm:text-sm text-[#94A3B8] px-1">
            <span>
              {calibrando
                ? `Calibrando ruído ambiente (${Math.round(progressoCalibracao * 100)}%)...`
                : jogando
                  ? 'Fale seguindo a curva tracejada'
                  : 'Toque em Iniciar para calibrar 2s e desenhar sua voz'}
            </span>
            <span className="font-semibold text-[#10B981] tabular-nums">
              {pitchHz ? `${pitchHz} Hz` : '— Hz'}
            </span>
          </div>

          <canvas
            ref={canvasRef}
            className="w-full h-[210px] sm:h-[240px] rounded-2xl border border-white/10 block"
          />

          {erroMicrofone && (
            <p className="text-sm text-[#94A3B8] text-center">{erroMicrofone}</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => tocar(audioModelo, 'normal')}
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
                  <span>Concluir frase</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current" />
                  <span>Iniciar captura</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={jogando}
              onClick={() => {
                pontosVozRef.current = [];
                setIndice((i) => (i + 1) % itensEntonacao.length);
              }}
              className="min-h-[56px] rounded-2xl bg-slate-950 border border-white/10 text-[#F8FAFC] font-semibold text-base px-4 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Próxima frase</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
