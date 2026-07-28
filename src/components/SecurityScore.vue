<script setup>
import { computed } from 'vue'

const props = defineProps({
  score: {
    type: Number,
    required: true,
  },
})
const normalizedScore = computed(() => {
  return Math.min(100, Math.max(0, props.score))
})
const scoreColor = computed(() => {
  if (normalizedScore.value < 40) {
    return '#ef4444'
  }

  if (normalizedScore.value < 60) {
    return '#f97316'
  }

  if (normalizedScore.value < 75) {
    return '#eab308'
  }

  return '#22c55e'
})

const scoreLabel = computed(() => {
  if (normalizedScore.value < 40) {
    return 'High Risk'
  }

  if (normalizedScore.value < 60) {
    return 'Needs Improvement'
  }

  if (normalizedScore.value < 75) {
    return 'Moderate'
  }

  if (normalizedScore.value < 90) {
    return 'Good'
  }

  return 'Excellent'
})

const circleStyle = computed(() => ({
  background: `conic-gradient(
    ${scoreColor.value} ${normalizedScore.value * 3.6}deg,
    #263449 0deg
  )`,
}))
</script>

<template>
  <section class="score-card">
    <div>
      <p class="eyebrow">Overall Security Score</p>
      <h2>Security posture</h2>

      <p class="description">
        This score summarizes the website's detected security controls and
        potential weaknesses.
      </p>
    </div>

    <div class="score-section">
      <div
        class="score-circle"
        :style="circleStyle"
        role="progressbar"
        aria-label="Website security score"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="normalizedScore"
      >
        <div class="score-inner">
          <strong :style="{ color: scoreColor }">
            {{ normalizedScore }}%
          </strong>

          <span>{{ scoreLabel }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.score-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 40px;
  padding: 32px;
  border: 1px solid #263449;
  border-radius: 18px;
  background: #111827;
}

.eyebrow {
  margin: 0 0 8px;
  color: #38bdf8;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1.4px;
  text-transform: uppercase;
}

h2 {
  margin: 0 0 12px;
  font-size: 26px;
}

.description {
  max-width: 520px;
  margin: 0;
  color: #94a3b8;
  line-height: 1.7;
}

.score-section {
  flex-shrink: 0;
}

.score-circle {
  display: grid;
  width: 180px;
  height: 180px;
  padding: 14px;
  border-radius: 50%;
  place-items: center;
}

.score-inner {
  display: flex;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  border-radius: 50%;
  background: #111827;
}

.score-inner strong {
  font-size: 42px;
  line-height: 1;
}

.score-inner span {
  margin-top: 8px;
  color: #94a3b8;
  font-size: 14px;
  font-weight: 600;
}

@media (max-width: 700px) {
  .score-card {
    align-items: flex-start;
    flex-direction: column;
  }

  .score-section {
    align-self: center;
  }

  .score-circle {
    width: 160px;
    height: 160px;
  }
}
</style>