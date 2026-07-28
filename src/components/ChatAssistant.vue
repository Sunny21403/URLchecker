<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  scanResult: {
    type: Object,
    default: null,
  },

  scanning: {
    type: Boolean,
    default: false,
  },
})

const question = ref('')
const messages = ref([])

const scoreLabel = computed(() => {
  const score = props.scanResult?.score ?? 0

  if (score < 40) return 'High Risk'
  if (score < 60) return 'Needs Improvement'
  if (score < 75) return 'Moderate'
  if (score < 90) return 'Good'
  return 'Excellent'
})

const failedFindings = computed(() => {
  return (
    props.scanResult?.findings?.filter((finding) =>
      ['critical', 'high', 'medium', 'low', 'warning'].includes(
        finding.severity?.toLowerCase()
      )
    ) ?? []
  )
})

const highestPriorityFinding = computed(() => {
  const priority = {
    critical: 5,
    high: 4,
    medium: 3,
    warning: 2,
    low: 1,
  }

  return [...failedFindings.value].sort(
    (a, b) =>
      (priority[b.severity?.toLowerCase()] || 0) -
      (priority[a.severity?.toLowerCase()] || 0)
  )[0]
})

const suggestedQuestions = computed(() => {
  if (!props.scanResult) {
    return [
      'What does SecureScope check?',
      'How is the security score calculated?',
      'What is a passive security scan?',
    ]
  }

  const suggestions = [
    `Why did this website receive a score of ${props.scanResult.score}%?`,
    'Which issue should be fixed first?',
    'How can this website improve its score?',
  ]

  if (highestPriorityFinding.value?.title) {
    suggestions.splice(
      1,
      0,
      `What does "${highestPriorityFinding.value.title}" mean?`
    )
  }

  return suggestions.slice(0, 4)
})

watch(
  () => props.scanning,
  (isScanning) => {
    if (isScanning) {
      messages.value = []
    }
  }
)

watch(
  () => props.scanResult,
  (result) => {
    if (!result) return

    messages.value = [
      {
        role: 'assistant',
        text: `Scan complete. This website received a security score of ${result.score}%, which is rated as ${scoreLabel.value}. I can explain the findings, their severity, and the recommended fixes.`,
      },
    ]
  }
)

function addSuggestedQuestion(suggestion) {
  question.value = suggestion
}

function buildMockAnswer(userQuestion) {
  const normalizedQuestion = userQuestion.toLowerCase()
  const result = props.scanResult

  if (!result) {
    return 'Run a website scan first so I can answer questions about its security results.'
  }

  if (
    normalizedQuestion.includes('why') &&
    normalizedQuestion.includes('score')
  ) {
    if (!failedFindings.value.length) {
      return `The website received ${result.score}% because all checks performed by SecureScope passed successfully.`
    }

    const issueNames = failedFindings.value
      .slice(0, 3)
      .map((finding) => finding.title)
      .join(', ')

    return `The website received ${result.score}% because it passed ${result.summary?.passed ?? 0} checks, but SecureScope identified ${failedFindings.value.length} issue${failedFindings.value.length === 1 ? '' : 's'}. The main deductions came from: ${issueNames}.`
  }

  if (
    normalizedQuestion.includes('first') ||
    normalizedQuestion.includes('priority')
  ) {
    const finding = highestPriorityFinding.value

    if (!finding) {
      return 'No failed security checks were identified, so there is no urgent issue to prioritize from this scan.'
    }

    return `${finding.title} should be addressed first because it has a ${finding.severity} severity rating. ${finding.description || ''} ${finding.recommendation ? `Recommended action: ${finding.recommendation}` : ''}`
  }

  if (
    normalizedQuestion.includes('improve') ||
    normalizedQuestion.includes('increase')
  ) {
    if (!failedFindings.value.length) {
      return 'The scanner did not identify any failed checks. Additional improvement would require deeper testing beyond this passive assessment.'
    }

    const recommendations = failedFindings.value
      .slice(0, 3)
      .map(
        (finding) =>
          finding.recommendation ||
          `Review and resolve the ${finding.title} finding.`
      )
      .join(' ')

    return `The website can improve its score by addressing the failed checks, starting with the highest-severity finding. ${recommendations}`
  }

  const matchedFinding = failedFindings.value.find((finding) =>
    normalizedQuestion.includes(finding.title?.toLowerCase())
  )

  if (matchedFinding) {
    return `${matchedFinding.title} is rated as ${matchedFinding.severity}. ${matchedFinding.description || 'This security control was not detected during the scan.'} ${matchedFinding.recommendation ? `Recommended action: ${matchedFinding.recommendation}` : ''}`
  }

  return 'This is currently a demonstration response. The future AI integration will use the full scan results to provide a more detailed answer. Try asking why the score was given, which issue should be fixed first, or how the score can be improved.'
}

function submitQuestion() {
  const trimmedQuestion = question.value.trim()

  if (!trimmedQuestion || !props.scanResult || props.scanning) {
    return
  }

  messages.value.push({
    role: 'user',
    text: trimmedQuestion,
  })

  messages.value.push({
    role: 'assistant',
    text: buildMockAnswer(trimmedQuestion),
  })

  question.value = ''
}
</script>

<template>
  <section class="chat-assistant">
    <header class="chat-header">
      <div>
        <p class="eyebrow">AI Security Assistant</p>
        <h2>Ask about this scan</h2>
      </div>

      <span class="status">
        {{ scanResult ? 'Demo mode' : 'Waiting' }}
      </span>
    </header>

    <div class="chat-body">
      <div v-if="scanning" class="state-card">
        <div class="spinner"></div>

        <div>
          <h3>Analyzing website</h3>
          <p>
            Reviewing HTTPS, security headers, cookie protections, and exposed
            server information.
          </p>
        </div>
      </div>

      <div v-else-if="!scanResult" class="state-card">
        <div>
          <h3>Welcome to SecureScope</h3>
          <p>
            Run a website scan to receive explanations of the score, detected
            issues, severity levels, and recommended improvements.
          </p>
        </div>
      </div>

      <template v-else>
        <div class="assessment-context">
          <p>Current assessment</p>

          <div class="assessment-score">
            <strong>{{ scanResult.score }}%</strong>
            <span>{{ scoreLabel }}</span>
          </div>
        </div>

        <div class="messages">
          <div
            v-for="(message, index) in messages"
            :key="index"
            class="message"
            :class="message.role"
          >
            {{ message.text }}
          </div>
        </div>
      </template>

      <div class="suggestions">
        <p>Suggested questions</p>

        <button
          v-for="suggestion in suggestedQuestions"
          :key="suggestion"
          type="button"
          :disabled="!scanResult || scanning"
          @click="addSuggestedQuestion(suggestion)"
        >
          {{ suggestion }}
        </button>
      </div>
    </div>

    <form class="chat-input" @submit.prevent="submitQuestion">
      <textarea
        v-model="question"
        rows="2"
        placeholder="Ask a question about the results..."
        :disabled="!scanResult || scanning"
      />

      <button
        type="submit"
        :disabled="!scanResult || scanning || !question.trim()"
      >
        Send
      </button>
    </form>
  </section>
</template>

<style scoped>
.chat-assistant {
  display: flex;
  height: 100%;
  min-height: 560px;
  overflow: hidden;
  flex-direction: column;
  border: 1px solid #263449;
  border-radius: 18px;
  background: #111827;
}

.chat-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 22px;
  border-bottom: 1px solid #263449;
}

.eyebrow {
  margin: 0 0 6px;
  color: #38bdf8;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1.2px;
  text-transform: uppercase;
}

h2,
h3 {
  margin: 0;
}

h2 {
  font-size: 19px;
}

h3 {
  margin-bottom: 8px;
  font-size: 16px;
}

.status {
  padding: 5px 9px;
  border: 1px solid #334155;
  border-radius: 999px;
  color: #94a3b8;
  font-size: 11px;
  white-space: nowrap;
}

.chat-body {
  flex: 1;
  overflow-y: auto;
  padding: 18px;
}

.state-card {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 16px;
  border-radius: 12px;
  background: #172033;
}

.state-card p {
  margin: 0;
  color: #cbd5e1;
  line-height: 1.6;
}

.spinner {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  border: 3px solid #334155;
  border-top-color: #38bdf8;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.assessment-context {
  padding: 14px;
  border: 1px solid #263449;
  border-radius: 12px;
  background: #0f172a;
}

.assessment-context > p {
  margin: 0 0 8px;
  color: #94a3b8;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}

.assessment-score {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.assessment-score strong {
  color: #38bdf8;
  font-size: 28px;
}

.assessment-score span {
  color: #cbd5e1;
  font-weight: 600;
}

.messages {
  display: flex;
  margin-top: 18px;
  flex-direction: column;
  gap: 12px;
}

.message {
  max-width: 92%;
  padding: 12px 14px;
  border-radius: 12px;
  color: #dbeafe;
  line-height: 1.55;
  white-space: pre-wrap;
}

.message.assistant {
  align-self: flex-start;
  background: #172033;
}

.message.user {
  align-self: flex-end;
  background: #075985;
}

.suggestions {
  margin-top: 24px;
}

.suggestions > p {
  color: #94a3b8;
  font-size: 13px;
  font-weight: 600;
}

.suggestions button {
  width: 100%;
  margin-top: 9px;
  padding: 11px 12px;
  border: 1px solid #334155;
  border-radius: 10px;
  background: transparent;
  color: #cbd5e1;
  cursor: pointer;
  text-align: left;
}

.suggestions button:hover:not(:disabled) {
  border-color: #38bdf8;
  color: #f8fafc;
}

.suggestions button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.chat-input {
  display: flex;
  gap: 10px;
  padding: 16px;
  border-top: 1px solid #263449;
}

textarea {
  min-height: 48px;
  flex: 1;
  resize: none;
  padding: 11px;
  border: 1px solid #334155;
  border-radius: 10px;
  outline: none;
  background: #0f172a;
  color: #f8fafc;
  font: inherit;
}

textarea:focus {
  border-color: #38bdf8;
}

.chat-input button {
  align-self: flex-end;
  padding: 11px 16px;
  border: 0;
  border-radius: 10px;
  background: #38bdf8;
  color: #082f49;
  cursor: pointer;
  font-weight: 700;
}

.chat-input button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>