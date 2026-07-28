<script setup>
import { ref } from 'vue'
import DashboardHeader from '../components/DashboardHeader.vue'
import UrlScanner from '../components/UrlScanner.vue'
import SecurityScore from '../components/SecurityScore.vue'
import StatisticsCards from '../components/StatisticsCards.vue'
import AiSummary from '../components/AiSummary.vue'
import ChatAssistant from '../components/ChatAssistant.vue'

const scanResult = ref(null)
const scanning = ref(false)

async function handleScan(url) {
  scanResult.value = null
  scanning.value = true

  try {
    const response = await fetch('http://localhost:5000/api/scans', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url }),
    })

    if (!response.ok) {
      throw new Error('Scan failed')
    }

    scanResult.value = await response.json()
  } catch (error) {
    console.error(error)
    alert('Unable to scan website.')
  } finally {
    scanning.value = false
  }
}
</script>

<template>
  <main class="dashboard">
    <DashboardHeader />

    <div class="dashboard-layout">
      <div class="results-column">
        <UrlScanner
          :scanning="scanning"
          @scan="handleScan"
        />

        <template v-if="scanResult">
          <SecurityScore :score="scanResult.score" />

          <StatisticsCards :summary="scanResult.summary" />

          <AiSummary
            :score="scanResult.score"
            :summary="scanResult.summary"
            :findings="scanResult.findings"
          />

          <FindingsList :findings="scanResult.findings" />
        </template>
      </div>

      <aside class="chat-column">
  <ChatAssistant
    :scan-result="scanResult"
    :scanning="scanning"
  />
</aside>
    </div>
  </main>
</template>

<style scoped>
.dashboard {
  max-width: 1300px;
  margin: auto;
  padding: 40px;
}

.status-message {
  margin-top: 24px;
  color: #4fd1ff;
}

.results {
  display: grid;
  gap: 24px;
  margin-top: 32px;
}

.dashboard-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  align-items: start;
  gap: 24px;
}

.results-column {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 24px;
}

.chat-column {
  position: sticky;
  top: 24px;
  height: calc(100vh - 48px);
}

@media (max-width: 1050px) {
  .dashboard-layout {
    grid-template-columns: 1fr;
  }

  .chat-column {
    position: static;
    height: auto;
  }
}
</style>