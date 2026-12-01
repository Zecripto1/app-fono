import { useCallback, useEffect, useRef, useState } from 'react';
import { NavBar, type AbaPrincipal } from './components/NavBar';
import { TelaConclusao } from './components/TelaConclusao';
import { TelaEvolucao } from './components/TelaEvolucao';
import { TelaInicial } from './components/TelaInicial';
import { TelaJogos } from './components/TelaJogos';
import { TelaModulos } from './components/TelaModulos';
import { TelaPratica } from './components/TelaPratica';
import { JogoCurvaVoz } from './components/jogos/JogoCurvaVoz';
import { JogoDialogoReal } from './components/jogos/JogoDialogoReal';
import { JogoEscadaDdk } from './components/jogos/JogoEscadaDdk';
import { JogoFarolFolego } from './components/jogos/JogoFarolFolego';
import { JogoPulsoRitmico } from './components/jogos/JogoPulsoRitmico';
import { JogoRadarSons } from './components/jogos/JogoRadarSons';
import { JogoTrilhaSilabas } from './components/jogos/JogoTrilhaSilabas';
import { JogoVooVoz } from './components/jogos/JogoVooVoz';
import {
  MAPA_MODULOS,
  montarSessaoModulo,
  montarTreinoGuiado,
} from './data/catalog';
import {
  obterResumoEvolucao,
  reiniciarCicloModulos,
  salvarSessao,
} from './db/progressoDb';
import type {
  Exercicio,
  FiltroNivel,
  FocoTreinoDiario,
  JogoId,
  ModuloId,
  ResumoEvolucao,
} from './types/exercicio';

type ModoTela = AbaPrincipal | 'pratica' | 'conclusao';

interface SessaoConfig {
  tipo: ModuloId | 'treino_guiado';
  foco?: FocoTreinoDiario;
  nivel?: FiltroNivel;
  categoria?: string;
  busca?: string;
  titulo: string;
}

const RESUMO_INICIAL: ResumoEvolucao = {
  sessoesHoje: 0,
  exerciciosHoje: 0,
  totalSessoes: 0,
  totalConcluidosUnicos: 0,
  diasSemanaAtivos: [false, false, false, false, false, false, false],
  recordeSustentacaoSegundos: 0,
  recordeExercicioTitulo: null,
  concluidosPorModulo: {
    voz_folego: 0,
    coordenacao_ddk: 0,
    pares_minimos: 0,
    be_clear_frases: 0,
    textos_guiados: 0,
    entonacao: 0,
    fala_espontanea: 0,
  },
  idsConcluidos: [],
  sessoesRecentes: [],
  recordesJogos: {},
};

const ROTULOS_FOCO: Record<FocoTreinoDiario, string> = {
  equilibrado: 'Sessão Clínica do Dia · Be Clear',
  fala_clara: 'Treino Guiado · Fala Clara',
  folego: 'Treino Guiado · Fôlego',
};

export function App() {
  const [aba, setAba] = useState<AbaPrincipal>('inicio');
  const [modo, setModo] = useState<ModoTela>('inicio');
  const [jogoAtivo, setJogoAtivo] = useState<JogoId | null>(null);
  const [avisoCiclo, setAvisoCiclo] = useState<string | null>(null);

  const [filaExercicios, setFilaExercicios] = useState<Exercicio[]>([]);
  const [indiceAtual, setIndiceAtual] = useState(0);
  const [sessaoConfig, setSessaoConfig] = useState<SessaoConfig>({
    tipo: 'treino_guiado',
    foco: 'equilibrado',
    titulo: ROTULOS_FOCO.equilibrado,
  });
  const [ultimaSessaoId, setUltimaSessaoId] = useState<number | null>(null);
  const [ultimaDuracaoSegundos, setUltimaDuracaoSegundos] = useState(0);

  const [resumo, setResumo] = useState<ResumoEvolucao>(RESUMO_INICIAL);
  const [carregandoResumo, setCarregandoResumo] = useState(true);
  const inicioSessaoRef = useRef<number>(0);

  const carregarResumo = useCallback(async () => {
    const dados = await obterResumoEvolucao();
    setResumo(dados);
    setCarregandoResumo(false);
  }, []);

  useEffect(() => {
    let ativo = true;
    obterResumoEvolucao().then((dados) => {
      if (!ativo) return;
      setResumo(dados);
      setCarregandoResumo(false);
    });
    return () => {
      ativo = false;
    };
  }, []);

  const navegarAba = (novaAba: AbaPrincipal) => {
    setJogoAtivo(null);
    setAba(novaAba);
    setModo(novaAba);
  };

  const iniciarSessaoComFila = (exercicios: Exercicio[], config: SessaoConfig) => {
    if (exercicios.length === 0) return;
    inicioSessaoRef.current = Date.now();
    setSessaoConfig(config);
    setFilaExercicios(exercicios);
    setIndiceAtual(0);
    setUltimaSessaoId(null);
    setModo('pratica');
  };

  const iniciarTreinoGuiado = async (foco: FocoTreinoDiario) => {
    const idsSet = new Set(resumo.idsConcluidos);
    const { exercicios, modulosReiniciados } = montarTreinoGuiado(foco, idsSet);
    if (modulosReiniciados.length > 0) {
      await reiniciarCicloModulos(modulosReiniciados);
      await carregarResumo();
      setAvisoCiclo(
        'Você alcançou 100% de um ou mais módulos do treino! Reiniciamos um novo ciclo de revisão.',
      );
    } else {
      setAvisoCiclo(null);
    }
    iniciarSessaoComFila(exercicios, {
      tipo: 'treino_guiado',
      foco,
      titulo: ROTULOS_FOCO[foco],
    });
  };

  const iniciarModulo = async (
    moduloId: ModuloId,
    nivel: FiltroNivel,
    categoria = 'todas',
    busca = '',
  ) => {
    const idsSet = new Set(resumo.idsConcluidos);
    const { exercicios, cicloReiniciado } = montarSessaoModulo(
      moduloId,
      nivel,
      idsSet,
      { categoria, busca },
    );
    if (exercicios.length === 0) return;

    if (cicloReiniciado) {
      await reiniciarCicloModulos([moduloId]);
      await carregarResumo();
      setAvisoCiclo(
        `Parabéns! Você concluiu 100% de "${MAPA_MODULOS[moduloId].titulo}". Iniciando um novo ciclo.`,
      );
    } else {
      setAvisoCiclo(null);
    }

    const modInfo = MAPA_MODULOS[moduloId];
    iniciarSessaoComFila(exercicios, {
      tipo: moduloId,
      nivel,
      categoria,
      busca,
      titulo: `Módulo ${modInfo.numero} · ${modInfo.tituloCurto}`,
    });
  };

  const iniciarExercicioUnico = (exercicio: Exercicio) => {
    const modInfo = MAPA_MODULOS[exercicio.modulo];
    iniciarSessaoComFila([exercicio], {
      tipo: exercicio.modulo,
      titulo: `Módulo ${modInfo.numero} · ${exercicio.titulo}`,
    });
  };

  const refazerUltimaSessao = () => {
    if (sessaoConfig.tipo === 'treino_guiado') {
      void iniciarTreinoGuiado(sessaoConfig.foco ?? 'equilibrado');
    } else {
      void iniciarModulo(
        sessaoConfig.tipo,
        sessaoConfig.nivel ?? 'todos',
        sessaoConfig.categoria ?? 'todas',
        sessaoConfig.busca ?? '',
      );
    }
  };

  const avancarExercicio = async () => {
    const proximo = indiceAtual + 1;
    if (proximo < filaExercicios.length) {
      setIndiceAtual(proximo);
      return;
    }

    const duracaoSegundos = Math.max(
      1,
      Math.round((Date.now() - inicioSessaoRef.current) / 1000),
    );
    const sessaoId = await salvarSessao(
      {
        modulo: sessaoConfig.tipo,
        foco: sessaoConfig.foco,
        tituloSessao: sessaoConfig.titulo,
        totalExercicios: filaExercicios.length,
        concluidos: filaExercicios.length,
        duracaoSegundos,
        exerciciosIds: filaExercicios.map((e) => e.id),
      },
      filaExercicios,
    );
    setUltimaSessaoId(sessaoId);
    setUltimaDuracaoSegundos(duracaoSegundos);
    await carregarResumo();
    setModo('conclusao');
  };

  // Modo Foco: Prática de exercícios
  if (modo === 'pratica' && filaExercicios[indiceAtual]) {
    const exercicioAtual = filaExercicios[indiceAtual];
    return (
      <TelaPratica
        key={exercicioAtual.id}
        exercicio={exercicioAtual}
        indiceAtual={indiceAtual}
        totalExercicios={filaExercicios.length}
        recordeVocalInicial={resumo.recordeSustentacaoSegundos}
        onRecordeAtualizado={carregarResumo}
        onFechar={() => setModo(aba)}
        onAvancar={avancarExercicio}
      />
    );
  }

  if (modo === 'conclusao') {
    return (
      <TelaConclusao
        sessaoId={ultimaSessaoId}
        tituloSessao={sessaoConfig.titulo}
        totalPraticados={filaExercicios.length}
        duracaoSegundos={ultimaDuracaoSegundos}
        resumo={resumo}
        onSensacaoSalva={carregarResumo}
        onVoltarInicio={() => navegarAba('inicio')}
        onRefazer={refazerUltimaSessao}
      />
    );
  }

  // Modo Foco: Jogos Terapêuticos ativos
  if (aba === 'jogos' && jogoAtivo !== null) {
    const sairJogo = () => {
      setJogoAtivo(null);
      void carregarResumo();
    };
    const rec = resumo.recordesJogos[jogoAtivo];

    if (jogoAtivo === 'voo_da_voz') {
      return (
        <JogoVooVoz
          recorde={rec}
          onRecordeSalvo={carregarResumo}
          onSair={sairJogo}
        />
      );
    }
    if (jogoAtivo === 'pulso_ritmico') {
      return (
        <JogoPulsoRitmico
          recorde={rec}
          onRecordeSalvo={carregarResumo}
          onSair={sairJogo}
        />
      );
    }
    if (jogoAtivo === 'radar_de_sons') {
      return (
        <JogoRadarSons
          recorde={rec}
          onRecordeSalvo={carregarResumo}
          onSair={sairJogo}
        />
      );
    }
    if (jogoAtivo === 'escada_ddk') {
      return (
        <JogoEscadaDdk
          recorde={rec}
          onRecordeSalvo={carregarResumo}
          onSair={sairJogo}
        />
      );
    }
    if (jogoAtivo === 'curva_da_voz') {
      return (
        <JogoCurvaVoz
          recorde={rec}
          onRecordeSalvo={carregarResumo}
          onSair={sairJogo}
        />
      );
    }
    if (jogoAtivo === 'trilha_silabas') {
      return (
        <JogoTrilhaSilabas
          recorde={rec}
          onRecordeSalvo={carregarResumo}
          onSair={sairJogo}
        />
      );
    }
    if (jogoAtivo === 'dialogo_real') {
      return (
        <JogoDialogoReal
          recorde={rec}
          onRecordeSalvo={carregarResumo}
          onSair={sairJogo}
        />
      );
    }
    return (
      <JogoFarolFolego
        recorde={rec}
        onRecordeSalvo={carregarResumo}
        onSair={sairJogo}
      />
    );
  }

  return (
    <div className="min-h-dvh text-[#F8FAFC] flex flex-col">
      <NavBar abaAtiva={aba} onSelecionarAba={navegarAba} />

      <main className="flex-1">
        {aba === 'inicio' && (
          <TelaInicial
            resumo={resumo}
            carregandoResumo={carregandoResumo}
            avisoCiclo={avisoCiclo}
            onFecharAvisoCiclo={() => setAvisoCiclo(null)}
            onIniciarTreinoGuiado={iniciarTreinoGuiado}
            onIniciarModulo={iniciarModulo}
            onAbrirJogos={() => navegarAba('jogos')}
            onAbrirModulos={() => navegarAba('modulos')}
          />
        )}

        {aba === 'modulos' && (
          <TelaModulos
            resumo={resumo}
            onIniciarModulo={iniciarModulo}
            onIniciarExercicioUnico={iniciarExercicioUnico}
          />
        )}

        {aba === 'jogos' && (
          <TelaJogos resumo={resumo} onAbrirJogo={setJogoAtivo} />
        )}

        {aba === 'evolucao' && <TelaEvolucao resumo={resumo} />}
      </main>
    </div>
  );
}

export default App;
