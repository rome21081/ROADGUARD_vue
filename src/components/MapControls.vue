<template>
  <div class="filters d-flex gap-3 flex-wrap mb-3">
    <label>
      Severity:
      <select v-model="localFilter" @change="$emit('update:filter', localFilter)">
        <option value="all">All</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High/Severe</option>
      </select>
    </label>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";

const props = defineProps({ modelValue: String });
const emit = defineEmits(["update:filter"]);

const localFilter = ref(props.modelValue || "all");
watch(() => props.modelValue, (val) => (localFilter.value = val));
</script>
