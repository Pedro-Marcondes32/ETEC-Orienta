// Estado compartilhado do ETEC-Orienta (front-end, sem backend ainda).
// Cursos, perguntas do quiz, depoimentos e testes realizados vivem aqui
// e persistem no localStorage do navegador, para o painel admin e as
// telas públicas enxergarem os mesmos dados. Quando o backend/banco
// chegar, esta camada vira chamadas de API mantendo a mesma interface.
import { useEffect, useMemo, useState } from 'react';
import { DadosContext } from './contexto';
import { cursos as cursosSeed } from './cursos';
import { perguntas as perguntasSeed } from './quiz';

const CHAVE = 'etec-orienta-dados-v1';

const EIXOS = {
  'ensino-medio-linguagens': 'Linguagens e suas Tecnologias',
  'desenvolvimento-de-sistemas-mtec-pi': 'Informação e Comunicação',
  'desenvolvimento-de-sistemas-ams': 'Informação e Comunicação',
  'eletronica-mtec-n': 'Controle e Processos Industriais',
  'mecatronica-ams': 'Controle e Processos Industriais',
  administracao: 'Gestão e Negócios',
  'defesa-civil': 'Ambiente e Saúde',
  enfermagem: 'Ambiente e Saúde',
  informatica: 'Informação e Comunicação',
  mecanica: 'Controle e Processos Industriais',
  'seguranca-do-trabalho': 'Ambiente e Saúde',
  'eletronica-modular': 'Controle e Processos Industriais',
  marketing: 'Gestão e Negócios',
  'higiene-ocupacional': 'Ambiente e Saúde',
};

function semestresDe(curso) {
  if (curso.duracao.startsWith('4 semestres')) return 4;
  if (curso.duracao.startsWith('3 semestres')) return 3;
  if (curso.duracao.startsWith('3 anos')) return 6;
  return '';
}

function candidatosDe(curso) {
  const numero = parseFloat(curso.concorrencia.replace(',', '.'));
  return Number.isNaN(numero) ? '' : numero;
}

function cursosIniciais() {
  return cursosSeed.map((curso) => ({
    ...curso,
    eixo: EIXOS[curso.slug] ?? '',
    status: 'publicado',
    duracaoSemestres: semestresDe(curso),
    candidatosVaga: candidatosDe(curso),
    grade: [],
  }));
}

function perguntasIniciais() {
  return perguntasSeed.map((pergunta, indice) => ({
    id: `pergunta-${indice + 1}`,
    texto: pergunta.texto,
    ordem: indice + 1,
    status: 'ativa',
    opcoes: pergunta.opcoes.map((opcao) => ({ ...opcao, pontos: { ...opcao.pontos } })),
  }));
}

function depoimentosIniciais() {
  const aprovados = cursosSeed.flatMap((curso) =>
    (curso.depoimentos ?? []).map((depoimento, indice) => ({
      id: `dep-aprovado-${curso.slug}-${indice}`,
      autor: depoimento.autor,
      cursoSlug: curso.slug,
      texto: depoimento.texto,
      status: 'aprovado',
      enviadoEm: '2026-12-20',
      motivoRecusa: '',
    })),
  );
  return [
    {
      id: 'dep-pendente-1',
      autor: '[Aluno 1]',
      cursoSlug: 'enfermagem',
      texto: 'Os estágios supervisionados fazem toda a diferença. (exemplo fictício)',
      status: 'pendente',
      enviadoEm: '2026-12-29',
      motivoRecusa: '',
    },
    {
      id: 'dep-pendente-2',
      autor: '[Aluna 2]',
      cursoSlug: 'administracao',
      texto: 'Consegui estágio no 2º módulo. (exemplo fictício)',
      status: 'pendente',
      enviadoEm: '2026-12-30',
      motivoRecusa: '',
    },
    ...aprovados,
  ];
}

// Testes de exemplo coerentes com os cursos reais (o PDF citava
// Química/Logística, que não existem na ETEC MAM). Testes feitos no
// site entram nesta mesma lista, com as respostas de verdade.
function testesIniciais(perguntas) {
  const exemplos = [
    ['2026-12-30', 'desenvolvimento-de-sistemas-mtec-pi', 88],
    ['2026-12-30', 'administracao', 81],
    ['2026-12-29', 'mecatronica-ams', 76],
    ['2026-12-29', 'enfermagem', 84],
    ['2026-12-28', 'desenvolvimento-de-sistemas-ams', 92],
    ['2026-12-28', 'informatica', 79],
    ['2026-12-27', 'ensino-medio-linguagens', 83],
    ['2026-12-22', 'defesa-civil', 77],
    ['2026-12-22', 'mecanica', 74],
    ['2026-12-21', 'seguranca-do-trabalho', 80],
    ['2026-12-20', 'eletronica-mtec-n', 78],
    ['2026-12-19', 'desenvolvimento-de-sistemas-mtec-pi', 90],
  ];
  return exemplos.map(([data, slug, compatibilidade], indice) => ({
    id: `teste-exemplo-${indice + 1}`,
    data,
    cursoSlug: slug,
    compatibilidade,
    exemplo: true,
    respostas: perguntas.map((pergunta, i) => {
      // Alternativa que mais pontua para o curso recomendado (ou a 1ª).
      let melhor = 0;
      let maior = -1;
      pergunta.opcoes.forEach((opcao, j) => {
        const valor = opcao.pontos[slug] ?? 0;
        if (valor > maior) {
          maior = valor;
          melhor = j;
        }
      });
      void i;
      return {
        pergunta: pergunta.texto,
        alternativa: pergunta.opcoes[melhor]?.texto ?? '',
      };
    }),
  }));
}

function estadoInicial() {
  const perguntas = perguntasIniciais();
  return {
    cursos: cursosIniciais(),
    perguntas,
    depoimentos: depoimentosIniciais(),
    testes: testesIniciais(perguntas),
  };
}

function carregar() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) {
      const dados = JSON.parse(bruto);
      if (dados.cursos && dados.perguntas && dados.depoimentos && dados.testes) {
        return dados;
      }
    }
  } catch {
    // localStorage indisponível ou corrompido: volta para os dados iniciais.
  }
  return estadoInicial();
}

export function DadosProvider({ children }) {
  const [dados, setDados] = useState(carregar);

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(dados));
    } catch {
      // Sem persistência (ex.: modo privado); o estado em memória segue.
    }
  }, [dados]);

  const valor = useMemo(() => {
    const atualizar = (fn) => setDados((anterior) => fn(anterior));
    return {
      ...dados,
      cursosPublicos: dados.cursos.filter((c) => c.status === 'publicado'),
      perguntasAtivas: dados.perguntas
        .filter((p) => p.status === 'ativa')
        .sort((a, b) => a.ordem - b.ordem),
      depoimentosPendentes: dados.depoimentos.filter((d) => d.status === 'pendente'),

      salvarCurso(curso) {
        atualizar((d) => ({
          ...d,
          cursos: d.cursos.some((c) => c.slug === curso.slug)
            ? d.cursos.map((c) => (c.slug === curso.slug ? curso : c))
            : [...d.cursos, curso],
        }));
      },
      excluirCurso(slug) {
        atualizar((d) => ({
          ...d,
          cursos: d.cursos.filter((c) => c.slug !== slug),
          perguntas: d.perguntas.map((p) => ({
            ...p,
            opcoes: p.opcoes.map((o) => {
              const pontos = { ...o.pontos };
              delete pontos[slug];
              return { ...o, pontos };
            }),
          })),
        }));
      },
      salvarPergunta(pergunta) {
        atualizar((d) => {
          const existe = d.perguntas.some((p) => p.id === pergunta.id);
          const lista = existe
            ? d.perguntas.map((p) => (p.id === pergunta.id ? pergunta : p))
            : [...d.perguntas, pergunta];
          return { ...d, perguntas: renumerar(lista) };
        });
      },
      excluirPergunta(id) {
        atualizar((d) => ({
          ...d,
          perguntas: renumerar(d.perguntas.filter((p) => p.id !== id)),
        }));
      },
      moverPergunta(id, direcao) {
        atualizar((d) => {
          const lista = [...d.perguntas].sort((a, b) => a.ordem - b.ordem);
          const indice = lista.findIndex((p) => p.id === id);
          const destino = indice + direcao;
          if (indice < 0 || destino < 0 || destino >= lista.length) return d;
          [lista[indice], lista[destino]] = [lista[destino], lista[indice]];
          return { ...d, perguntas: renumerar(lista, false) };
        });
      },
      salvarDepoimento(depoimento) {
        atualizar((d) => ({
          ...d,
          depoimentos: d.depoimentos.some((x) => x.id === depoimento.id)
            ? d.depoimentos.map((x) => (x.id === depoimento.id ? depoimento : x))
            : [depoimento, ...d.depoimentos],
        }));
      },
      registrarTeste(teste) {
        atualizar((d) => ({ ...d, testes: [teste, ...d.testes] }));
      },
    };
  }, [dados]);

  return <DadosContext.Provider value={valor}>{children}</DadosContext.Provider>;
}

function renumerar(perguntas, ordenar = true) {
  const lista = ordenar
    ? [...perguntas].sort((a, b) => a.ordem - b.ordem)
    : [...perguntas];
  return lista.map((p, indice) => ({ ...p, ordem: indice + 1 }));
}
