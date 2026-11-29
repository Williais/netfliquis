import express from 'express'
import { readContents, writeContents } from './manipulacao/storage.js'

const app = express()
const porta = 1590

app.use(express.json({ limit: '5mb'}))
app.use(express.static('src'))

app.get('/api/conteudo', async (req, res) => {
    try{

       const conteudo = await readContents()
       return res.status(200).json(conteudo)

    }catch(e){
        return res.status(500).json({ error: 'Não encontrado'})
    }
})

app.get('/api/conteudo/:id', async (req, res) => {
    try{
        const id = Number(req.params.id)
        const dados = await readContents()

        const item = dados.find((i) => i.id === id)
        if (!item) return res.status(404).json({ error: 'Não encontrado' })
        return res.status(200).json(item)
    }catch(error){
        return res.status(500).json({ error: 'Não encontrado'})
    }
})

app.post('/api/conteudo', async (req, res) => {
    try {
        const {type, title, description, genre, releaseYear, image, duration, seasons, episodes} = req.body

        if(!title || !type || !description || !genre || !releaseYear || !image){
            return res.status(400).json({ error: 'Os campos ~sao obrigatório.' })
        }

        if(type === 'movie'){
            if(!duration){
                return res.status(400).json({ error: 'Os campos ~sao obrigatório.' })
            }
        }

        if(type === 'series'){
            if(!seasons || !episodes){
                return res.status(400).json({ error: 'Os campos são obrigatório.' })
            }
        }

        const dados = await readContents()

        const gerandoId = dados.length > 0 ? Math.max(...dados.map(i => i.id)) + 1 : 1
        const hrCriacao = new Date().toISOString()


        const novoConteudo = {
            id: gerandoId,
            type,
            title,
            description,
            genre,
            releaseYear: Number(releaseYear),
            image,
            evaluations: [],
            createdAt: hrCriacao
        }

        if (type === 'movie') {
            novoConteudo.duration = Number(duration)
        } else if (type === 'series') {
            novoConteudo.seasons = Number(seasons)
            novoConteudo.episodes = Number(episodes)
        }

        dados.push(novoConteudo)
        await writeContents(dados)

        return res.status(201).json({ ...novoConteudo, rating: 0 })
    } catch (error) {
        return res.status(500).json({ error: "não conseguiu fazer o cadastro do filme" })
    }
})

app.put('/api/conteudo/:id', async (req, res) => {
    try {
        const id = Number(req.params.id)
        const dados = await readContents()
        const index = dados.findIndex((i) => i.id === id)

        if (index === -1) {
            return res.status(404).json({ error: 'não encontrado' })
        }

        const { type, title, description, genre, releaseYear, image, duration, seasons, episodes } = req.body

        if (!title || !type || !description || !genre || !releaseYear || !image) {
            return res.status(400).json({ error: 'Os campos são obrigatórios' })
        }

        if (type === 'movie' && !duration) {
            return res.status(400).json({ error: 'A duração é obrigatória' })
        }

        if (type === 'series' && (!seasons || !episodes)) {
            return res.status(400).json({ error: 'Temporadas e episodios são obrigatórios' })
        }

        const atual = dados[index]

        const atualizado = {
            id: atual.id,
            type,
            title,
            description,
            genre,
            releaseYear: Number(releaseYear),
            image,
            evaluations: atual.evaluations,
            createdAt: atual.createdAt,
            rating: atual.rating
        }

        if (type === 'movie') {
            atualizado.duration = Number(duration)
        } else if (type === 'series') {
            atualizado.seasons = Number(seasons)
            atualizado.episodes = Number(episodes)
        }

        dados[index] = atualizado
        await writeContents(dados)

        return res.status(200).json(atualizado)
    } catch (error) {
        return res.status(500).json({ error: 'Erro ao atualizar' })
    }
})

app.delete('/api/conteudo/:id', async (req, res) => {
    try {
        const id = Number(req.params.id)
        const dados = await readContents()
        const existe = dados.some((i) => i.id === id)

        if (!existe) {
            return res.status(404).json({ error: 'não encontrado' })
        }

        const filtrados = dados.filter((i) => i.id !== id)
        await writeContents(filtrados)

        return res.status(200).json({ message: 'removido com sucesso' })
    } catch (error) {
        return res.status(500).json({ error: 'Erro ao remover conteudo' })
    }
})

app.post('/api/conteudo/:id/evaluations', async (req, res) => {
    try {
        const id = Number(req.params.id)
        const { score, comment } = req.body
        const nota = Number(score)

        if (Number.isNaN(nota) || nota < 1 || nota > 10 || !comment || !comment.trim()) {
            return res.status(400).json({ error: 'Informe uma nota entre 1 e 10 e um comentário valido.' })
        }

        const dados = await readContents()
        const item = dados.find((i) => i.id === id)

        if (!item) {
            return res.status(404).json({ error: 'não encontrado.' })
        }

        const proximoId = item.evaluations.length > 0
            ? Math.max(...item.evaluations.map((e) => e.id)) + 1
            : 1

        const novaAvaliacao = {
            id: proximoId,
            score: nota,
            comment: comment.trim(),
            createdAt: new Date().toISOString()
        }

        item.evaluations.push(novaAvaliacao)
        await writeContents(dados)

        const dadosAtualizados = await readContents()
        const itemAtualizado = dadosAtualizados.find((i) => i.id === id)

        return res.status(201).json(itemAtualizado)
    } catch (error) {
        return res.status(500).json({ error: 'Erro ao registrar avaliação.' })
    }
})

app.listen(porta, () => {
    console.log(`ta Rodando.`)
})