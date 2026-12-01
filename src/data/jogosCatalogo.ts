import type { DialogoSituacao, PalavraLongaItem } from '../types/exercicio';

export const DIALOGOS_JOGO_BASE: DialogoSituacao[] = [
  {
    "id": "dlg-01",
    "cenario": "Padaria",
    "titulo": "Pão francês e café",
    "nivel": "leve",
    "papelInterlocutor": "Atendente da padaria",
    "turnos": [
      {
        "interlocutor": "Bom dia! O que o senhor gostaria hoje?",
        "audioInterlocutor": "/media/audio/dlg-01_t1_678022.mp3",
        "respostaBlocos": [
          "Bom dia.",
          "Eu quero seis pães franceses,",
          "por favor."
        ],
        "dica": "Respire leve após o cumprimento e marque bem o plural de franceses."
      },
      {
        "interlocutor": "Mais alguma coisa? Temos café coado na hora.",
        "audioInterlocutor": "/media/audio/dlg-01_t2_93ef09.mp3",
        "respostaBlocos": [
          "Sim, quero um café com leite",
          "bem quentinho."
        ],
        "dica": "Separe o pedido da temperatura para manter o fôlego firme."
      },
      {
        "interlocutor": "Certo, deu doze reais. Vai pagar no cartão ou dinheiro?",
        "audioInterlocutor": "/media/audio/dlg-01_t3_39a1a4.mp3",
        "respostaBlocos": [
          "Vou pagar no cartão",
          "de débito, obrigado."
        ],
        "dica": "Articule cada sílaba de débito e agradeça com calma."
      }
    ]
  },
  {
    "id": "dlg-02",
    "cenario": "Padaria",
    "titulo": "Fatiar o queijo",
    "nivel": "leve",
    "papelInterlocutor": "Balconista",
    "turnos": [
      {
        "interlocutor": "Olá, posso ajudar nos frios?",
        "audioInterlocutor": "/media/audio/dlg-02_t1_2935c3.mp3",
        "respostaBlocos": [
          "Olá.",
          "Quero duzentos gramas",
          "de queijo minas."
        ],
        "dica": "Dê pausa curta depois de gramas para não apressar o final."
      },
      {
        "interlocutor": "Prefere em fatias finas ou mais grossas?",
        "audioInterlocutor": "/media/audio/dlg-02_t2_edecb3.mp3",
        "respostaBlocos": [
          "Em fatias finas,",
          "por favor."
        ],
        "dica": "Toque os dentes no lábio inferior no som do F de fatias e finas."
      },
      {
        "interlocutor": "Prontinho, mais alguma coisa daqui?",
        "audioInterlocutor": "/media/audio/dlg-02_t3_3f167b.mp3",
        "respostaBlocos": [
          "Só isso mesmo,",
          "muito obrigado."
        ],
        "dica": "Sustente a voz firme até a última vogal de obrigado."
      }
    ]
  },
  {
    "id": "dlg-03",
    "cenario": "Padaria",
    "titulo": "Encomenda de bolo",
    "nivel": "moderado",
    "papelInterlocutor": "Confeiteira",
    "turnos": [
      {
        "interlocutor": "Boa tarde! Gostaria de encomendar um bolo?",
        "audioInterlocutor": "/media/audio/dlg-03_t1_c6d3f0.mp3",
        "respostaBlocos": [
          "Boa tarde.",
          "Quero encomendar um bolo",
          "para sábado."
        ],
        "dica": "Marque o R de tarde e respire antes de dizer o dia."
      },
      {
        "interlocutor": "Qual sabor você prefere: laranja ou fubá cremoso?",
        "audioInterlocutor": "/media/audio/dlg-03_t2_303b97.mp3",
        "respostaBlocos": [
          "Prefiro o de fubá cremoso,",
          "sem cobertura."
        ],
        "dica": "Articule o CR de cremoso sem pular o som do R."
      },
      {
        "interlocutor": "Combinado! Qual horário vem retirar no sábado?",
        "audioInterlocutor": "/media/audio/dlg-03_t3_5e9b64.mp3",
        "respostaBlocos": [
          "Venho buscar",
          "às dez horas da manhã."
        ],
        "dica": "Enfatize o horário dez horas com voz clara."
      }
    ]
  },
  {
    "id": "dlg-04",
    "cenario": "Mercado",
    "titulo": "Procurando um corredor",
    "nivel": "leve",
    "papelInterlocutor": "Repositor do mercado",
    "turnos": [
      {
        "interlocutor": "Pois não, está procurando algum produto?",
        "audioInterlocutor": "/media/audio/dlg-04_t1_98d268.mp3",
        "respostaBlocos": [
          "Sim, por favor.",
          "Onde fica o corredor",
          "do café?"
        ],
        "dica": "Suba a entonação no final da pergunta em café."
      },
      {
        "interlocutor": "Fica no corredor quatro, bem ao lado dos biscoitos.",
        "audioInterlocutor": "/media/audio/dlg-04_t2_ea2930.mp3",
        "respostaBlocos": [
          "Corredor quatro,",
          "entendi perfeitamente."
        ],
        "dica": "Fale quatro com clareza nos encontros QU e TR."
      },
      {
        "interlocutor": "Se precisar de ajuda para alcançar algo, é só chamar.",
        "audioInterlocutor": "/media/audio/dlg-04_t3_3a615d.mp3",
        "respostaBlocos": [
          "Pode deixar,",
          "muito obrigado pela atenção."
        ],
        "dica": "Mantenha o fôlego até o final de atenção."
      }
    ]
  },
  {
    "id": "dlg-05",
    "cenario": "Mercado",
    "titulo": "Passando no caixa",
    "nivel": "leve",
    "papelInterlocutor": "Operadora de caixa",
    "turnos": [
      {
        "interlocutor": "Olá! O senhor tem CPF na nota hoje?",
        "audioInterlocutor": "/media/audio/dlg-05_t1_5acc33.mp3",
        "respostaBlocos": [
          "Hoje não precisa,",
          "obrigado."
        ],
        "dica": "Respire antes de responder e pronuncie bem o PR de precisa."
      },
      {
        "interlocutor": "Gostaria de sacola para levar as compras?",
        "audioInterlocutor": "/media/audio/dlg-05_t2_cb2682.mp3",
        "respostaBlocos": [
          "Não precisa,",
          "eu trouxe a minha bolsa."
        ],
        "dica": "Feche bem os lábios em minha e bolsa."
      },
      {
        "interlocutor": "Deu quarenta e cinco reais. Pode aproximar o cartão.",
        "audioInterlocutor": "/media/audio/dlg-05_t3_41f95f.mp3",
        "respostaBlocos": [
          "Pronto, já aproximei.",
          "Bom trabalho para você."
        ],
        "dica": "Separe as duas frases com uma pausa tranquila."
      }
    ]
  },
  {
    "id": "dlg-06",
    "cenario": "Mercado",
    "titulo": "Escolhendo frutas no hortifrúti",
    "nivel": "moderado",
    "papelInterlocutor": "Atendente do hortifrúti",
    "turnos": [
      {
        "interlocutor": "Bom dia! Posso escolher algumas frutas para você?",
        "audioInterlocutor": "/media/audio/dlg-06_t1_aab898.mp3",
        "respostaBlocos": [
          "Bom dia.",
          "Quero bananas maduras",
          "e duas maçãs."
        ],
        "dica": "Articule cada sílaba de bananas maduras sem pressa."
      },
      {
        "interlocutor": "Essas bananas são para comer hoje ou para a semana?",
        "audioInterlocutor": "/media/audio/dlg-06_t2_e50da8.mp3",
        "respostaBlocos": [
          "Para comer",
          "ao longo da semana."
        ],
        "dica": "Sustente a voz firme na segunda parte da frase."
      },
      {
        "interlocutor": "Já deixei pesado com a etiqueta. Boa feira!",
        "audioInterlocutor": "/media/audio/dlg-06_t3_026878.mp3",
        "respostaBlocos": [
          "Obrigado,",
          "tenha um ótimo dia."
        ],
        "dica": "Sorria levemente ao agradecer para projetar a voz."
      }
    ]
  },
  {
    "id": "dlg-07",
    "cenario": "Farmácia",
    "titulo": "Comprando receita médica",
    "nivel": "moderado",
    "papelInterlocutor": "Farmacêutica",
    "turnos": [
      {
        "interlocutor": "Boa tarde! Trouxe receita ou procura algum item?",
        "audioInterlocutor": "/media/audio/dlg-07_t1_062454.mp3",
        "respostaBlocos": [
          "Boa tarde.",
          "Trouxe esta receita",
          "do meu médico."
        ],
        "dica": "Separe em três blocos curtos para pronunciar receita com nitidez."
      },
      {
        "interlocutor": "Temos o original e o genérico. Qual prefere levar?",
        "audioInterlocutor": "/media/audio/dlg-07_t2_3f0739.mp3",
        "respostaBlocos": [
          "Pode ser o genérico,",
          "se tiver o mesmo efeito."
        ],
        "dica": "Pronuncie bem o G de genérico e respire na vírgula."
      },
      {
        "interlocutor": "É exatamente a mesma fórmula. Vou embalar para você.",
        "audioInterlocutor": "/media/audio/dlg-07_t3_d250ff.mp3",
        "respostaBlocos": [
          "Muito obrigado",
          "pela explicação clara."
        ],
        "dica": "Marque o CL de clara no final."
      }
    ]
  },
  {
    "id": "dlg-08",
    "cenario": "Farmácia",
    "titulo": "Dúvida sobre horário",
    "nivel": "moderado",
    "papelInterlocutor": "Farmacêutico",
    "turnos": [
      {
        "interlocutor": "Olá, ficou com alguma dúvida sobre a caixa?",
        "audioInterlocutor": "/media/audio/dlg-08_t1_58b181.mp3",
        "respostaBlocos": [
          "Sim.",
          "Este item é antes",
          "ou depois do almoço?"
        ],
        "dica": "Suba o tom no final para marcar bem a pergunta."
      },
      {
        "interlocutor": "Tome sempre depois do almoço, com um copo de água.",
        "audioInterlocutor": "/media/audio/dlg-08_t2_dd4dbb.mp3",
        "respostaBlocos": [
          "Depois do almoço,",
          "vou anotar aqui."
        ],
        "dica": "Confirme com voz firme para treinar segurança na fala."
      },
      {
        "interlocutor": "Perfeito! Se precisar de mais alguma orientação, retorne aqui.",
        "audioInterlocutor": "/media/audio/dlg-08_t3_c5d49a.mp3",
        "respostaBlocos": [
          "Combinado,",
          "até a próxima."
        ],
        "dica": "Articule o PR de próxima com precisão."
      }
    ]
  },
  {
    "id": "dlg-09",
    "cenario": "Farmácia",
    "titulo": "Pedindo termômetro e curativo",
    "nivel": "leve",
    "papelInterlocutor": "Atendente",
    "turnos": [
      {
        "interlocutor": "Bom dia! Em que posso ajudar?",
        "audioInterlocutor": "/media/audio/dlg-09_t1_a5a047.mp3",
        "respostaBlocos": [
          "Bom dia.",
          "Preciso de um termômetro",
          "digital."
        ],
        "dica": "Respire antes da palavra longa termômetro e divida em sílabas claras."
      },
      {
        "interlocutor": "Claro! Precisa de mais algum item de cuidado?",
        "audioInterlocutor": "/media/audio/dlg-09_t2_37f1a3.mp3",
        "respostaBlocos": [
          "Quero também",
          "uma caixa de curativos."
        ],
        "dica": "Sustente a energia até o S final de curativos."
      },
      {
        "interlocutor": "Tudo certo, já está separado no caixa.",
        "audioInterlocutor": "/media/audio/dlg-09_t3_1f0c7f.mp3",
        "respostaBlocos": [
          "Perfeito,",
          "estou indo pagar agora."
        ],
        "dica": "Mantenha ritmo calmo e constante."
      }
    ]
  },
  {
    "id": "dlg-10",
    "cenario": "Consulta",
    "titulo": "Check-in na recepção",
    "nivel": "leve",
    "papelInterlocutor": "Recepcionista da clínica",
    "turnos": [
      {
        "interlocutor": "Bom dia! Qual é o seu nome completo, por favor?",
        "audioInterlocutor": "/media/audio/dlg-10_t1_f8439a.mp3",
        "respostaBlocos": [
          "Bom dia.",
          "Meu nome é",
          "João da Silva."
        ],
        "dica": "Dê pausa antes do seu nome para pronunciar cada sílaba bem aberta."
      },
      {
        "interlocutor": "Sua consulta com a doutora é às dez horas. Trouxe o documento?",
        "audioInterlocutor": "/media/audio/dlg-10_t2_2a698c.mp3",
        "respostaBlocos": [
          "Sim, está aqui",
          "na minha mão."
        ],
        "dica": "Fale com volume confortável olhando para a frente."
      },
      {
        "interlocutor": "Ótimo, pode aguardar na sala azul que logo chamamos.",
        "audioInterlocutor": "/media/audio/dlg-10_t3_1b59b0.mp3",
        "respostaBlocos": [
          "Muito obrigado,",
          "vou aguardar lá."
        ],
        "dica": "Conclua com voz firme no lá."
      }
    ]
  },
  {
    "id": "dlg-11",
    "cenario": "Consulta",
    "titulo": "Conversando com a fonoaudióloga",
    "nivel": "moderado",
    "papelInterlocutor": "Fonoaudióloga",
    "turnos": [
      {
        "interlocutor": "Como você sentiu sua voz durante esta semana?",
        "audioInterlocutor": "/media/audio/dlg-11_t1_2c4319.mp3",
        "respostaBlocos": [
          "Senti minha voz mais firme,",
          "principalmente de manhã."
        ],
        "dica": "Respire na vírgula antes da palavra principalmente."
      },
      {
        "interlocutor": "Que ótimo! Qual exercício você gostou mais de fazer?",
        "audioInterlocutor": "/media/audio/dlg-11_t2_8a8a73.mp3",
        "respostaBlocos": [
          "Gostei bastante",
          "dos exercícios de ritmo",
          "e pausas."
        ],
        "dica": "Use os blocos curtos para manter cada palavra bem separada."
      },
      {
        "interlocutor": "Vamos manter essa rotina leve por mais quinze dias.",
        "audioInterlocutor": "/media/audio/dlg-11_t3_22f1d5.mp3",
        "respostaBlocos": [
          "Combinado,",
          "vou continuar treinando todo dia."
        ],
        "dica": "Articule bem o TR de treinando."
      }
    ]
  },
  {
    "id": "dlg-12",
    "cenario": "Consulta",
    "titulo": "Remarcando o retorno",
    "nivel": "avancado",
    "papelInterlocutor": "Secretária da clínica",
    "turnos": [
      {
        "interlocutor": "Vamos agendar o seu retorno para a próxima quinta-feira?",
        "audioInterlocutor": "/media/audio/dlg-12_t1_6b03d8.mp3",
        "respostaBlocos": [
          "Na quinta-feira",
          "eu tenho outro compromisso",
          "de manhã."
        ],
        "dica": "Faça duas pausas curtas para explicar com total clareza."
      },
      {
        "interlocutor": "Sem problema! Que tal na sexta-feira às quinze horas?",
        "audioInterlocutor": "/media/audio/dlg-12_t2_d329e8.mp3",
        "respostaBlocos": [
          "Na sexta-feira às quinze horas",
          "fica excelente para mim."
        ],
        "dica": "Destaque a palavra excelente com boa abertura de boca."
      },
      {
        "interlocutor": "Agendado! Vou enviar a confirmação por mensagem.",
        "audioInterlocutor": "/media/audio/dlg-12_t3_b91504.mp3",
        "respostaBlocos": [
          "Obrigado pela gentileza,",
          "até sexta."
        ],
        "dica": "Respire antes da despedida curta."
      }
    ]
  },
  {
    "id": "dlg-13",
    "cenario": "Telefone",
    "titulo": "Atendendo uma ligação",
    "nivel": "leve",
    "papelInterlocutor": "Amigo ligando",
    "turnos": [
      {
        "interlocutor": "Alô! Tudo bem por aí? Faz tempo que não nos falamos.",
        "audioInterlocutor": "/media/audio/dlg-13_t1_4dfe97.mp3",
        "respostaBlocos": [
          "Alô, tudo ótimo!",
          "Que bom ouvir",
          "a sua voz."
        ],
        "dica": "Ao telefone, projete a voz um pouco mais firme desde a primeira palavra."
      },
      {
        "interlocutor": "Você está livre neste domingo para um café à tarde?",
        "audioInterlocutor": "/media/audio/dlg-13_t2_25bf49.mp3",
        "respostaBlocos": [
          "Estou livre sim.",
          "Pode passar aqui",
          "às quatro horas."
        ],
        "dica": "Dê pausa clara antes do horário."
      },
      {
        "interlocutor": "Combinado! Domingo às quatro eu chego aí.",
        "audioInterlocutor": "/media/audio/dlg-13_t3_02d21c.mp3",
        "respostaBlocos": [
          "Combinado,",
          "estou te esperando."
        ],
        "dica": "Articule o S e o P de esperando."
      }
    ]
  },
  {
    "id": "dlg-14",
    "cenario": "Telefone",
    "titulo": "Confirmando endereço de entrega",
    "nivel": "avancado",
    "papelInterlocutor": "Entregador",
    "turnos": [
      {
        "interlocutor": "Alô, estou aqui na portaria com uma encomenda. Confirma o bloco?",
        "audioInterlocutor": "/media/audio/dlg-14_t1_5facd2.mp3",
        "respostaBlocos": [
          "Sim, é bloco dois,",
          "apartamento trinta e quatro."
        ],
        "dica": "Fale os números bem devagar para evitar trocas pelo telefone."
      },
      {
        "interlocutor": "Certo, bloco dois, trinta e quatro. Posso deixar na portaria?",
        "audioInterlocutor": "/media/audio/dlg-14_t2_ffb840.mp3",
        "respostaBlocos": [
          "Pode deixar na portaria,",
          "eu desço já para pegar."
        ],
        "dica": "Respire no meio e conclua firme."
      },
      {
        "interlocutor": "Já deixei com o porteiro. Tenha um bom dia!",
        "audioInterlocutor": "/media/audio/dlg-14_t3_06a6ce.mp3",
        "respostaBlocos": [
          "Muito obrigado,",
          "bom trabalho para você."
        ],
        "dica": "Articule o TR de trabalho com calma."
      }
    ]
  },
  {
    "id": "dlg-15",
    "cenario": "Telefone",
    "titulo": "Ligando para pedir informações",
    "nivel": "moderado",
    "papelInterlocutor": "Atendente de atendimento",
    "turnos": [
      {
        "interlocutor": "Central de atendimento, bom dia! Em que posso ajudar?",
        "audioInterlocutor": "/media/audio/dlg-15_t1_1b8e02.mp3",
        "respostaBlocos": [
          "Bom dia.",
          "Quero saber o horário",
          "de funcionamento hoje."
        ],
        "dica": "Mantenha ritmo pausado para a palavra longa funcionamento."
      },
      {
        "interlocutor": "Hoje funcionamos das oito da manhã até as dezoito horas.",
        "audioInterlocutor": "/media/audio/dlg-15_t2_f8e511.mp3",
        "respostaBlocos": [
          "Certo.",
          "E abre também",
          "aos sábados?"
        ],
        "dica": "Suba a entonação no final de sábados."
      },
      {
        "interlocutor": "Aos sábados abrimos das nove ao meio-dia.",
        "audioInterlocutor": "/media/audio/dlg-15_t3_8cf6c4.mp3",
        "respostaBlocos": [
          "Entendi perfeitamente,",
          "muito obrigado."
        ],
        "dica": "Finalize sem abaixar o volume da voz."
      }
    ]
  },
  {
    "id": "dlg-16",
    "cenario": "Família",
    "titulo": "Planejando o almoço de domingo",
    "nivel": "leve",
    "papelInterlocutor": "Familiar",
    "turnos": [
      {
        "interlocutor": "E aí, o que você quer que a gente prepare para o almoço?",
        "audioInterlocutor": "/media/audio/dlg-16_t1_42fb4a.mp3",
        "respostaBlocos": [
          "Eu pensei em fazer",
          "arroz, feijão e frango assado."
        ],
        "dica": "Marque o FR de frango e respire antes da lista."
      },
      {
        "interlocutor": "Boa ideia! Quer que eu traga a sobremesa?",
        "audioInterlocutor": "/media/audio/dlg-16_t2_aeba42.mp3",
        "respostaBlocos": [
          "Sim, traga frutas frescas",
          "ou um pudim."
        ],
        "dica": "Pronuncie o FR de frutas frescas bem devagar."
      },
      {
        "interlocutor": "Fechado! Chego às onze para ajudar na cozinha.",
        "audioInterlocutor": "/media/audio/dlg-16_t3_e5ffac.mp3",
        "respostaBlocos": [
          "Maravilha,",
          "estarei esperando você."
        ],
        "dica": "Fale com alegria e boca aberta nas vogais."
      }
    ]
  },
  {
    "id": "dlg-17",
    "cenario": "Família",
    "titulo": "Pedindo para falar mais devagar",
    "nivel": "moderado",
    "papelInterlocutor": "Neto ou neta",
    "turnos": [
      {
        "interlocutor": "Aí eu fui no parque e encontrei todo mundo da escola lá!",
        "audioInterlocutor": "/media/audio/dlg-17_t1_be7092.mp3",
        "respostaBlocos": [
          "Que legal!",
          "Me conta com calma",
          "quem estava lá?"
        ],
        "dica": "Use a pergunta no final para guiar a conversa."
      },
      {
        "interlocutor": "Estava o Lucas, a Marina e a professora de música.",
        "audioInterlocutor": "/media/audio/dlg-17_t2_c589c2.mp3",
        "respostaBlocos": [
          "Fico muito feliz",
          "de ver você animado."
        ],
        "dica": "Respire leve entre feliz e de ver."
      },
      {
        "interlocutor": "Vamos tirar uma foto juntos agora?",
        "audioInterlocutor": "/media/audio/dlg-17_t3_91824e.mp3",
        "respostaBlocos": [
          "Vamos sim,",
          "senta aqui do meu lado."
        ],
        "dica": "Sorria enquanto articula cada sílaba."
      }
    ]
  },
  {
    "id": "dlg-18",
    "cenario": "Família",
    "titulo": "Combinando um passeio",
    "nivel": "leve",
    "papelInterlocutor": "Esposa ou marido",
    "turnos": [
      {
        "interlocutor": "O dia está tão bonito! Vamos dar uma volta na praça?",
        "audioInterlocutor": "/media/audio/dlg-18_t1_46c6c0.mp3",
        "respostaBlocos": [
          "Vamos sim.",
          "Só vou pegar meu chapéu",
          "e a garrafa de água."
        ],
        "dica": "Divida em três partes para manter o fôlego estável."
      },
      {
        "interlocutor": "Quer ir agora ou prefere esperar o sol baixar um pouco?",
        "audioInterlocutor": "/media/audio/dlg-18_t2_506788.mp3",
        "respostaBlocos": [
          "Prefiro esperar",
          "mais vinte minutos."
        ],
        "dica": "Marque o PR de prefiro e o V de vinte."
      },
      {
        "interlocutor": "Tudo bem, vou deixar os tênis perto da porta.",
        "audioInterlocutor": "/media/audio/dlg-18_t3_a5efa5.mp3",
        "respostaBlocos": [
          "Ótimo,",
          "daqui a pouco a gente sai."
        ],
        "dica": "Mantenha a voz firme até a palavra sai."
      }
    ]
  },
  {
    "id": "dlg-19",
    "cenario": "Restaurante",
    "titulo": "Escolhendo a mesa",
    "nivel": "leve",
    "papelInterlocutor": "Garçom",
    "turnos": [
      {
        "interlocutor": "Boa noite! Mesa para quantas pessoas?",
        "audioInterlocutor": "/media/audio/dlg-19_t1_580b3b.mp3",
        "respostaBlocos": [
          "Boa noite.",
          "Uma mesa para duas pessoas,",
          "por favor."
        ],
        "dica": "Respire após o cumprimento e fale o número com clareza."
      },
      {
        "interlocutor": "Prefere perto da janela ou em um canto mais silencioso?",
        "audioInterlocutor": "/media/audio/dlg-19_t2_727056.mp3",
        "respostaBlocos": [
          "Em um canto mais silencioso,",
          "se for possível."
        ],
        "dica": "Articule o S de silencioso e possível sem pressa."
      },
      {
        "interlocutor": "Claro, venham por aqui. Já trago o cardápio.",
        "audioInterlocutor": "/media/audio/dlg-19_t3_535e27.mp3",
        "respostaBlocos": [
          "Muito obrigado,",
          "essa mesa está ótima."
        ],
        "dica": "Dê ênfase suave na palavra ótima."
      }
    ]
  },
  {
    "id": "dlg-20",
    "cenario": "Restaurante",
    "titulo": "Fazendo o pedido do prato",
    "nivel": "moderado",
    "papelInterlocutor": "Garçonete",
    "turnos": [
      {
        "interlocutor": "Já decidiram o que vão pedir para o almoço?",
        "audioInterlocutor": "/media/audio/dlg-20_t1_fbc488.mp3",
        "respostaBlocos": [
          "Sim.",
          "Eu quero filé de peixe grelhado",
          "com legumes."
        ],
        "dica": "Fale devagar o encontro GR de grelhado."
      },
      {
        "interlocutor": "E para beber, trazemos um suco natural ou água?",
        "audioInterlocutor": "/media/audio/dlg-20_t2_4b1e4c.mp3",
        "respostaBlocos": [
          "Um copo de água sem gás",
          "e um suco de laranja."
        ],
        "dica": "Respire antes de falar o suco."
      },
      {
        "interlocutor": "Excelente escolha! Em quinze minutos fica pronto.",
        "audioInterlocutor": "/media/audio/dlg-20_t3_293e2d.mp3",
        "respostaBlocos": [
          "Sem pressa,",
          "muito obrigado."
        ],
        "dica": "Mantenha os lábios firmes no PR de pressa."
      }
    ]
  },
  {
    "id": "dlg-21",
    "cenario": "Restaurante",
    "titulo": "Pedindo a conta",
    "nivel": "leve",
    "papelInterlocutor": "Garçom",
    "turnos": [
      {
        "interlocutor": "Estava tudo ao seu gosto hoje?",
        "audioInterlocutor": "/media/audio/dlg-21_t1_f6dec7.mp3",
        "respostaBlocos": [
          "Sim, estava tudo",
          "muito saboroso."
        ],
        "dica": "Abra bem a boca nas sílabas de saboroso."
      },
      {
        "interlocutor": "Deseja mais alguma coisa ou posso trazer a conta?",
        "audioInterlocutor": "/media/audio/dlg-21_t2_feddc7.mp3",
        "respostaBlocos": [
          "Pode trazer a conta,",
          "por favor."
        ],
        "dica": "Fale de maneira direta e calma."
      },
      {
        "interlocutor": "Aqui está. A maquininha já está pronta.",
        "audioInterlocutor": "/media/audio/dlg-21_t3_d0f9c2.mp3",
        "respostaBlocos": [
          "Vou pagar no crédito.",
          "Obrigado pelo atendimento."
        ],
        "dica": "Marque bem o CR de crédito."
      }
    ]
  },
  {
    "id": "dlg-22",
    "cenario": "Banco",
    "titulo": "Atendimento no guichê",
    "nivel": "moderado",
    "papelInterlocutor": "Atendente do banco",
    "turnos": [
      {
        "interlocutor": "Bom dia! Qual serviço o senhor precisa realizar hoje?",
        "audioInterlocutor": "/media/audio/dlg-22_t1_3a83c3.mp3",
        "respostaBlocos": [
          "Bom dia.",
          "Preciso atualizar",
          "meu telefone de contato."
        ],
        "dica": "Separe o verbo atualizar do restante da frase."
      },
      {
        "interlocutor": "Claro! Pode me confirmar os quatro últimos dígitos?",
        "audioInterlocutor": "/media/audio/dlg-22_t2_e8cd18.mp3",
        "respostaBlocos": [
          "São os números",
          "quatro, cinco, oito e dois."
        ],
        "dica": "Faça micro-pausas entre os números para máxima clareza."
      },
      {
        "interlocutor": "Atualizado no sistema! Precisa de comprovante impresso?",
        "audioInterlocutor": "/media/audio/dlg-22_t3_770e38.mp3",
        "respostaBlocos": [
          "Sim, por favor,",
          "prefiro o impresso."
        ],
        "dica": "Articule o PR de prefiro e impresso."
      }
    ]
  },
  {
    "id": "dlg-23",
    "cenario": "Banco",
    "titulo": "Dúvida no caixa eletrônico",
    "nivel": "moderado",
    "papelInterlocutor": "Orientador do banco",
    "turnos": [
      {
        "interlocutor": "Olá, precisa de orientação na tela do caixa?",
        "audioInterlocutor": "/media/audio/dlg-23_t1_c373f6.mp3",
        "respostaBlocos": [
          "Sim, por favor.",
          "Quero apenas tirar",
          "um extrato simples."
        ],
        "dica": "Articule bem o TR de extrato."
      },
      {
        "interlocutor": "É só tocar em Consultas e depois em Extrato do mês.",
        "audioInterlocutor": "/media/audio/dlg-23_t2_9201b8.mp3",
        "respostaBlocos": [
          "Ah, encontrei aqui.",
          "Muito obrigado pela ajuda."
        ],
        "dica": "Mantenha a voz estável até a última palavra."
      },
      {
        "interlocutor": "De nada! Lembre de retirar seu cartão ao terminar.",
        "audioInterlocutor": "/media/audio/dlg-23_t3_c161eb.mp3",
        "respostaBlocos": [
          "Pode deixar,",
          "já estou guardando."
        ],
        "dica": "Fale com tranquilidade."
      }
    ]
  },
  {
    "id": "dlg-24",
    "cenario": "Banco",
    "titulo": "Pagando uma conta",
    "nivel": "leve",
    "papelInterlocutor": "Caixa do banco",
    "turnos": [
      {
        "interlocutor": "Boa tarde! Trouxe o boleto para pagamento?",
        "audioInterlocutor": "/media/audio/dlg-24_t1_792714.mp3",
        "respostaBlocos": [
          "Boa tarde.",
          "Sim, é esta conta",
          "de energia."
        ],
        "dica": "Respire após o cumprimento."
      },
      {
        "interlocutor": "Vai pagar em dinheiro ou debitar da conta?",
        "audioInterlocutor": "/media/audio/dlg-24_t2_1826ef.mp3",
        "respostaBlocos": [
          "Vou debitar direto",
          "da minha conta."
        ],
        "dica": "Pronuncie o T e o R de direto com firmeza."
      },
      {
        "interlocutor": "Pagamento confirmado! Aqui está o recibo.",
        "audioInterlocutor": "/media/audio/dlg-24_t3_b734fe.mp3",
        "respostaBlocos": [
          "Recebido,",
          "tenha uma boa tarde."
        ],
        "dica": "Finalize com voz firme e clara."
      }
    ]
  },
  {
    "id": "dlg-25",
    "cenario": "Transporte",
    "titulo": "Confirmando destino no motorista",
    "nivel": "leve",
    "papelInterlocutor": "Motorista de aplicativo",
    "turnos": [
      {
        "interlocutor": "Bom dia! Você é o passageiro para a Rua das Flores?",
        "audioInterlocutor": "/media/audio/dlg-25_t1_5010cc.mp3",
        "respostaBlocos": [
          "Bom dia.",
          "Isso mesmo,",
          "número cento e vinte."
        ],
        "dica": "Dê pausa antes de dizer o número do endereço."
      },
      {
        "interlocutor": "O ar-condicionado está bom ou prefere que eu ajuste?",
        "audioInterlocutor": "/media/audio/dlg-25_t2_245d70.mp3",
        "respostaBlocos": [
          "Está ótimo assim,",
          "muito obrigado."
        ],
        "dica": "Abra a boca no ó de ótimo."
      },
      {
        "interlocutor": "Chegamos ao destino. Cuidado ao abrir a porta.",
        "audioInterlocutor": "/media/audio/dlg-25_t3_91bcc0.mp3",
        "respostaBlocos": [
          "Obrigado pela viagem,",
          "até mais."
        ],
        "dica": "Articule bem todas as vogais de viagem."
      }
    ]
  },
  {
    "id": "dlg-26",
    "cenario": "Transporte",
    "titulo": "Perguntando parada no ônibus",
    "nivel": "moderado",
    "papelInterlocutor": "Cobrador ou motorista",
    "turnos": [
      {
        "interlocutor": "Pois não, para onde o senhor está indo?",
        "audioInterlocutor": "/media/audio/dlg-26_t1_e8596b.mp3",
        "respostaBlocos": [
          "Este ônibus passa",
          "em frente ao hospital?"
        ],
        "dica": "Suba a voz na última palavra para soar como pergunta clara."
      },
      {
        "interlocutor": "Passa sim! O ponto fica logo após a próxima esquina.",
        "audioInterlocutor": "/media/audio/dlg-26_t2_2d63c4.mp3",
        "respostaBlocos": [
          "Pode me avisar",
          "quando estiver chegando?"
        ],
        "dica": "Respire leve entre os dois blocos."
      },
      {
        "interlocutor": "Pode deixar que eu aviso com antecedência.",
        "audioInterlocutor": "/media/audio/dlg-26_t3_868dc9.mp3",
        "respostaBlocos": [
          "Agradeço muito",
          "pela sua gentileza."
        ],
        "dica": "Marque o GR de agradeço."
      }
    ]
  },
  {
    "id": "dlg-27",
    "cenario": "Transporte",
    "titulo": "Pedindo auxílio na estação",
    "nivel": "avancado",
    "papelInterlocutor": "Agente da estação",
    "turnos": [
      {
        "interlocutor": "Olá! Precisa de ajuda para encontrar a plataforma?",
        "audioInterlocutor": "/media/audio/dlg-27_t1_83d945.mp3",
        "respostaBlocos": [
          "Sim, por favor.",
          "Qual é o sentido",
          "para o centro?"
        ],
        "dica": "Fale centro com nitidez no encontro TR."
      },
      {
        "interlocutor": "Desça a rampa à direita e pegue a plataforma dois.",
        "audioInterlocutor": "/media/audio/dlg-27_t2_09c5e5.mp3",
        "respostaBlocos": [
          "Rampa à direita,",
          "plataforma dois. Entendi!"
        ],
        "dica": "Repetir a instrução em blocos ajuda a fixar e treinar a clareza."
      },
      {
        "interlocutor": "O próximo trem chega em três minutos. Boa viagem!",
        "audioInterlocutor": "/media/audio/dlg-27_t3_67b371.mp3",
        "respostaBlocos": [
          "Muito obrigado,",
          "bom serviço para você."
        ],
        "dica": "Sustente a voz firme até a última sílaba."
      }
    ]
  },
  {
    "id": "dlg-28",
    "cenario": "Vizinho",
    "titulo": "Encontro no elevador",
    "nivel": "leve",
    "papelInterlocutor": "Vizinho do prédio",
    "turnos": [
      {
        "interlocutor": "Bom dia, vizinho! Como estão as coisas por aqui?",
        "audioInterlocutor": "/media/audio/dlg-28_t1_c1c5c1.mp3",
        "respostaBlocos": [
          "Bom dia!",
          "Por aqui está tudo bem,",
          "e com você?"
        ],
        "dica": "Eleve o tom na pergunta final e com você?"
      },
      {
        "interlocutor": "Tudo tranquilo também. O tempo esfriou hoje cedo, né?",
        "audioInterlocutor": "/media/audio/dlg-28_t2_6fda36.mp3",
        "respostaBlocos": [
          "Esfriou bastante,",
          "eu até peguei um casaco."
        ],
        "dica": "Articule o FR de esfriou e respire na vírgula."
      },
      {
        "interlocutor": "Fez muito bem! Tenha um excelente dia.",
        "audioInterlocutor": "/media/audio/dlg-28_t3_d5b8ed.mp3",
        "respostaBlocos": [
          "Para você também,",
          "até logo."
        ],
        "dica": "Sorria ao concluir o cumprimento."
      }
    ]
  },
  {
    "id": "dlg-29",
    "cenario": "Vizinho",
    "titulo": "Emprestando uma ferramenta",
    "nivel": "moderado",
    "papelInterlocutor": "Vizinha",
    "turnos": [
      {
        "interlocutor": "Olá! Desculpe incomodar, você teria uma chave de fenda?",
        "audioInterlocutor": "/media/audio/dlg-29_t1_c6621d.mp3",
        "respostaBlocos": [
          "Claro, sem incômodo nenhum.",
          "Vou buscar lá dentro."
        ],
        "dica": "Marque o CL de claro e o TR de dentro."
      },
      {
        "interlocutor": "Muito obrigada! Eu devolvo ainda hoje à tarde.",
        "audioInterlocutor": "/media/audio/dlg-29_t2_5df2ac.mp3",
        "respostaBlocos": [
          "Pode ficar tranquila,",
          "use pelo tempo que precisar."
        ],
        "dica": "Articule o TR de tranquila e o PR de precisar."
      },
      {
        "interlocutor": "Você salvou meu dia! Até mais tarde.",
        "audioInterlocutor": "/media/audio/dlg-29_t3_a2066a.mp3",
        "respostaBlocos": [
          "Precisando,",
          "é só bater na porta."
        ],
        "dica": "Fale com ritmo pausado e voz acolhedora."
      }
    ]
  },
  {
    "id": "dlg-30",
    "cenario": "Vizinho",
    "titulo": "Recado sobre correspondência",
    "nivel": "moderado",
    "papelInterlocutor": "Vizinho da casa ao lado",
    "turnos": [
      {
        "interlocutor": "Boa tarde! Entregaram esta carta sua na minha caixa por engano.",
        "audioInterlocutor": "/media/audio/dlg-30_t1_5f019e.mp3",
        "respostaBlocos": [
          "Boa tarde!",
          "Que gentileza sua",
          "trazer aqui para mim."
        ],
        "dica": "Divida em três blocos para manter clareza nas consoantes."
      },
      {
        "interlocutor": "Imagina, é logo aqui ao lado. Tudo bem com a família?",
        "audioInterlocutor": "/media/audio/dlg-30_t2_de847b.mp3",
        "respostaBlocos": [
          "Todos bem, graças a Deus.",
          "Mande um abraço em casa."
        ],
        "dica": "Articule o BR de abraço com clareza."
      },
      {
        "interlocutor": "Pode deixar que eu mando sim. Boa semana!",
        "audioInterlocutor": "/media/audio/dlg-30_t3_d70f57.mp3",
        "respostaBlocos": [
          "Boa semana para todos,",
          "muito obrigado."
        ],
        "dica": "Sustente a voz até o final de obrigado."
      }
    ]
  }
];

export const PALAVRAS_LONGAS_BASE: PalavraLongaItem[] = [
  {
    "id": "pl-01",
    "palavra": "Cafeteira",
    "silabas": [
      "ca",
      "fe",
      "tei",
      "ra"
    ],
    "nivel": "leve",
    "audio": "/media/audio/pl-01_bf7ebc.mp3",
    "dica": "Marque cada sílaba por igual sem engolir o 'tei' nem o 'ra' final."
  },
  {
    "id": "pl-02",
    "palavra": "Telefone",
    "silabas": [
      "te",
      "le",
      "fo",
      "ne"
    ],
    "nivel": "leve",
    "audio": "/media/audio/pl-02_5e43d5.mp3",
    "dica": "Toque a ponta da língua no T e no L antes de abrir para o F."
  },
  {
    "id": "pl-03",
    "palavra": "Chocolate",
    "silabas": [
      "cho",
      "co",
      "la",
      "te"
    ],
    "nivel": "leve",
    "audio": "/media/audio/pl-03_1c13da.mp3",
    "dica": "Separe bem as quatro sílabas sem acelerar no final."
  },
  {
    "id": "pl-04",
    "palavra": "Abacaxi",
    "silabas": [
      "a",
      "ba",
      "ca",
      "xi"
    ],
    "nivel": "leve",
    "audio": "/media/audio/pl-04_89d3da.mp3",
    "dica": "Comece com o A bem aberto e termine com força no 'xi'."
  },
  {
    "id": "pl-05",
    "palavra": "Elevador",
    "silabas": [
      "e",
      "le",
      "va",
      "dor"
    ],
    "nivel": "moderado",
    "audio": "/media/audio/pl-05_a61c86.mp3",
    "dica": "Pronuncie o R final de 'dor' com firmeza."
  },
  {
    "id": "pl-06",
    "palavra": "Computador",
    "silabas": [
      "com",
      "pu",
      "ta",
      "dor"
    ],
    "nivel": "moderado",
    "audio": "/media/audio/pl-06_77e101.mp3",
    "dica": "Feche os lábios em 'com' e 'pu' antes de soltar 'ta-dor'."
  },
  {
    "id": "pl-07",
    "palavra": "Restaurante",
    "silabas": [
      "res",
      "tau",
      "ran",
      "te"
    ],
    "nivel": "moderado",
    "audio": "/media/audio/pl-07_e4e742.mp3",
    "dica": "Articule o S de 'res' e a sílaba final 'te' sem apagar."
  },
  {
    "id": "pl-08",
    "palavra": "Medicamento",
    "silabas": [
      "me",
      "di",
      "ca",
      "men",
      "to"
    ],
    "nivel": "moderado",
    "audio": "/media/audio/pl-08_16d81f.mp3",
    "dica": "Cinco passos calmos; respire antes para chegar firme no 'to'."
  },
  {
    "id": "pl-09",
    "palavra": "Supermercado",
    "silabas": [
      "su",
      "per",
      "mer",
      "ca",
      "do"
    ],
    "nivel": "moderado",
    "audio": "/media/audio/pl-09_77b72f.mp3",
    "dica": "Mantenha o R suave de 'per' e 'mer' bem audível."
  },
  {
    "id": "pl-10",
    "palavra": "Temperatura",
    "silabas": [
      "tem",
      "pe",
      "ra",
      "tu",
      "ra"
    ],
    "nivel": "avancado",
    "audio": "/media/audio/pl-10_61c679.mp3",
    "dica": "Cinco sílabas com ritmo constante; marque cada R suave."
  },
  {
    "id": "pl-11",
    "palavra": "Fisioterapia",
    "silabas": [
      "fi",
      "si",
      "o",
      "te",
      "ra",
      "pi",
      "a"
    ],
    "nivel": "avancado",
    "audio": "/media/audio/pl-11_f09b83.mp3",
    "dica": "Palavra longa: articule cada vogal separada sem pressa."
  },
  {
    "id": "pl-12",
    "palavra": "Eletricidade",
    "silabas": [
      "e",
      "le",
      "tri",
      "ci",
      "da",
      "de"
    ],
    "nivel": "avancado",
    "audio": "/media/audio/pl-12_85b237.mp3",
    "dica": "Dê atenção especial ao encontro TR de 'tri' no meio da palavra."
  }
];
