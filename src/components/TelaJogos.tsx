import {
  Activity,
  AudioLines,
  Award,
  Compass,
  Footprints,
  Lightbulb,
  MessageSquare,
  Radar,
  Waves,
} from 'lucide-react';
import type { JogoId, ResumoEvolucao } from '../types/exercicio';

interface TelaJogosProps {
  resumo: ResumoEvolucao;
  onAbrirJogo: (jogoId: JogoId) => void;
}

const CATALOGO_JOGOS: {
  id: JogoId;
  numero: number;
  titulo: string;
  subtitulo: string;
  descricao: string;
  Icone: typeof Waves;
}[] = [
  {
    id: 'voo_da_voz',
    numero: 1,
    titulo: 'Voo da Voz',
    subtitulo: 'Biofeedback de Fôlego',
    descricao: 'Mantenha o planador luminoso na faixa verde firme por 5s a 10s.',
    Icone: Waves,
  },
  {
    id: 'pulso_ritmico',
    numero: 2,
    titulo: 'Pulso Rítmico',
    subtitulo: 'Pacing Board',
    descricao: 'Sincronize sua fala quando cada bloco alcançar a barra-alvo.',
    Icone: Activity,
  },
  {
    id: 'radar_de_sons',
    numero: 3,
    titulo: 'Radar de Sons',
    subtitulo: 'Pares Mínimos',
    descricao: 'Ouça o som limpo, escolha a foto correta e grave sua pronúncia.',
    Icone: Radar,
  },
  {
    id: 'escada_ddk',
    numero: 4,
    titulo: 'Escada Articulatória',
    subtitulo: 'DDK Progressivo',
    descricao: 'Sequências como pá · tá · cá com metrônomo luminoso e pulso vocal.',
    Icone: Compass,
  },
  {
    id: 'curva_da_voz',
    numero: 5,
    titulo: 'Curva da Voz',
    subtitulo: 'Prosódia e Entonação',
    descricao: 'Desenhe o contorno da voz sobre a curva de pergunta ou afirmação.',
    Icone: AudioLines,
  },
  {
    id: 'trilha_silabas',
    numero: 6,
    titulo: 'Trilha das Sílabas',
    subtitulo: 'Palavras Longas',
    descricao: 'Acenda sílaba por sílaba de palavras de 4 a 7 sílabas sem atropelar.',
    Icone: Footprints,
  },
  {
    id: 'dialogo_real',
    numero: 7,
    titulo: 'Diálogo Real',
    subtitulo: 'Conversa Guiada (30 situações)',
    descricao: 'Responda em blocos com pausa // e ouça toda a sua conversa gravada.',
    Icone: MessageSquare,
  },
  {
    id: 'farol_folego',
    numero: 8,
    titulo: 'Farol do Fôlego',
    subtitulo: 'Controle Dinâmico de Ar',
    descricao: 'Rampa controlada e sopro fino (/s/, /z/, /f/) com feixe luminoso.',
    Icone: Lightbulb,
  },
];

export function TelaJogos({ resumo, onAbrirJogo }: TelaJogosProps) {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-28 md:pb-12 space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-[26px] sm:text-[32px] font-bold tracking-tight text-[#F8FAFC]">
          Jogos Terapêuticos de Voz
        </h1>
        <p className="text-[18px] text-[#94A3B8]">
          8 jogos clínicos em tempo real com retorno visual acolhedor e zero punição.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CATALOGO_JOGOS.map((jogo) => {
          const rec = resumo.recordesJogos[jogo.id];
          const Icone = jogo.Icone;

          return (
            <button
              key={jogo.id}
              type="button"
              onClick={() => onAbrirJogo(jogo.id)}
              className="text-left rounded-2xl bg-slate-900/80 backdrop-blur-md border border-white/10 hover:border-teal-400/45 p-5 transition-all flex flex-col justify-between gap-4 min-h-[160px]"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-400/20 to-cyan-400/20 border border-teal-400/30 text-teal-300 flex items-center justify-center shrink-0">
                  <Icone className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                      Jogo {jogo.numero} · {jogo.subtitulo}
                    </span>
                  </div>
                  <h2 className="text-[19px] font-bold text-[#F8FAFC] leading-snug">
                    {jogo.titulo}
                  </h2>
                  <p className="text-[15px] text-[#94A3B8] leading-relaxed">
                    {jogo.descricao}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs font-semibold">
                {rec && rec.melhorPontuacao > 0 ? (
                  <span className="inline-flex items-center gap-1.5 text-amber-300 tabular-nums">
                    <Award className="w-4 h-4" aria-hidden="true" />
                    Recorde: {rec.melhorPontuacao} pts
                  </span>
                ) : (
                  <span className="text-[#94A3B8]">Pronto para iniciar</span>
                )}
                <span className="text-teal-300">Jogar agora →</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
