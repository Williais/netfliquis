import {
  buscarConteudos,
  criarConteudo,
  atualizarConteudo,
  excluirConteudo,
  adicionarAvaliacao
} from './api.js'
import { estado, obterConteudoPorId } from './state.js'
import {
  alternarTela,
  renderizarInicio,
  preencherOpcoesFiltros,
  renderizarListagem,
  renderizarDetalhes,
  mostrarToast
} from './render.js'

const modalFormulario = document.getElementById('modal-formulario')
const modalExclusao = document.getElementById('modal-exclusao')
const formConteudo = document.getElementById('form-conteudo')
const formErro = document.getElementById('form-erro')

function atualizarPreviewCapa(src) {
  const img = document.getElementById('preview-imagem')
  const placeholder = document.getElementById('preview-placeholder')

  if (src) {
    img.src = src
    img.classList.remove('oculta')
    placeholder.classList.add('oculta')
  } else {
    img.src = ''
    img.classList.add('oculta')
    placeholder.classList.remove('oculta')
  }
}

function alternarCamposPorTipo(tipo) {
  const camposFilme = document.getElementById('campos-filme')
  const camposSerie = document.getElementById('campos-serie')

  if (tipo === 'movie') {
    camposFilme.classList.remove('oculta')
    camposSerie.classList.add('oculta')
  } else {
    camposFilme.classList.add('oculta')
    camposSerie.classList.remove('oculta')
  }
}

function abrirModalFormulario(item = null) {
  formConteudo.reset()
  formErro.classList.add('oculta')
  estado.imagemUploadDataUrl = ''

  if (item) {
    document.getElementById('modal-titulo').textContent = 'Editar conteúdo'
    document.getElementById('btn-salvar-conteudo').textContent = 'Salvar alterações'
    document.getElementById('campo-id').value = item.id
    document.getElementById('campo-tipo').value = item.type
    document.getElementById('campo-ano').value = item.releaseYear
    document.getElementById('campo-titulo').value = item.title
    document.getElementById('campo-genero').value = item.genre
    document.getElementById('campo-duracao').value = item.duration || ''
    document.getElementById('campo-temporadas').value = item.seasons || ''
    document.getElementById('campo-episodios').value = item.episodes || ''
    document.getElementById('campo-imagem-url').value = item.image
    document.getElementById('campo-descricao').value = item.description
    alternarCamposPorTipo(item.type)
    atualizarPreviewCapa(item.image)
  } else {
    document.getElementById('modal-titulo').textContent = 'Cadastrar conteúdo'
    document.getElementById('btn-salvar-conteudo').textContent = 'Cadastrar conteúdo'
    document.getElementById('campo-id').value = ''
    document.getElementById('campo-tipo').value = 'movie'
    alternarCamposPorTipo('movie')
    atualizarPreviewCapa('')
  }

  modalFormulario.classList.remove('oculta')
}

function fecharModalFormulario() {
  modalFormulario.classList.add('oculta')
}

function abrirModalExclusao(item) {
  document.getElementById('texto-confirmacao-exclusao').textContent =
    `Tem certeza que deseja excluir "${item.title}"? Essa ação não poderá ser desfeita.`
  modalExclusao.classList.remove('oculta')
}

function fecharModalExclusao() {
  modalExclusao.classList.add('oculta')
}

function navegarPara(tela) {
  if (tela !== 'detalhes') {
    estado.telaAnterior = tela
  }
  estado.telaAtual = tela
  alternarTela(tela)

  if (tela === 'inicio') {
    renderizarInicio(abrirDetalhes)
  } else if (tela === 'detalhes') {
    const item = obterConteudoPorId(estado.conteudoSelecionadoId)
    if (item) renderizarDetalhes(item)
  } else {
    preencherOpcoesFiltros()
    renderizarListagem(abrirDetalhes)
  }
}

function abrirDetalhes(id) {
  estado.conteudoSelecionadoId = Number(id)
  navegarPara('detalhes')
}

function montarSeletorNotas() {
  const seletor = document.getElementById('seletor-notas')
  const inputNota = document.getElementById('input-nota')
  seletor.innerHTML = ''

  for (let i = 1; i <= 10; i++) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'btn-nota'
    btn.textContent = i
    btn.addEventListener('click', () => {
      inputNota.value = i
      seletor.querySelectorAll('.btn-nota').forEach((b) => {
        b.classList.toggle('selecionada', Number(b.textContent) === i)
      })
    })
    seletor.appendChild(btn)
  }
}

async function carregarCatalogo() {
  try {
    estado.conteudos = await buscarConteudos()
    navegarPara(estado.telaAtual)
  } catch (error) {
    mostrarToast(error.message, 'erro')
  }
}

function registrarEventos() {
  window.addEventListener('scroll', () => {
    const navbar = document.getElementById('barra-navegacao')
    navbar.classList.toggle('rolada', window.scrollY > 20)
  })

  document.getElementById('btn-logo').addEventListener('click', () => navegarPara('inicio'))

  document.querySelectorAll('.nav-link').forEach((btn) => {
    btn.addEventListener('click', () => {
      estado.filtros.genero = ''
      estado.filtros.ano = ''
      navegarPara(btn.dataset.tela)
    })
  })

  document.getElementById('busca-global').addEventListener('input', (e) => {
    estado.filtros.busca = e.target.value
    document.getElementById('filtro-busca').value = e.target.value
    if (estado.telaAtual === 'inicio' || estado.telaAtual === 'detalhes') {
      navegarPara('catalogo')
    } else {
      renderizarListagem(abrirDetalhes)
    }
  })

  document.getElementById('btn-hero-detalhes').addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.id
    if (id) abrirDetalhes(id)
  })

  document.getElementById('btn-hero-explorar').addEventListener('click', () => navegarPara('catalogo'))

  document.getElementById('filtro-busca').addEventListener('input', (e) => {
    estado.filtros.busca = e.target.value
    document.getElementById('busca-global').value = e.target.value
    renderizarListagem(abrirDetalhes)
  })

  document.getElementById('filtro-genero').addEventListener('change', (e) => {
    estado.filtros.genero = e.target.value
    renderizarListagem(abrirDetalhes)
  })

  document.getElementById('filtro-ano').addEventListener('change', (e) => {
    estado.filtros.ano = e.target.value
    renderizarListagem(abrirDetalhes)
  })

  document.getElementById('filtro-ordenacao').addEventListener('change', (e) => {
    estado.filtros.ordenacao = e.target.value
    renderizarListagem(abrirDetalhes)
  })

  document.getElementById('btn-voltar').addEventListener('click', () => {
    navegarPara(estado.telaAnterior || 'inicio')
  })

  document.getElementById('btn-ir-avaliar').addEventListener('click', () => {
    document.getElementById('secao-avaliacoes').scrollIntoView({ behavior: 'smooth' })
  })

  document.getElementById('btn-adicionar').addEventListener('click', () => abrirModalFormulario())
  document.getElementById('btn-fechar-modal').addEventListener('click', fecharModalFormulario)
  document.getElementById('btn-cancelar-modal').addEventListener('click', fecharModalFormulario)

  document.getElementById('campo-tipo').addEventListener('change', (e) => {
    alternarCamposPorTipo(e.target.value)
  })

  document.getElementById('campo-imagem-url').addEventListener('input', (e) => {
    estado.imagemUploadDataUrl = ''
    atualizarPreviewCapa(e.target.value.trim())
  })

  document.getElementById('campo-imagem-arquivo').addEventListener('change', (e) => {
    const arquivo = e.target.files[0]
    if (!arquivo) return
    const reader = new FileReader()
    reader.onload = () => {
      estado.imagemUploadDataUrl = reader.result
      atualizarPreviewCapa(reader.result)
    }
    reader.readAsDataURL(arquivo)
  })

  formConteudo.addEventListener('submit', async (e) => {
    e.preventDefault()
    formErro.classList.add('oculta')

    const id = document.getElementById('campo-id').value
    const type = document.getElementById('campo-tipo').value
    const title = document.getElementById('campo-titulo').value.trim()
    const genre = document.getElementById('campo-genero').value.trim()
    const releaseYear = Number(document.getElementById('campo-ano').value)
    const description = document.getElementById('campo-descricao').value.trim()
    const image = estado.imagemUploadDataUrl || document.getElementById('campo-imagem-url').value.trim()
    const duration = Number(document.getElementById('campo-duracao').value)
    const seasons = Number(document.getElementById('campo-temporadas').value)
    const episodes = Number(document.getElementById('campo-episodios').value)

    if (!title || !genre || !releaseYear || !description || !image) {
      formErro.textContent = 'Preencha todos os campos obrigatórios e informe uma capa.'
      formErro.classList.remove('oculta')
      return
    }

    if (type === 'movie' && !duration) {
      formErro.textContent = 'Informe a duração do filme em minutos.'
      formErro.classList.remove('oculta')
      return
    }

    if (type === 'series' && (!seasons || !episodes)) {
      formErro.textContent = 'Informe a quantidade de temporadas e episódios.'
      formErro.classList.remove('oculta')
      return
    }

    const payload = {
      type,
      title,
      genre,
      releaseYear,
      description,
      image,
      ...(type === 'movie' ? { duration } : { seasons, episodes })
    }

    try {
      if (id) {
        const atualizado = await atualizarConteudo(id, payload)
        estado.conteudos = estado.conteudos.map((item) => item.id === atualizado.id ? atualizado : item)
        mostrarToast('Conteúdo atualizado com sucesso!')
      } else {
        const criado = await criarConteudo(payload)
        estado.conteudos.push(criado)
        mostrarToast('Conteúdo cadastrado com sucesso!')
      }

      fecharModalFormulario()
      navegarPara(estado.telaAtual)
    } catch (error) {
      formErro.textContent = error.message
      formErro.classList.remove('oculta')
    }
  })

  document.getElementById('btn-editar-conteudo').addEventListener('click', () => {
    const item = obterConteudoPorId(estado.conteudoSelecionadoId)
    if (item) abrirModalFormulario(item)
  })

  document.getElementById('btn-excluir-conteudo').addEventListener('click', () => {
    const item = obterConteudoPorId(estado.conteudoSelecionadoId)
    if (item) abrirModalExclusao(item)
  })

  document.getElementById('btn-fechar-exclusao').addEventListener('click', fecharModalExclusao)
  document.getElementById('btn-cancelar-exclusao').addEventListener('click', fecharModalExclusao)

  document.getElementById('btn-confirmar-exclusao').addEventListener('click', async () => {
    try {
      await excluirConteudo(estado.conteudoSelecionadoId)
      estado.conteudos = estado.conteudos.filter((i) => i.id !== estado.conteudoSelecionadoId)
      fecharModalExclusao()
      mostrarToast('Conteúdo excluído com sucesso!')
      navegarPara(estado.telaAnterior || 'inicio')
    } catch (error) {
      mostrarToast(error.message, 'erro')
    }
  })

  document.getElementById('form-avaliacao').addEventListener('submit', async (e) => {
    e.preventDefault()

    const score = Number(document.getElementById('input-nota').value)
    const comment = document.getElementById('input-comentario').value.trim()

    if (!score || score < 1 || score > 10) {
      mostrarToast('Selecione uma nota de 1 a 10.', 'erro')
      return
    }

    if (!comment) {
      mostrarToast('Escreva um comentário antes de publicar.', 'erro')
      return
    }

    try {
      const atualizado = await adicionarAvaliacao(estado.conteudoSelecionadoId, { score, comment })
      estado.conteudos = estado.conteudos.map((i) => i.id === atualizado.id ? atualizado : i)
      document.getElementById('form-avaliacao').reset()
      document.getElementById('input-nota').value = ''
      document.querySelectorAll('.btn-nota').forEach((b) => b.classList.remove('selecionada'))
      renderizarDetalhes(atualizado)
      mostrarToast('Avaliação publicada com sucesso!')
    } catch (error) {
      mostrarToast(error.message, 'erro')
    }
  })
}

montarSeletorNotas()
registrarEventos()
carregarCatalogo()