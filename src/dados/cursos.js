// Dados dos cursos. Os de Desenvolvimento de Sistemas, Administração e
// Química (duração/período), a grade de DS, os depoimentos de DS e os
// critérios do comparador DS × Administração vêm do PDF de referência.
// Grades/depoimentos dos demais cursos e concorrências não citadas no PDF
// são placeholders ilustrativos para conferir e ajustar depois.
export const cursos = [
  {
    slug: 'desenvolvimento-de-sistemas',
    nome: 'Desenvolvimento de Sistemas',
    nomeCompleto: 'Técnico em Desenvolvimento de Sistemas',
    eixo: 'Informação e Comunicação',
    duracao: '3 semestres',
    periodo: 'Tarde ou Noite',
    concorrencia: '4,5 candidatos/vaga',
    foco: 'Exatas',
    materias: 'Lógica, Web, Banco de Dados',
    areas: 'Software, suporte, startups',
    descricao:
      'Você gosta de lógica, de criar soluções no computador e de testar até funcionar. Prefere desafios práticos com resultado visível.',
    notaAlta: 45,
    notaMedia: 40,
    grade: [
      {
        modulo: '1º Módulo',
        disciplinas: [
          { nome: 'Lógica de Programação', horas: '100 h' },
          { nome: 'Fundamentos de Informática', horas: '60 h' },
          { nome: 'Design Digital', horas: '60 h' },
        ],
      },
      {
        modulo: '2º Módulo',
        disciplinas: [
          { nome: 'Programação Web', horas: '100 h' },
          { nome: 'Banco de Dados', horas: '100 h' },
          { nome: 'Análise de Sistemas', horas: '60 h' },
        ],
      },
      {
        modulo: '3º Módulo',
        disciplinas: [
          { nome: 'Aplicativos Móveis', horas: '100 h' },
          { nome: 'Segurança de Sistemas', horas: '60 h' },
          { nome: 'Trabalho de Conclusão (TCC)', horas: '100 h' },
        ],
      },
    ],
    depoimentos: [
      {
        texto: 'Os projetos práticos me prepararam para o primeiro estágio.',
        autor: '[Nome do ex-aluno], turma [ano]',
      },
      {
        texto: 'Entrei sem saber programar e saí com um portfólio.',
        autor: '[Nome da ex-aluna], turma [ano]',
      },
    ],
  },
  {
    slug: 'administracao',
    nome: 'Administração',
    nomeCompleto: 'Técnico em Administração',
    eixo: 'Gestão e Negócios',
    duracao: '3 semestres',
    periodo: 'Manhã ou Noite',
    concorrencia: '3,2 candidatos/vaga',
    foco: 'Humanas',
    materias: 'Gestão de Pessoas, Finanças, Marketing',
    areas: 'RH, financeiro, comercial',
    descricao:
      'Você gosta de organizar, lidar com pessoas e fazer as coisas acontecerem no prazo. Tem perfil de liderança e visão do todo.',
    notaAlta: 42,
    notaMedia: 35,
    grade: [
      {
        modulo: '1º Módulo',
        disciplinas: [
          { nome: 'Fundamentos da Administração', horas: '80 h' },
          { nome: 'Comunicação Empresarial', horas: '60 h' },
          { nome: 'Informática Aplicada', horas: '60 h' },
        ],
      },
      {
        modulo: '2º Módulo',
        disciplinas: [
          { nome: 'Gestão de Pessoas', horas: '80 h' },
          { nome: 'Finanças e Contabilidade', horas: '100 h' },
          { nome: 'Marketing', horas: '60 h' },
        ],
      },
      {
        modulo: '3º Módulo',
        disciplinas: [
          { nome: 'Empreendedorismo', horas: '60 h' },
          { nome: 'Gestão de Projetos', horas: '80 h' },
          { nome: 'Trabalho de Conclusão (TCC)', horas: '100 h' },
        ],
      },
    ],
    depoimentos: [
      {
        texto: 'Consegui estágio no 2º módulo.',
        autor: '[Aluna 2], Administração',
      },
    ],
  },
  {
    slug: 'quimica',
    nome: 'Química',
    nomeCompleto: 'Técnico em Química',
    eixo: 'Produção Industrial',
    duracao: '3 semestres',
    periodo: 'Noite',
    concorrencia: '2,8 candidatos/vaga',
    foco: 'Exatas / Ciências',
    materias: 'Química Analítica, Processos, Laboratório',
    areas: 'Indústria, laboratórios, controle de qualidade',
    descricao:
      'Você curte ciências, experimentos e entender como as coisas funcionam por dentro, com atenção a detalhes e segurança.',
    notaAlta: 40,
    notaMedia: 33,
    grade: [
      {
        modulo: '1º Módulo',
        disciplinas: [
          { nome: 'Química Geral', horas: '100 h' },
          { nome: 'Técnicas de Laboratório', horas: '80 h' },
          { nome: 'Matemática Aplicada', horas: '60 h' },
        ],
      },
      {
        modulo: '2º Módulo',
        disciplinas: [
          { nome: 'Química Analítica', horas: '100 h' },
          { nome: 'Físico-Química', horas: '80 h' },
          { nome: 'Processos Industriais', horas: '60 h' },
        ],
      },
      {
        modulo: '3º Módulo',
        disciplinas: [
          { nome: 'Controle de Qualidade', horas: '80 h' },
          { nome: 'Segurança e Meio Ambiente', horas: '60 h' },
          { nome: 'Trabalho de Conclusão (TCC)', horas: '100 h' },
        ],
      },
    ],
    depoimentos: [
      {
        texto: 'As aulas de laboratório são ótimas.',
        autor: '[Aluno 1], Química',
      },
    ],
  },
  {
    slug: 'logistica',
    nome: 'Logística',
    nomeCompleto: 'Técnico em Logística',
    eixo: 'Gestão e Negócios',
    duracao: '3 semestres',
    periodo: 'Tarde ou Noite',
    concorrencia: '2,4 candidatos/vaga',
    foco: 'Humanas / Exatas',
    materias: 'Estoques, Transporte, Cadeia de Suprimentos',
    areas: 'Distribuição, e-commerce, almoxarifado',
    descricao:
      'Você gosta de organizar fluxos, prazos e entregas, e de resolver problemas práticos do dia a dia das empresas.',
    notaAlta: 35,
    notaMedia: 28,
    grade: [
      {
        modulo: '1º Módulo',
        disciplinas: [
          { nome: 'Fundamentos de Logística', horas: '80 h' },
          { nome: 'Gestão de Estoques', horas: '80 h' },
          { nome: 'Informática Aplicada', horas: '60 h' },
        ],
      },
      {
        modulo: '2º Módulo',
        disciplinas: [
          { nome: 'Transporte e Distribuição', horas: '80 h' },
          { nome: 'Cadeia de Suprimentos', horas: '80 h' },
          { nome: 'Custos Logísticos', horas: '60 h' },
        ],
      },
      {
        modulo: '3º Módulo',
        disciplinas: [
          { nome: 'Logística Reversa', horas: '60 h' },
          { nome: 'Comércio Eletrônico', horas: '60 h' },
          { nome: 'Trabalho de Conclusão (TCC)', horas: '100 h' },
        ],
      },
    ],
    depoimentos: [],
  },
];

export function buscarCurso(slug) {
  return cursos.find((curso) => curso.slug === slug);
}
