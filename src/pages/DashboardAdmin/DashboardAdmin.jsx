import { Link } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';
import { useDados } from '../../dados/contexto';

// Dashboard derivado dos dados do estado compartilhado (testes
// registrados no site + exemplos iniciais, depoimentos pendentes).
export function DashboardAdmin() {
  const { cursos, testes, depoimentosPendentes } = useDados();
  const nomeCurso = (slug) => cursos.find((c) => c.slug === slug)?.nome ?? slug;

  const contagem = {};
  testes.forEach((t) => { contagem[t.cursoSlug] = (contagem[t.cursoSlug] ?? 0) + 1; });
  const recomendados = Object.entries(contagem)
    .map(([slug, valor]) => ({ slug, rotulo: nomeCurso(slug), valor }))
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 5);
  const maiorValor = Math.max(1, ...recomendados.map((i) => i.valor));

  const grupos = {};
  testes.forEach((t) => {
    const grupo = cursos.find((c) => c.slug === t.cursoSlug)?.grupo;
    if (grupo) grupos[grupo] = (grupos[grupo] ?? 0) + 1;
  });
  const eixos = Object.entries(grupos)
    .map(([rotulo, valor]) => ({
      rotulo,
      percentual: testes.length ? Math.round((valor / testes.length) * 100) : 0,
    }))
    .sort((a, b) => b.percentual - a.percentual);

  return (
    <>
      <h1>Dashboard</h1>
      <div className="admin-stats">
        <article className="card">
          <p className="admin-stat-rotulo">Testes Realizados</p>
          <p className="admin-stat-valor">{testes.length}</p>
        </article>
        <article className="card">
          <p className="admin-stat-rotulo">Curso Top #1</p>
          <p className="admin-stat-valor admin-stat-texto">{recomendados[0]?.rotulo ?? '—'}</p>
        </article>
        <article className="card">
          <p className="admin-stat-rotulo">Depoimentos Pendentes</p>
          <p className="admin-stat-valor">{depoimentosPendentes.length}</p>
        </article>
      </div>

      <div className="admin-graficos">
        <section className="card">
          <h2><BarChart3 size={20} /> Cursos mais recomendados</h2>
          <div className="admin-barras">
            {recomendados.map((item) => (
              <div key={item.slug} className="admin-barra-coluna">
                <span className="admin-barra-valor">{item.valor}</span>
                <div className="admin-barra" style={{ height: `${(item.valor / maiorValor) * 100}%` }} />
                <span className="admin-barra-rotulo">{item.rotulo}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card">
          <h2>Interesse por Modalidade</h2>
          <ul className="admin-eixos">
            {eixos.map((eixo) => (
              <li key={eixo.rotulo}>
                <div className="admin-eixo-topo">
                  <span>{eixo.rotulo}</span>
                  <strong>{eixo.percentual}%</strong>
                </div>
                <div className="admin-eixo-trilha">
                  <div className="admin-eixo-barra" style={{ width: `${eixo.percentual}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="admin-depoimentos">
        <h2>Depoimentos Aguardando Aprovação</h2>
        {depoimentosPendentes.length === 0 ? (
          <p className="admin-vazio">Nenhum depoimento aguardando aprovação. Fila zerada! 🎉</p>
        ) : (
          <div className="tabela-wrapper">
            <table className="tabela">
              <thead>
                <tr>
                  <th scope="col">Autor</th>
                  <th scope="col">Curso</th>
                  <th scope="col">Depoimento</th>
                  <th scope="col">Ações</th>
                </tr>
              </thead>
              <tbody>
                {depoimentosPendentes.map((d) => (
                  <tr key={d.id}>
                    <td>{d.autor}</td>
                    <td>{nomeCurso(d.cursoSlug)}</td>
                    <td>“{d.texto}”</td>
                    <td>
                      <Link className="admin-link-acao" to={`/admin/depoimentos/${d.id}`}>
                        Analisar
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="aviso">
          Dados salvos neste navegador (localStorage), sem backend por
          enquanto. Inclui exemplos iniciais ilustrativos.
        </p>
      </section>
    </>
  );
}
