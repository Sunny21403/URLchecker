<script setup>
import { ref } from 'vue'

defineProps({
  scanning: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['scan'])

const url = ref('')
const authorized = ref(false)

function scanWebsite() {
  if (!url.value.trim() || !authorized.value) {
    return
  }

  emit('scan', url.value.trim())
}
</script>

<template>
  <section class="scanner">
    <div class="scanner-header">
      <p class="scanner-label">Security Assessment</p>
      <h2>Website Scanner</h2>
      <p>Enter a website URL to begin a passive security assessment.</p>
    </div>

    <div class="form-group">
      <label for="website-url">Website URL</label>

      <input
        id="website-url"
        v-model="url"
        class="url-input"
        type="url"
        placeholder="https://example.com"
      />
    </div>

    <label class="authorization-row">
      <input
        v-model="authorized"
        class="checkbox-input"
        type="checkbox"
      />

      <span>
        I confirm that I own this website or have permission to assess it.
      </span>
    </label>

    <button
      type="button"
      :disabled="scanning || !authorized || !url.trim()"
      @click="scanWebsite"
    >
      {{ scanning ? 'Scanning...' : 'Scan Website' }}
    </button>
  </section>
</template>

<style scoped>
.scanner {
  width: 100%;
  max-width: 850px;
  padding: 30px;
  border: 1px solid #243247;
  border-radius: 18px;
  background: #111827;
}

.scanner-header {
  margin-bottom: 26px;
}

.scanner-label {
  margin: 0 0 8px;
  color: #38bdf8;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
}

.scanner-header h2 {
  margin: 0 0 10px;
}

.scanner-header p {
  margin: 0;
  color: #94a3b8;
}

.form-group {
  margin-bottom: 18px;
}

.form-group label {
  display: block;
  margin-bottom: 9px;
  font-weight: 600;
}

.url-input {
  width: 100%;
  padding: 15px 16px;
  border: 1px solid #334155;
  border-radius: 10px;
  background: #0b1220;
  color: #f8fafc;
}

.authorization-row {
  display: flex;
  gap: 10px;
  margin-bottom: 22px;
  color: #cbd5e1;
}

.checkbox-input {
  width: auto;
}

button {
  width: 100%;
  padding: 14px 20px;
  border: 0;
  border-radius: 10px;
  background: #38bdf8;
  font-weight: 700;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}
</style>