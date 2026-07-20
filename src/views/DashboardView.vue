<script setup>
import { ref } from 'vue'
import DashboardHeader from '../components/DashboardHeader.vue'
import UrlScanner from '../components/UrlScanner.vue'
import SecurityScore from '../components/SecurityScore.vue'
import StatisticsCards from '../components/StatisticsCards.vue'
import AiSummary from '../components/AiSummary.vue'

const scanResult = ref(null)
const scanning = ref(false)

async function handleScan(url) {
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

    <UrlScanner
      :scanning="scanning"
      @scan="handleScan"
    />

    <p v-if="scanning" class="status-message">
      Scanning website...
    </p>

    <section v-if="scanResult" class="results">
      <SecurityScore :score="scanResult.score" />

      
    <StatisticsCards :summary="scanResult.summary" />

    <AiSummary :summary="scanResult.aiSummary" />
    </section>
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
</style>