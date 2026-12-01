import { useEffect, useRef, useState } from 'react';
import { CameraOff, X } from 'lucide-react';

interface ArticulationMirrorProps {
  aberto: boolean;
  onFechar: () => void;
}

function MirrorVideoStream({ onFechar }: { onFechar: () => void }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [erroCamera, setErroCamera] = useState<string | null>(null);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    let cancelado = false;

    const desligarCamera = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };

    const iniciarCamera = async () => {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        if (!cancelado) {
          setErroCamera('Câmera indisponível neste navegador.');
          setPronto(true);
        }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 320, height: 240 },
          audio: false,
        });

        if (cancelado) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        if (!cancelado) setPronto(true);
      } catch {
        if (!cancelado) {
          setErroCamera(
            'Permissão da câmera negada ou indisponível no dispositivo.',
          );
          setPronto(true);
        }
      }
    };

    void iniciarCamera();

    return () => {
      cancelado = true;
      desligarCamera();
    };
  }, []);

  return (
    <div
      aria-label="Modo Espelho Articulatório"
      className="rounded-2xl bg-slate-900/90 backdrop-blur-md border border-teal-400/35 p-2.5 flex items-center gap-3 shadow-[0_0_24px_rgba(20,184,166,0.14)]"
    >
      <div className="relative w-28 sm:w-36 aspect-[4/3] rounded-xl overflow-hidden bg-slate-950 border border-white/10 shrink-0 flex items-center justify-center">
        {erroCamera ? (
          <CameraOff className="w-6 h-6 text-[#94A3B8]" aria-hidden="true" />
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover -scale-x-100"
          />
        )}
        {!pronto && !erroCamera && (
          <span className="absolute inset-0 flex items-center justify-center bg-slate-950/75 text-[11px] font-medium text-teal-200">
            Abrindo...
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0 space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
          Espelho Articulatório
        </p>
        <p className="text-xs sm:text-sm text-[#94A3B8] leading-snug">
          {erroCamera ??
            'Observe a abertura dos lábios e a posição da língua durante a fala.'}
        </p>
      </div>

      <button
        type="button"
        onClick={onFechar}
        aria-label="Fechar espelho"
        className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-950/80 border border-white/10 text-[#94A3B8] hover:text-[#F8FAFC] flex items-center justify-center shrink-0"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ArticulationMirror({ aberto, onFechar }: ArticulationMirrorProps) {
  if (!aberto) return null;
  return <MirrorVideoStream onFechar={onFechar} />;
}
