<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content p-3 rounded">
      <h4 class="mb-2">Accident Details</h4>
      <p><strong>Case #:</strong> {{ accident.case_number }}</p>
      <p><strong>Location:</strong> {{ accident.location || accident.address }}</p>
      <p><strong>Date:</strong> {{ accident.accident_date || accident.created_at }}</p>
      <p><strong>Severity:</strong> {{ accident.severity }}</p>
      <p><strong>Description:</strong> {{ accident.description || "No description" }}</p>
      <button class="btn btn-dark mt-2" @click="$emit('close')">Close</button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  accident: Object
});
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}
.modal-content {
  background: #1e2235;
  color: white;
  width: 350px;
}
</style>
