import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useDados } from '../../dados/contexto';

function formatarData(iso) {
  const [ano, mes, dia] = iso.slice(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
}

function escaparCsv(valor) {
  return `"${String(valor).replace(/"/g, '""')}"`;
}

export function RelatorioTestes() {
  const { cursos, testes } = useDados();
  const [de, setDe] = useState('');
  const [ate, setAte] = useState('');
  const [cursoSlug, setCursoSlug] = useState('todos');
  const [selecionado, setSelecionado] = useState(null);

  const nomeCurso = (slug) => cursos.find((c) => c.slug === slug)?.nome ?? slug;

  const filtrados = useMemo(
    () =>
      testes.filter((teste) => {
        const data = teste.data.slice(0, 10);
        if (de && data < de) return false;
        if (ate && data > ate) return false;
        if (cursoSlug !== 'todos' && teste.cursoSlug !== cursoSlug) return false;
        return true;
      }),
    [testes, de, ate, cursoSlug],
  );

  function exportarCsv() {
    const linhas = [
      ['Data', 'Curso recomendado', 'Compatibilidade (%)'].join(';'),
      ...filtrados.map((teste) =>
        [
          formatarData(teste.data),
          escaparCsv(nomeCurso(teste.cursoSlug)),
          teste.compatibilidade,
        ].join(';'),
      ),
    ];
    const blob = new Blob(['﻿' + linhas.join('\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'relatorio-de-testes.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <div className="admin-cabecalho">
        <h1>Relatório de Testes</h1>
        <div className="admin-cabecalho-acoes">
          <button type="button" className="admin-btn-primario" onClick={exportarCsv}>
            <Download size={18} /> Exportar CSV
          </button>
        </div>
      </div>

      <div className="admin-filtros">
        <div className="campo">
          <label htmlFor="filtro-de">De</label>
          <input id="filtro-de" type="date" value={de} onChange={(e) => setDe(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor="filtro-ate">Até</label>
          <input id="filtro-ate" type="date" value={ate} onChange={(e) => setAte(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor="filtro-curso">Curso</label>
          <select id="filtro-curso" value={cursoSlug} onChange={(e) => setCursoSlug(e.target.value)}>
            <option value="todos">Todos os cursos</option>
            {cursos.map((curso) => (
              <option key={curso.slug} value={curso.slug}>{curso.nome}</option>
            ))}
          </select>
        </div>
      </div>

      {filtrados.length === 0 ? (
        <p className="admin-vazio">Nenhum teste encontrado com esses filtros.</p>
      ) : (
        <div className="tabela-wrapper">
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Data</th>
                <th scope="col">Curso recomendado</th>
                <th scope="col">Compatibilidade</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((teste) => (
                <tr key={teste.id}>
                  <td>{formatarData(teste.data)}</td>
                  <td>{nomeCurso(teste.cursoSlug)}</td>
                  <td>{teste.compatibilidade}%</td>
                  <td>
                    <button
                      type="button"
                      className="admin-link-acao"
                      onClick={() => setSelecionado(teste)}
                    >
                      Ver respostas
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="aviso">
        {filtrados.length} teste(s) no filtro atual. Testes feitos no site
        entram aqui automaticamente; os demais são exemplos iniciais.
      </p>

      {selecionado && (
        <div className="admin-modal-fundo" role="dialog" aria-modal="true" aria-labelledby="respostas-titulo">
          <div className="admin-modal" style={{ maxWidth: 640, maxHeight: '85vh', overflowY: 'auto' }}>
            <h2 id="respostas-titulo">
              Respostas do teste — {nomeCurso(selecionado.cursoSlug)} ({selecionado.compatibilidade}%)
            </h2>
            <p>Realizado em {formatarData(selecionado.data)}.</p>
            <ol className="admin-respostas">
              {selecionado.respostas.map((resposta, indice) => (
                <li key={indice}>
                  <p className="pergunta">{indice + 1}. {resposta.pergunta}</p>
                  <p className="alternativa">→ {resposta.alternativa}</p>
                </li>
              ))}
            </ol>
            <div className="admin-modal-acoes">
              <button type="button" className="admin-btn-secundario" onClick={() => setSelecionado(null)}>
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
