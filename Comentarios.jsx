import { useEffect, useState } from 'react'
import { apiGet, apiPost, apiDelete, textoDoErro } from '../api'

export default function Comentarios({ postagemId }) {
  const [comentarios, setComentarios] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)

  const [autor, setAutor] = useState('')
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erroEnvio, setErroEnvio] = useState(null)

  useEffect(() => {
    const controle = new AbortController()

    async function buscar() {
      try {
        setCarregando(true)
        setErro(null)
        const data = await apiGet(`/comentarios?postagemId=${postagemId}`, {
          signal: controle.signal,
        })
        setComentarios(data)
      } catch (e) {
        if (e.name !== 'AbortError') setErro(textoDoErro(e))
      } finally {
        setCarregando(false)
      }
    }

    buscar()
    return () => controle.abort()
  }, [postagemId])

  async function enviar(e) {
    e.preventDefault()
    if (!autor.trim() || !texto.trim()) {
      setErroEnvio('Preencha seu nome e o comentário.')
      return
    }
    setEnviando(true)
    setErroEnvio(null)
    try {
      const criado = await apiPost('/comentarios', {
        postagemId,
        autor: autor.trim(),
        texto: texto.trim(),
      })
      setComentarios((prev) => [...prev, criado])
      setTexto('')
    } catch (e) {
      setErroEnvio(textoDoErro(e))
    } finally {
      setEnviando(false)
    }
  }

  async function excluir(id) {
    setErroEnvio(null)
    try {
      await apiDelete(`/comentarios/${id}`)
      setComentarios((prev) => prev.filter((c) => c.id !== id))
    } catch (e) {
      setErroEnvio(textoDoErro(e))
    }
  }

  return (
    <div className="comentarios">
      <h3>Comentários ({comentarios.length})</h3>

      {carregando && <p className="aviso">Carregando...</p>}
      {!carregando && erro && <p className="aviso erro">Erro: {erro}</p>}

      {!carregando && !erro && comentarios.length === 0 && (
        <p className="aviso">Nenhum comentário ainda.</p>
      )}

      {!carregando && !erro && comentarios.length > 0 && (
        <ul className="lista-comentarios">
          {comentarios.map((c) => (
            <li key={c.id} className="comentario">
              <p className="meta">
                <strong>{c.autor}</strong> em {c.dataCriacao.slice(0, 10)}
              </p>
              <p>{c.texto}</p>
              <button className="perigo pequeno" onClick={() => excluir(c.id)}>
                Excluir comentário
              </button>
            </li>
          ))}
        </ul>
      )}

      <form className="formulario" onSubmit={enviar}>
        <h4>Deixe seu comentário</h4>
        <label>
          Seu nome
          <input value={autor} onChange={(e) => setAutor(e.target.value)} />
        </label>
        <label>
          Comentário
          <textarea rows="3" value={texto} onChange={(e) => setTexto(e.target.value)} />
        </label>
        {erroEnvio && <p className="aviso erro">Erro: {erroEnvio}</p>}
        <div className="acoes">
          <button className="primario" disabled={enviando}>
            Comentar
          </button>
        </div>
        {enviando && <p>Enviando...</p>}
      </form>
    </div>
  )
}
