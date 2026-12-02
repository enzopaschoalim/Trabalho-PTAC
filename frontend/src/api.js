// src/api.js — único lugar do app que conhece a URL da API (Aula 07)
// "/api" é repassado para http://localhost:3000 (veja vite.config.js)
const BASE_URL = '/api'

export class ApiError extends Error {
  constructor(status, statusText, message) {
    super(message || `${status} ${statusText}`)
    this.name = 'ApiError'
    this.status = status
    this.statusText = statusText
  }
}

async function requisicao(caminho, opcoes = {}) {
  const { signal, ...resto } = opcoes
  const url = `${BASE_URL}${caminho}`
  const configuracoes = {
    headers: { 'Content-Type': 'application/json' },
    ...resto,
    ...(signal ? { signal } : {}),
  }
  if (opcoes.body) {
    configuracoes.body = JSON.stringify(opcoes.body)
  }
  const resp = await fetch(url, configuracoes)
  if (!resp.ok) {
    // o backend devolve os erros no formato { "erro": "mensagem" }
    let mensagem
    try {
      const corpo = await resp.json()
      mensagem = corpo.erro
    } catch (e) {
      mensagem = undefined
    }
    throw new ApiError(resp.status, resp.statusText, mensagem)
  }
  if (resp.status === 204) return null
  return await resp.json()
}

export async function apiGet(caminho, opcoes = {}) {
  return requisicao(caminho, { method: 'GET', ...opcoes })
}

export async function apiPost(caminho, body, opcoes = {}) {
  return requisicao(caminho, { method: 'POST', body, ...opcoes })
}

export async function apiPut(caminho, body, opcoes = {}) {
  return requisicao(caminho, { method: 'PUT', body, ...opcoes })
}

export async function apiDelete(caminho, opcoes = {}) {
  return requisicao(caminho, { method: 'DELETE', ...opcoes })
}

// Decide a mensagem da tela conforme o tipo do erro (Aula 07, Parte 4)
export function textoDoErro(e) {
  if (e.name === 'ApiError' && e.status >= 500) {
    return 'Erro no servidor. Tente de novo em instantes.'
  }
  if (e.name === 'ApiError') {
    return e.message
  }
  return 'Falha de rede: ' + e.message
}
