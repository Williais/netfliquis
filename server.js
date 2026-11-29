import express from 'express'

const app = express()
const porta = 3000

app.use(express.json())
app.use(express.static('src'))

app.listen(porta, () => {
    console.log(`ta Rodando.`)
})