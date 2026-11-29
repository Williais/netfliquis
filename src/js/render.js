import { estado, filtrarConteudos } from './state.js'

function rotuloTipo(type) {
  return type === 'movie' ? 'Filme' : 'Série'
}

function formatarNota(rating) {
  return `★ ${Number(rating || 0).toFixed(1)}`
}

function formatarData(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('pt-BR')
}

export function mostrarToast(mensagem, tipo = 'sucesso') {
  const container = document.getElementById('toast-container')
  const toast = document.createElement('div')
  toast.className = `toast ${tipo}`
  toast.textContent = mensagem
  container.appendChild(toast)

  setTimeout(() => {
    toast.remove()
  }, 3200)
}

export function alternarTela(nomeTela) {
  const telas = {
    inicio: document.getElementById('tela-inicio'),
    listagem: document.getElementById('tela-listagem'),
    detalhes: document.getElementById('tela-detalhes')
  }

  Object.values(telas).forEach((el) => el.classList.add('oculta'))

  if (nomeTela === 'inicio') {
    telas.inicio.classList.remove('oculta')
  } else if (nomeTela === 'detalhes') {
    telas.detalhes.classList.remove('oculta')
  } else {
    telas.listagem.classList.remove('oculta')
  }

  document.querySelectorAll('.nav-link').forEach((btn) => {
    btn.classList.toggle('ativo', btn.dataset.tela === nomeTela)
  })

  window.scrollTo({ top: 0, behavior: 'smooth' })
}

export function criarCard(item, aoAbrirDetalhes) {
  const card = document.createElement('article')
  card.className = 'card-conteudo'

  const posterWrap = document.createElement('div')
  posterWrap.className = 'card-poster-wrap'

  const img = document.createElement('img')
  img.className = 'card-poster'
  img.src = item.image
  img.alt = item.title
  img.loading = 'lazy'

  const overlay = document.createElement('div')
  overlay.className = 'card-overlay'

  const badge = document.createElement('span')
  badge.className = 'badge-tipo'
  badge.textContent = rotuloTipo(item.type)

  const genero = document.createElement('span')
  genero.style.fontSize = '0.78rem'
  genero.style.color = '#d4d4d4'
  genero.textContent = item.genre

  const btnDetalhes = document.createElement('button')
  btnDetalhes.type = 'button'
  btnDetalhes.className = 'card-btn-detalhes'
  btnDetalhes.textContent = 'Ver detalhes'
  btnDetalhes.addEventListener('click', (e) => {
    e.stopPropagation()
    aoAbrirDetalhes(item.id)
  })

  overlay.append(badge, genero, btnDetalhes)
  posterWrap.append(img, overlay)

  const info = document.createElement('div')
  info.className = 'card-info'

  const titulo = document.createElement('h3')
  titulo.className = 'card-titulo'
  titulo.textContent = item.title

  const meta = document.createElement('div')
  meta.className = 'card-meta'

  const ano = document.createElement('span')
  ano.textContent = item.releaseYear

  const nota = document.createElement('span')
  nota.className = 'nota-estrela'
  nota.textContent = formatarNota(item.rating)

  meta.append(ano, nota)
  info.append(titulo, meta)
  card.append(posterWrap, info)

  card.addEventListener('click', () => aoAbrirDetalhes(item.id))

  return card
}

export function renderizarInicio(aoAbrirDetalhes) {
  const hero = document.getElementById('hero')
  const containerFileiras = document.getElementById('catalogo-fileiras')
  containerFileiras.innerHTML = ''

  if (estado.conteudos.length === 0) {
    hero.classList.add('oculta')
    const vazio = document.createElement('div')
    vazio.className = 'estado-vazio'
    vazio.innerHTML = '<h3>Catálogo vazio</h3><p> Cadastre clicando em "+ Adicionar conteúdo"</p>'
    containerFileiras.appendChild(vazio)
    return
  }

  hero.classList.remove('oculta')

  const ordenadosNota = [...estado.conteudos].sort((a, b) => (b.rating || 0) - (a.rating || 0))
  const destaque = ordenadosNota[0]

  document.getElementById('hero-fundo').style.backgroundImage = `url("${destaque.image}")`
  document.getElementById('hero-tipo').textContent = rotuloTipo(destaque.type)
  document.getElementById('hero-genero').textContent = destaque.genre
  document.getElementById('hero-ano').textContent = destaque.releaseYear
  document.getElementById('hero-nota').textContent = formatarNota(destaque.rating)
  document.getElementById('hero-titulo').textContent = destaque.title
  document.getElementById('hero-descricao').textContent = destaque.description
  document.getElementById('btn-hero-detalhes').dataset.id = destaque.id

  const categorias = [
    {
      titulo: 'Em destaque',
      itens: ordenadosNota.slice(0, 10)
    },
    {
      titulo: 'Filmes populares',
      itens: ordenadosNota.filter((i) => i.type === 'movie')
    },
    {
      titulo: 'Séries populares',
      itens: ordenadosNota.filter((i) => i.type === 'series')
    },
    {
      titulo: 'Adicionados recentemente',
      itens: [...estado.conteudos].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    },
    {
      titulo: 'Ficção científica',
      itens: estado.conteudos.filter((i) => i.genre.toLowerCase().includes('ficção'))
    },
    {
      titulo: 'Ação e aventura',
      itens: estado.conteudos.filter((i) => /ação|aventura/i.test(i.genre))
    },
    {
      titulo: 'Drama e suspense',
      itens: estado.conteudos.filter((i) => /drama|suspense/i.test(i.genre))
    }
  ]

  categorias.forEach((cat) => {
    if (cat.itens.length === 0) return

    const secao = document.createElement('section')
    secao.className = 'fileira-categoria'

    const h2 = document.createElement('h2')
    h2.className = 'fileira-titulo'
    h2.textContent = cat.titulo

    const lista = document.createElement('div')
    lista.className = 'fileira-lista'

    cat.itens.forEach((item) => {
      lista.appendChild(criarCard(item, aoAbrirDetalhes))
    })

    secao.append(h2, lista)
    containerFileiras.appendChild(secao)
  })
}

export function preencherOpcoesFiltros() {
  const selectGenero = document.getElementById('filtro-genero')
  const selectAno = document.getElementById('filtro-ano')

  const base = estado.telaAtual === 'filmes'
    ? estado.conteudos.filter((i) => i.type === 'movie')
    : estado.telaAtual === 'series'
      ? estado.conteudos.filter((i) => i.type === 'series')
      : estado.conteudos

  const generos = [...new Set(base.map((i) => i.genre))].sort()
  const anos = [...new Set(base.map((i) => i.releaseYear))].sort((a, b) => b - a)

  selectGenero.innerHTML = '<option value="">Todos os gêneros</option>'
  generos.forEach((g) => {
    const opt = document.createElement('option')
    opt.value = g
    opt.textContent = g
    selectGenero.appendChild(opt)
  })
  selectGenero.value = estado.filtros.genero

  selectAno.innerHTML = '<option value="">Todos os anos</option>'
  anos.forEach((a) => {
    const opt = document.createElement('option')
    opt.value = a
    opt.textContent = a
    selectAno.appendChild(opt)
  })
  selectAno.value = estado.filtros.ano
}

export function renderizarListagem(aoAbrirDetalhes) {
  const titulos = {
    filmes: 'Filmes',
    series: 'Séries',
    catalogo: 'Meu Catálogo'
  }

  const filtrados = filtrarConteudos()

  document.getElementById('listagem-titulo').textContent = titulos[estado.telaAtual] || 'Catálogo'
  document.getElementById('listagem-contador').textContent = `${filtrados.length} ${filtrados.length === 1 ? 'título encontrado' : 'títulos encontrados'}`

  const grade = document.getElementById('grade-conteudos')
  const vazio = document.getElementById('estado-vazio')
  grade.innerHTML = ''

  if (filtrados.length === 0) {
    vazio.classList.remove('oculta')
    return
  }

  vazio.classList.add('oculta')
  filtrados.forEach((item) => {
    grade.appendChild(criarCard(item, aoAbrirDetalhes))
  })
}

export function renderizarDetalhes(item) {
  document.getElementById('detalhes-fundo').style.backgroundImage = `url("${item.image}")`
  document.getElementById('detalhes-poster').src = item.image
  document.getElementById('detalhes-poster').alt = item.title
  document.getElementById('detalhes-tipo').textContent = rotuloTipo(item.type)
  document.getElementById('detalhes-ano').textContent = item.releaseYear
  document.getElementById('detalhes-genero').textContent = item.genre
  document.getElementById('detalhes-especifico').textContent = item.type === 'movie'
    ? `${item.duration} min`
    : `${item.seasons} temp. • ${item.episodes} ep.`
  document.getElementById('detalhes-nota').textContent = formatarNota(item.rating)
  document.getElementById('detalhes-titulo').textContent = item.title
  document.getElementById('detalhes-descricao').textContent = item.description

  const avaliacoes = item.evaluations || []
  const total = avaliacoes.length

  document.getElementById('avaliacao-media').textContent = Number(item.rating || 0).toFixed(1)
  document.getElementById('avaliacao-total').textContent = `${total} ${total === 1 ? 'avaliação' : 'avaliações'}`

  const distribuicao = document.getElementById('distribuicao-notas')
  distribuicao.innerHTML = ''

  for (let nota = 10; nota >= 1; nota--) {
    const qtd = avaliacoes.filter((av) => Number(av.score) === nota).length
    const percentual = total > 0 ? (qtd / total) * 100 : 0

    const linha = document.createElement('div')
    linha.className = 'barra-linha'

    const label = document.createElement('span')
    label.textContent = nota

    const trilho = document.createElement('div')
    trilho.className = 'barra-trilho'

    const preenchimento = document.createElement('div')
    preenchimento.className = 'barra-preenchimento'
    preenchimento.style.width = `${percentual}%`

    const contador = document.createElement('span')
    contador.textContent = qtd

    trilho.appendChild(preenchimento)
    linha.append(label, trilho, contador)
    distribuicao.appendChild(linha)
  }

  const listaComentarios = document.getElementById('lista-comentarios')
  listaComentarios.innerHTML = ''

  if (total === 0) {
    const vazio = document.createElement('div')
    vazio.className = 'estado-vazio'
    vazio.innerHTML = '<h3>Sem avaliações ainda</h3><p>faça o primeiro a avaliar este título.</p>'
    listaComentarios.appendChild(vazio)
    return
  }

  const ordenados = [...avaliacoes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  ordenados.forEach((av) => {
    const bloco = document.createElement('article')
    bloco.className = 'item-comentario'

    const topo = document.createElement('div')
    topo.className = 'comentario-topo'

    const notaEl = document.createElement('span')
    notaEl.className = 'nota-estrela'
    notaEl.textContent = `★ ${av.score}/10`

    const dataEl = document.createElement('span')
    dataEl.className = 'comentario-data'
    dataEl.textContent = formatarData(av.createdAt)

    const texto = document.createElement('p')
    texto.className = 'comentario-texto'
    texto.textContent = av.comment

    topo.append(notaEl, dataEl)
    bloco.append(topo, texto)
    listaComentarios.appendChild(bloco)
  })
}