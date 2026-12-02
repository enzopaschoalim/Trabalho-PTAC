import { useState } from 'react'
import { apiPost, apiPut, apiDelete, textoDoErro } from '../api'

export default function Autores({ autores, setAutores }) {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [editando, setEditando] = useState(null) // null | autor
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState(null)

  function limparForm() {
    setNome('')
    setEmail('')
    setEditando(null)
  }

  function comecarEdicao(autor) {
    setEditando(autor)
    setNome(autor.nome)
    setEmail(autor.email)
    setErro(null)
  }

  async function enviar(e) {
    e.preventDefault()
    // validação antes do fetch (Aula 05): o backend não responde se faltar nome/e-mail ao criar autor
    if (!nome.trim() || !email.trim()) {
      setErro('Preencha nome e e-mail.')
      return
    }
    setEnviando(true)
    setErro(null)
    try {
      const dados = { nome: nome.trim(), email: email.trim() }
      if (editando) {
        const atualizado = await apiPut(`/autores/${editando.id}`, dados)
        setAutores((prev) => prev.map((a) => (a.id === atualizado.id ? atualizado : a)))
      } else {
        const criado = await apiPost('/autores', dados)
        setAutores((prev) => [...prev, criado])
      }
      limparForm()
    } catch (e) {
      setErro(textoDoErro(e))
    } finally {
      setEnviando(false)
    }
  }

  async function excluir(id) {
    setErro(null)
    try {
      await apiDelete(`/autores/${id}`)
      setAutores((prev) => prev.filter((a) => a.id !== id))
    } catch (e) {
      setErro(textoDoErro(e))
    }
  }

  return (
    <section>
      <form className="formulario" onSubmit={enviar}>
        <h2>{editando ? 'Editar autor' : 'Novo autor'}</h2>
        <div className="duas-colunas">
          <label>
            Nome
            <input value={nome} onChange={(e) => setNome(e.target.value)} />
          </label>
          <label>
            E-mail
            <input value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
        </div>
        {erro && <p className="aviso erro">Erro: {erro}</p>}
        <div className="acoes">
          <button className="primario" disabled={enviando}>
            {editando ? 'Salvar alterações' : 'Cadastrar autor'}
          </button>
          {editando && (
            <button type="button" className="secundario" onClick={limparForm}>
              Cancelar
            </button>
          )}
        </div>
        {enviando && <p>Enviando...</p>}
      </form>

      {autores.length === 0 ? (
        <p className="aviso">Nenhum autor cadastrado.</p>
      ) : (
        <ul className="lista">
          {autores.map((a) => (
            <li key={a.id} className="autor">
              <div>
                <p className="titulo-autor">{a.nome}</p>
                <p className="meta">{a.email}</p>
              </div>
              <div className="acoes">
                <button className="secundario" onClick={() => comecarEdicao(a)}>
                  Editar
                </button>
                <button className="perigo" onClick={() => excluir(a.id)}>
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
