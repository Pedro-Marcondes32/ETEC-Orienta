import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Navbar } from '../../componentes/Navbar/Navbar';
import { Rodape } from '../../componentes/Rodape/Rodape';
import { buscarCurso, cursos } from '../../dados/cursos';
import '../paginas.css';
import './Comparador.css';

const criterios = [
  { rotulo: 'Duração', valor: (curso) => curso.duracao },
  { rotulo: 'Período', valor: (curso) => curso.periodo },
  { rotulo: 'Eixo Tecnológico', valor: (curso) => curso.eixo },
  { rotulo: 'Foco Principal', valor: (curso) => curso.foco },
  { rotulo: 'Principais Matérias', valor: (curso) => curso.materias },
  { rotulo: 'Demanda no Vestibulinho', valor: (curso) => curso.concorrencia },
  { rotulo: 'Áreas de Atuação', valor: (curso) => curso.areas },
];

function slugValido(slug, padrao) {
  return buscarCurso(slug) ? slug : padrao;
}

export function Comparador() {
  const [parametros] = useSearchParams();
  const [slugA, setSlugA] = useState(() =>
    slugValido(parametros.get('a'), 'desenvolvimento-de-sistemas'),
  );
  const [slugB, setSlugB] = useState(() =>
    slugValido(parametros.get('b'), 'administracao'),
  );

  const cursoA = buscarCurso(slugA);
  const cursoB = buscarCurso(slugB);

  return (
    <div className="pagina">
      <Navbar />
      <main className="pagina-conteudo">
        <h1>Compare os Cursos Lado a Lado</h1>
        <p className="pagina-subtitulo">
          Escolha dois cursos e compare duração, matérias, concorrência e
          áreas de atuação.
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
