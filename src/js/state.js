export const estado = {
  conteudos: [],
  telaAtual: 'inicio',
  telaAnterior: 'inicio',
  conteudoSelecionadoId: null,
  imagemUploadDataUrl: '',
  filtros: {
    busca: '',
    genero: '',
    ano: '',
    ordenacao: 'recentes'
  }
}

export function obterConteudoPorId(id) {
  return estado.conteudos.find((item) => item.id === Number(id)) || null
}

export function filtrarConteudos() {
  let lista = [...estado.conteudos]

  if (estado.telaAtual === 'filmes') {
    lista = lista.filter((item) => item.type === 'movie')
  } else if (estado.telaAtual === 'series') {
    lista = lista.filter((item) => item.type === 'series')
  }

  const termo = estado.filtros.busca.trim().toLowerCase()
  if (termo) {
    lista = lista.filter((item) =>
      item.title.toLowerCase().includes(termo) ||
      item.genre.toLowerCase().includes(termo) ||
      item.description.toLowerCase().includes(termo)
    )
  }

  if (estado.filtros.genero) {
    lista = lista.filter((item) => item.genre === estado.filtros.genero)
  }

  if (estado.filtros.ano) {
    lista = lista.filter((item) => String(item.releaseYear) === String(estado.filtros.ano))
  }

  if (estado.filtros.ordenacao === 'nome') {
    lista.sort((a, b) => a.title.localeCompare(b.title))
  } else if (estado.filtros.ordenacao === 'ano') {
    lista.sort((a, b) => b.releaseYear - a.releaseYear)
  } else if (estado.filtros.ordenacao === 'avaliacao') {
    lista.sort((a, b) => (b.rating || 0) - (a.rating || 0))
  } else {
    lista.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }

  return lista
}