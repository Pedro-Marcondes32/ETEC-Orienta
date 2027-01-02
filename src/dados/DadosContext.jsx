// Estado compartilhado do ETEC-Orienta, agora ligado à API.
//
// O banco MySQL (via backend Node + Express) é a fonte da verdade:
// cursos, perguntas, depoimentos e testes vêm da API e toda alteração
// do painel é salva nela. Não há mais dados de exemplo no navegador
// nem fallback inventado: se a API estiver fora do ar, a tela de erro
// explica como ligar o backend e o MySQL do XAMPP.
//
// A interface para as telas continua a mesma de antes (cursos,
// cursosPublicos, perguntas, salvarCurso etc.), só que as ações de
// salvar/excluir agora são assíncronas (retornam Promise).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DadosContext } from './contexto';
import {
  guardarSessao,
  lerAdministrador,
  lerToken,
  limparSessao,
  requisitar,
} from './api';

function normalizarCurso(curso) {
  return {
    ...curso,
    grade: (curso.grade ?? []).map((item) => ({
      ...item,
      // As telas usam "carga"; a API usa "cargaHoraria".
      carga: item.cargaHoraria ?? item.carga ?? '',
    })),
    depoimentos: curso.depoimentos ?? [],
  };
}

const vazioParaNulo = (valor) => (valor === '' || valor === undefined ? null : valor);

export function DadosProvider({ children }) {
  const [carregando, setCarregando] = useState(true);
  const [erroApi, setErroApi] = useState('');
  const [cursosPublicos, setCursosPublicos] = useState([]);
  const [perguntasAtivas, setPerguntasAtivas] = useState([]);
  // Dados completos do painel (só com login de administrador).
  const [admin, setAdmin] = useState(null);
  const [administrador, setAdministrador] = useState(() => lerAdministrador());
  const tokenRef = useRef(lerToken());

  const carregarPublico = useCallback(async () => {
    const [resCursos, resPerguntas] = await Promise.all([
      requisitar('/api/cursos'),
      requisitar('/api/perguntas'),
    ]);
    setCursosPublicos(resCursos.cursos.map(normalizarCurso));
    setPerguntasAtivas(resPerguntas.perguntas);
  }, []);

  const carregarAdmin = useCallback(async (token) => {
    const opcoes = { token };
    const [resCursos, resPerguntas, resDepoimentos, resTestes, resDashboard] =
      await Promise.all([
        requisitar('/api/admin/cursos', opcoes),
        requisitar('/api/admin/perguntas', opcoes),
        requisitar('/api/admin/depoimentos', opcoes),
        requisitar('/api/admin/testes', opcoes),
        requisitar('/api/admin/dashboard', opcoes),
      ]);
    setAdmin({
      cursos: resCursos.cursos.map(normalizarCurso),
      perguntas: resPerguntas.perguntas,
      depoimentos: resDepoimentos.depoimentos,
      testes: resTestes.testes,
      dashboard: resDashboard.dashboard,
    });
  }, []);

  const executarCarga = useCallback(async () => {
    await carregarPublico();
    if (tokenRef.current) {
      try {
        await carregarAdmin(tokenRef.current);
      } catch (erro) {
        if (erro.status === 401) {
          // Token vencido/inválido: volta para o modo público.
          tokenRef.current = null;
          limparSessao();
          setAdministrador(null);
          setAdmin(null);
        } else {
          throw erro;
        }
      }
    }
  }, [carregarAdmin, carregarPublico]);

  const recarregar = useCallback(async () => {
    setCarregando(true);
    setErroApi('');
    try {
      await executarCarga();
    } catch (erro) {
      setErroApi(erro.message);
    } finally {
      setCarregando(false);
    }
  }, [executarCarga]);

  useEffect(() => {
    // Busca inicial na API (sistema externo); os setState acontecem
    // só quando a resposta chega, nos callbacks abaixo.
    // oxlint-disable-next-line react/set-state-in-effect
    executarCarga()
      .catch((erro) => setErroApi(erro.message))
      .finally(() => setCarregando(false));
  }, [executarCarga]);

  const valor = useMemo(() => {
    const cursos = admin?.cursos ?? cursosPublicos;
    const perguntas = admin?.perguntas ?? perguntasAtivas;
    const depoimentos =
      admin?.depoimentos ??
      cursosPublicos.flatMap((curso) => curso.depoimentos);
    const testes = admin?.testes ?? [];
    const token = tokenRef.current;

    async function recarregarTudo() {
      await carregarPublico();
      if (tokenRef.current) await carregarAdmin(tokenRef.current);
    }

    return {
      carregando,
      erroApi,
      recarregar,
      administrador,
      cursos,
      cursosPublicos,
      perguntas,
      perguntasAtivas,
      depoimentos,
      depoimentosPendentes: depoimentos.filter((d) => d.status === 'pendente'),
      testes,
      dashboard: admin?.dashboard ?? null,

      async login(email, senha) {
        const resposta = await requisitar('/api/admin/login', {
          metodo: 'POST',
          corpo: { email, senha },
        });
        tokenRef.current = resposta.token;
        guardarSessao(resposta.token, resposta.administrador);
        setAdministrador(resposta.administrador);
        await carregarAdmin(resposta.token);
        return resposta.administrador;
      },

      sair() {
        tokenRef.current = null;
        limparSessao();
        setAdministrador(null);
        setAdmin(null);
      },

      async salvarCurso(curso) {
        const corpo = {
          slug: curso.slug,
          nome: curso.nome,
          nomeCompleto: curso.nomeCompleto,
          grupo: curso.grupo,
          modalidade: curso.modalidade,
          eixo: curso.eixo || null,
          periodo: curso.periodo,
          vagas: vazioParaNulo(curso.vagas),
          duracao: curso.duracao,
          duracaoSemestres: vazioParaNulo(curso.duracaoSemestres),
          requisito: curso.requisito,
          local: curso.local || null,
          foco: curso.foco,
          descricao: curso.descricao,
          concorrencia: curso.concorrencia || null,
          candidatosVaga: vazioParaNulo(curso.candidatosVaga),
          notaAlta: vazioParaNulo(curso.notaAlta),
          notaMedia: vazioParaNulo(curso.notaMedia),
          ofertaAlternada:
            curso.ofertaAlternada ?? curso.grupo === 'Ofertas Alternadas',
          status: curso.status,
          ordemExibicao: curso.ordemExibicao ?? 999,
          grade: (curso.grade ?? []).map((item, indice) => ({
            modulo: item.modulo,
            materia: item.materia,
            cargaHoraria: item.cargaHoraria ?? item.carga ?? null,
            ordem: indice + 1,
          })),
        };
        if (curso.id) {
          await requisitar(`/api/admin/cursos/${curso.id}`, {
            metodo: 'PUT',
            corpo,
            token,
          });
        } else {
          await requisitar('/api/admin/cursos', { metodo: 'POST', corpo, token });
        }
        await recarregarTudo();
      },

      async excluirCurso(slug) {
        const curso = cursos.find((c) => c.slug === slug);
        if (!curso?.id) throw new Error('Curso não encontrado para excluir.');
        await requisitar(`/api/admin/cursos/${curso.id}`, {
          metodo: 'DELETE',
          token,
        });
        await recarregarTudo();
      },

      async salvarPergunta(pergunta) {
        const corpo = {
          texto: pergunta.texto,
          ordem: pergunta.ordem,
          status: pergunta.status,
          opcoes: pergunta.opcoes.map((opcao, indice) => ({
            texto: opcao.texto,
            ordem: indice + 1,
            // Peso zero não pontua; a API só aceita peso positivo.
            pontos: Object.fromEntries(
              Object.entries(opcao.pontos ?? {}).filter(([, peso]) => Number(peso) > 0),
            ),
          })),
        };
        let salva;
        if (typeof pergunta.id === 'number') {
          salva = (
            await requisitar(`/api/admin/perguntas/${pergunta.id}`, {
              metodo: 'PUT',
              corpo,
              token,
            })
          ).pergunta;
        } else {
          salva = (
            await requisitar('/api/admin/perguntas', { metodo: 'POST', corpo, token })
          ).pergunta;
        }
        // Garante a posição pedida na ordem, renumerando as demais.
        const outras = perguntas
          .filter((p) => p.id !== salva.id)
          .sort((a, b) => a.ordem - b.ordem);
        const destino = Math.min(
          Math.max((pergunta.ordem ?? outras.length + 1) - 1, 0),
          outras.length,
        );
        outras.splice(destino, 0, salva);
        await requisitar('/api/admin/perguntas-ordem', {
          metodo: 'PUT',
          corpo: { ids: outras.map((p) => p.id) },
          token,
        });
        await recarregarTudo();
      },

      async excluirPergunta(id) {
        await requisitar(`/api/admin/perguntas/${id}`, { metodo: 'DELETE', token });
        await recarregarTudo();
      },

      async moverPergunta(id, direcao) {
        await requisitar(`/api/admin/perguntas/${id}/mover`, {
          metodo: 'PATCH',
          corpo: { direcao },
          token,
        });
        await recarregarTudo();
      },

      async salvarDepoimento(depoimento) {
        if (token && typeof depoimento.id === 'number') {
          // Moderação/edição no painel.
          await requisitar(`/api/admin/depoimentos/${depoimento.id}`, {
            metodo: 'PUT',
            corpo: {
              autor: depoimento.autor,
              texto: depoimento.texto,
              cursoSlug: depoimento.cursoSlug,
              status: depoimento.status,
              motivoRecusa: depoimento.motivoRecusa || null,
            },
            token,
          });
          await recarregarTudo();
        } else {
          // Envio público: entra como pendente no banco.
          await requisitar('/api/depoimentos', {
            metodo: 'POST',
            corpo: {
              autor: depoimento.autor,
              texto: depoimento.texto,
              cursoSlug: depoimento.cursoSlug,
            },
          });
        }
      },

      async registrarTeste(teste) {
        await requisitar('/api/testes', {
          metodo: 'POST',
          corpo: {
            cursoSlug: teste.cursoSlug,
            compatibilidade: teste.compatibilidade,
            respostas: teste.respostas,
          },
        });
        if (tokenRef.current) await carregarAdmin(tokenRef.current);
      },
    };
  }, [
    admin,
    administrador,
    carregando,
    carregarAdmin,
    carregarPublico,
    cursosPublicos,
    erroApi,
    perguntasAtivas,
    recarregar,
  ]);

  return <DadosContext.Provider value={valor}>{children}</DadosContext.Provider>;
}
