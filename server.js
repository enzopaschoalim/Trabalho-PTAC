// API DE TESTE (não faz parte do trabalho): substitui o backend para você testar o front
// sem Docker e sem MongoDB.
// Imita as rotas, as validações e as mensagens de erro do backend "portal-noticias".
// Os dados ficam só na memória: ao reiniciar (node server.js), voltam ao início.
// Roda na porta 3000, a mesma do backend de verdade. Rode UM dos dois, nunca os dois juntos.
import http from 'node:http'
import { randomBytes } from 'node:crypto'

const PRAZO_EDICAO_MINUTOS = 30

function novoId() {
  return randomBytes(12).toString('hex') // 24 caracteres, igual ao ObjectId do Mongo
}

function minutosAtras(minutos) {
  return new Date(Date.now() - minutos * 60 * 1000).toISOString()
}

function responder(res, status, corpo) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  if (status === 204) {
    res.statusCode = 204
    res.end()
    return
  }
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(corpo))
}

function erro(res, status, mensagem) {
  responder(res, status, { erro: mensagem })
}

function lerCorpo(req) {
  return new Promise((resolve) => {
    let texto = ''
    req.on('data', (parte) => (texto += parte))
    req.on('end', () => {
      try {
        resolve(texto ? JSON.parse(texto) : {})
      } catch (e) {
        resolve({})
      }
    })
  })
}

function criarMockApi() {
  const idEnzo = novoId()
  const idMaria = novoId()
  const idPedro = novoId()

  const autores = [
    { id: idEnzo, nome: 'Enzo Fuso', email: 'enzo@email.com' },
    { id: idMaria, nome: 'Maria Souza', email: 'maria@email.com' },
    { id: idPedro, nome: 'Pedro Bumbieris', email: 'pedro@email.com' },
  ]

  const idPost1 = novoId()
  const idPost2 = novoId()
  const idPost3 = novoId()

  const postagens = [
    {
      id: idPost1,
      titulo: 'Novo prefeito eleito',
      conteudo:
        'A cidade elegeu ontem seu novo prefeito. A posse acontece no próximo mês, em cerimônia aberta ao público na Câmara Municipal.\nO eleito prometeu focar em saúde e transporte nos primeiros cem dias de governo.',
      categoria: 'Política',
      autorId: idEnzo,
      dataPublicacao: minutosAtras(60 * 26),
    },
    {
      id: idPost2,
      titulo: 'Time local vence o campeonato regional',
      conteudo:
        'Com gol nos acréscimos, o time da cidade garantiu o título regional diante de mais de cinco mil torcedores.',
      categoria: 'Esportes',
      autorId: idMaria,
      dataPublicacao: minutosAtras(60 * 5),
    },
    {
      id: idPost3,
      titulo: 'Escola lança clube de programação',
      conteudo:
        'As inscrições estão abertas para alunos do ensino médio. Esta notícia foi publicada há poucos minutos, então ainda pode ser editada.',
      categoria: 'Tecnologia',
      autorId: idPedro,
      dataPublicacao: minutosAtras(5),
    },
  ]

  const comentarios = [
    {
      id: novoId(),
      postagemId: idPost1,
      autor: 'Carlos',
      texto: 'Boa sorte ao novo prefeito!',
      dataCriacao: minutosAtras(60 * 20),
    },
    {
      id: novoId(),
      postagemId: idPost2,
      autor: 'Ana',
      texto: 'Que jogo incrível!',
      dataCriacao: minutosAtras(60 * 4),
    },
  ]

  async function tratarAutores(req, res, id, corpo) {
    const metodo = req.method

    if (!id) {
      if (metodo === 'GET') return responder(res, 200, autores)
      if (metodo === 'POST') {
        const { nome, email } = corpo
        if (!nome || !email) return erro(res, 400, 'nome e email sao necessarios')
        const novo = { id: novoId(), nome, email }
        autores.push(novo)
        return responder(res, 201, novo)
      }
      return erro(res, 404, 'rota nao encontrada')
    }

    const autor = autores.find((a) => a.id === id)
    if (!autor) return erro(res, 404, 'autor nao encontrado')

    if (metodo === 'GET') return responder(res, 200, autor)
    if (metodo === 'PUT') {
      if (corpo.nome) autor.nome = corpo.nome
      if (corpo.email) autor.email = corpo.email
      return responder(res, 200, autor)
    }
    if (metodo === 'DELETE') {
      autores.splice(autores.indexOf(autor), 1)
      return responder(res, 204)
    }
    return erro(res, 404, 'rota nao encontrada')
  }

  async function tratarPostagens(req, res, id, corpo, busca) {
    const metodo = req.method

    if (!id) {
      if (metodo === 'GET') {
        let lista = postagens
        if (busca) {
          const termo = busca.toLowerCase()
          lista = lista.filter(
            (p) =>
              p.titulo.toLowerCase().includes(termo) || p.conteudo.toLowerCase().includes(termo)
          )
        }
        return responder(res, 200, lista)
      }
      if (metodo === 'POST') {
        const { titulo, conteudo, categoria, autorId } = corpo
        if (!titulo || !conteudo || !categoria || !autorId) {
          return erro(res, 400, 'titulo, conteudo, categoria e autorId é necessario')
        }
        if (Array.isArray(categoria)) {
          return erro(res, 400, 'uma postagem deve ter so uma categoria')
        }
        const nova = {
          id: novoId(),
          titulo,
          conteudo,
          categoria,
          autorId: String(autorId),
          dataPublicacao: new Date().toISOString(),
        }
        postagens.push(nova)
        return responder(res, 201, nova)
      }
      return erro(res, 404, 'rota nao encontrada')
    }

    const postagem = postagens.find((p) => p.id === id)
    if (!postagem) return erro(res, 404, 'postagem nao encontrada')

    if (metodo === 'GET') return responder(res, 200, postagem)
    if (metodo === 'PUT') {
      const minutos = (Date.now() - new Date(postagem.dataPublicacao)) / 1000 / 60
      if (minutos > PRAZO_EDICAO_MINUTOS) {
        return erro(res, 403, '30 minutos para edicao, ja expirou')
      }
      if (corpo.categoria && Array.isArray(corpo.categoria)) {
        return erro(res, 400, 'a postagem só pode pertencer a uma categoria')
      }
      if (corpo.titulo) postagem.titulo = corpo.titulo
      if (corpo.conteudo) postagem.conteudo = corpo.conteudo
      if (corpo.categoria) postagem.categoria = corpo.categoria
      return responder(res, 200, postagem)
    }
    if (metodo === 'DELETE') {
      postagens.splice(postagens.indexOf(postagem), 1)
      return responder(res, 204)
    }
    return erro(res, 404, 'rota nao encontrada')
  }

  async function tratarComentarios(req, res, id, corpo, postagemId) {
    const metodo = req.method

    if (!id) {
      if (metodo === 'GET') {
        let lista = comentarios
        if (postagemId) lista = lista.filter((c) => c.postagemId === String(postagemId))
        return responder(res, 200, lista)
      }
      if (metodo === 'POST') {
        const { postagemId: idDaPostagem, autor, texto } = corpo
        if (!idDaPostagem || !autor || !texto) {
          return erro(res, 400, 'postagemId, autor e texto sao necessarios')
        }
        if (!postagens.find((p) => p.id === String(idDaPostagem))) {
          return erro(res, 404, 'postagem nao encontrada')
        }
        const novo = {
          id: novoId(),
          postagemId: String(idDaPostagem),
          autor,
          texto,
          dataCriacao: new Date().toISOString(),
        }
        comentarios.push(novo)
        return responder(res, 201, novo)
      }
      return erro(res, 404, 'rota nao encontrada')
    }

    if (metodo === 'DELETE') {
      const comentario = comentarios.find((c) => c.id === id)
      if (!comentario) return erro(res, 404, 'comentario nao encontrado')
      comentarios.splice(comentarios.indexOf(comentario), 1)
      return responder(res, 204)
    }
    return erro(res, 404, 'rota nao encontrada')
  }

  return async function mockApi(req, res) {
    const url = new URL(req.url, 'http://localhost')
    const partes = url.pathname.split('/').filter(Boolean)
    const recurso = partes[0]
    const id = partes[1]
    const corpo = await lerCorpo(req)

    if (recurso === 'autores') return tratarAutores(req, res, id, corpo)
    if (recurso === 'postagens') {
      return tratarPostagens(req, res, id, corpo, url.searchParams.get('busca'))
    }
    if (recurso === 'comentarios') {
      return tratarComentarios(req, res, id, corpo, url.searchParams.get('postagemId'))
    }
    return erro(res, 404, 'rota nao encontrada')
  }
}

const mockApi = criarMockApi()
const servidor = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    res.statusCode = 204
    res.end()
    return
  }
  mockApi(req, res)
})

servidor.listen(3000, () => console.log('API DE TESTE rodando em http://localhost:3000'))
