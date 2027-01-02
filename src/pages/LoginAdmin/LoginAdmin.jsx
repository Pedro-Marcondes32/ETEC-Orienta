import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { Logo } from '../../componentes/Logo/logo';
import { BotaoVermelho } from '../../componentes/Botoes/Vermelho/BotaoVermelho';
import { useDados } from '../../dados/contexto';
import '../paginas.css';
import './Login.css';

export function Login() {
  const navegar = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState('');
  const [entrando, setEntrando] = useState(false);
  const { login } = useDados();

  async function entrar(evento) {
    evento.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErro('Informe um e-mail válido.');
      return;
    }
    if (!senha) {
      setErro('Informe a senha.');
      return;
    }
    setErro('');
    setEntrando(true);
    try {
      // Login de verdade: a API confere e-mail e senha no banco e
      // devolve um token, guardado no navegador para manter a sessão.
      await login(email.trim(), senha);
      navegar('/admin');
    } catch (erroLogin) {
      setErro(erroLogin.message);
    } finally {
      setEntrando(false);
    }
  }

  return (
    <div className="login-page">
      <Link to="/" className="link-voltar">
        ← Voltar para o portal
      </Link>

      {/* Card centralizado */}
      <div className="login-card">
        <div className="login-logo">
          <Logo />
        </div>

        <h2>Acesso Restrito — Coordenação</h2>

        <form className="login-form" onSubmit={entrar} noValidate>
          <div className="campo-grupo">
            <label htmlFor="email">E-mail</label>
            <input
              type="email"
              id="email"
              placeholder="coordenacao@exemplo.sp.gov.br"
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
              autoComplete="email"
            />
          </div>

          <div className="campo-grupo">
            <label htmlFor="senha">Senha</label>
            <div className="input-senha-wrapper">
              <input
                type={mostrarSenha ? 'text' : 'password'}
                id="senha"
                placeholder="Digite sua senha"
                value={senha}
                onChange={(evento) => setSenha(evento.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="btn-olho"
                title={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                onClick={() => setMostrarSenha(!mostrarSenha)}
              >
                {mostrarSenha ? (
                  <EyeOff size={18} color="#212529" />
                ) : (
                  <Eye size={18} color="#212529" />
                )}
              </button>
            </div>
          </div>

          {erro && <p className="erro-form">{erro}</p>}

          <div className="login-botao">
            <BotaoVermelho type="submit" disabled={entrando}>
              {entrando ? 'Entrando…' : 'Entrar no Painel'}
            </BotaoVermelho>
          </div>

          <p className="aviso">
            Use o e-mail e a senha do administrador criado com{' '}
            <code>npm run criar-admin</code> na pasta backend.
          </p>
        </form>
      </div>
    </div>
  );
}
