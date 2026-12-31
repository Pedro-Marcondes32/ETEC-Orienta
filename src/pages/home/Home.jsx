import { Link } from 'react-router-dom';
import { Code, Bot, HeartPulse } from 'lucide-react';
import { instituicao } from '../../dados/cursos';
import { Navbar } from '../../componentes/Navbar/Navbar';
import { Rodape } from '../../componentes/Rodape/Rodape';
import { BotaoBranco } from '../../componentes/Botoes/Branco/BotaoBranco';
import './Home.css';


export function Home() {
  return (
    <div className="home-container">
      <Navbar />

      {/* 2. BANNER PRINCIPAL */}
      <section className="hero-section">
        <div className="hero-conteudo">
          <div className="hero-texto">
            <h1>Descubra qual curso da ETEC MAM combina com você</h1>
            <p>
              Cursos da ETEC Monsenhor Antônio Magliano, em Garça/SP.
              Responda a um teste rápido, compare os cursos e simule sua
              nota antes de se inscrever no Vestibulinho.
            </p>
            <div className="hero-acao">
                <Link to="/quiz" className="btn-vermelho">Fazer Teste Vocacional Agora</Link>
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
              <h3>Compare os Cursos</h3>
              <p>Veja modalidade, período, duração e foco lado a lado.</p>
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
                <h3>Desenvolvimento de Sistemas (M-Tec-PI)</h3>
                <p className="info-curso">3 anos · Integral · 40 vagas</p>
              </div>
              <BotaoBranco to="/cursos/desenvolvimento-de-sistemas-mtec-pi">Ver detalhes</BotaoBranco>
            </div>

            <div className="card-padrao card-curso">
              <div>
                <Bot size={28} color="#B20000" className="icone-curso" />
                <h3>Mecatrônica (AMS)</h3>
                <p className="info-curso">3 anos · Manhã · 40 vagas</p>
              </div>
              <BotaoBranco to="/cursos/mecatronica-ams">Ver detalhes</BotaoBranco>
            </div>

            <div className="card-padrao card-curso">
              <div>
                <HeartPulse size={28} color="#B20000" className="icone-curso" />
                <h3>Enfermagem</h3>
                <p className="info-curso">4 semestres · Noite · 40 vagas</p>
              </div>
              <BotaoBranco to="/cursos/enfermagem">Ver detalhes</BotaoBranco>
            </div>
          </div>
        </div>
      </section>

      {/* 5. A ETEC MAM E AS MODALIDADES */}
      <section className="secao-clara">
        <div className="container-padrao">
          <h2>Conheça a ETEC MAM</h2>
          <div className="grid-3-colunas">
            <div className="card-padrao">
              <h3>M-Tec</h3>
              <p>
                Ensino Médio junto com o curso técnico, na mesma escola, em
                3 anos. Pode ser integral (M-Tec-PI) ou noturno (M-Tec-N).
              </p>
            </div>
            <div className="card-padrao">
              <h3>AMS</h3>
              <p>
                Ensino Médio + técnico na ETEC e, ao concluir, ingresso
                direto no ensino superior da Fatec Garça, sem vestibular:
                5 anos no total até o tecnólogo.
              </p>
            </div>
            <div className="card-padrao">
              <h3>Técnicos Noturnos</h3>
              <p>
                Formação profissional à noite para quem concluiu o Ensino
                Médio ou está a partir da 2ª série. Ingresso pelo
                Vestibulinho, processo seletivo semestral.
              </p>
            </div>
          </div>
          <p className="info-curso" style={{ marginTop: '24px' }}>
            {instituicao.nome} · {instituicao.mantenedora}. Sede:{' '}
            {instituicao.enderecoSede}. Telefones: {instituicao.telefones}.
            Site oficial: {instituicao.site}.
          </p>
        </div>
      </section>

      <Rodape />
    </div>
  );
}
