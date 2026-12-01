import { useCallback, useEffect, useRef, useState } from 'react';
import { isModelAudioPlaying, subscribeModelAudio } from './audioBus';

const BARRAS_ONDA = 24;
const ONDA_REPOUSO = Array.from({ length: BARRAS_ONDA }, () => 0.14);
const PITCH_MIN_HZ = 75;
const PITCH_MAX_HZ = 420;
const CALIBRACAO_MS = 2000;
const RMS_SAMPLE_INTERVAL_MS = 80;

export type FolegoStatus = 'curto' | 'firme' | 'queda_leve' | 'caiu_no_fim';

export interface AnaliseFolegoRitmo {
  duracaoVozAtivaSegundos: number;
  folegoStatus: FolegoStatus;
  folegoPercentualFim: number | null;
  folegoMensagem: string;
  ritmoPpm: number | null;
  ritmoAlerta: boolean;
  ritmoMensagem: string | null;
  estabilidadeVolume: number | null;
  estabilidadeTom: number | null;
  pitchMedioHz: number | null;
}

export interface PalavraClareza {
  texto: string;
  clara: boolean;
}

export interface ResultadoClareza {
  modo: 'comparado' | 'livre';
  transcricao: string;
  palavras: PalavraClareza[];
  percentualClareza: number | null;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function selecionarMimeTypeCompativel(): string | undefined {
  if (
    typeof MediaRecorder === 'undefined' ||
    typeof MediaRecorder.isTypeSupported !== 'function'
  ) {
    return undefined;
  }
  const candidatos = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
  for (const tipo of candidatos) {
    try {
      if (MediaRecorder.isTypeSupported(tipo)) {
        return tipo;
      }
    } catch {
      // ignora suporte inválido em navegadores móveis
    }
  }
  return undefined;
}

function normalizarToken(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
    .trim();
}

function extrairPalavrasVisiveis(texto: string): string[] {
  return texto
    .replace(/\/\/|‖|·/g, ' ')
    .split(/\s+/)
    .map((p) => p.trim())
    .filter((p) => normalizarToken(p).length > 0);
}

/**
 * Compara palavras alvo com transcrição mantendo alinhamento por ordem (LCS),
 * evitando que uma única palavra omitida desalinhe o restante da frase.
 */
function compararPalavrasClareza(
  textoAlvo: string,
  transcricao: string,
): { palavras: PalavraClareza[]; percentual: number } {
  const alvoBruto = extrairPalavrasVisiveis(textoAlvo);
  const alvoNorm = alvoBruto.map(normalizarToken);
  const faladasNorm = transcricao
    .split(/\s+/)
    .map(normalizarToken)
    .filter(Boolean);

  if (alvoNorm.length === 0) {
    return { palavras: [], percentual: 100 };
  }

  const m = alvoNorm.length;
  const n = faladasNorm.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array<number>(n + 1).fill(0),
  );

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (alvoNorm[i] === faladasNorm[j]) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const clarasSet = new Set<number>();
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (alvoNorm[i] === faladasNorm[j]) {
      clarasSet.add(i);
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i += 1;
    } else {
      j += 1;
    }
  }

  const palavras: PalavraClareza[] = alvoBruto.map((texto, idx) => ({
    texto,
    clara: clarasSet.has(idx),
  }));
  const percentual = Math.round((clarasSet.size / alvoBruto.length) * 100);
  return { palavras, percentual };
}

/**
 * Detector de frequência fundamental (75 Hz - 420 Hz) via autocorrelação normalizada (NSDF)
 * com gate de energia e interpolação parabólica.
 */
function detectarPitchHz(
  buffer: Float32Array,
  sampleRate: number,
  gateRms: number,
): number | null {
  const n = buffer.length;
  let somaSq = 0;
  for (let i = 0; i < n; i++) {
    somaSq += buffer[i] * buffer[i];
  }
  const rms = Math.sqrt(somaSq / n);
  if (rms < gateRms) return null;

  const minLag = Math.max(12, Math.floor(sampleRate / PITCH_MAX_HZ));
  const maxLag = Math.min(Math.floor(n * 0.65), Math.ceil(sampleRate / PITCH_MIN_HZ));
  if (maxLag <= minLag) return null;

  let melhorLag = -1;
  let melhorCorr = 0;
  const corrs = new Float32Array(maxLag + 2);

  for (let lag = minLag; lag <= maxLag; lag++) {
    let num = 0;
    let den = 0;
    const limite = n - lag;
    for (let i = 0; i < limite; i++) {
      const x = buffer[i];
      const y = buffer[i + lag];
      num += 2 * x * y;
      den += x * x + y * y;
    }
    const nsdf = den > 0 ? num / den : 0;
    corrs[lag] = nsdf;
    if (nsdf > melhorCorr) {
      melhorCorr = nsdf;
      melhorLag = lag;
    }
  }

  if (melhorLag <= minLag || melhorLag >= maxLag || melhorCorr < 0.7) {
    return null;
  }

  const prev = corrs[melhorLag - 1];
  const curr = corrs[melhorLag];
  const next = corrs[melhorLag + 1];
  const denom = 2 * (2 * curr - prev - next);
  const ajuste = denom !== 0 ? (next - prev) / denom : 0;
  const lagRefinado = melhorLag + Math.max(-0.5, Math.min(0.5, ajuste));

  const hz = sampleRate / lagRefinado;
  if (hz < PITCH_MIN_HZ || hz > PITCH_MAX_HZ) return null;
  return hz;
}

function mediana(valores: number[]): number {
  const ordenados = [...valores].sort((a, b) => a - b);
  const meio = Math.floor(ordenados.length / 2);
  if (ordenados.length % 2 === 1) return ordenados[meio];
  return (ordenados[meio - 1] + ordenados[meio]) / 2;
}

function calcularEstabilidadePercentual(valores: number[]): number | null {
  if (valores.length < 3) return null;
  const media = valores.reduce((acc, v) => acc + v, 0) / valores.length;
  if (media <= 0) return null;
  const variancia =
    valores.reduce((acc, v) => acc + (v - media) * (v - media), 0) / valores.length;
  const cv = Math.sqrt(variancia) / media;
  return Math.round(Math.max(0, Math.min(100, (1 - cv * 1.4) * 100)));
}

function avaliarAmostrasAcusticas(
  amostrasRms: number[],
  pitchesSuavizados: number[],
  textoAlvo?: string,
): AnaliseFolegoRitmo {
  if (amostrasRms.length === 0) {
    return {
      duracaoVozAtivaSegundos: 0,
      folegoStatus: 'curto',
      folegoPercentualFim: null,
      folegoMensagem: 'Nenhuma voz detectada — fale próximo ao microfone.',
      ritmoPpm: null,
      ritmoAlerta: false,
      ritmoMensagem: null,
      estabilidadeVolume: null,
      estabilidadeTom: null,
      pitchMedioHz: null,
    };
  }

  const ordenadas = [...amostrasRms].sort((a, b) => a - b);
  const p15 = ordenadas[Math.floor(ordenadas.length * 0.15)] ?? 0.008;
  const pisoRuido = Math.min(0.025, Math.max(0.005, p15 * 1.35));
  const limiarVozAtiva = Math.max(0.01, pisoRuido * 1.65);

  const quadrosAtivos = amostrasRms.filter((r) => r > limiarVozAtiva);
  const duracaoVozAtivaSegundos = Number(
    (quadrosAtivos.length * (RMS_SAMPLE_INTERVAL_MS / 1000)).toFixed(2),
  );

  let folegoStatus: FolegoStatus = 'curto';
  let folegoPercentualFim: number | null = null;
  let folegoMensagem =
    'Fala curta (< 2s de voz ativa) — ótima para sílabas e palavras.';

  if (duracaoVozAtivaSegundos >= 2.0 && quadrosAtivos.length >= 6) {
    const fatia = Math.max(1, Math.floor(quadrosAtivos.length * 0.35));
    const iniciais = quadrosAtivos.slice(0, fatia);
    const finais = quadrosAtivos.slice(quadrosAtivos.length - fatia);

    const mediaInicio =
      iniciais.reduce((acc, v) => acc + v, 0) / iniciais.length;
    const mediaFim = finais.reduce((acc, v) => acc + v, 0) / finais.length;

    const razao = mediaInicio > 0 ? mediaFim / mediaInicio : 1;
    folegoPercentualFim = Math.round(razao * 100);

    if (folegoPercentualFim >= 75) {
      folegoStatus = 'firme';
      folegoMensagem = 'Voz firme até o final — excelente apoio respiratório.';
    } else if (folegoPercentualFim >= 55) {
      folegoStatus = 'queda_leve';
      folegoMensagem =
        'Leve queda de volume no fim — mantenha o ar até a última sílaba.';
    } else {
      folegoStatus = 'caiu_no_fim';
      folegoMensagem =
        'A voz enfraqueceu no fim — puxe o ar na marca ‖ antes do último bloco';
    }
  }

  let ritmoPpm: number | null = null;
  let ritmoAlerta = false;
  let ritmoMensagem: string | null = null;

  if (textoAlvo && duracaoVozAtivaSegundos >= 0.6) {
    const palavrasAlvo = extrairPalavrasVisiveis(textoAlvo).length;
    if (palavrasAlvo >= 4) {
      ritmoPpm = Math.round((palavrasAlvo / duracaoVozAtivaSegundos) * 60);
      if (ritmoPpm > 155) {
        ritmoAlerta = true;
        ritmoMensagem =
          'Ritmo acelerado — experimente marcar uma pausa leve na marca ‖.';
      } else if (ritmoPpm >= 85) {
        ritmoMensagem = 'Ritmo equilibrado e claro.';
      } else {
        ritmoMensagem = 'Ritmo pausado e bem articulado.';
      }
    }
  }

  const estabilidadeVolume = calcularEstabilidadePercentual(quadrosAtivos);
  const estabilidadeTom = calcularEstabilidadePercentual(pitchesSuavizados);
  const pitchMedioHz =
    pitchesSuavizados.length > 0
      ? Math.round(
          pitchesSuavizados.reduce((acc, v) => acc + v, 0) /
            pitchesSuavizados.length,
        )
      : null;

  return {
    duracaoVozAtivaSegundos,
    folegoStatus,
    folegoPercentualFim,
    folegoMensagem,
    ritmoPpm,
    ritmoAlerta,
    ritmoMensagem,
    estabilidadeVolume,
    estabilidadeTom,
    pitchMedioHz,
  };
}

export interface OpcoesCapturaVoz {
  gravar?: boolean;
  calibrar?: boolean;
  limiarPulso?: number;
  textoAlvo?: string;
}

export function useClinicalSpeech() {
  const [ativo, setAtivo] = useState(false);
  const [gravando, setGravando] = useState(false);
  const [calibrando, setCalibrando] = useState(false);
  const [progressoCalibracao, setProgressoCalibracao] = useState(0);
  const [pausadoPorAudio, setPausadoPorAudio] = useState(false);
  const [audioGravadoUrl, setAudioGravadoUrl] = useState<string | null>(null);
  const [erroMicrofone, setErroMicrofone] = useState<string | null>(null);

  const [niveisOnda, setNiveisOnda] = useState<number[]>(ONDA_REPOUSO);
  const [nivelVocalSuavizado, setNivelVocalSuavizado] = useState<number>(0);
  const [pitchHz, setPitchHz] = useState<number | null>(null);
  const [pitchNormalizado, setPitchNormalizado] = useState<number | null>(null);
  const [contagemPulsos, setContagemPulsos] = useState<number>(0);
  const [duracaoGravacaoSegundos, setDuracaoGravacaoSegundos] = useState<number>(0);
  const [tempoVozFirmeSegundos, setTempoVozFirmeSegundos] = useState<number>(0);

  const [analiseClinica, setAnaliseClinica] = useState<AnaliseFolegoRitmo | null>(null);

  // Raio-X de Clareza por Palavra (Web Speech API)
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine !== false,
  );
  const [testandoClareza, setTestandoClareza] = useState(false);
  const [resultadoClareza, setResultadoClareza] = useState<ResultadoClareza | null>(null);
  const [erroClareza, setErroClareza] = useState<string | null>(null);

  const clarezaSuportada = Boolean(getSpeechRecognitionCtor()) && online;

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const urlAtualRef = useRef<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const nivelSuaveRef = useRef<number>(0);
  const ativoRef = useRef<boolean>(false);
  const inicioMsRef = useRef<number>(0);
  const inicioCalibracaoMsRef = useRef<number>(0);
  const calibrandoRef = useRef<boolean>(false);
  const amostrasRuidoRef = useRef<number[]>([]);
  const noiseFloorRef = useRef<number>(0.006);

  const tempoVozFirmeMsRef = useRef<number>(0);
  const ultimoFrameMsRef = useRef<number>(0);
  const ultimaAmostraRmsMsRef = useRef<number>(0);
  const amostrasRmsRef = useRef<number[]>([]);
  const pitchesSessaoRef = useRef<number[]>([]);
  const textoAlvoRef = useRef<string | undefined>(undefined);

  const pitchFramesRef = useRef<number[]>([]);
  const ultimoPitchMsRef = useRef<number>(0);

  const emPulsoRef = useRef<boolean>(false);
  const ultimoPulsoMsRef = useRef<number>(0);
  const limiarPulsoRef = useRef<number>(0.18);

  useEffect(() => {
    return subscribeModelAudio((playing) => {
      setPausadoPorAudio(playing);
    });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const limparHardwareAudio = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    nivelSuaveRef.current = 0;
    pitchFramesRef.current = [];
    emPulsoRef.current = false;
    calibrandoRef.current = false;
    ativoRef.current = false;
    setCalibrando(false);
    setProgressoCalibracao(0);
    setNiveisOnda(ONDA_REPOUSO);
    setNivelVocalSuavizado(0);
    setPitchHz(null);
    setPitchNormalizado(null);
    setAtivo(false);
  }, []);

  const pararTesteClareza = useCallback((abortar = false) => {
    const rec = recognitionRef.current;
    if (rec) {
      if (abortar) {
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        try {
          rec.abort();
        } catch {
          // ignora erro ao abortar reconhecimento
        }
        recognitionRef.current = null;
      } else {
        try {
          rec.stop();
        } catch {
          rec.onresult = null;
          rec.onerror = null;
          rec.onend = null;
          try {
            rec.abort();
          } catch {
            // ignora
          }
          recognitionRef.current = null;
        }
        window.setTimeout(() => {
          if (recognitionRef.current === rec) {
            rec.onresult = null;
            rec.onerror = null;
            rec.onend = null;
            recognitionRef.current = null;
          }
        }, 350);
      }
    }
    setTestandoClareza(false);
  }, []);

  const finalizarAnaliseClinica = useCallback(() => {
    const resultado = avaliarAmostrasAcusticas(
      amostrasRmsRef.current,
      pitchesSessaoRef.current,
      textoAlvoRef.current,
    );
    setAnaliseClinica(resultado);
  }, []);

  const pararGravacao = useCallback(() => {
    finalizarAnaliseClinica();
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
    } else {
      limparHardwareAudio();
    }
    setGravando(false);
  }, [finalizarAnaliseClinica, limparHardwareAudio]);

  const pararCaptura = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      finalizarAnaliseClinica();
      recorderRef.current.stop();
    } else {
      limparHardwareAudio();
    }
    setGravando(false);
  }, [finalizarAnaliseClinica, limparHardwareAudio]);

  const garantirMicrofoneLivre = useCallback(async () => {
    const tinhaAtivo =
      Boolean(streamRef.current) ||
      Boolean(audioCtxRef.current) ||
      (recorderRef.current !== null && recorderRef.current.state !== 'inactive');

    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.onstop = null;
      try {
        recorderRef.current.stop();
      } catch {
        // ignora
      }
    }
    recorderRef.current = null;
    limparHardwareAudio();
    setGravando(false);

    if (tinhaAtivo) {
      // Pequeno respiro para o Android Chrome liberar o dispositivo de áudio antes do SpeechRecognition
      await new Promise<void>((resolve) => window.setTimeout(resolve, 140));
    }
  }, [limparHardwareAudio]);

  const limparGravacao = useCallback(() => {
    pararTesteClareza(true);
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.onstop = null;
      try {
        recorderRef.current.stop();
      } catch {
        // ignora
      }
    }
    recorderRef.current = null;
    limparHardwareAudio();
    setGravando(false);
    setErroMicrofone(null);
    setErroClareza(null);
    setDuracaoGravacaoSegundos(0);
    setTempoVozFirmeSegundos(0);
    setContagemPulsos(0);
    setAnaliseClinica(null);
    setResultadoClareza(null);
    tempoVozFirmeMsRef.current = 0;
    amostrasRmsRef.current = [];
    pitchesSessaoRef.current = [];
    if (urlAtualRef.current) {
      URL.revokeObjectURL(urlAtualRef.current);
      urlAtualRef.current = null;
    }
    setAudioGravadoUrl(null);
  }, [limparHardwareAudio, pararTesteClareza]);

  const recalibrar = useCallback(() => {
    amostrasRuidoRef.current = [];
    inicioCalibracaoMsRef.current = performance.now();
    calibrandoRef.current = true;
    setCalibrando(true);
    setProgressoCalibracao(0);
  }, []);

  const iniciarCaptura = useCallback(
    async (opcoes: OpcoesCapturaVoz = {}) => {
      const querGravar = opcoes.gravar ?? true;
      const querCalibrar = opcoes.calibrar ?? false;
      limiarPulsoRef.current = opcoes.limiarPulso ?? 0.18;
      textoAlvoRef.current = opcoes.textoAlvo;

      // Garante exclusividade de hardware no Android: nunca rodar SpeechRecognition junto com MediaRecorder
      if (recognitionRef.current) {
        pararTesteClareza(true);
        await new Promise<void>((resolve) => window.setTimeout(resolve, 120));
      }

      if (ativoRef.current) {
        return true;
      }

      setErroMicrofone(null);
      setErroClareza(null);
      setDuracaoGravacaoSegundos(0);
      setTempoVozFirmeSegundos(0);
      setContagemPulsos(0);
      setAnaliseClinica(null);
      tempoVozFirmeMsRef.current = 0;
      amostrasRmsRef.current = [];
      pitchesSessaoRef.current = [];
      pitchFramesRef.current = [];
      emPulsoRef.current = false;
      noiseFloorRef.current = 0.006;

      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        setErroMicrofone(
          'Seu navegador não oferece suporte ao microfone neste dispositivo.',
        );
        return false;
      }

      if (querGravar && typeof MediaRecorder === 'undefined') {
        setErroMicrofone(
          'Seu navegador não oferece suporte à gravação de voz neste dispositivo.',
        );
        return false;
      }

      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        const audioCtx = new AudioCtx();
        audioCtxRef.current = audioCtx;
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume().catch(() => {});
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: false,
          },
        });
        streamRef.current = stream;

        if (audioCtx.state === 'suspended') {
          await audioCtx.resume().catch(() => {});
        }

        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.72;
        source.connect(analyser);

        const freqArray = new Uint8Array(analyser.frequencyBinCount);
        const floatTimeArray = new Float32Array(analyser.fftSize);

        inicioMsRef.current = performance.now();
        ultimoFrameMsRef.current = inicioMsRef.current;
        ultimaAmostraRmsMsRef.current = inicioMsRef.current - RMS_SAMPLE_INTERVAL_MS;

        if (querCalibrar) {
          amostrasRuidoRef.current = [];
          inicioCalibracaoMsRef.current = inicioMsRef.current;
          calibrandoRef.current = true;
          setCalibrando(true);
          setProgressoCalibracao(0);
        } else {
          calibrandoRef.current = false;
          setCalibrando(false);
        }

        const atualizarMedidores = () => {
          if (!audioCtxRef.current || !streamRef.current) return;

          const agora = performance.now();
          const deltaMs = Math.min(120, Math.max(0, agora - ultimoFrameMsRef.current));
          ultimoFrameMsRef.current = agora;

          // Anti-eco obrigatório: pausa leitura acústica enquanto qualquer .mp3 modelo estiver tocando
          if (isModelAudioPlaying()) {
            nivelSuaveRef.current = nivelSuaveRef.current * 0.7;
            setNivelVocalSuavizado(nivelSuaveRef.current);
            setNiveisOnda(ONDA_REPOUSO);
            setPitchHz(null);
            setPitchNormalizado(null);
            rafRef.current = requestAnimationFrame(atualizarMedidores);
            return;
          }

          analyser.getByteFrequencyData(freqArray);
          analyser.getFloatTimeDomainData(floatTimeArray);

          let somaQuadrados = 0;
          for (let i = 0; i < floatTimeArray.length; i++) {
            const v = floatTimeArray[i];
            somaQuadrados += v * v;
          }
          const rms = Math.sqrt(somaQuadrados / floatTimeArray.length);

          // Amostragem de RMS a cada 80ms para detector de queda de fôlego e PPM
          if (agora - ultimaAmostraRmsMsRef.current >= RMS_SAMPLE_INTERVAL_MS) {
            ultimaAmostraRmsMsRef.current = agora;
            amostrasRmsRef.current.push(rms);
          }

          if (calibrandoRef.current) {
            amostrasRuidoRef.current.push(rms);
            const decorridoCal = agora - inicioCalibracaoMsRef.current;
            const prog = Math.min(1, decorridoCal / CALIBRACAO_MS);
            setProgressoCalibracao(prog);
            if (decorridoCal >= CALIBRACAO_MS) {
              const ordenadas = [...amostrasRuidoRef.current].sort((a, b) => a - b);
              const idxP40 = Math.floor(ordenadas.length * 0.4);
              const baseRuido = ordenadas[idxP40] ?? 0.006;
              noiseFloorRef.current = Math.min(0.028, Math.max(0.004, baseRuido * 1.35));
              calibrandoRef.current = false;
              setCalibrando(false);
              setProgressoCalibracao(1);
            }
          }

          const novasBarras: number[] = [];
          const faixaUtil = Math.max(BARRAS_ONDA, Math.floor(freqArray.length * 0.35));
          const passo = Math.max(1, Math.floor(faixaUtil / BARRAS_ONDA));
          for (let i = 0; i < BARRAS_ONDA; i++) {
            const idx = Math.min(freqArray.length - 1, i * passo);
            const normalizado = freqArray[idx] / 255;
            novasBarras.push(Math.max(0.14, Math.min(1, normalizado * 1.4)));
          }
          setNiveisOnda(novasBarras);

          const rmsLimpo = Math.max(0, rms - noiseFloorRef.current * 0.75);
          const nivelInst = Math.min(1, rmsLimpo * 8.0);
          nivelSuaveRef.current = nivelSuaveRef.current * 0.76 + nivelInst * 0.24;
          const nivelAtual = nivelSuaveRef.current;
          setNivelVocalSuavizado(nivelAtual);

          const limiar = limiarPulsoRef.current;
          if (
            !emPulsoRef.current &&
            nivelAtual >= limiar &&
            agora - ultimoPulsoMsRef.current > 210
          ) {
            emPulsoRef.current = true;
            ultimoPulsoMsRef.current = agora;
            setContagemPulsos((prev) => prev + 1);
          } else if (emPulsoRef.current && nivelAtual < limiar * 0.65) {
            emPulsoRef.current = false;
          }

          const gatePitch = Math.max(0.011, noiseFloorRef.current * 1.65);
          const hzDetectado = detectarPitchHz(
            floatTimeArray,
            audioCtx.sampleRate,
            gatePitch,
          );
          if (hzDetectado !== null) {
            const lista = pitchFramesRef.current;
            lista.push(hzDetectado);
            if (lista.length > 5) lista.shift();
            ultimoPitchMsRef.current = agora;
            const med = mediana(lista);
            pitchesSessaoRef.current.push(med);
            setPitchHz(Math.round(med));
            const norm = Math.max(
              0,
              Math.min(1, (med - PITCH_MIN_HZ) / (PITCH_MAX_HZ - PITCH_MIN_HZ)),
            );
            setPitchNormalizado(norm);
          } else if (agora - ultimoPitchMsRef.current > 320) {
            pitchFramesRef.current = [];
            setPitchHz(null);
            setPitchNormalizado(null);
          }

          const decorridoSec = (agora - inicioMsRef.current) / 1000;
          setDuracaoGravacaoSegundos(Number(decorridoSec.toFixed(1)));

          if (nivelAtual >= 0.16 && !calibrandoRef.current) {
            tempoVozFirmeMsRef.current += deltaMs;
            setTempoVozFirmeSegundos(
              Number((tempoVozFirmeMsRef.current / 1000).toFixed(1)),
            );
          }

          rafRef.current = requestAnimationFrame(atualizarMedidores);
        };

        if (querGravar) {
          const mimeType = selecionarMimeTypeCompativel();
          const recorder = mimeType
            ? new MediaRecorder(stream, { mimeType })
            : new MediaRecorder(stream);
          recorderRef.current = recorder;
          chunksRef.current = [];

          recorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              chunksRef.current.push(event.data);
            }
          };

          recorder.onstop = () => {
            limparHardwareAudio();
            if (chunksRef.current.length > 0) {
              const tipoFinal = recorder.mimeType || mimeType || 'audio/webm';
              const blob = new Blob(chunksRef.current, { type: tipoFinal });
              if (urlAtualRef.current) {
                URL.revokeObjectURL(urlAtualRef.current);
              }
              const novaUrl = URL.createObjectURL(blob);
              urlAtualRef.current = novaUrl;
              setAudioGravadoUrl(novaUrl);
            }
            setGravando(false);
          };

          recorder.start();
          if (urlAtualRef.current) {
            URL.revokeObjectURL(urlAtualRef.current);
            urlAtualRef.current = null;
          }
          setAudioGravadoUrl(null);
          setGravando(true);
        }

        ativoRef.current = true;
        setAtivo(true);
        atualizarMedidores();
        return true;
      } catch (err) {
        console.warn('Permissão ou acesso ao microfone indisponível:', err);
        limparHardwareAudio();
        setGravando(false);
        setErroMicrofone(
          'Não foi possível acessar o microfone. Libere a permissão do microfone no navegador para praticar com retorno em tempo real.',
        );
        return false;
      }
    },
    [limparHardwareAudio, pararTesteClareza],
  );

  const iniciarGravacao = useCallback(
    async (opcoes?: Omit<OpcoesCapturaVoz, 'gravar'>) => {
      return iniciarCaptura({ ...opcoes, gravar: true });
    },
    [iniciarCaptura],
  );

  const iniciarTesteClareza = useCallback(
    async (textoAlvo?: string) => {
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        return false;
      }

      if (recognitionRef.current) {
        pararTesteClareza(false);
        return false;
      }

      setErroClareza(null);
      setErroMicrofone(null);

      // Garante que qualquer MediaRecorder/MediaStream anterior foi encerrado antes (evita audio-capture no Android)
      await garantirMicrofoneLivre();

      try {
        const recognition = new Ctor();
        recognition.lang = 'pt-BR';
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;
        recognitionRef.current = recognition;

        setTestandoClareza(true);
        setResultadoClareza(
          textoAlvo
            ? {
                modo: 'comparado',
                transcricao: '',
                palavras: extrairPalavrasVisiveis(textoAlvo).map((texto) => ({
                  texto,
                  clara: false,
                })),
                percentualClareza: 0,
              }
            : {
                modo: 'livre',
                transcricao: '',
                palavras: [],
                percentualClareza: null,
              },
        );

        recognition.onresult = (event) => {
          let textoAcumulado = '';
          for (let i = 0; i < event.results.length; i++) {
            const res = event.results[i];
            if (res && res[0]?.transcript) {
              textoAcumulado += `${res[0].transcript} `;
            }
          }
          const limpo = textoAcumulado.trim();

          if (textoAlvo && extrairPalavrasVisiveis(textoAlvo).length > 0) {
            const { palavras, percentual } = compararPalavrasClareza(textoAlvo, limpo);
            setResultadoClareza({
              modo: 'comparado',
              transcricao: limpo,
              palavras,
              percentualClareza: percentual,
            });
          } else {
            setResultadoClareza({
              modo: 'livre',
              transcricao: limpo,
              palavras: [],
              percentualClareza: null,
            });
          }
        };

        recognition.onerror = (event) => {
          if (event.error === 'aborted' || event.error === 'no-speech') {
            return;
          }
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setErroClareza(
              'Permissão de reconhecimento de voz indisponível neste navegador.',
            );
          } else if (event.error === 'audio-capture') {
            setErroClareza(
              'Microfone ocupado no momento. Aguarde um instante e tente novamente.',
            );
          }
          recognitionRef.current = null;
          setTestandoClareza(false);
        };

        recognition.onend = () => {
          if (recognitionRef.current === recognition) {
            recognitionRef.current = null;
            setTestandoClareza(false);
          }
        };

        recognition.start();
        return true;
      } catch (err) {
        console.warn('Reconhecimento de clareza indisponível:', err);
        recognitionRef.current = null;
        setTestandoClareza(false);
        return false;
      }
    },
    [garantirMicrofoneLivre, pararTesteClareza],
  );

  useEffect(() => {
    return () => {
      pararTesteClareza(true);
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.onstop = null;
        try {
          recorderRef.current.stop();
        } catch {
          // ignora
        }
      }
      limparHardwareAudio();
      if (urlAtualRef.current) {
        URL.revokeObjectURL(urlAtualRef.current);
        urlAtualRef.current = null;
      }
    };
  }, [limparHardwareAudio, pararTesteClareza]);

  return {
    ativo,
    gravando,
    calibrando,
    progressoCalibracao,
    pausadoPorAudio,
    audioGravadoUrl,
    erroMicrofone,
    niveisOnda,
    nivelVocalSuavizado,
    pitchHz,
    pitchNormalizado,
    contagemPulsos,
    duracaoGravacaoSegundos,
    tempoVozFirmeSegundos,
    analiseClinica,
    clarezaSuportada,
    testandoClareza,
    resultadoClareza,
    erroClareza,
    iniciarCaptura,
    pararCaptura,
    iniciarGravacao,
    pararGravacao,
    limparGravacao,
    recalibrar,
    iniciarTesteClareza,
    pararTesteClareza,
  };
}
