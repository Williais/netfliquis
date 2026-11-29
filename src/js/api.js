const API_Base = '/api/conteudo'

async function tratarResposta(response) {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error || 'erro na comunicaçao com o servidor.')
  }
  return data
}

export async function buscarConteudos() {
  const response = await fetch(API_Base)
  return tratarResposta(response)
}

export async function buscarConteudoPorId(id) {
  const response = await fetch(`${API_Base}/${id}`)
  return tratarResposta(response)
}

export async function criarConteudo(payload) {
  const response = await fetch(API_Base, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  return tratarResposta(response)
}

export async function atualizarConteudo(id, payload) {
  const response = await fetch(`${API_Base}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  return tratarResposta(response)
}

export async function excluirConteudo(id) {
  const response = await fetch(`${API_Base}/${id}`, {
    method: 'DELETE'
  })
  return tratarResposta(response)
}

export async function adicionarAvaliacao(id, payload) {
  const response = await fetch(`${API_Base}/${id}/evaluations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  return tratarResposta(response)
}