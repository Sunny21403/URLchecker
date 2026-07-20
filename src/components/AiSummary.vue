<script setup>
defineProps({
  summary: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <section class="summary">
    <p class="label">AI Security Summary</p>
    <h2>Assessment Overview</h2>
    <p class="text">{{ summary }}</p>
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
  color: #4fd1ff;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
}

h2 {
  margin: 8px 0 12px;
}

.text {
  color: #cbd5e1;
  line-height: 1.7;
}
</style>