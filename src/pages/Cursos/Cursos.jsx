import { useState } from 'react';
import { Briefcase, Code, FlaskConical, Search, Truck } from 'lucide-react';
import { Navbar } from '../../componentes/Navbar/Navbar';
import { Rodape } from '../../componentes/Rodape/Rodape';
import { BotaoBranco } from '../../componentes/Botoes/Branco/BotaoBranco';
import { cursos } from '../../dados/cursos';
import '../paginas.css';
import './Cursos.css';

const icones = {
  'desenvolvimento-de-sistemas': Code,
  administracao: Briefcase,
  quimica: FlaskConical,
  logistica: Truck,
};

export function Cursos() {
  const [busca, setBusca] = useState('');
  const [eixo, setEixo] = useState('todos');

  const eixos = ['todos', ...new Set(cursos.map((curso) => curso.eixo))];
  const filtrados = cursos.filter((curso) => {
    const combinaBusca = curso.nome
      .toLowerCase()
      .includes(busca.trim().toLowerCase());
    const combinaEixo = eixo === 'todos' || curso.eixo === eixo;
    return combinaBusca && combinaEixo;
  });

  return (
    <div className="pagina">
      <Navbar />
      <main className="pagina-conteudo">
        <h1>Cursos Técnicos</h1>
        <p className="pagina-subtitulo">
          Conheça os cursos, veja a grade curricular de cada um e descubra
          qual combina com você.
        </p>

        <div className="cursos-filtros">
          <div className="campo cursos-busca">
            <label htmlFor="busca-curso">
              <Search size={16} /> Buscar curso
            </label>
            <input
              id="busca-curso"
              type="search"
              placeholder="Ex.: Administração"
              value={busca}
              onChange={(evento) => setBusca(evento.target.value)}
            />
          </div>
          <div className="campo">
            <label htmlFor="eixo-curso">Eixo tecnológico</label>
            <select
              id="eixo-curso"
              value={eixo}
              onChange={(evento) => setEixo(evento.target.value)}
            >
              {eixos.map((item) => (
                <option key={item} value={item}>
                  {item === 'todos' ? 'Todos os eixos' : item}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filtrados.length === 0 ? (
          <p className="cursos-vazio">
            Nenhum curso encontrado com esse filtro. Tente outra busca.
          </p>
        ) : (
          <div className="grade-cards">
            {filtrados.map((curso) => {
              const Icone = icones[curso.slug] ?? Code;
              return (
                <article key={curso.slug} className="card curso-card">
                  <div>
                    <Icone size={28} color="#B20000" className="icone-curso" />
                    <h2>{curso.nome}</h2>
                    <p className="info-curso">
                      {curso.duracao} · {curso.periodo}
                    </p>
                    <p className="curso-eixo">{curso.eixo}</p>
                    <p className="curso-descricao">{curso.descricao}</p>
                  </div>
                  <BotaoBranco to={`/cursos/${curso.slug}`}>
                    Ver detalhes
                  </BotaoBranco>
                </article>
              );
            })}
          </div>
        )}
      </main>
      <Rodape />
    </div>
  );
}
