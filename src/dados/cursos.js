// Cursos reais da ETEC Monsenhor Antônio Magliano (ETEC MAM), Garça/SP,
// conforme a base de conhecimento enviada pelo Pedro em 31 dez 2026.
// Modalidade, período, vagas, duração, foco e requisito vêm dessa base.
// Concorrência e limites de nota do simulador NÃO estão na base: são
// valores ilustrativos de demonstração. Depoimentos também são exemplos
// fictícios. A grade curricular detalhada não consta na base, por isso o
// site mostra foco/modalidade/duração/período/vagas/requisito em vez de
// inventar disciplinas como se fossem oficiais.

export const instituicao = {
  nome: 'ETEC Monsenhor Antônio Magliano (ETEC MAM)',
  mantenedora:
    'Centro Paula Souza (CPS) · Governo do Estado de São Paulo · ensino público e gratuito',
  enderecoSede:
    'Praça Dr. Martinho Funchal de Barros, 277 – Bairro Williams, Garça/SP – CEP 17402-059',
  enderecoExtensao:
    'Fatec Garça (Deputado Julio Julinho Marcondes de Moura) – Av. Presidente Vargas, 2331 – Vila José Ribeiro, Garça/SP – CEP 17404-500',
  telefones: '(14) 3471-0099 / (14) 3406-5870',
  emails: 'e088dir@cps.sp.gov.br (Direção) · e088acad@cps.sp.gov.br (Secretaria Acadêmica)',
  site: 'etecmam.cps.sp.gov.br',
  ingresso: 'Processo seletivo semestral (Vestibulinho Etec)',
};

const REQUISITO_MEDIO = 'Ensino Fundamental completo';
const REQUISITO_TECNICO =
  'Ensino Médio concluído ou cursando a partir da 2ª série';

export const cursos = [
  // ---- Ensino Médio e Integrados (M-Tec e AMS) ----
  {
    slug: 'ensino-medio-linguagens',
    nome: 'Ensino Médio · Linguagens',
    nomeCompleto:
      'Ensino Médio com Itinerário Formativo de Linguagens e suas Tecnologias',
    grupo: 'Ensino Médio e Integrados',
    modalidade: 'Ensino Médio (Itinerário Formativo)',
    periodo: 'Manhã',
    vagas: 40,
    duracao: '3 anos',
    requisito: REQUISITO_MEDIO,
    foco: 'Aprofundamento em comunicação, expressão artística, literatura, línguas estrangeiras e produção textual.',
    descricao:
      'Você gosta de ler, escrever, se expressar e se comunicar, e quer aprofundar linguagens e artes durante o Ensino Médio.',
    concorrencia: '2,1 candidatos/vaga (ilustrativo)',
    notaAlta: 38,
    notaMedia: 31,
    depoimentos: [],
  },
  {
    slug: 'desenvolvimento-de-sistemas-mtec-pi',
    nome: 'Desenvolvimento de Sistemas (M-Tec-PI)',
    nomeCompleto:
      'Ensino Médio com Habilitação Profissional de Técnico em Desenvolvimento de Sistemas (M-Tec-PI)',
    grupo: 'Ensino Médio e Integrados',
    modalidade: 'Ensino Médio Integrado ao Técnico (Período Integral)',
    periodo: 'Integral (Manhã e Tarde)',
    vagas: 40,
    duracao: '3 anos',
    requisito: REQUISITO_MEDIO,
    foco: 'Lógica de programação, desenvolvimento web e mobile, banco de dados, engenharia de software e infraestrutura de TI.',
    descricao:
      'Você gosta de lógica, de criar soluções no computador e de testar até funcionar. Prefere desafios práticos com resultado visível e topa o período integral.',
    concorrencia: '4,5 candidatos/vaga (ilustrativo)',
    notaAlta: 45,
    notaMedia: 40,
    depoimentos: [
      {
        texto: 'Os projetos práticos me prepararam para o primeiro estágio. (exemplo fictício)',
        autor: '[Nome do ex-aluno], turma [ano]',
      },
      {
        texto: 'Entrei sem saber programar e saí com um portfólio. (exemplo fictício)',
        autor: '[Nome da ex-aluna], turma [ano]',
      },
    ],
  },
  {
    slug: 'desenvolvimento-de-sistemas-ams',
    nome: 'Desenvolvimento de Sistemas (AMS)',
    nomeCompleto:
      'Ensino Médio com Habilitação Profissional de Técnico em Desenvolvimento de Sistemas (M-Tec - AMS)',
    grupo: 'Ensino Médio e Integrados',
    modalidade: 'Articulado Médio-Técnico-Superior (AMS)',
    periodo: 'Tarde',
    vagas: 40,
    duracao: '3 anos (ETEC) + 2 anos opcionais na Fatec Garça',
    requisito: REQUISITO_MEDIO,
    local: 'Aulas na extensão Fatec Garça',
    foco: 'Programação, análise de sistemas, modelagem de dados e integração direta com o ensino superior tecnológico.',
    descricao:
      'Você quer programar e já pensa em seguir para a faculdade: no AMS, ao concluir, você pode ingressar direto no ensino superior da Fatec Garça, sem vestibular.',
    concorrencia: '4,2 candidatos/vaga (ilustrativo)',
    notaAlta: 44,
    notaMedia: 39,
    depoimentos: [],
  },
  {
    slug: 'eletronica-mtec-n',
    nome: 'Eletrônica (M-Tec-N)',
    nomeCompleto:
      'Ensino Médio com Habilitação Profissional de Técnico em Eletrônica (M-Tec-N)',
    grupo: 'Ensino Médio e Integrados',
    modalidade: 'Ensino Médio Integrado ao Técnico (Noturno)',
    periodo: 'Noite',
    vagas: 40,
    duracao: '3 anos',
    requisito: REQUISITO_MEDIO,
    foco: 'Circuitos elétricos e eletrônicos, microcontroladores, automação, manutenção de equipamentos e sistemas digitais.',
    descricao:
      'Você curte entender como os aparelhos funcionam por dentro, montar circuitos e mexer com eletrônica e automação.',
    concorrencia: '2,6 candidatos/vaga (ilustrativo)',
    notaAlta: 40,
    notaMedia: 33,
    depoimentos: [],
  },
  {
    slug: 'mecatronica-ams',
    nome: 'Mecatrônica (AMS)',
    nomeCompleto:
      'Ensino Médio com Habilitação Profissional de Técnico em Mecatrônica (M-Tec - AMS)',
    grupo: 'Ensino Médio e Integrados',
    modalidade: 'Articulado Médio-Técnico-Superior (AMS)',
    periodo: 'Manhã',
    vagas: 40,
    duracao: '3 anos (ETEC) + continuidade no ensino superior',
    requisito: REQUISITO_MEDIO,
    foco: 'Integração entre mecânica, eletrônica e computação; robótica industrial, automação de processos e controle.',
    descricao:
      'Você gosta de robótica e de juntar mecânica, eletrônica e computação para fazer máquinas e processos funcionarem sozinhos.',
    concorrencia: '3,4 candidatos/vaga (ilustrativo)',
    notaAlta: 43,
    notaMedia: 37,
    depoimentos: [],
  },

  // ---- Cursos Técnicos (período noturno) ----
  {
    slug: 'administracao',
    nome: 'Administração',
    nomeCompleto: 'Técnico em Administração',
    grupo: 'Técnicos Noturnos',
    modalidade: 'Ensino Técnico (Modular/Subsequente)',
    periodo: 'Noite',
    vagas: 40,
    duracao: '3 semestres (1 ano e meio)',
    requisito: REQUISITO_TECNICO,
    foco: 'Gestão financeira, recursos humanos, logística, marketing, empreendedorismo e rotinas administrativas.',
    descricao:
      'Você gosta de organizar, lidar com pessoas e fazer as coisas acontecerem no prazo. Tem perfil de liderança e visão do todo.',
    concorrencia: '3,2 candidatos/vaga (ilustrativo)',
    notaAlta: 42,
    notaMedia: 35,
    depoimentos: [
      {
        texto: 'Consegui estágio no 2º módulo. (exemplo fictício)',
        autor: '[Aluna 2], Administração',
      },
    ],
  },
  {
    slug: 'defesa-civil',
    nome: 'Defesa Civil',
    nomeCompleto: 'Técnico em Defesa Civil',
    grupo: 'Técnicos Noturnos',
    modalidade: 'Ensino Técnico (Modular/Subsequente)',
    periodo: 'Noite',
    vagas: 40,
    duracao: '3 semestres (1 ano e meio)',
    requisito: REQUISITO_TECNICO,
    foco: 'Prevenção e gerenciamento de riscos e desastres, mapeamento de áreas vulneráveis, primeiros socorros e proteção comunitária.',
    descricao:
      'Você quer proteger pessoas e comunidades, prevenir desastres e agir bem em situações de emergência.',
    concorrencia: '1,9 candidatos/vaga (ilustrativo)',
    notaAlta: 36,
    notaMedia: 29,
    depoimentos: [],
  },
  {
    slug: 'enfermagem',
    nome: 'Enfermagem',
    nomeCompleto: 'Técnico em Enfermagem',
    grupo: 'Técnicos Noturnos',
    modalidade: 'Ensino Técnico (Modular/Subsequente)',
    periodo: 'Noite',
    vagas: 40,
    duracao: '4 semestres (2 anos)',
    requisito: REQUISITO_TECNICO,
    foco: 'Assistência à saúde, cuidados clínicos e hospitalares, biossegurança, saúde coletiva e estágios supervisionados.',
    descricao:
      'Você gosta de cuidar de pessoas e quer trabalhar na área da saúde, com prática em ambiente hospitalar.',
    concorrencia: '3,8 candidatos/vaga (ilustrativo)',
    notaAlta: 43,
    notaMedia: 37,
    depoimentos: [],
  },
  {
    slug: 'informatica',
    nome: 'Informática',
    nomeCompleto: 'Técnico em Informática',
    grupo: 'Técnicos Noturnos',
    modalidade: 'Ensino Técnico (Modular/Subsequente)',
    periodo: 'Noite',
    vagas: 40,
    duracao: '3 semestres (1 ano e meio)',
    requisito: REQUISITO_TECNICO,
    foco: 'Suporte técnico, manutenção de computadores, redes de computadores, sistemas operacionais e noções de desenvolvimento.',
    descricao:
      'Você curte computadores por dentro e por fora: montar, consertar, configurar redes e resolver problemas de TI.',
    concorrencia: '2,9 candidatos/vaga (ilustrativo)',
    notaAlta: 41,
    notaMedia: 34,
    depoimentos: [],
  },
  {
    slug: 'mecanica',
    nome: 'Mecânica',
    nomeCompleto: 'Técnico em Mecânica',
    grupo: 'Técnicos Noturnos',
    modalidade: 'Ensino Técnico (Modular/Subsequente)',
    periodo: 'Noite',
    vagas: 40,
    duracao: '3 semestres (1 ano e meio)',
    requisito: REQUISITO_TECNICO,
    foco: 'Projetos mecânicos, usinagem, metrologia, manutenção industrial, processos de fabricação e desenho técnico (CAD).',
    descricao:
      'Você gosta de máquinas, desenho técnico e de ver peças e projetos saírem do papel na indústria.',
    concorrencia: '2,7 candidatos/vaga (ilustrativo)',
    notaAlta: 40,
    notaMedia: 33,
    depoimentos: [],
  },
  {
    slug: 'seguranca-do-trabalho',
    nome: 'Segurança do Trabalho',
    nomeCompleto: 'Técnico em Segurança do Trabalho',
    grupo: 'Técnicos Noturnos',
    modalidade: 'Ensino Técnico (Modular/Subsequente)',
    periodo: 'Noite',
    vagas: 40,
    duracao: '3 semestres (1 ano e meio)',
    requisito: REQUISITO_TECNICO,
    foco: 'Normas Regulamentadoras (NRs), prevenção de acidentes, ergonomia, higiene ocupacional e gestão de saúde no trabalho.',
    descricao:
      'Você é atento a riscos e regras e quer garantir que todo mundo trabalhe com segurança e saúde.',
    concorrencia: '2,3 candidatos/vaga (ilustrativo)',
    notaAlta: 38,
    notaMedia: 31,
    depoimentos: [],
  },

  // ---- Catálogo histórico / ofertas alternadas ----
  // A abertura de turmas varia conforme o edital semestral do Vestibulinho.
  {
    slug: 'eletronica-modular',
    nome: 'Eletrônica (Modular)',
    nomeCompleto: 'Técnico em Eletrônica (Modular Noturno)',
    grupo: 'Ofertas Alternadas',
    modalidade: 'Ensino Técnico (Modular/Subsequente) · oferta alternada',
    periodo: 'Noite',
    vagas: null,
    duracao: 'Conforme edital do Vestibulinho',
    requisito: REQUISITO_TECNICO,
    ofertaAlternada: true,
    foco: 'Circuitos, telecomunicações e manutenção eletrônica.',
    descricao:
      'Você curte circuitos e telecomunicações e quer se formar técnico em eletrônica no período noturno.',
    concorrencia: 'Conforme edital (ilustrativo)',
    notaAlta: 39,
    notaMedia: 32,
    depoimentos: [],
  },
  {
    slug: 'marketing',
    nome: 'Marketing',
    nomeCompleto: 'Técnico em Marketing (Modular Noturno)',
    grupo: 'Ofertas Alternadas',
    modalidade: 'Ensino Técnico (Modular/Subsequente) · oferta alternada',
    periodo: 'Noite',
    vagas: null,
    duracao: 'Conforme edital do Vestibulinho',
    requisito: REQUISITO_TECNICO,
    ofertaAlternada: true,
    foco: 'Pesquisa de mercado, branding, vendas e marketing digital.',
    descricao:
      'Você gosta de comunicação, redes sociais, marcas e de entender o que faz as pessoas comprarem.',
    concorrencia: 'Conforme edital (ilustrativo)',
    notaAlta: 39,
    notaMedia: 32,
    depoimentos: [],
  },
  {
    slug: 'higiene-ocupacional',
    nome: 'Higiene Ocupacional (Especialização)',
    nomeCompleto: 'Especialização Pós-Técnica em Higiene Ocupacional',
    grupo: 'Ofertas Alternadas',
    modalidade: 'Especialização Técnica (Pós-Técnico) · oferta alternada',
    periodo: 'Conforme edital do Vestibulinho',
    vagas: null,
    duracao: 'Conforme edital do Vestibulinho',
    requisito:
      'Diploma de curso técnico em área correlata (especialmente Segurança do Trabalho)',
    ofertaAlternada: true,
    foco: 'Avaliação e controle de agentes ambientais no trabalho, para técnicos já formados.',
    descricao:
      'Você já é técnico e quer se especializar na avaliação e no controle de agentes ambientais no ambiente de trabalho.',
    concorrencia: 'Conforme edital (ilustrativo)',
    notaAlta: 37,
    notaMedia: 30,
    depoimentos: [],
  },
];

export function buscarCurso(slug) {
  return cursos.find((curso) => curso.slug === slug);
}
