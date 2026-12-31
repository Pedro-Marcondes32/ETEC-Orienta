import { useState } from 'react';
import {
  BookOpenText,
  Bot,
  Briefcase,
  CircuitBoard,
  Code,
  Cog,
  HardHat,
  HeartPulse,
  Megaphone,
  MonitorCog,
  Search,
  ShieldAlert,
  Siren,
} from 'lucide-react';
import { Navbar } from '../../componentes/Navbar/Navbar';
import { Rodape } from '../../componentes/Rodape/Rodape';
import { BotaoBranco } from '../../componentes/Botoes/Branco/BotaoBranco';
import { useDados } from '../../dados/contexto';
import '../paginas.css';
import './Cursos.css';

const icones = {
  'ensino-medio-linguagens': BookOpenText,
  'desenvolvimento-de-sistemas-mtec-pi': Code,
  'desenvolvimento-de-sistemas-ams': Code,
  'eletronica-mtec-n': CircuitBoard,
  'mecatronica-ams': Bot,
  administracao: Briefcase,
  'defesa-civil': Siren,
  enfermagem: HeartPulse,
  informatica: MonitorCog,
  mecanica: Cog,
  'seguranca-do-trabalho': HardHat,
  'eletronica-modular': CircuitBoard,
  marketing: Megaphone,
  'higiene-ocupacional': ShieldAlert,
};

export function Cursos() {
  const { cursosPublicos: cursos } = useDados();
  const [busca, setBusca] = useState('');
  const [grupo, setGrupo] = useState('todos');

  const grupos = ['todos', ...new Set(cursos.map((curso) => curso.grupo))];
  const filtrados = cursos.filter((curso) => {
    const termo = busca.trim().toLowerCase();
    const combinaBusca =
      curso.nome.toLowerCase().includes(termo) ||
      curso.nomeCompleto.toLowerCase().includes(termo);
    const combinaGrupo = grupo === 'todos' || curso.grupo === grupo;
    return combinaBusca && combinaGrupo;
  });

  return (
    <div className="pagina">
      <Navbar />
      <main className="pagina-conteudo">
        <h1>Cursos da ETEC MAM</h1>
        <p className="pagina-subtitulo">
          Ensino Médio, integrados (M-Tec e AMS) e técnicos noturnos da
          ETEC Monsenhor Antônio Magliano, em Garça/SP. Ingresso pelo
          Vestibulinho.
        </p>

        <div className="cursos-filtros">
          <div className="campo cursos-busca">
            <label htmlFor="busca-curso">
              <Search size={16} /> Buscar curso
            </label>
            <input
              id="busca-curso"
              type="search"
              placeholder="Ex.: Enfermagem"
              value={busca}
              onChange={(evento) => setBusca(evento.target.value)}
            />
          </div>
          <div className="campo">
            <label htmlFor="grupo-curso">Modalidade</label>
            <select
              id="grupo-curso"
              value={grupo}
              onChange={(evento) => setGrupo(evento.target.value)}
            >
              {grupos.map((item) => (
                <option key={item} value={item}>
                  {item === 'todos' ? 'Todas as modalidades' : item}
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
                      {curso.vagas ? ` · ${curso.vagas} vagas` : ''}
                    </p>
                    <p className="curso-eixo">
                      {curso.ofertaAlternada
                        ? 'Oferta alternada · conforme edital do Vestibulinho'
                        : curso.modalidade}
                    </p>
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
