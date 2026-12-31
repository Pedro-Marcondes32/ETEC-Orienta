import { useState } from 'react';
import { Navbar } from '../../componentes/Navbar/Navbar';
import { Rodape } from '../../componentes/Rodape/Rodape';
import { BotaoVermelho } from '../../componentes/Botoes/Vermelho/BotaoVermelho';
import { useDados } from '../../dados/contexto';
import '../paginas.css';
import './Simulador.css';

// Exemplo: 35 acertos + bônus de escola pública (10%) = 38,5 pontos.
// Os limites de cada curso (notaAlta/notaMedia em dados/cursos.js) e a
// concorrência são ilustrativos: não constam da base da ETEC MAM nem
// representam notas de corte oficiais do Vestibulinho.
function classificar(nota, curso) {
  if (nota >= curso.notaAlta) {
    return { rotulo: 'Alta Chance', classe: 'badge badge-sucesso' };
  }
  if (nota >= curso.notaMedia) {
    return { rotulo: 'Na Média', classe: 'badge badge-alerta' };
  }
  return { rotulo: 'Concorrido', classe: 'badge badge-perigo' };
}

export function Simulador() {
  const { cursosPublicos: cursos } = useDados();
  const [acertos, setAcertos] = useState(35);
  const [escolaPublica, setEscolaPublica] = useState(true);
  const [afrodescendente, setAfrodescendente] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [erro, setErro] = useState('');

  function calcular(evento) {
    evento.preventDefault();
    const valor = Number(acertos);
    if (!Number.isInteger(valor) || valor < 0 || valor > 50) {
      setErro('Informe um número inteiro de questões entre 0 e 50.');
      setResultado(null);
      return;
    }
    setErro('');
    const bonus = (escolaPublica ? 0.1 : 0) + (afrodescendente ? 0.03 : 0);
    setResultado(valor * (1 + bonus));
  }

  return (
    <div className="pagina">
      <Navbar />
      <main className="pagina-conteudo">
        <h1>Simulador de Nota do Vestibulinho</h1>
        <p className="pagina-subtitulo">
          Informe quantas questões você acertou e os bônus que se aplicam a
          você para estimar sua pontuação final.
        </p>

        <div className="simulador-grade">
          <form className="card simulador-form" onSubmit={calcular}>
            <div className="campo">
              <label htmlFor="acertos">
                Quantas questões você acertou? (0 a 50)
              </label>
              <input
                id="acertos"
                type="number"
                min="0"
                max="50"
                step="1"
                value={acertos}
                onChange={(evento) => setAcertos(evento.target.value)}
              />
              <input
                type="range"
                min="0"
                max="50"
                step="1"
                aria-label="Acertos (controle deslizante)"
                value={Number(acertos) || 0}
                onChange={(evento) => setAcertos(evento.target.value)}
              />
            </div>

            <label className="simulador-check">
              <input
                type="checkbox"
                checked={escolaPublica}
                onChange={(evento) => setEscolaPublica(evento.target.checked)}
              />
              Escolaridade Pública +10%
            </label>

            <label className="simulador-check">
              <input
                type="checkbox"
                checked={afrodescendente}
                onChange={(evento) => setAfrodescendente(evento.target.checked)}
              />
              Afrodescendente +3%
            </label>

            {erro && <p className="erro-form">{erro}</p>}

            <BotaoVermelho type="submit">Calcular Pontuação</BotaoVermelho>
          </form>

          <section className="card simulador-resultado" aria-live="polite">
            <h2>Nota Final Simulada</h2>
            {resultado === null ? (
              <p className="simulador-vazio">
                Preencha ao lado e toque em “Calcular Pontuação” para ver sua
                estimativa.
              </p>
            ) : (
              <>
                <p className="simulador-nota">
                  {resultado.toLocaleString('pt-BR', {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 2,
                  })}{' '}
                  pontos
                </p>
                <ul className="simulador-cursos">
                  {cursos
                    .filter((curso) => !curso.ofertaAlternada)
                    .map((curso) => {
                    const situacao = classificar(resultado, curso);
                    return (
                      <li key={curso.slug}>
                        <span>{curso.nome}</span>
                        <span className={situacao.classe}>{situacao.rotulo}</span>
                      </li>
                      );
                    })}
                </ul>
              </>
            )}
            <p className="aviso">
              Estimativa ilustrativa. Não garante aprovação.
            </p>
          </section>
        </div>
      </main>
      <Rodape />
    </div>
  );
}
