import Anthropic from '@anthropic-ai/sdk'
import {
  buildAssistantPrompt,
  SYSTEM_PROMPT,
} from './promptBuilder.js'

let anthropicClient

function getAnthropicClient() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not configured.')
  }

  if (!anthropicClient) {
    anthropicClient = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    })
  }

  return anthropicClient
}

function extractText(content = []) {
  return content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n')
    .trim()
}

export async function askClaude({
  question,
  scanResult,
  interaction,
}) {
  const client = getAnthropicClient()

  const prompt = buildAssistantPrompt({
    question,
    scanResult,
    interaction,
  })

  const message = await client.messages.create({
    model: process.env.CLAUDE_MODEL || 'claude-sonnet-5',
    max_tokens: 900,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  })

  const answer = extractText(message.content)

  if (!answer) {
    throw new Error('Claude returned an empty response.')
  }

  return {
    answer,
    model: message.model,
    stopReason: message.stop_reason,
    usage: message.usage,
  }
}