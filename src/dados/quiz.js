// Quiz Vocacional — 10 perguntas.
// A pergunta 3 (e suas alternativas) é a que aparece no PDF de referência.
// As outras 9 foram escritas no mesmo padrão, pois o PDF só mostra a 3.
// Cada alternativa soma pontos para um ou mais cursos (pelo slug).
const DS = 'desenvolvimento-de-sistemas';
const ADM = 'administracao';
const QUI = 'quimica';
const LOG = 'logistica';

export const perguntas = [
  {
    texto: 'Qual matéria você mais curte na escola?',
    opcoes: [
      { texto: 'Matemática e raciocínio lógico', pontos: { [DS]: 2, [QUI]: 1 } },
      { texto: 'Português e apresentação de trabalhos', pontos: { [ADM]: 2 } },
      { texto: 'Química e ciências da natureza', pontos: { [QUI]: 2, [DS]: 1 } },
      { texto: 'Geografia e assuntos do dia a dia', pontos: { [LOG]: 2, [ADM]: 1 } },
    ],
  },
  {
    texto: 'Num sábado livre, o que você prefere fazer?',
    opcoes: [
      { texto: 'Mexer no computador e testar programas', pontos: { [DS]: 2 } },
      { texto: 'Organizar uma venda ou um evento com amigos', pontos: { [ADM]: 2, [LOG]: 1 } },
      { texto: 'Fazer experimentos e descobrir como as coisas funcionam', pontos: { [QUI]: 2 } },
      { texto: 'Planejar um rolê: rota, horários e o que levar', pontos: { [LOG]: 2, [ADM]: 1 } },
    ],
  },
  {
    // Pergunta literal do PDF (página do Quiz, "Pergunta 3 de 10").
    texto: 'Quando você precisa resolver um problema em grupo, qual papel prefere assumir?',
    opcoes: [
      { texto: 'Organizar os prazos e dividir as tarefas', pontos: { [ADM]: 2, [LOG]: 1 } },
      { texto: 'Criar a solução técnica no computador', pontos: { [DS]: 2 } },
      { texto: 'Analisar os dados e fazer testes', pontos: { [QUI]: 2, [DS]: 1 } },
      { texto: 'Apresentar a ideia para as pessoas', pontos: { [ADM]: 1, [LOG]: 1 } },
    ],
  },
  {
    texto: 'Como você lida com um problema difícil?',
    opcoes: [
      { texto: 'Quebro em partes e testo uma solução de cada vez', pontos: { [DS]: 2, [QUI]: 1 } },
      { texto: 'Converso com as pessoas e negocio uma saída', pontos: { [ADM]: 2 } },
      { texto: 'Pesquiso, meço e comparo resultados', pontos: { [QUI]: 2 } },
      { texto: 'Reorganizo o plano para nada atrasar', pontos: { [LOG]: 2, [ADM]: 1 } },
    ],
  },
  {
    texto: 'Qual ambiente de trabalho combina mais com você?',
    opcoes: [
      { texto: 'Escritório de tecnologia, com telas e código', pontos: { [DS]: 2 } },
      { texto: 'Empresa com equipes, reuniões e metas', pontos: { [ADM]: 2 } },
      { texto: 'Laboratório, com equipamentos e amostras', pontos: { [QUI]: 2 } },
      { texto: 'Centro de distribuição, com movimento o tempo todo', pontos: { [LOG]: 2 } },
    ],
  },
  {
    texto: 'O que você achou mais legal num trabalho escolar recente?',
    opcoes: [
      { texto: 'Montar um site, jogo ou planilha automática', pontos: { [DS]: 2 } },
      { texto: 'Liderar o grupo e apresentar o resultado', pontos: { [ADM]: 2 } },
      { texto: 'A parte prática, de misturar e observar', pontos: { [QUI]: 2, [DS]: 1 } },
      { texto: 'Garantir que tudo chegasse pronto e no prazo', pontos: { [LOG]: 2, [ADM]: 1 } },
    ],
  },
  {
    texto: 'Escolha uma habilidade que você quer desenvolver:',
    opcoes: [
      { texto: 'Programar e criar aplicativos', pontos: { [DS]: 2 } },
      { texto: 'Vender, negociar e liderar pessoas', pontos: { [ADM]: 2 } },
      { texto: 'Analisar substâncias e controlar qualidade', pontos: { [QUI]: 2 } },
      { texto: 'Controlar estoques e entregas', pontos: { [LOG]: 2 } },
    ],
  },
  {
    texto: 'Como você prefere aprender algo novo?',
    opcoes: [
      { texto: 'Tentando na prática até funcionar', pontos: { [DS]: 2, [QUI]: 1 } },
      { texto: 'Ouvindo exemplos de quem já faz', pontos: { [ADM]: 2 } },
      { texto: 'Lendo a teoria e depois testando', pontos: { [QUI]: 2, [DS]: 1 } },
      { texto: 'Vendo o processo inteiro, do começo ao fim', pontos: { [LOG]: 2 } },
    ],
  },
  {
    texto: 'Numa feira de profissões, qual estande você visitaria primeiro?',
    opcoes: [
      { texto: 'O de uma startup de aplicativos', pontos: { [DS]: 2 } },
      { texto: 'O de uma empresa falando de carreira e gestão', pontos: { [ADM]: 2 } },
      { texto: 'O de uma indústria com demonstração ao vivo', pontos: { [QUI]: 2 } },
      { texto: 'O de uma transportadora ou e-commerce', pontos: { [LOG]: 2, [ADM]: 1 } },
    ],
  },
  {
    texto: 'Daqui a alguns anos, você se imagina...',
    opcoes: [
      { texto: 'Criando sistemas que muita gente usa', pontos: { [DS]: 2 } },
      { texto: 'Gerenciando uma equipe ou meu próprio negócio', pontos: { [ADM]: 2, [LOG]: 1 } },
      { texto: 'Trabalhando com pesquisa e qualidade', pontos: { [QUI]: 2 } },
      { texto: 'Fazendo produtos chegarem a qualquer lugar', pontos: { [LOG]: 2 } },
    ],
  },
];

// Calcula a compatibilidade (%) de cada curso com as respostas.
// respostas: array com o índice da alternativa escolhida em cada pergunta.
export function calcularResultado(respostas, cursos) {
  const pontos = {};
  const maximo = {};
  cursos.forEach((curso) => {
    pontos[curso.slug] = 0;
    maximo[curso.slug] = 0;
  });

  perguntas.forEach((pergunta, indice) => {
    cursos.forEach((curso) => {
      maximo[curso.slug] += Math.max(
        ...pergunta.opcoes.map((opcao) => opcao.pontos[curso.slug] ?? 0),
      );
    });
    const escolhida = pergunta.opcoes[respostas[indice]];
    if (escolhida) {
      Object.entries(escolhida.pontos).forEach(([slug, valor]) => {
        pontos[slug] += valor;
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
