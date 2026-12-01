---
trigger: always_on
---

# Regras Obrigatórias — App de Fonoaudiologia (PT-BR)

## 1. Proibições Absolutas (Nunca violar)
- PROIBIDO usar `window.speechSynthesis` ou qualquer voz robótica do navegador. Todo áudio de exercício e diálogo DEVE tocar arquivos `.mp3` reais via HTML5 Audio (`public/media/audio/`).
- PROIBIDO usar emojis, ícones genéricos ou SVGs desenhados à mão para representar objetos, palavras ou cenas dos exercícios. Toda imagem de exercício DEVE ser uma fotografia real armazenada em `public/media/img/` (preferencialmente `.webp` otimizado).
- PROIBIDO criar interfaces com cara de planilha/dashboard poluído, pop-ups agressivos ou feedbacks punitivos ("ERROU!", som de buzina, vermelho forte).
- PROIBIDO misturar conteúdo dos exercícios dentro dos componentes React. Todo exercício e diálogo deve vir exclusivamente de arquivos JSON em `src/data/` e `src/data/packs/`.
- PROIBIDO incluir exercícios de deglutição/engolir (foco exclusivo em treino motor da fala, voz, fôlego, articulação, ritmo e prosódia).

## 2. Identidade Visual Dark Neuro-Tech Clínico e Acessibilidade
- Idioma: 100% Português do Brasil natural e acolhedor.
- Tema oficial **Dark Neuro-Tech Clínico**:
  - Fundo principal: `#060A13` (azul-obsidiana profundo) com brilho radial muito sutil em `#0F766E` (opacidade `<= 12%`) e `#0EA5E9` (opacidade `<= 8%`).
  - Superfícies/Cards: `#0F172A` / `bg-slate-900/80` com `backdrop-blur-md`, borda translúcida `border-white/10` (hover `border-teal-400/40`), cantos `rounded-2xl` / `rounded-3xl`.
  - Ação primária: gradiente limpo `from-teal-400 to-cyan-400` com texto escuro `#042F2E` (ou `#0F766E` com texto `#F8FAFC`).
  - Ação secundária suave: `bg-teal-950/60` com borda `border-teal-400/25` e texto `#5EEAD4` / `#99F6E4`.
  - Texto principal: `#F8FAFC` | Texto secundário: `#94A3B8` (contraste AA/AAA garantido).
  - Zona vocal firme: `#10B981` | Pausas respiratórias: `#F59E0B`.
- Tipografia limpa (`Plus Jakarta Sans` e `Inter`):
  - Palavra/frase-alvo em destaque grande (`28px` a `36px`, semibold).
  - Instruções com no mínimo `18px` e bom espaçamento entre linhas.
- Alvos de toque grandes: todos os botões principais devem ter altura mínima de `56px`, pensados primeiro para celular (mobile-first).
- Modo Foco na tela de exercício: esconder menus laterais, barras de navegação de abas e estatísticas durante a prática. Mostrar apenas 1 tarefa por tela com bastante espaço de respiro.

## 3. Padrão Técnico
- Stack: React + TypeScript + Vite + Tailwind CSS.
- Arquitetura modular de dados: `src/data/index.ts` carrega os JSONs base e mescla automaticamente `src/data/packs/*.json` com deduplicação.
- Persistência local offline via IndexedDB (`idb`) para salvar histórico de sessões, `completedExerciseIds`, recordes vocais e recordes dos jogos.
- Motor central de voz (`src/hooks/useVoiceEngine.ts`): `getUserMedia` com `autoGainControl: false`, anti-eco automático durante reprodução de `.mp3`, limpeza completa de hardware (`cancelAnimationFrame`, `track.stop()`, `audioContext.close()`), detecção segura de `MediaRecorder.isTypeSupported`, e estimativa de pitch estabilizada (`75 Hz – 420 Hz`) com calibração de ruído ambiente.
