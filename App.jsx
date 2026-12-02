import { useEffect, useState } from 'react'
import { apiGet, textoDoErro } from './api'
import Postagens from './components/Postagens.jsx'
import Autores from './components/Autores.jsx'

function App() {
  const [aba, setAba] = useState('postagens')
  const [autores, setAutores] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [tentativa, setTentativa] = useState(0)

  // os autores são usados nas duas abas, por isso são carregados aqui
  useEffect(() => {
    const controle = new AbortController()

    async function buscar() {
      try {
        setCarregando(true)
        setErro(null)
        const data = await apiGet('/autores', { signal: controle.signal })
        setAutores(data)
      } catch (e) {
        if (e.name !== 'AbortError') setErro(textoDoErro(e))
      } finally {
        setCarregando(false)
      }
    }

    buscar()
    return () => controle.abort()
  }, [tentativa])

  return (
    <div className="pagina">
      <header className="topo">
        <h1 className="marca">Portal de Notícias</h1>
        <nav className="abas">
          <button
            className={aba === 'postagens' ? 'aba ativa' : 'aba'}
            onClick={() => setAba('postagens')}
          >
            Notícias
          </button>
          <button
            className={aba === 'autores' ? 'aba ativa' : 'aba'}
            onClick={() => setAba('autores')}
          >
            Autores
          </button>
        </nav>
      </header>

      <main className="conteudo">
        {carregando && <p className="aviso">Carregando...</p>}

        {!carregando && erro && (
          <div className="aviso erro">
            <p>Erro: {erro}</p>
            <button onClick={() => setTentativa((t) => t + 1)}>Tentar novamente</button>
          </div>
        )}

        {!carregando && !erro && aba === 'postagens' && <Postagens autores={autores} />}
        {!carregando && !erro && aba === 'autores' && (
          <Autores autores={autores} setAutores={setAutores} />
        )}
      </main>
    </div>
  )
}

export default App
