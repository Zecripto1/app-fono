import { useCallback, useEffect, useRef, useState } from 'react';
import { setModelAudioPlaying } from './audioBus';

export type TipoAudio =
  | 'normal'
  | 'lento'
  | 'gravacao'
  | 'palavra_a'
  | 'palavra_b'
  | 'afirmacao'
  | 'pergunta'
  | 'exclamacao'
  | 'interlocutor';

interface OpcoesTocar {
  playbackRate?: number;
}

function aplicarVelocidadeSegura(audio: HTMLAudioElement, rate: number) {
  audio.playbackRate = rate;
  const extended = audio as HTMLAudioElement & {
    preservesPitch?: boolean;
    mozPreservesPitch?: boolean;
    webkitPreservesPitch?: boolean;
  };
  if ('preservesPitch' in extended) extended.preservesPitch = true;
  if ('mozPreservesPitch' in extended) extended.mozPreservesPitch = true;
  if ('webkitPreservesPitch' in extended) extended.webkitPreservesPitch = true;
}

export function useAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const silenceTimerRef = useRef<number | null>(null);
  const busActiveRef = useRef(false);
  const seqTokenRef = useRef(0);

  const [tocandoTipo, setTocandoTipo] = useState<TipoAudio | null>(null);
  const [parAtivo, setParAtivo] = useState<'normal' | 'lento' | null>(null);
  const [progressoAudio, setProgressoAudio] = useState<number>(0);
  const [erroAudio, setErroAudio] = useState<string | null>(null);

  const liberarBus = useCallback(() => {
    if (busActiveRef.current) {
      busActiveRef.current = false;
      setModelAudioPlaying(false);
    }
  }, []);

  const marcarBus = useCallback(() => {
    if (!busActiveRef.current) {
      busActiveRef.current = true;
      setModelAudioPlaying(true);
    }
  }, []);

  const pararRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const limparTimerSilencio = useCallback(() => {
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const obterElementoBlindado = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    return audioRef.current;
  }, []);

  const parar = useCallback(() => {
    seqTokenRef.current += 1;
    limparTimerSilencio();
    pararRaf();
    const atual = audioRef.current;
    if (atual) {
      atual.onended = null;
      atual.onerror = null;
      atual.onpause = null;
      atual.pause();
      atual.currentTime = 0;
      atual.removeAttribute('src');
      atual.load();
    }
    liberarBus();
    setTocandoTipo(null);
    setParAtivo(null);
    setProgressoAudio(0);
  }, [liberarBus, limparTimerSilencio, pararRaf]);

  const reproduzirArquivo = useCallback(
    (
      src: string,
      tipo: TipoAudio,
      rate: number,
      onEndedCallback?: () => void,
    ): Promise<boolean> => {
      return new Promise((resolve) => {
        if (!src) {
          setErroAudio('Áudio indisponível para este item.');
          resolve(false);
          return;
        }

        pararRaf();
        const audio = obterElementoBlindado();
        audio.onended = null;
        audio.onerror = null;
        audio.onpause = null;

        // Player blindado: pausa, atualiza src, zera tempo e recarrega o elemento
        audio.pause();
        audio.src = src;
        audio.currentTime = 0;
        audio.load();
        aplicarVelocidadeSegura(audio, rate);

        setTocandoTipo(tipo);
        setProgressoAudio(0);

        if (tipo !== 'gravacao') {
          marcarBus();
        } else {
          liberarBus();
        }

        const atualizarProgresso = () => {
          if (audioRef.current !== audio || audio.paused || audio.ended) return;
          if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
            setProgressoAudio(Math.min(1, Math.max(0, audio.currentTime / audio.duration)));
          }
          rafRef.current = requestAnimationFrame(atualizarProgresso);
        };

        audio.onpause = () => {
          if (audioRef.current === audio && !audio.ended) {
            liberarBus();
          }
        };

        audio.onended = () => {
          if (audioRef.current === audio) {
            pararRaf();
            liberarBus();
            setTocandoTipo(null);
            setProgressoAudio(0);
            onEndedCallback?.();
          }
          resolve(true);
        };

        audio.onerror = () => {
          if (audioRef.current === audio) {
            pararRaf();
            liberarBus();
            setTocandoTipo(null);
            setParAtivo(null);
            setProgressoAudio(0);
            setErroAudio('Não foi possível reproduzir este áudio agora.');
          }
          resolve(false);
        };

        audio
          .play()
          .then(() => {
            if (audioRef.current === audio) {
              aplicarVelocidadeSegura(audio, rate);
              rafRef.current = requestAnimationFrame(atualizarProgresso);
            }
          })
          .catch((err) => {
            console.error('Erro ao reproduzir áudio:', err);
            if (audioRef.current === audio) {
              pararRaf();
              liberarBus();
              setTocandoTipo(null);
              setParAtivo(null);
              setProgressoAudio(0);
              setErroAudio('Não foi possível reproduzir este áudio agora.');
            }
            resolve(false);
          });
      });
    },
    [liberarBus, marcarBus, obterElementoBlindado, pararRaf],
  );

  const tocar = useCallback(
    async (src: string, tipo: TipoAudio, opcoes?: OpcoesTocar) => {
      setErroAudio(null);

      if (tocandoTipo === tipo && parAtivo === null) {
        parar();
        return;
      }

      parar();
      const rate = opcoes?.playbackRate ?? 1;
      await reproduzirArquivo(src, tipo, rate);
    },
    [parAtivo, parar, reproduzirArquivo, tocandoTipo],
  );

  /**
   * Módulo 3 (Pares Mínimos): toca palavraA -> aguarda 600ms de silêncio -> toca palavraB
   */
  const tocarSequenciaPar = useCallback(
    async (srcA: string, srcB: string, lento = false) => {
      setErroAudio(null);
      const modo: 'normal' | 'lento' = lento ? 'lento' : 'normal';

      if (parAtivo === modo) {
        parar();
        return;
      }

      parar();
      const token = ++seqTokenRef.current;
      const rate = lento ? 0.85 : 1;
      setParAtivo(modo);

      const okA = await reproduzirArquivo(srcA, 'palavra_a', rate);
      if (!okA || seqTokenRef.current !== token) {
        if (seqTokenRef.current === token) setParAtivo(null);
        return;
      }

      await new Promise<void>((resolve) => {
        silenceTimerRef.current = window.setTimeout(() => {
          silenceTimerRef.current = null;
          resolve();
        }, 600);
      });

      if (seqTokenRef.current !== token) return;

      const okB = await reproduzirArquivo(srcB, 'palavra_b', rate);
      if (seqTokenRef.current === token) {
        setParAtivo(null);
        if (!okB) setTocandoTipo(null);
      }
    },
    [parAtivo, parar, reproduzirArquivo],
  );

  useEffect(() => {
    return () => {
      parar();
      audioRef.current = null;
    };
  }, [parar]);

  return {
    tocandoTipo,
    parAtivo,
    progressoAudio,
    erroAudio,
    tocar,
    tocarSequenciaPar,
    parar,
  };
}
