import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Mic,
  Pause,
  Play,
  Square,
  Volume2,
  Wind,
} from 'lucide-react';
import { DIALOGOS_REAIS } from '../../data/catalog';
import { salvarRecordeJogo } from '../../db/progressoDb';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import { useVoiceEngine } from '../../hooks/useVoiceEngine';
import type { RecordeJogoRegistro } from '../../types/exercicio';
import { GameHeader } from './GameHeader';

interface JogoDialogoRealProps {
  recorde?: RecordeJogoRegistro;
  onRecordeSalvo: () => void;
  onSair: () => void;
}

export function JogoDialogoReal({
  recorde,
  onRecordeSalvo,
  onSair,
}: JogoDialogoRealProps) {
  const cenarios = useMemo(() => {
    const set = new Set(DIALOGOS_REAIS.map((d) => d.cenario));
    return ['Todos', ...Array.from(set)];
  }, []);

  const [cenarioFiltro, setCenarioFiltro] = useState('Todos');
  const [indiceDialogo, setIndiceDialogo] = useState(0);
  const [turnoIdx, setTurnoIdx] = useState(0);
  const [concluido, setConcluido] = useState(false);
  const [pontos, setPontos] = useState(0);

  const { tocandoTipo, tocar, parar } = useAudioPlayer();
  const {
    gravando,
    audioGravadoUrl,
    erroMicrofone,
    niveisOnda,
    iniciarGravacao,
    pararGravacao,
    limparGravacao,
  } = useVoiceEngine();

  const listaFiltrada = useMemo(
    () =>
      cenarioFiltro === 'Todos'
        ? DIALOGOS_REAIS
        : DIALOGOS_REAIS.filter((d) => d.cenario === cenarioFiltro),
    [cenarioFiltro],
  );

  const dialogo = listaFiltrada[indiceDialogo % Math.max(1, listaFiltrada.length)];
  const turno = dialogo.turnos[turnoIdx];

  const selecionarDialogo = (novoIdx: number) => {
    parar();
    limparGravacao();
    setIndiceDialogo(novoIdx);
    setTurnoIdx(0);
    setConcluido(false);
  };

  const iniciarConversaGravada = async () => {
    if (gravando) {
      pararGravacao();
      return;
    }
    const ok = await iniciarGravacao();
    if (ok && turno) {
      tocar(turno.audioInterlocutor, 'interlocutor');
    }
  };

  const avancarTurno = () => {
    parar();
    if (turnoIdx + 1 < dialogo.turnos.length) {
      const prox = turnoIdx + 1;
      setTurnoIdx(prox);
      tocar(dialogo.turnos[prox].audioInterlocutor, 'interlocutor');
    } else {
      if (gravando) pararGravacao();
      setConcluido(true);
      const novosPontos = pontos + 30;
      setPontos(novosPontos);
      salvarRecordeJogo('dialogo_real', novosPontos, 0).then(() =>
        onRecordeSalvo(),
      );
    }
  };

  return (
    <div className="min-h-dvh bg-[#060A13] text-[#F8FAFC] flex flex-col pb-8">
      <GameHeader
        titulo="Diálogo Real"
        instrucao="Ouça o interlocutor, respire nas marcas e responda em voz firme gravando a conversa."
        pontos={pontos}
        recorde={recorde}
        onSair={() => {
          parar();
          limparGravacao();
          onSair();
        }}
      />

      <main className="w-full max-w-3xl mx-auto px-4 sm:px-5 space-y-4">
        {/* Filtro de cenários (10 cenários / 30 situações) */}
        <div className="flex flex-wrap gap-2">
          {cenarios.map((cen) => (
            <button
              key={cen}
              type="button"
              onClick={() => {
                setCenarioFiltro(cen);
                selecionarDialogo(0);
              }}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border transition-colors ${
                cenarioFiltro === cen
                  ? 'bg-teal-400/20 border-teal-400 text-teal-100'
                  : 'bg-slate-900/80 border-white/10 text-[#94A3B8]'
              }`}
            >
              {cen}
            </button>
          ))}
        </div>

        {/* Cartão da situação */}
        <section className="rounded-3xl bg-slate-900/80 border border-white/10 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                {dialogo.cenario} · Situação {(indiceDialogo % listaFiltrada.length) + 1} de{' '}
                {listaFiltrada.length}
              </span>
              <h2 className="text-[20px] font-bold text-[#F8FAFC]">{dialogo.titulo}</h2>
            </div>

            <span className="rounded-full bg-slate-950 border border-white/10 px-3 py-1 text-xs font-semibold text-[#94A3B8]">
              Turno {turnoIdx + 1} de {dialogo.turnos.length}
            </span>
          </div>

          {/* Fala do interlocutor */}
          <div className="rounded-2xl bg-slate-950/75 border border-cyan-400/25 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                {dialogo.papelInterlocutor}
              </span>
              <button
                type="button"
                onClick={() => tocar(turno.audioInterlocutor, 'interlocutor')}
                className="min-h-[40px] px-3.5 rounded-xl bg-cyan-400/15 border border-cyan-400/35 text-cyan-200 text-sm font-semibold inline-flex items-center gap-1.5"
              >
                {tocandoTipo === 'interlocutor' ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
                <span>{tocandoTipo === 'interlocutor' ? 'Pausar' : 'Ouvir fala'}</span>
              </button>
            </div>
            <p className="text-[20px] sm:text-[22px] font-medium text-[#F8FAFC] leading-snug">
              &ldquo;{turno.interlocutor}&rdquo;
            </p>
          </div>

          {/* Sua resposta em blocos com pausa // */}
          <div className="rounded-2xl bg-teal-950/35 border border-teal-400/25 p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
              Sua resposta (com pausas de fôlego)
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {turno.respostaBlocos.map((bloco, i) => (
                <div key={`${bloco}-${i}`} className="inline-flex flex-wrap items-center gap-2">
                  <span className="rounded-xl bg-slate-900 border border-white/10 px-3 py-1.5 text-[20px] sm:text-[22px] font-semibold text-[#F8FAFC]">
                    {bloco}
                  </span>
                  {i < turno.respostaBlocos.length - 1 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/35 px-2.5 py-0.5 text-xs font-semibold text-[#F59E0B]">
                      <Wind className="w-3 h-3" />
                      //
                    </span>
                  )}
                </div>
              ))}
            </div>
            <p className="text-sm text-[#94A3B8]">{turno.dica}</p>
          </div>

          {/* Onda sonora + gravador do diálogo completo */}
          <div
            aria-hidden="true"
            className="h-10 rounded-xl bg-slate-950/75 border border-white/10 px-3 flex items-center justify-center gap-1"
          >
            {niveisOnda.map((nivel, i) => (
              <span
                key={i}
                className={`w-1.5 rounded-full transition-all duration-75 ${
                  gravando ? 'bg-teal-400' : 'bg-slate-700'
                }`}
                style={{ height: `${Math.round(nivel * 28)}px` }}
              />
            ))}
          </div>

          {concluido && (
            <div className="rounded-2xl bg-[#10B981]/15 border border-[#10B981]/40 p-4 text-center space-y-3">
              <p className="text-emerald-100 font-medium inline-flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                Diálogo completo! Você concluiu os 3 turnos desta situação.
              </p>
              {audioGravadoUrl && (
                <button
                  type="button"
                  onClick={() => tocar(audioGravadoUrl, 'gravacao')}
                  className="min-h-[48px] px-5 rounded-xl bg-slate-950 border border-[#10B981]/50 text-[#10B981] font-semibold inline-flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Ouvir meu diálogo completo</span>
                </button>
              )}
            </div>
          )}

          {erroMicrofone && (
            <p className="text-sm text-[#94A3B8] text-center">{erroMicrofone}</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={iniciarConversaGravada}
              className={`min-h-[56px] rounded-2xl font-semibold text-base px-4 flex items-center justify-center gap-2 border ${
                gravando
                  ? 'bg-emerald-400 text-[#042F2E] border-emerald-300'
                  : 'bg-teal-950/60 border-teal-400/35 text-teal-200'
              }`}
            >
              {gravando ? (
                <>
                  <Square className="w-5 h-5 fill-current" />
                  <span>Parar gravação</span>
                </>
              ) : (
                <>
                  <Mic className="w-5 h-5" />
                  <span>Gravar diálogo</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={avancarTurno}
              className="min-h-[56px] rounded-2xl bg-gradient-to-r from-teal-400 to-cyan-400 text-[#042F2E] font-bold text-base px-4 flex items-center justify-center gap-2"
            >
              <span>
                {turnoIdx + 1 < dialogo.turnos.length
                  ? 'Próximo turno'
                  : 'Concluir diálogo'}
              </span>
              <ChevronRight className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => selecionarDialogo(indiceDialogo + 1)}
              className="min-h-[56px] rounded-2xl bg-slate-950 border border-white/10 text-[#F8FAFC] font-semibold text-base px-4 flex items-center justify-center gap-2"
            >
              <span>Outra situação</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
