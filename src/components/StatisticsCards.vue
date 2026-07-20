<script setup>
defineProps({
  summary: {
    type: Object,
    required: true,
  },
})
</script>

<template>
  <section class="statistics-grid">
    <article class="stat-card critical">
      <div class="stat-heading">
        <span class="status-dot"></span>
        <span>Critical</span>
      </div>

      <strong>{{ summary.critical ?? 0 }}</strong>
      <p>Immediate attention required</p>
    </article>

    <article class="stat-card high">
      <div class="stat-heading">
        <span class="status-dot"></span>
        <span>High</span>
      </div>

      <strong>{{ summary.high ?? 0 }}</strong>
      <p>Important security weaknesses</p>
    </article>

    <article class="stat-card medium">
      <div class="stat-heading">
        <span class="status-dot"></span>
        <span>Medium</span>
      </div>

      <strong>{{ summary.medium ?? 0 }}</strong>
      <p>Issues that should be reviewed</p>
    </article>

    <article class="stat-card passed">
      <div class="stat-heading">
        <span class="status-dot"></span>
        <span>Passed</span>
      </div>

      <strong>{{ summary.passed ?? 0 }}</strong>
      <p>Security checks completed successfully</p>
    </article>
  </section>
</template>

<style scoped>
.statistics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-card {
  background: #111b2b;
  border: 1px solid #29384d;
  border-top-width: 4px;
  border-radius: 16px;
  padding: 22px;
}

.stat-heading {
  display: flex;
  align-items: center;
  gap: 9px;
  font-weight: 700;
}

.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.stat-card strong {
  display: block;
  margin-top: 18px;
  font-size: 36px;
}

.stat-card p {
  margin: 12px 0 0;
  color: #9fb0c9;
  line-height: 1.5;
}

.critical {
  border-color: #ff4d5a;
}

.critical .stat-heading,
.critical strong {
  color: #ff5d68;
}

.critical .status-dot {
  background: #ff5d68;
}

.high {
  border-color: #ff7a1a;
}

.high .stat-heading,
.high strong {
  color: #ff7a1a;
}

.high .status-dot {
  background: #ff7a1a;
}

.medium {
  border-color: #f5c400;
}

.medium .stat-heading,
.medium strong {
  color: #f5c400;
}

.medium .status-dot {
  background: #f5c400;
}

.passed {
  border-color: #22cc66;
}

.passed .stat-heading,
.passed strong {
  color: #22cc66;
}

.passed .status-dot {
  background: #22cc66;
}

@media (max-width: 850px) {
  .statistics-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 520px) {
  .statistics-grid {
    grid-template-columns: 1fr;
  }
}
</style>