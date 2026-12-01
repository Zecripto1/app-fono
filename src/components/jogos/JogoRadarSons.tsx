import { useMemo, useState } from 'react';
import { CheckCircle2, Mic, Pause, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import { EXERCICIOS_PARES_MINIMOS } from '../../data/catalog';
import { salvarRecordeJogo } from '../../db/progressoDb';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';
import { useVoiceEngine } from '../../hooks/useVoiceEngine';
import type { FiltroNivel, PalavraParMinimo, RecordeJogoRegistro } from '../../types/exercicio';
import { GameHeader } from './GameHeader';

interface JogoRadarSonsProps {
  recorde?: RecordeJogoRegistro;
  onRecordeSalvo: () => void;
  onSair: () => void;
}

const FILTROS: { id: FiltroNivel; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'leve', label: 'Leve' },
  { id: 'moderado', label: 'Moderado' },
  { id: 'avancado', label: 'Avançado' },
];

export function JogoRadarSons({
  recorde,
  onRecordeSalvo,
  onSair,
}: JogoRadarSonsProps) {
  const [nivelFiltro, setNivelFiltro] = useState<FiltroNivel>('todos');
  const [indicePar, setIndicePar] = useState(0);
  const [alvo, setAlvo] = useState<'A' | 'B'>('A');
  const [escolha, setEscolha] = useState<'A' | 'B' | null>(null);
  const [pontos, setPontos] = useState(0);

  const paresFiltrados = useMemo(
    () =>
      nivelFiltro === 'todos'
        ? EXERCICIOS_PARES_MINIMOS
        : EXERCICIOS_PARES_MINIMOS.filter((p) => p.nivel === nivelFiltro),
    [nivelFiltro],
  );

  const { tocandoTipo, tocar, parar } = useAudioPlayer();
  const {
    gravando,
    audioGravadoUrl,
    erroMicrofone,
    iniciarGravacao,
    pararGravacao,
    limparGravacao,
  } = useVoiceEngine();

  const parAtual = paresFiltrados[indicePar % Math.max(1, paresFiltrados.length)];
  const palavraAlvo: PalavraParMinimo =
    alvo === 'A' ? parAtual.palavraA : parAtual.palavraB;
  const acertou = escolha === alvo;

  const ouvirAlvo = () => {
    tocar(palavraAlvo.audio, 'normal');
  };

  const escolherCarta = (lado: 'A' | 'B') => {
    setEscolha(lado);
    if (lado === alvo) {
      const novosPontos = pontos + 20;
      setPontos(novosPontos);
      salvarRecordeJogo('radar_de_sons', novosPontos, 0).then(() =>
        onRecordeSalvo(),
      );
    }
  };

  const proximaRodada = () => {
    parar();
    limparGravacao();
    setEscolha(null);
    const proximoIdx = indicePar + 1;
    setIndicePar(proximoIdx);
    setAlvo(proximoIdx % 2 === 0 ? 'B' : 'A');
  };

  const renderCarta = (lado: 'A' | 'B', item: PalavraParMinimo) => {
    const selecionada = escolha === lado;
    const correta = selecionada && lado === alvo;
    const outra = selecionada && lado !== alvo;

    return (
      <button
        type="button"
        onClick={() => escolherCarta(lado)}
        className={`rounded-2xl bg-slate-950/75 p-3 text-center space-y-2 border transition-all ${
          correta
            ? 'border-[#10B981] ring-2 ring-[#10B981]/30'
            : outra
              ? 'border-amber-400/60'
              : 'border-white/10 hover:border-teal-400/50'
        }`}
      >
        {item.imagem && (
          <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-900 border border-white/10">
            <img
              src={item.imagem}
              alt={`Fotografia de ${item.texto}`}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <p className="text-[20px] sm:text-[22px] font-bold text-[#F8FAFC]">{item.texto}</p>
      </button>
    );
  };

  return (
    <div className="min-h-dvh bg-[#060A13] text-[#F8FAFC] flex flex-col pb-8">
      <GameHeader
        titulo="Radar de Sons"
        instrucao="Ouça a palavra, toque na imagem correta e grave sua pronúncia para comparar."
        pontos={pontos}
        recorde={recorde}
        onSair={() => {
          parar();
          limparGravacao();
          onSair();
        }}
      />

      <main className="w-full max-w-3xl mx-auto px-4 sm:px-5 space-y-4">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {FILTROS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                parar();
                limparGravacao();
                setNivelFiltro(f.id);
                setEscolha(null);
                setIndicePar(0);
              }}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold border ${
                nivelFiltro === f.id
                  ? 'bg-teal-400/20 border-teal-400 text-teal-100'
                  : 'bg-slate-900 border-white/10 text-[#94A3B8]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <section className="rounded-3xl bg-slate-900/80 border border-white/10 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-teal-500/15 border border-teal-400/30 px-3 py-1 text-xs font-semibold text-teal-200">
              Contraste {parAtual.grupoMuda}
            </span>
            <button
              type="button"
              onClick={ouvirAlvo}
              className="min-h-[48px] px-5 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 text-[#042F2E] font-bold inline-flex items-center gap-2"
            >
              {tocandoTipo === 'normal' ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Volume2 className="w-5 h-5" />
              )}
              <span>{tocandoTipo === 'normal' ? 'Pausar som' : 'Ouvir palavra-alvo'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {renderCarta('A', parAtual.palavraA)}
            {renderCarta('B', parAtual.palavraB)}
          </div>

          {escolha && (
            <div
              className={`rounded-2xl px-4 py-3 text-center text-sm sm:text-base font-medium border ${
                acertou
                  ? 'bg-[#10B981]/15 border-[#10B981]/40 text-emerald-100'
                  : 'bg-amber-500/10 border-amber-400/30 text-amber-100'
              }`}
            >
              {acertou ? (
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                  Muito bem! Agora grave sua pronúncia de &ldquo;{palavraAlvo.texto}&rdquo;.
                </span>
              ) : (
                'Quase! Ouça novamente com atenção para notar a diferença e tente outra vez.'
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                parar();
                if (gravando) pararGravacao();
                else iniciarGravacao();
              }}
              className={`min-h-[56px] rounded-2xl font-semibold text-[17px] px-4 py-3 border flex items-center justify-center gap-2 ${
                gravando
                  ? 'bg-emerald-400 text-[#042F2E] border-emerald-300'
                  : 'bg-teal-950/60 border-teal-400/30 text-teal-200'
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
                  <span>Gravar minha pronúncia</span>
                </>
              )}
            </button>

            {audioGravadoUrl ? (
              <button
                type="button"
                onClick={() => tocar(audioGravadoUrl, 'gravacao')}
                className="min-h-[56px] rounded-2xl bg-slate-950 border border-emerald-400/40 text-[#10B981] font-semibold text-[17px] px-4 py-3 flex items-center justify-center gap-2"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Ouvir minha voz</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={proximaRodada}
                className="min-h-[56px] rounded-2xl bg-slate-800 border border-white/10 text-[#F8FAFC] font-semibold text-[17px] px-4 py-3 flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Próximo par</span>
              </button>
            )}
          </div>

          {audioGravadoUrl && (
            <button
              type="button"
              onClick={proximaRodada}
              className="w-full min-h-[56px] rounded-2xl bg-gradient-to-r from-teal-400 to-cyan-400 text-[#042F2E] font-bold text-[18px] px-5 py-3"
            >
              Avançar para o próximo par
            </button>
          )}

          {erroMicrofone && (
            <p className="text-sm text-[#94A3B8] text-center">{erroMicrofone}</p>
          )}
        </section>
      </main>
    </div>
  );
}
