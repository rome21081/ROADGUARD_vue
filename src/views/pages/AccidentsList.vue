<template>
  <div class="accident-page p-3">

    <h2 class="mb-3">Accident Reports</h2>

    <!-- Search -->
    <div class="mb-3">
      <input
        type="text"
        v-model="searchQuery"
        @input="resetPage"
        class="form-control"
        placeholder="Search by address or case number..."
      />
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-muted">Loading...</div>

    <!-- No records -->
    <div v-if="!loading && filteredAccidents.length === 0" class="text-muted">
      No accident reports found.
    </div>

    <!-- Accident list -->
    <div v-for="(acc, idx) in paginatedAccidents" :key="idx" 
         class="accident-card p-3 mb-2 rounded" 
         @click="selectAccident(acc)">
      <strong>{{ acc.location || acc.address || "Unknown location" }}</strong>
      <div>Date: {{ acc.accident_date || acc.created_at }}</div>
      <div>Severity: {{ acc.severity || "unknown" }}</div>
    </div>

    <!-- Pagination -->
    <div class="d-flex justify-content-center gap-2 mt-3" v-if="totalPages > 1">
      <button class="btn btn-dark" @click="prevPage" :disabled="currentPage === 1">Prev</button>
      <span class="text-light align-self-center">Page {{ currentPage }} / {{ totalPages }}</span>
      <button class="btn btn-dark" @click="nextPage" :disabled="currentPage === totalPages">Next</button>
    </div>

    <!-- Accident Detail Modal -->
    <AccidentDetailModal 
      v-if="selectedAccident" 
      :accident="selectedAccident" 
      @close="selectedAccident = null"
    />
    
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { getData } from "@/services/api";
import AccidentDetailModal from "@/components/AccidentDetailModal.vue";

// STATE
const accidents = ref([]);
const loading = ref(true);
const searchQuery = ref("");
const currentPage = ref(1);
const perPage = 5;
const selectedAccident = ref(null);

// FETCH ACCIDENTS
async function loadAccidents() {
  loading.value = true;
  try {
    const res = await getData("/accidents");
    accidents.value = res.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  } catch (err) {
    console.error("ACCIDENT LIST ERROR:", err);
  } finally {
    loading.value = false;
  }
}

// SEARCH FILTER
const filteredAccidents = computed(() => {
  if (!searchQuery.value.trim()) return accidents.value;
  const q = searchQuery.value.toLowerCase();
  return accidents.value.filter(
    a =>
      a.address?.toLowerCase().includes(q) ||
      a.location?.toLowerCase().includes(q) ||
      String(a.case_number).toLowerCase().includes(q)
  );
});

// PAGINATION
const totalPages = computed(() => Math.ceil(filteredAccidents.value.length / perPage));
const paginatedAccidents = computed(() => {
  const start = (currentPage.value - 1) * perPage;
  return filteredAccidents.value.slice(start, start + perPage);
});

const prevPage = () => { if(currentPage.value > 1) currentPage.value--; };
const nextPage = () => { if(currentPage.value < totalPages.value) currentPage.value++; };
const resetPage = () => { currentPage.value = 1; };

// SELECT ACCIDENT TO SHOW DETAILS
const selectAccident = (acc) => {
  selectedAccident.value = acc;
};

// INIT
onMounted(() => loadAccidents());
</script>

<style scoped>
.accident-card {
  background: #1e2235;
  color: white;
  border-left: 4px solid #fb7a8e;
  cursor: pointer;
}
.accident-page input {
  border-radius: 8px;
}
h2 { color: bisque; }
</style>
