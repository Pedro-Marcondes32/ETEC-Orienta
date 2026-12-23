import { Eye } from 'lucide-react';
import { Logo } from '../../componentes/Logo/logo';
import { BotaoVermelho } from '../../componentes/Botoes/Vermelho/BotaoVermelho';
import './Login.css';

export function Login({ irParaHome }) {
  return (
    <div className="login-page">
      {/* Troque o <a> por este <button> */}
      <button type="button" onClick={irParaHome} className="link-voltar">
        ← Voltar para o portal
      </button>

      {/* Card centralizado */}
      <div className="login-card">
        <div className="login-logo">
          <Logo />
        </div>

        <h2>Acesso Restrito — Coordenação</h2>

        <form className="login-form">
          <div className="campo-grupo">
            <label htmlFor="email">E-mail</label>
            <input 
              type="email" 
              id="email" 
              placeholder="coordenacao@exemplo.sp.gov.br" 
            />
          </div>

          <div className="campo-grupo">
            <label htmlFor="senha">Senha</label>
            <div className="input-senha-wrapper">
              <input 
                type="password" 
                id="senha" 
                placeholder="Digite sua senha" 
              />
              <button type="button" className="btn-olho" title="Mostrar senha">
                <Eye size={18} color="#212529" />
              </button>
            </div>
          </div>

          <div className="login-botao">
            <BotaoVermelho>Entrar no Painel</BotaoVermelho>
          </div>
        </form>
      </div>
    </div>
  );
}
