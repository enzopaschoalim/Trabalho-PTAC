import { useEffect, useState } from 'react'
import { apiGet, textoDoErro } from '../api'
import { nomeDoAutor } from '../utils.js'
import Comentarios from './Comentarios.jsx'

export default function PostagemDetalhe({ id, autores, onVoltar }) {
  const [postagem, setPostagem] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)

  useEffect(() => {
    const controle = new AbortController()

    async function buscar() {
      try {
        setCarregando(true)
        setErro(null)
        const data = await apiGet(`/postagens/${id}`, { signal: controle.signal })
        setPostagem(data)
      } catch (e) {
        if (e.name !== 'AbortError') setErro(textoDoErro(e))
      } finally {
        setCarregando(false)
      }
    }

    buscar()
    return () => controle.abort()
  }, [id])

  return (
    <section>
      <button className="secundario" onClick={onVoltar}>
        Voltar para as notícias
      </button>

      {carregando && <p className="aviso">Carregando...</p>}
      {!carregando && erro && <p className="aviso erro">Erro: {erro}</p>}

      {!carregando && !erro && postagem && (
        <article className="leitura">
          <p className="categoria">{postagem.categoria}</p>
          <h2 className="titulo-grande">{postagem.titulo}</h2>
          <p className="meta">
            Por {nomeDoAutor(autores, postagem.autorId)} em {postagem.dataPublicacao.slice(0, 10)}
          </p>
          <p className="texto">{postagem.conteudo}</p>

          <Comentarios postagemId={postagem.id} />
        </article>
      )}
    </section>
  )
}
