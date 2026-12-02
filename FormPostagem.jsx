import { useState } from 'react'
import { apiPost, apiPut, textoDoErro } from '../api'

export default function FormPostagem({ autores, postagem, onSalvo, onCancelar }) {
  const editando = postagem !== null

  const [titulo, setTitulo] = useState(postagem ? postagem.titulo : '')
  const [conteudo, setConteudo] = useState(postagem ? postagem.conteudo : '')
  const [categoria, setCategoria] = useState(postagem ? postagem.categoria : '')
  const [autorId, setAutorId] = useState(postagem ? postagem.autorId : '')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState(null)

  async function enviar(e) {
    e.preventDefault()
    if (!titulo.trim() || !conteudo.trim() || !categoria.trim() || !autorId) {
      setErro('Preencha título, texto, categoria e autor.')
      return
    }
    setEnviando(true)
    setErro(null)
    try {
      const dados = {
        titulo: titulo.trim(),
        conteudo: conteudo.trim(),
        categoria: categoria.trim(),
      }
      let salva
      if (editando) {
        salva = await apiPut(`/postagens/${postagem.id}`, dados)
      } else {
        salva = await apiPost('/postagens', { ...dados, autorId })
      }
      onSalvo(salva)
    } catch (e) {
      setErro(textoDoErro(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <h2>{editando ? 'Editar notícia' : 'Nova notícia'}</h2>

      <label>
        Título
        <input value={titulo} onChange={(e) => setTitulo(e.target.value)} />
      </label>

      <label>
        Texto
        <textarea rows="6" value={conteudo} onChange={(e) => setConteudo(e.target.value)} />
      </label>

      <div className="duas-colunas">
        <label>
          Categoria (apenas uma)
          <input value={categoria} onChange={(e) => setCategoria(e.target.value)} />
        </label>

        <label>
          Autor
          <select
            value={autorId}
            onChange={(e) => setAutorId(e.target.value)}
            disabled={editando}
          >
            <option value="">Escolha um autor</option>
            {autores.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nome}
              </option>
            ))}
          </select>
        </label>
      </div>

      {erro && <p className="aviso erro">Erro: {erro}</p>}

      <div className="acoes">
        <button className="primario" disabled={enviando}>
          {editando ? 'Salvar alterações' : 'Publicar'}
        </button>
        <button type="button" className="secundario" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
      {enviando && <p>Enviando...</p>}
    </form>
  )
}
