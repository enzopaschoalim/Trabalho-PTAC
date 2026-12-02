import { useEffect, useState } from 'react'
import { apiGet, apiDelete, textoDoErro } from '../api'
import { nomeDoAutor } from '../utils.js'
import FormPostagem from './FormPostagem.jsx'
import PostagemDetalhe from './PostagemDetalhe.jsx'

export default function Postagens({ autores }) {
  const [postagens, setPostagens] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [erroAcao, setErroAcao] = useState(null)

  const [textoBusca, setTextoBusca] = useState('') // o que está digitado
  const [termo, setTermo] = useState('') // o que foi enviado para a busca
  const [tentativa, setTentativa] = useState(0)

  const [formAberto, setFormAberto] = useState(false)
  const [editando, setEditando] = useState(null) // null | postagem
  const [abertaId, setAbertaId] = useState(null) // null | id da notícia aberta

  useEffect(() => {
    const controle = new AbortController()

    async function buscar() {
      try {
        setCarregando(true)
        setErro(null)
        const caminho = termo ? `/postagens?busca=${termo}` : '/postagens'
        const data = await apiGet(caminho, { signal: controle.signal })
        setPostagens(data)
      } catch (e) {
        if (e.name !== 'AbortError') setErro(textoDoErro(e))
      } finally {
        setCarregando(false)
      }
    }

    buscar()
    return () => controle.abort()
  }, [termo, tentativa])

  function buscarTexto(e) {
    e.preventDefault()
    setTermo(textoBusca.trim())
  }

  function limparBusca() {
    setTextoBusca('')
    setTermo('')
  }

  function abrirNovo() {
    setEditando(null)
    setFormAberto(true)
    setErroAcao(null)
  }

  function abrirEdicao(postagem) {
    setEditando(postagem)
    setFormAberto(true)
    setErroAcao(null)
  }

  function fecharForm() {
    setFormAberto(false)
    setEditando(null)
  }

  // atualiza a lista local sem refazer o GET (Aula 06)
  function aoSalvar(salva) {
    if (editando) {
      setPostagens((prev) => prev.map((p) => (p.id === salva.id ? salva : p)))
    } else {
      setPostagens((prev) => [...prev, salva])
    }
    fecharForm()
  }

  async function excluir(id) {
    setErroAcao(null)
    try {
      await apiDelete(`/postagens/${id}`)
      setPostagens((prev) => prev.filter((p) => p.id !== id))
    } catch (e) {
      setErroAcao(textoDoErro(e))
    }
  }

  if (abertaId) {
    return (
      <PostagemDetalhe id={abertaId} autores={autores} onVoltar={() => setAbertaId(null)} />
    )
  }

  return (
    <section>
      <div className="barra">
        <form className="busca" onSubmit={buscarTexto}>
          <input
            value={textoBusca}
            onChange={(e) => setTextoBusca(e.target.value)}
            placeholder="Buscar no título ou no texto"
          />
          <button>Buscar</button>
          {termo && (
            <button type="button" className="secundario" onClick={limparBusca}>
              Limpar
            </button>
          )}
        </form>
        <button className="primario" onClick={abrirNovo}>
          Nova notícia
        </button>
      </div>

      {formAberto && (
        <FormPostagem
          key={editando ? editando.id : 'nova'}
          autores={autores}
          postagem={editando}
          onSalvo={aoSalvar}
          onCancelar={fecharForm}
        />
      )}

      {erroAcao && <p className="aviso erro">Erro: {erroAcao}</p>}

      {carregando && <p className="aviso">Carregando...</p>}

      {!carregando && erro && (
        <div className="aviso erro">
          <p>Erro: {erro}</p>
          <button onClick={() => setTentativa((t) => t + 1)}>Tentar novamente</button>
        </div>
      )}

      {!carregando && !erro && postagens.length === 0 && (
        <p className="aviso">Nenhuma notícia encontrada.</p>
      )}

      {!carregando && !erro && postagens.length > 0 && (
        <ul className="lista">
          {postagens.map((p) => (
            <li key={p.id} className="noticia">
              <p className="categoria">{p.categoria}</p>
              <h2 className="titulo">
                <button className="link" onClick={() => setAbertaId(p.id)}>
                  {p.titulo}
                </button>
              </h2>
              <p className="resumo">{p.conteudo.slice(0, 180)}</p>
              <p className="meta">
                Por {nomeDoAutor(autores, p.autorId)} em {p.dataPublicacao.slice(0, 10)}
              </p>
              <div className="acoes">
                <button onClick={() => setAbertaId(p.id)}>Ler e comentar</button>
                <button className="secundario" onClick={() => abrirEdicao(p)}>
                  Editar
                </button>
                <button className="perigo" onClick={() => excluir(p.id)}>
                  Excluir
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
