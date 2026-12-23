import { Code, Briefcase, FlaskConical, GraduationCap } from 'lucide-react';
import { Logo } from '../../componentes/Logo/logo';
import { BotaoBranco } from '../../componentes/Botoes/Branco/BotaoBranco';
import './Home.css';


export function Home({ irParaLogin }) {
  return (
    <div className="home-container">
      <header className="navbar">
        <div className="navbar-conteudo">
          <Logo />

          <nav className="navbar-links">
            <a href="#" className="ativo">Início</a>
            <a href="#">Cursos</a>
            <a href="#">Quiz Vocacional</a>
            <a href="#">Comparador</a>
            <a href="#">Simulador de Nota</a>
          </nav>

          {/* Troque o <a> por este <button> */}
          <button type="button" onClick={irParaLogin} className="btn-area-restrita">
            Área Restrita
          </button>
        </div>
      </header>

      {/* 2. BANNER PRINCIPAL */}
      <section className="hero-section">
        <div className="hero-conteudo">
          <div className="hero-texto">
            <h1>Descubra qual curso técnico da ETEC combina com você</h1>
            <p>
              Responda a um teste rápido, compare grades e simule sua nota
              antes de se inscrever no Vestibulinho.
            </p>
            <div className="hero-acao">
                <button type="button" className="btn-vermelho">Fazer Teste Vocacional Agora
    </button>
            </div>
          </div>

          <div className="hero-imagem">
            <div className="ilustracao-card">
              <svg viewBox="0 0 300 220" width="100%" height="100%">
                <circle cx="95" cy="70" r="24" fill="#B5835A" />
                <path d="M55 150 C55 110, 135 110, 135 150 Z" fill="#B20000" />
                <rect x="65" y="118" width="60" height="36" rx="4" fill="#6C757D" />

                <circle cx="205" cy="70" r="24" fill="#8D5524" />
                <path d="M165 150 C165 110, 245 110, 245 150 Z" fill="#2F4838" />
                <rect x="175" y="118" width="60" height="36" rx="4" fill="#343A40" />

                <rect x="135" y="146" width="32" height="8" rx="2" fill="#198754" />
                <rect x="35" y="154" width="230" height="12" rx="4" fill="#F4A261" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* 3. COMO FUNCIONA */}
      <section className="secao-clara">
        <div className="container-padrao">
          <h2>Como Funciona</h2>

          <div className="grid-3-colunas">
            <div className="card-padrao">
              <span className="numero-passo">1</span>
              <h3>Responda ao Quiz</h3>
              <p>10 perguntas sobre seus interesses e seu jeito de trabalhar.</p>
            </div>

            <div className="card-padrao">
              <span className="numero-passo">2</span>
              <h3>Compare as Grades</h3>
              <p>Veja matérias, períodos e áreas de atuação lado a lado.</p>
            </div>

            <div className="card-padrao">
              <span className="numero-passo">3</span>
              <h3>Simule sua Nota</h3>
              <p>Estime sua pontuação no Vestibulinho com os bônus.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CURSOS EM DESTAQUE */}
      <section className="secao-branca">
        <div className="container-padrao">
          <h2>Cursos em Destaque</h2>

          <div className="grid-3-colunas">
            <div className="card-padrao card-curso">
              <div>
                <Code size={28} color="#B20000" className="icone-curso" />
                <h3>Desenvolvimento de Sistemas</h3>
                <p className="info-curso">3 semestres · Tarde ou Noite</p>
              </div>
              <BotaoBranco>Ver detalhes</BotaoBranco>
            </div>

            <div className="card-padrao card-curso">
              <div>
                <Briefcase size={28} color="#B20000" className="icone-curso" />
                <h3>Administração</h3>
                <p className="info-curso">3 semestres · Manhã ou Noite</p>
              </div>
              <BotaoBranco>Ver detalhes</BotaoBranco>
            </div>

            <div className="card-padrao card-curso">
              <div>
                <FlaskConical size={28} color="#B20000" className="icone-curso" />
                <h3>Química</h3>
                <p className="info-curso">3 semestres · Noite</p>
              </div>
              <BotaoBranco>Ver detalhes</BotaoBranco>
            </div>
          </div>
        </div>
      </section>

      {/* 5. RODAPÉ */}
      <footer className="footer">
        <div className="footer-conteudo">
          <div className="footer-logo">
            <GraduationCap size={24} color="#FFFFFF" />
            <span>ETEC Orienta</span>
          </div>
          <p>ETEC · Centro Paula Souza · Governo do Estado de São Paulo</p>
          <p className="footer-aviso">
            Projeto acadêmico, sem vínculo oficial. Confirme as informações no edital do Vestibulinho.
          </p>
        </div>
      </footer>
    </div>
  );
}
