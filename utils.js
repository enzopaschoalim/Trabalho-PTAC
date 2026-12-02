// procura o autor da notícia na lista de autores (find — Aula 01)
export function nomeDoAutor(autores, autorId) {
  const autor = autores.find((a) => a.id === autorId)
  return autor ? autor.nome : 'Autor desconhecido'
}
