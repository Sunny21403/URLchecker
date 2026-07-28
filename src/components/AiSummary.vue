<script setup>
import { computed } from 'vue'

const props = defineProps({
  score: {
    type: Number,
    required: true,
  },

  summary: {
    type: Object,
    required: true,
  },

  findings: {
    type: Array,
    default: () => [],
  },
})

const rating = computed(() => {
  if (props.score >= 90) return 'Excellent'
  if (props.score >= 75) return 'Good'
  if (props.score >= 60) return 'Fair'
  if (props.score >= 40) return 'Needs Improvement'
  return 'High Risk'
})

const passedFindings = computed(() =>
  props.findings.filter(
    (finding) =>
      finding.status === 'passed' ||
      finding.severity === 'passed' ||
      finding.severity === 'info'
  )
)

const failedFindings = computed(() =>
  props.findings.filter(
    (finding) =>
      finding.status === 'failed' ||
      ['critical', 'high', 'medium', 'low', 'warning'].includes(
        finding.severity
      )
  )
)

const overviewText = computed(() => {
  const issueCount =
    (props.summary.critical || 0) +
    (props.summary.high || 0) +
    (props.summary.medium || 0) +
    (props.summary.low || 0)

  const passedCount = props.summary.passed || 0

  if (issueCount === 0) {
    return `The website achieved a security score of ${props.score}%, which is rated as ${rating.value}. The scan did not identify any missing protections within the checks performed. A total of ${passedCount} security checks passed successfully.`
  }

  return `The website achieved a security score of ${props.score}%, which is rated as ${rating.value}. The scan identified ${issueCount} issue${issueCount === 1 ? '' : 's'} and confirmed that ${passedCount} security check${passedCount === 1 ? '' : 's'} passed. The score was calculated from the website's HTTPS configuration, HTTP security headers, cookie protections, and publicly exposed server information.`
})

function findingExplanation(finding) {
  if (finding.description) {
    return finding.description
  }

  if (finding.message) {
    return finding.message
  }

  if (finding.recommendation) {
    return finding.recommendation
  }

  return 'This check affected the website’s overall security score.'
}
</script>

<template>
  <section class="summary">
    <p class="label">Security Assessment Summary</p>

    <div class="heading-row">
      <div>
        <h2>Assessment Overview</h2>
        <p class="rating">{{ score }}% · {{ rating }}</p>
      </div>
    </div>

    <p class="text">
      {{ overviewText }}
    </p>

    <div v-if="failedFindings.length" class="summary-section">
      <h3>Why the score was reduced</h3>

      <article
        v-for="finding in failedFindings"
        :key="finding.id || finding.title"
        class="finding finding-warning"
      >
        <div class="finding-header">
          <span class="status-icon">!</span>

          <div>
            <h4>{{ finding.title || finding.name }}</h4>
            <span class="severity">
              {{ finding.severity || 'warning' }}
            </span>
          </div>
        </div>

        <p>
          {{ findingExplanation(finding) }}
        </p>

        <p v-if="finding.recommendation" class="recommendation">
          <strong>Recommendation:</strong>
          {{ finding.recommendation }}
        </p>
      </article>
    </div>

    <div v-if="passedFindings.length" class="summary-section">
      <h3>Protections detected</h3>

      <article
        v-for="finding in passedFindings"
        :key="finding.id || finding.title"
        class="finding finding-passed"
      >
        <div class="finding-header">
          <span class="status-icon">✓</span>

          <div>
            <h4>{{ finding.title || finding.name }}</h4>
          </div>
        </div>

        <p>
          {{ findingExplanation(finding) }}
        </p>
      </article>
    </div>
  </section>
</template>

<style scoped>
.summary {
  padding: 26px;
  border: 1px solid #243247;
  border-radius: 16px;
  background: #111827;
}

.label {
  margin: 0;
  color: #4fd1ff;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.heading-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

h2 {
  margin: 8px 0 4px;
}

.rating {
  margin: 0;
  color: #94a3b8;
  font-size: 14px;
  font-weight: 600;
}

.text {
  margin-top: 18px;
  color: #cbd5e1;
  line-height: 1.7;
}

.summary-section {
  margin-top: 28px;
}

.summary-section h3 {
  margin-bottom: 14px;
  color: #f8fafc;
  font-size: 16px;
}

.finding {
  margin-top: 12px;
  padding: 16px;
  border-radius: 12px;
  background: #0f172a;
}

.finding-warning {
  border: 1px solid #7c2d12;
}

.finding-passed {
  border: 1px solid #14532d;
}

.finding-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.status-icon {
  display: grid;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  place-items: center;
  border-radius: 50%;
  background: #1e293b;
  font-weight: 800;
}

.finding h4 {
  margin: 0;
  color: #f8fafc;
  font-size: 15px;
}

.finding p {
  margin: 10px 0 0;
  color: #cbd5e1;
  line-height: 1.6;
}

.severity {
  display: inline-block;
  margin-top: 4px;
  color: #fbbf24;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}

.recommendation {
  color: #a5b4fc;
}
</style>