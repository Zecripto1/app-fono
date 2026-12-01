let tickCtx: AudioContext | null = null;

/**
 * Emite um tick clínico suave via Web Audio API para Pacing Board e metrônomo DDK.
 */
export function tocarTickSuave(acento = false): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!tickCtx || tickCtx.state === 'closed') {
      tickCtx = new AudioCtx();
    }
    if (tickCtx.state === 'suspended') {
      void tickCtx.resume().catch(() => {});
    }

    const agora = tickCtx.currentTime;
    const osc = tickCtx.createOscillator();
    const ganho = tickCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(acento ? 880 : 660, agora);

    ganho.gain.setValueAtTime(0.001, agora);
    ganho.gain.exponentialRampToValueAtTime(acento ? 0.085 : 0.055, agora + 0.006);
    ganho.gain.exponentialRampToValueAtTime(0.0001, agora + 0.045);

    osc.connect(ganho);
    ganho.connect(tickCtx.destination);

    osc.start(agora);
    osc.stop(agora + 0.05);
  } catch {
    // ignora silenciosamente se Web Audio API estiver indisponível
  }
}
