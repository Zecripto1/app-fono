import { BarChart3, Gamepad2, Home, Layers, Sparkles } from 'lucide-react';

export type AbaPrincipal = 'inicio' | 'modulos' | 'jogos' | 'evolucao';

interface NavBarProps {
  abaAtiva: AbaPrincipal;
  onSelecionarAba: (aba: AbaPrincipal) => void;
}

const ABAS: { id: AbaPrincipal; label: string; Icone: typeof Home }[] = [
  { id: 'inicio', label: 'Início', Icone: Home },
  { id: 'modulos', label: 'Módulos', Icone: Layers },
  { id: 'jogos', label: 'Jogos', Icone: Gamepad2 },
  { id: 'evolucao', label: 'Evolução', Icone: BarChart3 },
];

export function NavBar({ abaAtiva, onSelecionarAba }: NavBarProps) {
  return (
    <>
      {/* Barra superior no desktop */}
      <header className="hidden md:block sticky top-0 z-40 bg-[#060A13]/85 backdrop-blur-md border-b border-white/10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400/20 to-cyan-400/20 border border-teal-400/30 flex items-center justify-center text-teal-300">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <span className="font-bold text-[#F8FAFC] text-base tracking-tight">
                Voz Serena
              </span>
              <span className="ml-2 text-xs font-medium text-teal-300/90 bg-teal-500/10 border border-teal-400/20 rounded-full px-2.5 py-0.5">
                Neuro-Tech Fono
              </span>
            </div>
          </div>

          <nav aria-label="Navegação principal" className="flex items-center gap-1.5">
            {ABAS.map(({ id, label, Icone }) => {
              const ativa = abaAtiva === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelecionarAba(id)}
                  aria-current={ativa ? 'page' : undefined}
                  className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-all border ${
                    ativa
                      ? 'bg-teal-400/15 border-teal-400/40 text-teal-200 shadow-[0_0_20px_rgba(45,212,191,0.12)]'
                      : 'bg-transparent border-transparent text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/5'
                  }`}
                >
                  <Icone className="w-4 h-4" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Barra inferior fixa no mobile */}
      <nav
        aria-label="Navegação principal móvel"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#060A13]/92 backdrop-blur-md border-t border-white/10 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 gap-1 px-2 py-2">
          {ABAS.map(({ id, label, Icone }) => {
            const ativa = abaAtiva === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelecionarAba(id)}
                aria-current={ativa ? 'page' : undefined}
                className={`min-h-[52px] rounded-2xl flex flex-col items-center justify-center gap-1 text-xs font-semibold transition-all border ${
                  ativa
                    ? 'bg-teal-400/15 border-teal-400/35 text-teal-200'
                    : 'bg-transparent border-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <Icone className="w-5 h-5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
