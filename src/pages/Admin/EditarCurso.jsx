import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useDados } from '../../dados/contexto';
import { gerarSlug } from '../../dados/util';

const PERIODOS = ['Manhã', 'Tarde', 'Noite', 'Integral (Manhã e Tarde)'];
const GRUPOS = ['Ensino Médio e Integrados', 'Técnicos Noturnos', 'Ofertas Alternadas'];

function cursoVazio() {
  return {
    slug: '',
    nome: '',
    nomeCompleto: '',
    grupo: 'Técnicos Noturnos',
    modalidade: 'Ensino Técnico (Modular/Subsequente)',
    eixo: '',
    periodo: 'Noite',
    vagas: 40,
    duracao: '3 semestres (1 ano e meio)',
    duracaoSemestres: 3,
    requisito: 'Ensino Médio concluído ou cursando a partir da 2ª série',
    foco: '',
    descricao: '',
    concorrencia: '',
    candidatosVaga: '',
    notaAlta: 40,
    notaMedia: 33,
    status: 'rascunho',
    grade: [],
    depoimentos: [],
  };
}

export function EditarCurso() {
  const { slug } = useParams();
  const { cursos, salvarCurso } = useDados();
  const navigate = useNavigate();
  const existente = slug ? cursos.find((c) => c.slug === slug) : null;
  const [form, setForm] = useState(() =>
    existente ? { ...existente, grade: existente.grade ?? [] } : cursoVazio(),
  );
  const [erro, setErro] = useState('');

  if (slug && !existente) return <Navigate to="/admin/cursos" replace />;

  const campo = (nome) => ({
    value: form[nome] ?? '',
    onChange: (e) => setForm((f) => ({ ...f, [nome]: e.target.value })),
  });

  function atualizarMateria(indice, nome, valor) {
    setForm((f) => ({
      ...f,
      grade: f.grade.map((m, i) => (i === indice ? { ...m, [nome]: valor } : m)),
    }));
  }

  async function salvar(evento) {
    evento.preventDefault();
    if (!form.nome.trim()) {
      setErro('Informe o nome do curso.');
      return;
    }
    const candidatos = form.candidatosVaga === '' ? '' : Number(form.candidatosVaga);
    const curso = {
      ...form,
      slug: existente ? existente.slug : gerarSlug(form.nome, cursos),
      nome: form.nome.trim(),
      nomeCompleto: form.nomeCompleto.trim() || form.nome.trim(),
      vagas: form.vagas === '' ? null : Number(form.vagas),
      duracaoSemestres: form.duracaoSemestres === '' ? '' : Number(form.duracaoSemestres),
      candidatosVaga: candidatos,
      concorrencia:
        candidatos === ''
          ? form.concorrencia || 'Conforme edital (ilustrativo)'
          : `${String(candidatos).replace('.', ',')} candidatos/vaga (ilustrativo)`,
      grade: form.grade.filter((m) => m.materia.trim()),
    };
    try {
      await salvarCurso(curso);
      navigate('/admin/cursos');
    } catch (erroSalvar) {
      setErro(erroSalvar.message);
    }
  }

  return (
    <form onSubmit={salvar}>
      <div className="admin-cabecalho">
        <h1>{existente ? 'Editar Curso' : 'Novo Curso'}</h1>
        <div className="admin-cabecalho-acoes">
          <Link className="admin-btn-secundario" to="/admin/cursos">Cancelar</Link>
          <button type="submit" className="admin-btn-primario">Salvar curso</button>
        </div>
      </div>

      {erro && <p className="erro-form admin-feedback">{erro}</p>}

      <div className="card admin-form">
        <div className="admin-form-grade">
          <div className="campo">
            <label htmlFor="curso-nome">Nome do curso</label>
            <input id="curso-nome" required {...campo('nome')} />
          </div>
          <div className="campo">
            <label htmlFor="curso-eixo">Eixo tecnológico</label>
            <input id="curso-eixo" placeholder="Ex.: Informação e Comunicação" {...campo('eixo')} />
          </div>
        </div>
        <div className="admin-form-grade">
          <div className="campo">
            <label htmlFor="curso-duracao-sem">Duração (semestres)</label>
            <input id="curso-duracao-sem" type="number" min="1" max="12" {...campo('duracaoSemestres')} />
          </div>
          <div className="campo">
            <label htmlFor="curso-periodo">Período</label>
            <select id="curso-periodo" {...campo('periodo')}>
              {[...new Set([...PERIODOS, form.periodo])].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="curso-candidatos">Candidatos por vaga</label>
            <input id="curso-candidatos" type="number" min="0" step="0.1" {...campo('candidatosVaga')} />
          </div>
          <div className="campo">
            <label htmlFor="curso-status">Status</label>
            <select id="curso-status" {...campo('status')}>
              <option value="publicado">Publicado</option>
              <option value="rascunho">Rascunho</option>
            </select>
          </div>
        </div>
        <div className="admin-form-grade">
          <div className="campo">
            <label htmlFor="curso-grupo">Modalidade (grupo)</label>
            <select id="curso-grupo" {...campo('grupo')}>
              {GRUPOS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="curso-duracao">Duração (texto exibido)</label>
            <input id="curso-duracao" {...campo('duracao')} />
          </div>
          <div className="campo">
            <label htmlFor="curso-vagas">Vagas</label>
            <input id="curso-vagas" type="number" min="0" {...campo('vagas')} />
          </div>
        </div>
        <div className="campo">
          <label htmlFor="curso-visao">Visão geral</label>
          <textarea id="curso-visao" rows={4} {...campo('descricao')} />
        </div>
        <div className="campo">
          <label htmlFor="curso-foco">Foco do curso</label>
          <textarea id="curso-foco" rows={3} {...campo('foco')} />
        </div>

        <h2>Grade Curricular</h2>
        {form.grade.length === 0 && (
          <p className="aviso">
            Nenhuma matéria cadastrada. Sem grade, a página pública mostra
            foco e estrutura do curso.
          </p>
        )}
        {form.grade.map((materia, indice) => (
          <div className="admin-grade-linha" key={indice}>
            <div className="campo">
              <label htmlFor={`modulo-${indice}`}>Módulo</label>
              <input
                id={`modulo-${indice}`}
                placeholder="1º Módulo"
                value={materia.modulo}
                onChange={(e) => atualizarMateria(indice, 'modulo', e.target.value)}
              />
            </div>
            <div className="campo">
              <label htmlFor={`materia-${indice}`}>Matéria</label>
              <input
                id={`materia-${indice}`}
                value={materia.materia}
                onChange={(e) => atualizarMateria(indice, 'materia', e.target.value)}
              />
            </div>
            <div className="campo">
              <label htmlFor={`carga-${indice}`}>Carga horária</label>
              <input
                id={`carga-${indice}`}
                placeholder="Ex.: 80h"
                value={materia.carga}
                onChange={(e) => atualizarMateria(indice, 'carga', e.target.value)}
              />
            </div>
            <button
              type="button"
              className="admin-link-acao perigo"
              onClick={() =>
                setForm((f) => ({ ...f, grade: f.grade.filter((_, i) => i !== indice) }))
              }
            >
              Remover
            </button>
          </div>
        ))}
        <div>
          <button
            type="button"
            className="admin-btn-secundario"
            onClick={() =>
              setForm((f) => ({
                ...f,
                grade: [
                  ...f.grade,
                  { modulo: `${f.grade.length + 1}º Módulo`, materia: '', carga: '' },
                ],
              }))
            }
          >
            + Adicionar matéria
          </button>
        </div>
        <p className="aviso">
          Candidatos por vaga é valor ilustrativo. Salvar reflete nas telas
          públicas; rascunho tira o curso do portal, do quiz e do comparador.
        </p>
      </div>
    </form>
  );
}
