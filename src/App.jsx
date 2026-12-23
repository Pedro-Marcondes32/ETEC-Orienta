import { useState } from 'react';
import { Home } from './pages/home/Home';
import { Login } from './pages/LoginAdmin/LoginAdmin';

function App() {
  const [paginaAtual, setPaginaAtual] = useState('home');

  return (
    <>
      {paginaAtual === 'home' && (
        <Home irParaLogin={() => setPaginaAtual('login')} />
      )}

      {paginaAtual === 'login' && (
        <Login irParaHome={() => setPaginaAtual('home')} />
      )}
    </>
  );
}

export default App;