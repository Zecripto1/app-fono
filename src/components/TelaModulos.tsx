import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  MAPA_MODULOS,
  MODULOS,
  filtrarExerciciosModulo,
  montarSessaoModulo,
  obterCategoriaExercicio,
  obterCategoriasModulo,
} from '../data/catalog';
import type {
  Exercicio,
  FiltroNivel,
  ModuloId,
  NivelDificuldade,
  ResumoEvolucao,
} from '../types/exercicio';

interface TelaModulosProps {
  resumo: ResumoEvolucao;
  onIniciarModulo: (
    moduloId: ModuloId,
    nivel: FiltroNivel,
    categoria?: string,
    busca?: string,
  ) => void;
  onIniciarExercicioUnico: (exercicio: Exercicio) => void;
}

const FILTROS_NIVEL: { id: FiltroNivel; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'leve', label: 'Leve' },
  { id: 'moderado', label: 'Moderado' },
  { id: 'avancado', label: 'Avançado' },
];

const ROTULO_NIVEL: Record<NivelDificuldade, string> = {
  leve: 'Leve',
  moderado: 'Moderado',
  avancado: 'Avançado',
};

export function TelaModulos({
  resumo,
  onIniciarModulo,
  onIniciarExercicioUnico,
}: TelaModulosProps) {
  const [moduloAtivo, setModuloAtivo] = useState<ModuloId>('pares_minimos');
  const [nivel, setNivel] = useState<FiltroNivel>('todos');
  const [categoria, setCategoria] = useState<string>('todas');
  const [busca, setBusca] = useState<string>('');

  const idsConcluidosSet = useMemo(
    () => new Set(resumo.idsConcluidos),
    [resumo.idsConcluidos],
  );

  const infoModulo = MAPA_MODULOS[moduloAtivo];
  const categoriasDisponiveis = useMemo(
    () => obterCategoriasModulo(moduloAtivo),
    [moduloAtivo],
  );

  const listaFiltrada = useMemo(
    () => filtrarExerciciosModulo(moduloAtivo, nivel, categoria, busca),
    [moduloAtivo, nivel, categoria, busca],
  );

  const sessaoPreview = useMemo(
    () =>
      montarSessaoModulo(moduloAtivo, nivel, idsConcluidosSet, {
        categoria,
        busca,
      }),
    [moduloAtivo, nivel, idsConcluidosSet, categoria, busca],
  );

  const selecionarModulo = (id: ModuloId) => {
    setModuloAtivo(id);
    setNivel('todos');
    setCategoria('todas');
    setBusca('');
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-28 md:pb-12 space-y-6">
      <header className="space-y-2">
        <h1 className="text-[26px] sm:text-[32px] font-bold tracking-tight text-[#F8FAFC]">
          Módulos e Catálogo Completo
        </h1>
        <p className="text-[18px] text-[#94A3B8]">
          Filtre por nível, categoria ou palavra para montar um bloco sem repetições.
        </p>
      </header>

      {/* Seletor horizontal de módulos */}
      <div
        role="tablist"
        aria-label="Escolher módulo"
        className="flex flex-wrap gap-2"
      >
        {MODULOS.map((mod) => {
          const ativo = moduloAtivo === mod.id;
          return (
            <button
              key={mod.id}
              type="button"
              role="tab"
              aria-selected={ativo}
              onClick={() => selecionarModulo(mod.id)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                ativo
                  ? 'bg-teal-400/20 border-teal-400/60 text-teal-100 shadow-[0_0_16px_rgba(45,212,191,0.14)]'
                  : 'bg-slate-900/80 border-white/10 text-[#94A3B8] hover:text-[#F8FAFC] hover:border-teal-400/40'
              }`}
            >
              M{mod.numero} · {mod.tituloCurto} ({mod.totalExercicios})
            </button>
          );
        })}
      </div>

      {/* Painel de filtros */}
      <section className="rounded-3xl bg-slate-900/80 backdrop-blur-md border border-white/10 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
              Módulo {infoModulo.numero}
            </p>
            <h2 className="text-[20px] font-bold text-[#F8FAFC]">
              {infoModulo.titulo}
            </h2>
          </div>

          <button
            type="button"
            disabled={sessaoPreview.exercicios.length === 0}
            onClick={() => onIniciarModulo(moduloAtivo, nivel, categoria, busca)}
            className="min-h-[56px] px-6 py-3 rounded-2xl bg-gradient-to-r from-teal-400 to-cyan-400 disabled:opacity-40 text-[#042F2E] font-bold text-[17px] inline-flex items-center justify-center gap-2 transition-all"
          >
            {sessaoPreview.cicloReiniciado ? (
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
            )}
            <span>
              {sessaoPreview.exercicios.length === 0
                ? 'Sem itens neste filtro'
                : sessaoPreview.cicloReiniciado
                  ? `Reiniciar ciclo (${sessaoPreview.exercicios.length})`
                  : `Praticar bloco (${sessaoPreview.exercicios.length} inéditos)`}
              </span>
          </button>
        </div>

        {/* Busca rápida */}
        <div className="relative">
          <Search
            className="w-5 h-5 text-[#94A3B8] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar palavra, frase ou situação..."
            aria-label="Buscar exercícios"
            className="w-full min-h-[48px] pl-12 pr-4 rounded-2xl bg-slate-950/70 border border-white/10 text-[#F8FAFC] placeholder:text-[#94A3B8]/70 text-base focus:border-teal-400/60"
          />
        </div>

        {/* Filtro por nível */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            Nível:
          </span>
          {FILTROS_NIVEL.map((item) => {
            const disponivel =
              item.id === 'todos' || infoModulo.niveis.includes(item.id);
            if (!disponivel) return null;
            const ativo = nivel === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setNivel(item.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-sm font-semibold border transition-colors ${
                  ativo
                    ? 'bg-teal-400/20 border-teal-400 text-teal-100'
                    : 'bg-slate-800/70 border-white/10 text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Filtro por categoria / cenário (módulos grandes ou com categorias) */}
        {categoriasDisponiveis.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mr-1">
              Categoria:
            </span>
            <button
              type="button"
              onClick={() => setCategoria('todas')}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                categoria === 'todas'
                  ? 'bg-cyan-400/20 border-cyan-400 text-cyan-100'
                  : 'bg-slate-800/70 border-white/10 text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              Todas
            </button>
            {categoriasDisponiveis.map((cat) => {
              const ativa = categoria === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoria(cat)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    ativa
                      ? 'bg-cyan-400/20 border-cyan-400 text-cyan-100'
                      : 'bg-slate-800/70 border-white/10 text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        <p className="text-sm text-[#94A3B8]">
          Mostrando <strong className="text-[#F8FAFC]">{listaFiltrada.length}</strong>{' '}
          exercícios ·{' '}
          <strong className="text-teal-300">{sessaoPreview.pendentesAntes}</strong>{' '}
          ainda não praticados neste ciclo.
        </p>
      </section>

      {/* Lista de exercícios filtrados */}
      <section aria-label="Lista de exercícios" className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {listaFiltrada.map((ex) => {
          const concluido = idsConcluidosSet.has(ex.id);
          const cat = obterCategoriaExercicio(ex);
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => onIniciarExercicioUnico(ex)}
              className="text-left rounded-2xl bg-slate-900/80 backdrop-blur-md border border-white/10 hover:border-teal-400/40 p-4 transition-all flex items-start justify-between gap-3"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-800 border border-white/10 px-2.5 py-0.5 text-xs font-semibold text-[#94A3B8]">
                    {ROTULO_NIVEL[ex.nivel]}
                  </span>
                  {cat !== 'Geral' && (
                    <span className="rounded-full bg-teal-500/10 border border-teal-400/20 px-2.5 py-0.5 text-xs font-medium text-teal-300 truncate max-w-[180px]">
                      {cat}
                    </span>
                  )}
                </div>

                <h3 className="text-[17px] font-bold text-[#F8FAFC] leading-snug">
                  {ex.titulo}
                </h3>

                <p className="text-sm text-[#94A3B8] line-clamp-1">
                  {ex.modulo === 'pares_minimos'
                    ? `${ex.palavraA.texto} × ${ex.palavraB.texto}`
                    : ex.textoVisual}
                </p>
              </div>

              <div className="shrink-0 mt-1">
                {concluido ? (
                  <span
                    title="Concluído neste ciclo"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-[#10B981]"
                  >
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  </span>
                ) : (
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-800 border border-white/10 text-teal-300">
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}
