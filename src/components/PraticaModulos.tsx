import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  Bell,
  BellOff,
  Pause,
  Play,
  Timer,
  Volume2,
} from 'lucide-react';
import type { TipoAudio } from '../hooks/useAudioPlayer';
import type {
  ExercicioBeClearFrase,
  ExercicioDdk,
  ExercicioEntonacao,
  ExercicioFalaEspontanea,
  ExercicioParMinimo,
  ExercicioTextoGuiado,
  ExercicioVozFolego,
  PalavraParMinimo,
} from '../types/exercicio';
import { tocarTickSuave } from '../utils/webAudioTick';

export type RitmoGuia = 'lento' | 'moderado';

/* -------------------------------------------------------------------------- */
/* Módulo 1: Fôlego e Voz Firme (Medidor de Voz + Cronômetro)                 */
/* -------------------------------------------------------------------------- */
interface VisaoVozFolegoProps {
  exercicio: ExercicioVozFolego;
  gravando: boolean;
  nivelVocalSuavizado: number;
  duracaoGravacaoSegundos: number;
  tempoVozFirmeSegundos: number;
  recordeAtual: number;
}

export function VisaoVozFolego({
  exercicio,
  gravando,
  nivelVocalSuavizado,
  duracaoGravacaoSegundos,
  tempoVozFirmeSegundos,
  recordeAtual,
}: VisaoVozFolegoProps) {
  const porcentagemNivel = Math.round(nivelVocalSuavizado * 100);
  const naZonaIdeal =
    gravando && nivelVocalSuavizado >= 0.18 && nivelVocalSuavizado <= 0.88;
  const metaAtingida = tempoVozFirmeSegundos >= exercicio.metaSegundos;

  return (
    <div className="space-y-3.5">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/15 border border-teal-400/30 px-3 py-0.5 text-xs sm:text-sm font-medium text-teal-200">
          <Timer className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Meta: {exercicio.metaSegundos}s</span>
        </div>

        {exercicio.subtipo === 'sustentada' ? (
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-tight text-[#F8FAFC] leading-none">
            {exercicio.textoVisual}
          </h1>
        ) : exercicio.subtipo === 'rampa' ? (
          <div className="space-y-1">
            <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[#F8FAFC] leading-tight">
              {exercicio.textoVisual}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-teal-300">
              Suave → Firme → Suave
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
            {exercicio.vogais.map((vogal, idx) => (
              <div key={`${vogal}-${idx}`} className="flex items-center gap-1.5">
                <span className="inline-flex items-center justify-center min-w-[44px] h-11 px-3 rounded-xl bg-teal-500/15 border border-teal-400/30 text-[24px] font-semibold text-teal-200">
                  {vogal}
                </span>
                {idx < exercicio.vogais.length - 1 && (
                  <span
                    className="text-[#94A3B8] font-semibold text-lg"
                    aria-hidden="true"
                  >
                    →
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Medidor de Voz Firme + Cronômetro */}
      <div className="rounded-2xl bg-slate-950/75 border border-white/10 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#94A3B8]">
              Medidor de Voz Firme
            </p>
            <p className="text-sm font-semibold text-[#F8FAFC] truncate">
              {gravando
                ? naZonaIdeal
                  ? 'Voz firme na zona ideal'
                  : nivelVocalSuavizado < 0.18
                    ? 'Solte o som contínuo'
                    : 'Mantenha confortável'
                : 'Toque em Gravar para medir'}
            </p>
          </div>

          <div className="text-right shrink-0">
            <div className="text-[24px] font-bold tabular-nums text-[#10B981] leading-none">
              {(gravando ? tempoVozFirmeSegundos : duracaoGravacaoSegundos).toFixed(1)}s
            </div>
            <p className="text-[11px] font-medium text-[#94A3B8] mt-0.5">
              sustentados
            </p>
          </div>
        </div>

        <div className="relative h-5 rounded-full bg-slate-900 border border-white/10 overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 bg-[#10B981]/15 border-x border-[#10B981]/45"
            style={{ left: '20%', width: '65%' }}
          />
          <div
            className={`relative h-full rounded-full transition-[width] duration-75 ${
              naZonaIdeal
                ? 'bg-[#10B981] shadow-[0_0_14px_rgba(16,185,129,0.5)]'
                : 'bg-teal-400/75'
            }`}
            style={{ width: `${Math.max(4, porcentagemNivel)}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[#94A3B8]">
            <Award className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
            Recorde:{' '}
            <strong className="text-[#F8FAFC] tabular-nums">
              {recordeAtual > 0 ? `${recordeAtual.toFixed(1)}s` : 'sem registro'}
            </strong>
          </span>
          {metaAtingida && (
            <span className="rounded-full bg-[#10B981]/15 border border-[#10B981]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#10B981]">
              Meta alcançada
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Módulo 2: Agilidade e Precisão / DDK (Metrônomo Web Audio API)             */
/* -------------------------------------------------------------------------- */
interface VisaoDdkProps {
  exercicio: ExercicioDdk;
}

export function VisaoDdk({ exercicio }: VisaoDdkProps) {
  const [ritmo, setRitmo] = useState<RitmoGuia>('lento');
  const [guiaAtivo, setGuiaAtivo] = useState(false);
  const [somTick, setSomTick] = useState(true);
  const [indiceSilaba, setIndiceSilaba] = useState<number>(-1);

  useEffect(() => {
    if (!guiaAtivo) return;

    const intervaloMs = ritmo === 'lento' ? 900 : 560;
    const timer = window.setInterval(() => {
      setIndiceSilaba((prev) => {
        const proximo = (prev + 1) % exercicio.silabas.length;
        if (somTick) {
          tocarTickSuave(proximo === 0);
        }
        return proximo;
      });
    }, intervaloMs);

    return () => window.clearInterval(timer);
  }, [guiaAtivo, ritmo, somTick, exercicio.silabas.length]);

  const toggleGuia = () => {
    setGuiaAtivo((prev) => {
      const proximo = !prev;
      if (proximo) {
        setIndiceSilaba(0);
        if (somTick) tocarTickSuave(true);
      } else {
        setIndiceSilaba(-1);
      }
      return proximo;
    });
  };

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-center gap-2 py-1">
        {exercicio.silabas.map((silaba, idx) => {
          const ativa = indiceSilaba === idx;
          return (
            <div key={`${silaba}-${idx}`} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIndiceSilaba(idx);
                  if (somTick) tocarTickSuave(idx === 0);
                }}
                className={`inline-flex items-center justify-center min-w-[68px] h-14 px-4 rounded-2xl text-[28px] sm:text-[32px] font-semibold tracking-tight transition-all duration-150 border ${
                  ativa
                    ? 'bg-gradient-to-br from-teal-400 to-cyan-400 text-[#042F2E] border-teal-300 scale-105 shadow-[0_0_20px_rgba(45,212,191,0.35)]'
                    : 'bg-slate-950/75 text-[#F8FAFC] border-white/10 hover:border-teal-400/40'
                }`}
              >
                {silaba}
              </button>
              {idx < exercicio.silabas.length - 1 && (
                <span className="text-[#94A3B8]/60 font-bold text-xl" aria-hidden="true">
                  ·
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Metrônomo suave Web Audio API */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-950/70 border border-white/10 p-2.5">
        <button
          type="button"
          onClick={toggleGuia}
          className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold border transition-colors inline-flex items-center gap-2 ${
            guiaAtivo
              ? 'bg-[#10B981]/15 border-[#10B981]/50 text-[#10B981]'
              : 'bg-slate-900 border-white/10 text-teal-200 hover:border-teal-400/40'
          }`}
        >
          {guiaAtivo ? (
            <>
              <Pause className="w-4 h-4" aria-hidden="true" />
              <span>Pausar metrônomo</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>Metrônomo</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="Ritmo do metrônomo"
            className="inline-flex rounded-xl bg-slate-900 border border-white/10 p-0.5"
          >
            {(['lento', 'moderado'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRitmo(r)}
                className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                  ritmo === r
                    ? 'bg-teal-400/20 text-teal-200 border border-teal-400/40'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {r === 'lento' ? 'Lento' : 'Moderado'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSomTick((s) => !s)}
            aria-label={somTick ? 'Desativar som do metrônomo' : 'Ativar som do metrônomo'}
            title={somTick ? 'Som do metrônomo ligado' : 'Som do metrônomo desligado'}
            className={`min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center transition-colors ${
              somTick
                ? 'bg-teal-400/15 border-teal-400/35 text-teal-200'
                : 'bg-slate-900 border-white/10 text-[#94A3B8]'
            }`}
          >
            {somTick ? (
              <Bell className="w-4 h-4" aria-hidden="true" />
            ) : (
              <BellOff className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Módulo 3: Fala Clara e Pares Mínimos                                       */
/* -------------------------------------------------------------------------- */
function renderizarPalavraComDestaque(palavra: string, destaque: string) {
  const limpo = destaque.replace(/\s*·\s*/g, '');
  if (!limpo) return palavra;

  const lowerWord = palavra.toLowerCase();
  const lowerTarget = limpo.toLowerCase();
  const idx = lowerWord.indexOf(lowerTarget);

  if (idx === -1) {
    const partesDestaque = destaque
      .split('·')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    return (
      <>
        {palavra.split('').map((char, i) => {
          const marca = partesDestaque.includes(char.toLowerCase());
          return marca ? (
            <span
              key={i}
              className="text-teal-300 underline decoration-cyan-400/60 decoration-4 underline-offset-4"
            >
              {char}
            </span>
          ) : (
            <span key={i}>{char}</span>
          );
        })}
      </>
    );
  }

  const antes = palavra.slice(0, idx);
  const trecho = palavra.slice(idx, idx + limpo.length);
  const depois = palavra.slice(idx + limpo.length);

  return (
    <>
      {antes}
      <span className="text-teal-200 bg-teal-400/20 px-1 rounded-md border border-teal-400/35">
        {trecho}
      </span>
      {depois}
    </>
  );
}

function CardPalavraPar({
  item,
  tipoAudio,
  tocandoTipo,
  onTocar,
}: {
  item: PalavraParMinimo;
  tipoAudio: TipoAudio;
  tocandoTipo: TipoAudio | null;
  onTocar: (src: string, tipo: TipoAudio) => void;
}) {
  const tocando = tocandoTipo === tipoAudio;
  const temFoto = item.tipoVisual === 'foto' && Boolean(item.imagem);

  return (
    <button
      type="button"
      onClick={() => onTocar(item.audio, tipoAudio)}
      className={`text-left rounded-2xl bg-slate-950/75 p-2.5 flex flex-col justify-between gap-2 transition-all border ${
        tocando
          ? 'border-cyan-400 ring-2 ring-cyan-400/35 shadow-[0_0_24px_rgba(34,211,238,0.28)]'
          : 'border-white/10 hover:border-teal-400/40'
      }`}
    >
      {temFoto ? (
        <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-900 border border-white/10">
          <img
            src={item.imagem}
            alt={`Fotografia real de ${item.texto}`}
            className="w-full h-full object-cover"
            loading="eager"
          />
        </div>
      ) : (
        <div className="w-full aspect-[4/3] rounded-xl bg-slate-900/90 border border-white/10 flex flex-col items-center justify-center p-2 text-center">
          <span className="inline-flex items-center justify-center rounded-full bg-teal-500/15 border border-teal-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-teal-200 mb-1.5">
            Som {item.destaque}
          </span>
          <span className="text-xs text-[#94A3B8]">{item.subtitulo}</span>
        </div>
      )}

      <div className="flex items-center justify-between gap-1.5 px-1">
        <p className="text-[22px] sm:text-[26px] font-semibold tracking-tight text-[#F8FAFC] leading-tight truncate">
          {renderizarPalavraComDestaque(item.texto, item.destaque)}
        </p>
        <span
          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
            tocando
              ? 'bg-cyan-400 text-[#042F2E] border-cyan-300'
              : 'bg-slate-900 text-teal-300 border-white/10'
          }`}
        >
          {tocando ? (
            <Pause className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Volume2 className="w-4 h-4" aria-hidden="true" />
          )}
        </span>
      </div>
    </button>
  );
}

interface VisaoParesMinimosProps {
  exercicio: ExercicioParMinimo;
  tocandoTipo: TipoAudio | null;
  onTocar: (src: string, tipo: TipoAudio) => void;
}

export function VisaoParesMinimos({
  exercicio,
  tocandoTipo,
  onTocar,
}: VisaoParesMinimosProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-full bg-teal-500/15 border border-teal-400/30 px-3 py-0.5 text-xs font-semibold text-teal-200">
          Contraste: {exercicio.grupoMuda}
        </span>
        <span className="rounded-full bg-slate-800 border border-white/10 px-3 py-0.5 text-xs font-medium text-[#94A3B8]">
          {exercicio.categoriaContraste}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <CardPalavraPar
          item={exercicio.palavraA}
          tipoAudio="palavra_a"
          tocandoTipo={tocandoTipo}
          onTocar={onTocar}
        />
        <CardPalavraPar
          item={exercicio.palavraB}
          tipoAudio="palavra_b"
          tocandoTipo={tocandoTipo}
          onTocar={onTocar}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Módulo 4: Frases Be Clear com Pausas Respiratórias (Pacing Board Tátil)    */
/* -------------------------------------------------------------------------- */
interface VisaoBeClearFrasesProps {
  exercicio: ExercicioBeClearFrase;
}

export function VisaoBeClearFrases({ exercicio }: VisaoBeClearFrasesProps) {
  const [indiceBloco, setIndiceBloco] = useState<number>(0);
  const [somTick, setSomTick] = useState<boolean>(true);

  const tocarBloco = (idx: number) => {
    setIndiceBloco(idx);
    if (somTick) {
      tocarTickSuave(idx === 0);
    }
  };

  return (
    <div className="space-y-3">
      {exercicio.imagem && (
        <div className="w-full h-24 sm:h-32 rounded-2xl overflow-hidden bg-slate-950 border border-white/10">
          <img
            src={exercicio.imagem}
            alt={`Cenário de ${exercicio.categoria || exercicio.contexto}`}
            className="w-full h-full object-cover"
            loading="eager"
          />
        </div>
      )}

      {/* Pacing Board Tátil com marcação explícita ‖ */}
      <div
        role="group"
        aria-label="Pacing Board Tátil — toque em cada bloco enquanto fala"
        className="rounded-2xl bg-slate-950/75 border border-white/10 p-3.5 sm:p-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-2.5 text-center"
      >
        {exercicio.blocos.map((bloco, idx) => {
          const ativo = indiceBloco === idx;
          return (
            <div
              key={`${bloco}-${idx}`}
              className="inline-flex flex-wrap items-center justify-center gap-2"
            >
              <button
                type="button"
                onClick={() => tocarBloco(idx)}
                aria-pressed={ativo}
                className={`min-h-[44px] rounded-xl px-3 py-1.5 text-[22px] sm:text-[26px] font-semibold leading-snug transition-all border ${
                  ativo
                    ? 'bg-gradient-to-r from-teal-400 to-cyan-400 text-[#042F2E] border-teal-300 shadow-[0_0_18px_rgba(45,212,191,0.3)]'
                    : 'bg-slate-900 text-[#F8FAFC] border-white/10 hover:border-teal-400/40'
                }`}
              >
                {bloco}
              </button>
              {idx < exercicio.blocos.length - 1 && (
                <span
                  title="Pausa para respirar"
                  aria-label="Pausa respiratória"
                  className="inline-flex items-center justify-center rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#F59E0B] px-2 py-0.5 text-base font-bold select-none"
                >
                  ‖
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-[#94A3B8] px-1">
        <span>Toque nos blocos ao falar · respire na marca ‖</span>
        <button
          type="button"
          onClick={() => setSomTick((s) => !s)}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-950/80 border border-white/10 px-2.5 py-1 font-medium text-teal-200 shrink-0"
        >
          {somTick ? (
            <Bell className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <BellOff className="w-3.5 h-3.5 text-[#94A3B8]" aria-hidden="true" />
          )}
          <span>{somTick ? 'Tick ativo' : 'Sem tick'}</span>
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Módulo 5: Textos Curtos com Pausa Guiada (Pacing Board Tátil)              */
/* -------------------------------------------------------------------------- */
interface VisaoTextosGuiadosProps {
  exercicio: ExercicioTextoGuiado;
  tocandoModelo: boolean;
  progressoAudio: number;
}

export function VisaoTextosGuiados({
  exercicio,
  tocandoModelo,
  progressoAudio,
}: VisaoTextosGuiadosProps) {
  const [indiceTatil, setIndiceTatil] = useState<number>(0);
  const [somTick, setSomTick] = useState<boolean>(true);

  const indiceBlocoAudio = useMemo(() => {
    if (!tocandoModelo) return -1;
    const pesos = exercicio.blocos.map((b) => b.length + 12);
    const total = pesos.reduce((acc, w) => acc + w, 0);
    if (total === 0) return 0;

    let acumulado = 0;
    for (let i = 0; i < pesos.length; i++) {
      acumulado += pesos[i] / total;
      if (progressoAudio <= acumulado) {
        return i;
      }
    }
    return exercicio.blocos.length - 1;
  }, [exercicio.blocos, progressoAudio, tocandoModelo]);

  const indiceAtivo = tocandoModelo ? indiceBlocoAudio : indiceTatil;

  const selecionarBloco = (idx: number) => {
    setIndiceTatil(idx);
    if (somTick) {
      tocarTickSuave(idx === 0);
    }
  };

  return (
    <div className="space-y-3">
      {exercicio.imagem && (
        <div className="w-full h-24 sm:h-28 rounded-2xl overflow-hidden bg-slate-950 border border-white/10">
          <img
            src={exercicio.imagem}
            alt={`Cena de leitura: ${exercicio.titulo}`}
            className="w-full h-full object-cover"
            loading="eager"
          />
        </div>
      )}

      <div
        role="group"
        aria-label="Texto com blocos táteis e pausas respiratórias"
        className="rounded-2xl bg-slate-950/75 border border-white/10 p-3.5 sm:p-4 flex flex-wrap items-center gap-x-1.5 gap-y-2"
      >
        {exercicio.blocos.map((bloco, idx) => {
          const ativo = idx === indiceAtivo;
          return (
            <span key={`${bloco}-${idx}`} className="inline-flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => selecionarBloco(idx)}
                aria-pressed={ativo}
                className={`text-left min-h-[38px] rounded-xl px-2.5 py-1 text-[19px] sm:text-[21px] font-semibold leading-snug transition-all border ${
                  ativo
                    ? 'bg-teal-400/25 text-teal-100 border-teal-400/60 shadow-[0_0_14px_rgba(45,212,191,0.2)]'
                    : 'bg-slate-900/70 text-[#F8FAFC] border-white/10 hover:border-teal-400/35'
                }`}
              >
                {bloco}
              </button>
              {idx < exercicio.blocos.length - 1 && (
                <span
                  title="Pausa respiratória"
                  aria-label="Pausa respiratória"
                  className="inline-flex items-center justify-center rounded-md bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#F59E0B] px-1.5 py-0.5 text-sm font-bold select-none"
                >
                  ‖
                </span>
              )}
            </span>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-[#94A3B8] px-1">
        <span>Toque em cada bloco · respire na marca ‖</span>
        <button
          type="button"
          onClick={() => setSomTick((s) => !s)}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-950/80 border border-white/10 px-2.5 py-1 font-medium text-teal-200 shrink-0"
        >
          {somTick ? (
            <Bell className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <BellOff className="w-3.5 h-3.5 text-[#94A3B8]" aria-hidden="true" />
          )}
          <span>{somTick ? 'Tick ativo' : 'Sem tick'}</span>
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Módulo 6: Entonação, Ênfase e Trava-línguas Lentos                         */
/* -------------------------------------------------------------------------- */
function renderizarEnfase(frase: string, palavraDestaque?: string) {
  if (!palavraDestaque) return frase;
  const regex = new RegExp(`(${palavraDestaque})`, 'i');
  const partes = frase.split(regex);
  return (
    <>
      {partes.map((parte, idx) =>
        parte.toLowerCase() === palavraDestaque.toLowerCase() ? (
          <span
            key={idx}
            className="inline-block rounded-xl bg-teal-400/20 border border-teal-400/40 text-teal-200 px-2 py-0.5 mx-0.5 font-bold underline decoration-cyan-400/60 decoration-2 underline-offset-4"
          >
            {parte}
          </span>
        ) : (
          <span key={idx}>{parte}</span>
        ),
      )}
    </>
  );
}

interface VisaoEntonacaoProps {
  exercicio: ExercicioEntonacao;
  tocandoTipo: TipoAudio | null;
  onTocar: (src: string, tipo: TipoAudio) => void;
}

export function VisaoEntonacao({
  exercicio,
  tocandoTipo,
  onTocar,
}: VisaoEntonacaoProps) {
  if (exercicio.subtipo === 'contraste_pergunta') {
    const linhas = [
      {
        tipo: 'afirmacao' as const,
        rotulo: 'Afirmação',
        frase: exercicio.fraseAfirmacao,
        audio: exercicio.audioAfirmacao,
        Icone: ArrowDownRight,
        destaque: 'border-white/10 bg-slate-950/75',
      },
      {
        tipo: 'pergunta' as const,
        rotulo: 'Pergunta',
        frase: exercicio.frasePergunta,
        audio: exercicio.audioPergunta,
        Icone: ArrowUpRight,
        destaque: 'border-teal-400/30 bg-teal-950/35',
      },
      ...(exercicio.fraseExclamacao
        ? [
            {
              tipo: 'exclamacao' as const,
              rotulo: 'Exclamação',
              frase: exercicio.fraseExclamacao,
              audio: exercicio.audioExclamacao,
              Icone: ArrowUpRight,
              destaque: 'border-amber-400/25 bg-amber-950/25',
            },
          ]
        : []),
    ];

    return (
      <div className="space-y-2.5">
        {linhas.map((item) => {
          const tocando = tocandoTipo === item.tipo;
          const Icone = item.Icone;
          return (
            <div
              key={item.tipo}
              className={`rounded-2xl border p-3 flex items-center justify-between gap-3 ${item.destaque}`}
            >
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                  <Icone className="w-3.5 h-3.5" aria-hidden="true" />
                  {item.rotulo}
                </span>
                <p className="text-[20px] sm:text-[22px] font-semibold text-[#F8FAFC] leading-snug">
                  {item.frase}
                </p>
              </div>
              {item.audio && (
                <button
                  type="button"
                  onClick={() => onTocar(item.audio!, item.tipo)}
                  aria-label={`Ouvir ${item.rotulo}`}
                  className={`min-h-[44px] min-w-[44px] px-3 rounded-xl font-semibold text-sm border transition-colors inline-flex items-center justify-center shrink-0 ${
                    tocando
                      ? 'bg-gradient-to-r from-teal-400 to-cyan-400 border-teal-300 text-[#042F2E]'
                      : 'bg-slate-900 border-white/10 text-teal-200 hover:border-teal-400/40'
                  }`}
                >
                  {tocando ? (
                    <Pause className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (exercicio.subtipo === 'trava_lingua') {
    return (
      <div className="space-y-2.5 text-center">
        <div className="inline-flex items-center rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/35 px-3 py-0.5 text-xs font-semibold text-[#F59E0B]">
          Fale devagar, articulando cada sílaba
        </div>
        <div className="rounded-2xl bg-slate-950/75 border border-white/10 p-4 sm:p-5">
          <h1 className="text-[24px] sm:text-[28px] font-semibold text-[#F8FAFC] leading-relaxed">
            “{exercicio.textoVisual}”
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2.5 text-center">
      <p className="text-xs font-medium text-[#94A3B8]">
        Destaque a palavra marcada em verde-água
      </p>
      <div className="rounded-2xl bg-slate-950/75 border border-white/10 p-4 sm:p-5">
        <h1 className="text-[26px] sm:text-[30px] font-semibold text-[#F8FAFC] leading-relaxed">
          {renderizarEnfase(exercicio.textoVisual, exercicio.palavraDestaque)}
        </h1>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Módulo 7: Fala Espontânea (Foto Real + 3 Perguntas-Guia + Cronômetro)      */
/* -------------------------------------------------------------------------- */
interface VisaoFalaEspontaneaProps {
  exercicio: ExercicioFalaEspontanea;
  gravando: boolean;
  duracaoGravacaoSegundos: number;
}

export function VisaoFalaEspontanea({
  exercicio,
  gravando,
  duracaoGravacaoSegundos,
}: VisaoFalaEspontaneaProps) {
  const progresso = Math.min(
    100,
    Math.round((duracaoGravacaoSegundos / exercicio.duracaoAlvoSegundos) * 100),
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-teal-500/15 border border-teal-400/30 px-3 py-0.5 text-xs font-semibold text-teal-200">
          {exercicio.categoria}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 border border-white/10 px-3 py-0.5 text-xs font-semibold text-cyan-200 tabular-nums">
          <Timer className="w-3.5 h-3.5" aria-hidden="true" />
          {gravando
            ? `${duracaoGravacaoSegundos.toFixed(0)}s / ${exercicio.duracaoAlvoSegundos}s`
            : `Meta: ${exercicio.duracaoAlvoSegundos}s`}
        </span>
      </div>

      <div className="w-full h-36 sm:h-48 rounded-2xl overflow-hidden bg-slate-950 border border-white/10">
        <img
          src={exercicio.imagem}
          alt={`Cena cotidiana: ${exercicio.titulo}`}
          className="w-full h-full object-cover"
          loading="eager"
        />
      </div>

      {gravando && (
        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-teal-400 to-[#10B981] rounded-full transition-all duration-150"
            style={{ width: `${progresso}%` }}
          />
        </div>
      )}

      <div className="space-y-1.5">
        <h1 className="text-[20px] sm:text-[22px] font-semibold text-[#F8FAFC] leading-snug">
          {exercicio.titulo}
        </h1>
        <ul className="rounded-2xl bg-slate-950/75 border border-white/10 px-3.5 py-2.5 space-y-1">
          {exercicio.perguntasGuia.map((pergunta, idx) => (
            <li
              key={idx}
              className="text-[15px] sm:text-[16px] text-[#F8FAFC] leading-snug flex items-start gap-2"
            >
              <span className="text-teal-300 font-bold shrink-0">{idx + 1}.</span>
              <span>{pergunta}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
