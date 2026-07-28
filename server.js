import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import assistantRoutes from './routes/assistantRoutes.js'

dotenv.config()

const app = express()
const port = Number(process.env.PORT) || 5001
const frontendUrl =
  process.env.FRONTEND_URL || 'http://localhost:5173'

app.disable('x-powered-by')

app.use(
  cors({
    origin: frontendUrl,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  })
)

app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'SecureScope API',
    claudeConfigured: Boolean(process.env.ANTHROPIC_API_KEY),
  })
})

app.use('/api/assistant', assistantRoutes)

app.use((req, res) => {
  res.status(404).json({
    message: 'Route not found.',
  })
})

app.use((error, req, res, next) => {
  console.error('Unhandled server error:', error)

  res.status(500).json({
    message: 'An unexpected server error occurred.',
  })
})

app.listen(port, () => {
  console.log(`SecureScope API running at http://localhost:${port}`)
  console.log(`Frontend allowed from ${frontendUrl}`)
})