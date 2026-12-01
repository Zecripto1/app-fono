import { useMemo, useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Mic,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { MAPA_MODULOS } from '../data/catalog';
import { salvarRecordeVocal } from '../db/progressoDb';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import {
  useClinicalSpeech,
  type FolegoStatus,
} from '../hooks/useClinicalSpeech';
import type { Exercicio } from '../types/exercicio';
import { ArticulationMirror } from './ArticulationMirror';
import {
  VisaoBeClearFrases,
  VisaoDdk,
  VisaoEntonacao,
  VisaoFalaEspontanea,
  VisaoParesMinimos,
  VisaoTextosGuiados,
  VisaoVozFolego,
} from './PraticaModulos';

interface TelaPraticaProps {
  exercicio: Exercicio;
  indiceAtual: number;
  totalExercicios: number;
  recordeVocalInicial: number;
  onRecordeAtualizado: () => void;
  onFechar: () => void;
  onAvancar: () => void;
}

function obterTextoAlvoParaAnalise(ex: Exercicio): string | undefined {
  if (ex.modulo === 'be_clear_frases' || ex.modulo === 'textos_guiados') {
    return ex.blocos.join(' ');
  }
  if (ex.modulo === 'entonacao') {
    if (ex.subtipo === 'contraste_pergunta') {
      return ex.frasePergunta || ex.fraseAfirmacao || ex.textoVisual;
    }
    return ex.textoVisual;
  }
  if (ex.modulo === 'pares_minimos') {
    return `${ex.palavraA.texto} ${ex.palavraB.texto}`;
  }
  // voz_folego e fala_espontanea usam modo livre (sem texto-alvo fixo)
  return undefined;
}

const ROTULO_FOLEGO: Record<
  FolegoStatus,
  { label: string; cor: string }
> = {
  firme: {
    label: 'Fôlego firme',
    cor: 'bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]',
  },
  queda_leve: {
    label: 'Queda leve no fim',
    cor: 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#F59E0B]',
  },
  caiu_no_fim: {
    label: 'Caiu no fim',
    cor: 'bg-[#F59E0B]/20 border-[#F59E0B]/50 text-[#F59E0B]',
  },
  curto: {
    label: 'Trecho curto',
    cor: 'bg-slate-800 border-white/15 text-[#94A3B8]',
  },
};

export function TelaPratica({
  exercicio,
  indiceAtual,
  totalExercicios,
  recordeVocalInicial,
  onRecordeAtualizado,
  onFechar,
  onAvancar,
}: TelaPraticaProps) {
  const {
    tocandoTipo,
    parAtivo,
    progressoAudio,
    erroAudio,
    tocar,
    tocarSequenciaPar,
    parar,
  } = useAudioPlayer();

  const {
    gravando,
    audioGravadoUrl,
    erroMicrofone,
    niveisOnda,
    nivelVocalSuavizado,
    duracaoGravacaoSegundos,
    tempoVozFirmeSegundos,
    analiseClinica,
    clarezaSuportada,
    testandoClareza,
    resultadoClareza,
    erroClareza,
    iniciarGravacao,
    pararGravacao,
    limparGravacao,
    iniciarTesteClareza,
    pararTesteClareza,
  } = useClinicalSpeech();

  const [espelhoAberto, setEspelhoAberto] = useState(false);
  const [dicaAberta, setDicaAberta] = useState(false);
  const [velocidade, setVelocidade] = useState<1 | 0.85>(1);
  const [drillAtivo, setDrillAtivo] = useState(false);
  const [drillContagem, setDrillContagem] = useState(0);
  const [recordeSessao, setRecordeSessao] = useState(0);

  const recordeLocal = Math.max(recordeVocalInicial, recordeSessao);
  const moduloInfo = MAPA_MODULOS[exercicio.modulo];
  const progressoPercent = Math.round(((indiceAtual + 1) / totalExercicios) * 100);

  const textoAlvoAnalise = useMemo(
    () => obterTextoAlvoParaAnalise(exercicio),
    [exercicio],
  );

  const audioPrincipalUrl = exercicio.audioNormal;
  const dicaExercicio = exercicio.dicaFala;

  const registrarRecordeSeAplicavel = async (segundos: number) => {
    if (exercicio.modulo === 'voz_folego' && segundos >= 0.8) {
      const superou = await salvarRecordeVocal(
        exercicio.id,
        exercicio.titulo,
        segundos,
      );
      if (segundos > recordeSessao) {
        setRecordeSessao(segundos);
      }
      if (superou) {
        onRecordeAtualizado();
      }
    }
  };

  const incrementarDrillSeAtivo = () => {
    if (drillAtivo) {
      setDrillContagem((prev) => (prev >= 3 ? 1 : prev + 1));
    }
  };

  const handleOuvir = () => {
    if (tocandoModeloAtivo) {
      parar();
      return;
    }
    if (exercicio.modulo === 'pares_minimos') {
      tocarSequenciaPar(
        exercicio.palavraA.audio,
        exercicio.palavraB.audio,
        velocidade === 0.85,
      );
      return;
    }
    tocar(audioPrincipalUrl, 'normal', { playbackRate: velocidade });
  };

  const handleToggleGravacao = async () => {
    parar();
    if (testandoClareza) {
      pararTesteClareza(true);
    }
    if (gravando) {
      const tempoFinal = tempoVozFirmeSegundos;
      pararGravacao();
      incrementarDrillSeAtivo();
      await registrarRecordeSeAplicavel(tempoFinal);
    } else {
      await iniciarGravacao({ textoAlvo: textoAlvoAnalise });
    }
  };

  const handleToggleClareza = async () => {
    parar();
    if (testandoClareza) {
      pararTesteClareza(false);
      incrementarDrillSeAtivo();
      return;
    }
    await iniciarTesteClareza(textoAlvoAnalise);
  };

  const handleRepetir = () => {
    parar();
    limparGravacao();
    handleOuvir();
  };

  const handleAvancar = async () => {
    if (gravando) {
      const tempoFinal = tempoVozFirmeSegundos;
      pararGravacao();
      await registrarRecordeSeAplicavel(tempoFinal);
    }
    setEspelhoAberto(false);
    parar();
    limparGravacao();
    onAvancar();
  };

  const handleFechar = () => {
    setEspelhoAberto(false);
    parar();
    limparGravacao();
    onFechar();
  };

  const tocandoModeloAtivo =
    exercicio.modulo === 'pares_minimos'
      ? parAtivo !== null
      : tocandoTipo === 'normal';

  const tocandoGravacaoAtiva = tocandoTipo === 'gravacao';
  const mostrarRetornoClinico =
    !gravando &&
    (Boolean(analiseClinica) || Boolean(resultadoClareza) || drillAtivo);

  return (
    <div className="min-h-dvh bg-[#060A13] text-[#F8FAFC] flex flex-col">
      {/* Topo em 1 linha fina + barra de progresso de 4px */}
      <header className="w-full max-w-2xl mx-auto px-4 pt-2.5 pb-2 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleFechar}
            aria-label="Sair do treino e voltar"
            className="min-h-[40px] px-3 rounded-xl bg-slate-900/80 border border-white/10 text-[#94A3B8] hover:text-[#F8FAFC] hover:border-teal-400/40 transition-colors inline-flex items-center gap-1.5 text-sm font-medium shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Sair</span>
          </button>

          <p className="text-sm sm:text-base font-semibold text-[#F8FAFC] truncate text-center">
            {moduloInfo.tituloCurto}{' '}
            <span className="text-teal-300 tabular-nums ml-1">
              {indiceAtual + 1}/{totalExercicios}
            </span>
          </p>

          <button
            type="button"
            onClick={() => setEspelhoAberto((prev) => !prev)}
            aria-pressed={espelhoAberto}
            className={`min-h-[40px] px-3 rounded-xl border text-sm font-medium inline-flex items-center gap-1.5 transition-colors shrink-0 ${
              espelhoAberto
                ? 'bg-teal-400/20 border-teal-400/60 text-teal-100'
                : 'bg-slate-900/80 border-white/10 text-[#94A3B8] hover:text-[#F8FAFC] hover:border-teal-400/40'
            }`}
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>Espelho</span>
          </button>
        </div>

        <div
          className="w-full h-1 rounded-full bg-slate-800 overflow-hidden"
          role="progressbar"
          aria-valuenow={indiceAtual + 1}
          aria-valuemin={1}
          aria-valuemax={totalExercicios}
          aria-label={`Exercício ${indiceAtual + 1} de ${totalExercicios}`}
        >
          <div
            className="h-full bg-gradient-to-r from-teal-400 to-cyan-400 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progressoPercent}%` }}
          />
        </div>
      </header>

      {/* Conteúdo principal compacto */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-1 pb-28 flex flex-col gap-3">
        <ArticulationMirror
          aberto={espelhoAberto}
          onFechar={() => setEspelhoAberto(false)}
        />

        <article className="rounded-3xl bg-slate-900/80 backdrop-blur-md border border-white/10 p-4 sm:p-5 space-y-3.5">
          {/* Card central por módulo */}
          {exercicio.modulo === 'voz_folego' && (
            <VisaoVozFolego
              exercicio={exercicio}
              gravando={gravando}
              nivelVocalSuavizado={nivelVocalSuavizado}
              duracaoGravacaoSegundos={duracaoGravacaoSegundos}
              tempoVozFirmeSegundos={tempoVozFirmeSegundos}
              recordeAtual={recordeLocal}
            />
          )}

          {exercicio.modulo === 'coordenacao_ddk' && (
            <VisaoDdk exercicio={exercicio} />
          )}

          {exercicio.modulo === 'pares_minimos' && (
            <VisaoParesMinimos
              exercicio={exercicio}
              tocandoTipo={tocandoTipo}
              onTocar={(src, tipo) =>
                tocar(src, tipo, { playbackRate: velocidade })
              }
            />
          )}

          {exercicio.modulo === 'be_clear_frases' && (
            <VisaoBeClearFrases exercicio={exercicio} />
          )}

          {exercicio.modulo === 'textos_guiados' && (
            <VisaoTextosGuiados
              exercicio={exercicio}
              tocandoModelo={tocandoModeloAtivo}
              progressoAudio={progressoAudio}
            />
          )}

          {exercicio.modulo === 'entonacao' && (
            <VisaoEntonacao
              exercicio={exercicio}
              tocandoTipo={tocandoTipo}
              onTocar={(src, tipo) =>
                tocar(src, tipo, { playbackRate: velocidade })
              }
            />
          )}

          {exercicio.modulo === 'fala_espontanea' && (
            <VisaoFalaEspontanea
              exercicio={exercicio}
              gravando={gravando}
              duracaoGravacaoSegundos={duracaoGravacaoSegundos}
            />
          )}

          {/* Dica recolhível — fechada por padrão */}
          {dicaExercicio && (
            <div className="rounded-xl bg-teal-950/40 border border-teal-400/20">
              <button
                type="button"
                onClick={() => setDicaAberta((prev) => !prev)}
                aria-expanded={dicaAberta}
                className="w-full min-h-[40px] px-3.5 py-2 flex items-center justify-between text-sm font-semibold text-teal-300"
              >
                <span>Ver dica</span>
                {dicaAberta ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              {dicaAberta && (
                <p className="px-3.5 pb-3 text-[16px] sm:text-[18px] leading-relaxed text-[#F8FAFC]">
                  {dicaExercicio}
                </p>
              )}
            </div>
          )}

          {/* Controles unificados */}
          <div className="space-y-2.5 pt-1 border-t border-white/10">
            {/* Linha 1: ▶ Ouvir + seletor compacto 1x | 0.85x + Drill 3x */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleOuvir}
                className={`flex-1 min-h-[56px] rounded-2xl font-bold text-[17px] px-4 transition-all flex items-center justify-center gap-2 ${
                  tocandoModeloAtivo
                    ? 'bg-cyan-400 text-[#042F2E]'
                    : 'bg-gradient-to-r from-teal-400 to-cyan-400 hover:brightness-105 text-[#042F2E]'
                }`}
              >
                {tocandoModeloAtivo ? (
                  <Pause className="w-5 h-5 shrink-0" aria-hidden="true" />
                ) : (
                  <Play className="w-5 h-5 fill-current shrink-0" aria-hidden="true" />
                )}
                <span>
                  {tocandoModeloAtivo
                    ? 'Pausar'
                    : exercicio.modulo === 'pares_minimos'
                      ? 'Ouvir par'
                      : 'Ouvir'}
                </span>
              </button>

              <div
                role="group"
                aria-label="Velocidade da fala modelo"
                className="inline-flex rounded-2xl bg-slate-950/80 border border-white/10 p-1 shrink-0"
              >
                {([1, 0.85] as const).map((vel) => (
                  <button
                    key={vel}
                    type="button"
                    onClick={() => setVelocidade(vel)}
                    className={`min-h-[44px] px-3 rounded-xl text-sm font-semibold tabular-nums transition-colors ${
                      velocidade === vel
                        ? 'bg-teal-400/20 text-teal-100 border border-teal-400/45'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {vel === 1 ? '1x' : '0.85x'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setDrillAtivo((prev) => {
                    const proximo = !prev;
                    if (!proximo) setDrillContagem(0);
                    return proximo;
                  });
                }}
                aria-pressed={drillAtivo}
                title="Modo Drill Be Clear (3 repetições)"
                className={`min-h-[52px] px-3 rounded-2xl text-xs font-semibold border transition-colors inline-flex items-center gap-1 shrink-0 ${
                  drillAtivo
                    ? 'bg-teal-400/20 border-teal-400/50 text-teal-200'
                    : 'bg-slate-950/80 border-white/10 text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
                <span>3x</span>
              </button>
            </div>

            {/* Onda sonora real SOMENTE durante a gravação */}
            {gravando && (
              <div
                aria-hidden="true"
                className="h-11 rounded-xl bg-slate-950/85 border border-[#10B981]/35 px-3 flex items-center justify-center gap-1"
              >
                {niveisOnda.map((nivel, i) => (
                  <span
                    key={i}
                    className="w-1.5 rounded-full bg-gradient-to-t from-teal-400 to-emerald-300 transition-all duration-75"
                    style={{ height: `${Math.round(nivel * 32)}px` }}
                  />
                ))}
              </div>
            )}

            {/* Linha 2: Gravar minha voz + Ouvir minha voz + Testar Clareza */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleGravacao}
                className={`flex-1 min-w-[160px] min-h-[56px] rounded-2xl font-semibold text-[16px] sm:text-[17px] px-4 transition-all flex items-center justify-center gap-2 border ${
                  gravando
                    ? 'bg-gradient-to-r from-emerald-400 to-teal-400 border-emerald-300 text-[#042F2E] font-bold'
                    : 'bg-teal-950/60 border-teal-400/30 text-teal-100 hover:border-teal-400/60'
                }`}
              >
                {gravando ? (
                  <>
                    <Square className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                    <span>Parar ({duracaoGravacaoSegundos.toFixed(1)}s)</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Gravar minha voz</span>
                  </>
                )}
              </button>

              {audioGravadoUrl && !gravando && (
                <button
                  type="button"
                  onClick={() => tocar(audioGravadoUrl, 'gravacao')}
                  className={`min-h-[56px] px-4 rounded-2xl font-semibold text-[15px] sm:text-[16px] transition-colors flex items-center justify-center gap-2 border ${
                    tocandoGravacaoAtiva
                      ? 'bg-[#10B981] border-emerald-300 text-[#042F2E]'
                      : 'bg-slate-950 border-emerald-400/40 text-[#10B981] hover:border-emerald-400/75'
                  }`}
                >
                  {tocandoGravacaoAtiva ? (
                    <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                  )}
                  <span>Ouvir minha voz</span>
                </button>
              )}

              {clarezaSuportada && !gravando && (
                <button
                  type="button"
                  onClick={handleToggleClareza}
                  className={`min-h-[56px] px-3.5 rounded-2xl font-semibold text-sm transition-colors flex items-center justify-center gap-1.5 border ${
                    testandoClareza
                      ? 'bg-cyan-400/20 border-cyan-400 text-cyan-100'
                      : 'bg-slate-950/80 border-white/15 text-teal-200 hover:border-teal-400/50'
                  }`}
                >
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{testandoClareza ? 'Finalizar clareza' : 'Testar Clareza'}</span>
                </button>
              )}
            </div>
          </div>

          {(erroAudio || erroMicrofone || erroClareza) && (
            <p
              role="status"
              className="text-sm text-[#94A3B8] bg-slate-950/75 border border-white/10 rounded-xl px-3.5 py-2.5 text-center"
            >
              {erroAudio || erroMicrofone || erroClareza}
            </p>
          )}
        </article>

        {/* Card Compacto de Retorno Clínico */}
        {mostrarRetornoClinico && (
          <section
            aria-label="Retorno clínico da fala"
            className="rounded-2xl bg-slate-900/85 backdrop-blur-md border border-teal-400/25 p-3.5 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {analiseClinica && (
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      ROTULO_FOLEGO[analiseClinica.folegoStatus].cor
                    }`}
                  >
                    {ROTULO_FOLEGO[analiseClinica.folegoStatus].label}
                    {analiseClinica.folegoPercentualFim !== null
                      ? ` (${analiseClinica.folegoPercentualFim}%)`
                      : ''}
                  </span>
                )}

                {analiseClinica && analiseClinica.ritmoPpm !== null && (
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                      analiseClinica.ritmoAlerta
                        ? 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#F59E0B]'
                        : 'bg-teal-500/15 border-teal-400/30 text-teal-200'
                    }`}
                  >
                    Ritmo: {analiseClinica.ritmoPpm} PPM
                  </span>
                )}

                {exercicio.modulo === 'voz_folego' &&
                  analiseClinica &&
                  analiseClinica.estabilidadeVolume !== null && (
                    <span className="rounded-full bg-slate-800 border border-white/10 px-2.5 py-0.5 text-xs font-semibold text-teal-200 tabular-nums">
                      Estabilidade: {analiseClinica.estabilidadeVolume}%
                    </span>
                  )}

                {exercicio.modulo === 'voz_folego' &&
                  analiseClinica &&
                  analiseClinica.estabilidadeTom !== null && (
                    <span className="rounded-full bg-slate-800 border border-white/10 px-2.5 py-0.5 text-xs font-semibold text-cyan-200 tabular-nums">
                      Tom: {analiseClinica.estabilidadeTom}%
                      {analiseClinica.pitchMedioHz
                        ? ` (${analiseClinica.pitchMedioHz} Hz)`
                        : ''}
                    </span>
                  )}

                {resultadoClareza &&
                  resultadoClareza.percentualClareza !== null && (
                    <span className="rounded-full bg-[#10B981]/15 border border-[#10B981]/40 px-2.5 py-0.5 text-xs font-semibold text-[#10B981] tabular-nums">
                      Clareza: {resultadoClareza.percentualClareza}%
                    </span>
                  )}
              </div>

              {drillAtivo && (
                <button
                  type="button"
                  onClick={incrementarDrillSeAtivo}
                  title="Toque para avançar a repetição Drill Be Clear"
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums transition-colors ${
                    drillContagem >= 3
                      ? 'bg-[#10B981]/20 border-[#10B981]/50 text-[#10B981]'
                      : 'bg-teal-950/70 border-teal-400/30 text-teal-200'
                  }`}
                >
                  <span>Drill Be Clear:</span>
                  <span>{drillContagem}/3</span>
                </button>
              )}
            </div>

            {analiseClinica && (
              <p className="text-xs sm:text-sm text-[#94A3B8] leading-snug">
                {analiseClinica.folegoMensagem}
                {analiseClinica.ritmoAlerta && analiseClinica.ritmoMensagem
                  ? ` · ${analiseClinica.ritmoMensagem}`
                  : ''}
              </p>
            )}

            {/* Raio-X por palavra ou transcrição livre */}
            {resultadoClareza && resultadoClareza.modo === 'comparado' && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {resultadoClareza.palavras.map((p, idx) => (
                  <span
                    key={`${p.texto}-${idx}`}
                    className={`rounded-lg px-2 py-0.5 text-sm font-semibold border ${
                      p.clara
                        ? 'bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]'
                        : 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#F59E0B]'
                    }`}
                  >
                    {p.texto}
                  </span>
                ))}
              </div>
            )}

            {resultadoClareza && resultadoClareza.modo === 'livre' && (
              <p className="text-sm text-[#F8FAFC] bg-slate-950/70 border border-white/10 rounded-xl px-3 py-2">
                {resultadoClareza.transcricao ||
                  (testandoClareza
                    ? 'Fale naturalmente para ver a transcrição...'
                    : 'Nenhuma fala reconhecida.')}
              </p>
            )}
          </section>
        )}
      </main>

      {/* Rodapé fixo sem sobreposição */}
      <footer className="fixed bottom-0 inset-x-0 z-30 bg-[#060A13]/92 backdrop-blur-md border-t border-white/10 pb-[env(safe-area-inset-bottom)]">
        <div className="w-full max-w-2xl mx-auto px-4 py-3 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleRepetir}
            className="min-h-[56px] rounded-2xl bg-slate-900 hover:bg-slate-800 text-teal-200 border border-white/10 hover:border-teal-400/40 font-semibold text-[17px] px-4 transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Repetir</span>
          </button>

          <button
            type="button"
            onClick={handleAvancar}
            className="min-h-[56px] rounded-2xl bg-gradient-to-r from-teal-400 to-cyan-400 hover:brightness-105 text-[#042F2E] font-bold text-[17px] px-4 transition-all flex items-center justify-center gap-2"
          >
            <Check className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>
              {indiceAtual + 1 === totalExercicios ? 'Concluir' : 'Próximo'}
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
}
