<template>
  <div class="danger-alert p-2 rounded-2" v-if="alert">
    <strong>{{ alert.name }}</strong>
    <div class="small text-light">
      {{ alert.totalCount }} incidents reported — {{ alert.severeCount }} severe — {{ alert.probability }}% severe
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";

const props = defineProps({
  alerts: { type: Array, default: () => [] }, 
  interval: { type: Number, default: 4000 } 
});

const currentIndex = ref(0);
const alert = ref(null);

function nextAlert() {
  if (props.alerts.length === 0) return;
  alert.value = props.alerts[currentIndex.value];
  currentIndex.value = (currentIndex.value + 1) % props.alerts.length;
}

onMounted(() => {
  if (props.alerts.length > 0) {
    alert.value = props.alerts[0];
    if (props.alerts.length > 1) setInterval(nextAlert, props.interval);
  }
});

// Watch for changes in the alerts array
watch(() => props.alerts, (newVal) => {
  currentIndex.value = 0;
  if (newVal.length > 0) alert.value = newVal[0];
});
</script>

<style scoped>
.danger-alert {
  background-color: #dc3545;
  color: #fff;
  border-left: 4px solid #b71c1c;
  padding: 10px;
  border-radius: 5px;
  margin-bottom: 8px;
  transition: all 0.5s ease;
}
</style>
