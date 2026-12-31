import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Navbar } from '../../componentes/Navbar/Navbar';
import { Rodape } from '../../componentes/Rodape/Rodape';
import { useDados } from '../../dados/contexto';
import '../paginas.css';
import './Comparador.css';

const criterios = [
  { rotulo: 'Modalidade', valor: (curso) => curso.modalidade },
  { rotulo: 'Duração', valor: (curso) => curso.duracao },
  { rotulo: 'Período', valor: (curso) => curso.periodo },
  {
    rotulo: 'Vagas',
    valor: (curso) => curso.vagas ?? 'Conforme edital do Vestibulinho',
  },
  { rotulo: 'Requisito', valor: (curso) => curso.requisito },
  { rotulo: 'Foco do Curso', valor: (curso) => curso.foco },
  { rotulo: 'Demanda no Vestibulinho', valor: (curso) => curso.concorrencia },
];

export function Comparador() {
  const { cursosPublicos: cursos } = useDados();
  const buscarCurso = (slug) => cursos.find((c) => c.slug === slug);
  const slugValido = (slug, padrao) =>
    buscarCurso(slug) ? slug : (buscarCurso(padrao) ? padrao : cursos[0]?.slug);
  const [parametros] = useSearchParams();
  const [slugA, setSlugA] = useState(() =>
    slugValido(parametros.get('a'), 'desenvolvimento-de-sistemas-mtec-pi'),
  );
  const [slugB, setSlugB] = useState(() =>
    slugValido(parametros.get('b'), 'desenvolvimento-de-sistemas-ams'),
  );

  const cursoA = buscarCurso(slugA) ?? cursos[0];
  const cursoB = buscarCurso(slugB) ?? cursos[1] ?? cursos[0];

  return (
    <div className="pagina">
      <Navbar />
      <main className="pagina-conteudo">
        <h1>Compare os Cursos Lado a Lado</h1>
        <p className="pagina-subtitulo">
          Escolha dois cursos da ETEC MAM e compare modalidade, duração,
          período, vagas e foco. A concorrência exibida é ilustrativa.
        </p>

        <div className="comparador-seletores">
          <div className="campo">
            <label htmlFor="curso-a">Curso A</label>
            <select
              id="curso-a"
              value={slugA}
              onChange={(evento) => setSlugA(evento.target.value)}
            >
              {cursos.map((curso) => (
                <option key={curso.slug} value={curso.slug}>
                  {curso.nome}
                </option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="curso-b">Curso B</label>
            <select
              id="curso-b"
              value={slugB}
              onChange={(evento) => setSlugB(evento.target.value)}
            >
              {cursos.map((curso) => (
                <option key={curso.slug} value={curso.slug}>
                  {curso.nome}
                </option>
              ))}
            </select>
          </div>
        </div>

        {slugA === slugB && (
          <p className="erro-form comparador-aviso">
            Você escolheu o mesmo curso dos dois lados. Selecione cursos
            diferentes para comparar.
          </p>
        )}

        <div className="tabela-wrapper">
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Critério</th>
                <th scope="col">
                  <Link to={`/cursos/${cursoA.slug}`}>{cursoA.nome}</Link>
                </th>
                <th scope="col">
                  <Link to={`/cursos/${cursoB.slug}`}>{cursoB.nome}</Link>
                </th>
              </tr>
            </thead>
            <tbody>
              {criterios.map((criterio) => (
                <tr key={criterio.rotulo}>
                  <th scope="row">{criterio.rotulo}</th>
                  <td>{criterio.valor(cursoA)}</td>
                  <td>{criterio.valor(cursoB)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
      <Rodape />
    </div>
  );
}
