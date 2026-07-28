import express from 'express'
import { validateAssistantRequest } from '../middleware/validateAssistantRequest.js'
import { askClaude } from '../services/claudeService.js'

const router = express.Router()

router.post(
  '/chat',
  validateAssistantRequest,
  async (req, res) => {
    try {
      const result = await askClaude(req.assistantInput)

      return res.status(200).json(result)
    } catch (error) {
      console.error('Claude assistant error:', error)

      if (error.status === 401) {
        return res.status(500).json({
          message: 'The Claude API key is invalid or unauthorized.',
        })
      }

      if (error.status === 429) {
        return res.status(429).json({
          message:
            'The assistant is receiving too many requests. Please try again shortly.',
        })
      }

      return res.status(500).json({
        message:
          'The SecureScope assistant is temporarily unavailable.',
      })
    }
  }
)

export default router