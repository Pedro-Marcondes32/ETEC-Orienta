// Quiz Vocacional — 10 perguntas mapeadas para os cursos reais da
// ETEC Monsenhor Antônio Magliano (ETEC MAM). Cada alternativa soma
// pontos para um ou mais cursos (pelo slug). Cursos de oferta alternada
// e a especialização pós-técnica ficam fora do resultado (ver Quiz.jsx).
const LING = 'ensino-medio-linguagens';
const DSPI = 'desenvolvimento-de-sistemas-mtec-pi';
const DSAMS = 'desenvolvimento-de-sistemas-ams';
const ELE = 'eletronica-mtec-n';
const MECA = 'mecatronica-ams';
const ADM = 'administracao';
const DEF = 'defesa-civil';
const ENF = 'enfermagem';
const INF = 'informatica';
const MEC = 'mecanica';
const SEG = 'seguranca-do-trabalho';

export const perguntas = [
  {
    texto: 'Qual matéria você mais curte na escola?',
    opcoes: [
      { texto: 'Matemática e raciocínio lógico', pontos: { [DSPI]: 2, [DSAMS]: 1, [INF]: 1 } },
      { texto: 'Português, literatura e línguas', pontos: { [LING]: 2, [ADM]: 1 } },
      { texto: 'Biologia e ciências da natureza', pontos: { [ENF]: 2, [DEF]: 1 } },
      { texto: 'Física e como as máquinas funcionam', pontos: { [MECA]: 2, [MEC]: 1, [ELE]: 1 } },
    ],
  },
  {
    texto: 'Num sábado livre, o que você prefere fazer?',
    opcoes: [
      { texto: 'Mexer no computador, programar ou testar programas', pontos: { [DSPI]: 2, [DSAMS]: 1 } },
      { texto: 'Escrever, desenhar, tocar ou criar conteúdo', pontos: { [LING]: 2 } },
      { texto: 'Montar, desmontar e consertar coisas', pontos: { [MEC]: 2, [ELE]: 1, [MECA]: 1 } },
      { texto: 'Organizar uma venda ou um evento com amigos', pontos: { [ADM]: 2 } },
    ],
  },
  {
    texto: 'Quando você precisa resolver um problema em grupo, qual papel prefere assumir?',
    opcoes: [
      { texto: 'Organizar os prazos e dividir as tarefas', pontos: { [ADM]: 2, [SEG]: 1 } },
      { texto: 'Criar a solução técnica no computador', pontos: { [DSPI]: 2, [DSAMS]: 1, [INF]: 1 } },
      { texto: 'Cuidar de quem está com dificuldade e ajudar todo mundo', pontos: { [ENF]: 2, [DEF]: 1 } },
      { texto: 'Apresentar a ideia para as pessoas', pontos: { [LING]: 2, [ADM]: 1 } },
    ],
  },
  {
    texto: 'Como você lida com um problema difícil?',
    opcoes: [
      { texto: 'Quebro em partes e testo uma solução de cada vez', pontos: { [DSPI]: 2, [DSAMS]: 1, [MECA]: 1 } },
      { texto: 'Converso com as pessoas e negocio uma saída', pontos: { [ADM]: 2, [LING]: 1 } },
      { texto: 'Avalio os riscos e penso em como evitar o pior', pontos: { [DEF]: 2, [SEG]: 2 } },
      { texto: 'Abro o equipamento e procuro onde está o defeito', pontos: { [ELE]: 2, [INF]: 1, [MEC]: 1 } },
    ],
  },
  {
    texto: 'Qual ambiente de trabalho combina mais com você?',
    opcoes: [
      { texto: 'Escritório de tecnologia, com telas e código', pontos: { [DSPI]: 2, [DSAMS]: 2 } },
      { texto: 'Hospital ou posto de saúde, cuidando de pacientes', pontos: { [ENF]: 2 } },
      { texto: 'Indústria, com máquinas, robôs e automação', pontos: { [MECA]: 2, [MEC]: 1, [SEG]: 1 } },
      { texto: 'Empresa com equipes, reuniões e metas', pontos: { [ADM]: 2 } },
    ],
  },
  {
    texto: 'O que você achou mais legal num trabalho escolar recente?',
    opcoes: [
      { texto: 'Montar um site, jogo ou aplicativo', pontos: { [DSPI]: 2, [DSAMS]: 1 } },
      { texto: 'Produzir um texto, vídeo ou apresentação criativa', pontos: { [LING]: 2 } },
      { texto: 'A parte prática, de montar e ver funcionando', pontos: { [MECA]: 2, [ELE]: 1, [MEC]: 1 } },
      { texto: 'Liderar o grupo e entregar tudo no prazo', pontos: { [ADM]: 2, [SEG]: 1 } },
    ],
  },
  {
    texto: 'Escolha uma habilidade que você quer desenvolver:',
    opcoes: [
      { texto: 'Programar e criar aplicativos e sistemas', pontos: { [DSAMS]: 2, [DSPI]: 2 } },
      { texto: 'Cuidar da saúde das pessoas', pontos: { [ENF]: 2 } },
      { texto: 'Projetar peças e trabalhar com máquinas', pontos: { [MEC]: 2, [MECA]: 1 } },
      { texto: 'Prevenir acidentes e proteger comunidades', pontos: { [DEF]: 2, [SEG]: 2 } },
    ],
  },
  {
    texto: 'Como você prefere aprender algo novo?',
    opcoes: [
      { texto: 'Tentando na prática até funcionar', pontos: { [DSPI]: 1, [INF]: 2, [ELE]: 1 } },
      { texto: 'Lendo, escrevendo e debatendo ideias', pontos: { [LING]: 2 } },
      { texto: 'Observando quem já faz e repetindo com supervisão', pontos: { [ENF]: 2, [MEC]: 1 } },
      { texto: 'Entendendo as regras e o processo inteiro', pontos: { [SEG]: 2, [ADM]: 1, [DEF]: 1 } },
    ],
  },
  {
    texto: 'Numa feira de profissões, qual estande você visitaria primeiro?',
    opcoes: [
      { texto: 'O de uma empresa de tecnologia e aplicativos', pontos: { [DSAMS]: 2, [DSPI]: 1, [INF]: 1 } },
      { texto: 'O de um hospital ou da área da saúde', pontos: { [ENF]: 2 } },
      { texto: 'O de uma indústria com robôs e demonstração ao vivo', pontos: { [MECA]: 2, [MEC]: 1 } },
      { texto: 'O da Defesa Civil ou do Corpo de Bombeiros', pontos: { [DEF]: 2, [SEG]: 1 } },
    ],
  },
  {
    texto: 'Daqui a alguns anos, você se imagina...',
    opcoes: [
      { texto: 'Criando sistemas e seguindo para a faculdade de tecnologia', pontos: { [DSAMS]: 2, [DSPI]: 1, [MECA]: 1 } },
      { texto: 'Trabalhando com comunicação, artes ou línguas', pontos: { [LING]: 2 } },
      { texto: 'Gerenciando uma equipe ou meu próprio negócio', pontos: { [ADM]: 2 } },
      { texto: 'Cuidando de pessoas ou protegendo a comunidade', pontos: { [ENF]: 2, [DEF]: 1 } },
    ],
  },
];

// Calcula a compatibilidade (%) de cada curso com as respostas.
// respostas: array com o índice da alternativa escolhida em cada pergunta.
export function calcularResultado(respostas, cursos, perguntasUsadas = perguntas) {
  const pontos = {};
  const maximo = {};
  cursos.forEach((curso) => {
    pontos[curso.slug] = 0;
    maximo[curso.slug] = 0;
  });

  perguntasUsadas.forEach((pergunta, indice) => {
    cursos.forEach((curso) => {
      maximo[curso.slug] += Math.max(
        ...pergunta.opcoes.map((opcao) => opcao.pontos[curso.slug] ?? 0),
      );
    });
    const escolhida = pergunta.opcoes[respostas[indice]];
    if (escolhida) {
      Object.entries(escolhida.pontos).forEach(([slug, valor]) => {
        if (slug in pontos) {
          pontos[slug] += valor;
        }
      });
    }
  });

  return cursos
    .map((curso) => ({
      curso,
      compatibilidade:
        maximo[curso.slug] === 0
          ? 0
          : Math.round(30 + 68 * (pontos[curso.slug] / maximo[curso.slug])),
    }))
    .sort((a, b) => b.compatibilidade - a.compatibilidade);
}
