import express from 'express'
import cors from 'cors'
import scanRoutes from './routes/scanRoutes.js'

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'SecureScope backend is running',
  })
})

app.use('/api/scans', scanRoutes)

app.listen(5000, () => {
  console.log('Server running on http://localhost:5000')
})