type Listener = (playing: boolean) => void;

let modelAudioPlayingCount = 0;
let lastAudioEndedAt = 0;
const listeners = new Set<Listener>();

function notify() {
  const playing = modelAudioPlayingCount > 0;
  for (const listener of listeners) {
    listener(playing);
  }
}

export function setModelAudioPlaying(active: boolean) {
  if (active) {
    modelAudioPlayingCount += 1;
  } else {
    modelAudioPlayingCount = Math.max(0, modelAudioPlayingCount - 1);
    if (modelAudioPlayingCount === 0) {
      lastAudioEndedAt = performance.now();
    }
  }
  notify();
}

export function isModelAudioPlaying(): boolean {
  if (modelAudioPlayingCount > 0) return true;
  // Pequena janela de 140ms para absorver eco residual do alto-falante
  return performance.now() - lastAudioEndedAt < 140;
}

export function subscribeModelAudio(listener: Listener): () => void {
  listeners.add(listener);
  listener(modelAudioPlayingCount > 0);
  return () => {
    listeners.delete(listener);
  };
}
