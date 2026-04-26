<template>
  <div class="bg-white p-4 rounded-lg shadow-md">
    <h3 class="font-semibold text-gray-600">{{ title }}</h3>
    <p class="text-gray-700 mt-2">{{ content }}</p>
  </div>
</template>

<script setup>
defineProps({
  title: String,
  content: String
});
</script>
