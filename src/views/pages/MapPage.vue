<template>
  <div class="map-page position-relative">
    <!-- Filters -->
    <div class="filters p-3 bg-dark text-white d-flex gap-3">
      <label class="text-white mb-0">Filter by Severity:</label>
      <select v-model="severityFilter" class="form-select w-auto">
        <option value="all">All</option>
        <option value="severe">High / Severe</option>
        <option value="moderate">Medium</option>
        <option value="minor">Low / Minor</option>
      </select>
    </div>

    <!-- Search -->
    <div class="search-bar p-3 bg-dark text-white d-flex gap-2 align-items-center position-relative">
      <input
        v-model="searchQuery"
        @input="fetchPlaceSuggestions"
        @keyup.enter="searchPlace"
        type="text"
        class="form-control"
        placeholder="Search a place..."
      />
      <ul v-if="placeSuggestions.length" class="suggestions-list position-absolute bg-white text-dark">
        <li
          v-for="place in placeSuggestions"
          :key="place.place_id"
          @click="selectSuggestion(place)"
        >
          {{ place.display_name }}
        </li>
      </ul>
      <button class="btn btn-primary" @click="searchPlace">Go</button>
    </div>

    <!-- Map -->
    <div id="leafletMap" class="map-container"></div>

    <!-- Legend -->
    <MapLegend class="legend-on-map" />

    <!-- Today's Accidents -->
    <div class="accident-list p-3">
      <h5 class="text-white">Today's Accidents</h5>
      <ul class="list-unstyled">
        <li
          v-for="acc in todaysAccidents"
          :key="acc.accident_id"
          class="acc-item"
          :class="{ selected: acc.accident_id === selectedAccidentId }"
          @click="onListItemClick(acc)"
        >
          <strong class="text-white">{{ acc.address || "Unknown" }}</strong><br />
          <small class="text-white">
            Severity: {{ acc.severity || "N/A" }} — Casualties: {{ acc.casualties ?? 0 }}
          </small><br />
          <small class="text-white">
            Description: {{ acc.description || "N/A" }}
          </small>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, watch } from "vue";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";
import { getData } from "@/services/api";
import MapLegend from "@/components/MapLegend.vue";

const map = ref(null);
const accidents = ref([]);
const severityFilter = ref("all");
const selectedAccidentId = ref(null);
const markerLayer = ref(null);
const heatLayer = ref(null);
const dangerZonesLayer = ref(null);
const todaysAccidents = ref([]);

const searchQuery = ref("");
const placeSuggestions = ref([]);

// Fetch autocomplete suggestions
const fetchPlaceSuggestions = async () => {
  if (!searchQuery.value.trim()) {
    placeSuggestions.value = [];
    return;
  }
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery.value)}&limit=5`
    );
    const data = await res.json();
    placeSuggestions.value = data;
  } catch (err) {
    console.error("Error fetching suggestions:", err);
    placeSuggestions.value = [];
  }
};

// Select suggestion from the list
const selectSuggestion = (place) => {
  searchQuery.value = place.display_name;
  placeSuggestions.value = [];
  searchPlace();
};

// Search place and add marker
const searchPlace = async () => {
  if (!searchQuery.value.trim()) return;

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery.value)}`
    );
    const results = await res.json();
    if (results.length === 0) {
      alert("Place not found.");
      return;
    }

    const place = results[0];
    const lat = parseFloat(place.lat);
    const lon = parseFloat(place.lon);

    if (!isNaN(lat) && !isNaN(lon) && map.value) {
      map.value.whenReady(() => {
        map.value.setView([lat, lon], 15, { animate: true });
        const searchMarker = L.marker([lat, lon], { title: place.display_name })
          .addTo(map.value)
          .bindPopup(`<b>${place.display_name}</b>`)
          .openPopup();
        setTimeout(() => map.value.removeLayer(searchMarker), 10000);
      });
    }
  } catch (err) {
    console.error("Error searching place:", err);
    alert("Error searching place.");
  }
};


const severityScore = (sev) => {
  if (!sev) return 1;
  const s = sev.toLowerCase();
  if (s.includes("minor") || s.includes("low")) return 1;
  if (s.includes("moderate") || s.includes("med")) return 2;
  if (s.includes("severe") || s.includes("high")) return 3;
  return 1;
};


const scoreToWords = (score) => {
  if (score <= 2) return "Low Accident-Prone";
  if (score <= 4) return "Moderate Accident-Prone";
  if (score <= 6) return "High Accident-Prone";
  return "Severe Accident-Prone";
};


const computeAreaScores = (accs) => {
  const areaMap = {};
  accs.forEach((a) => {
    const key = a.address || "Unknown";
    if (!areaMap[key]) {
      areaMap[key] = { count: 0, severityTotal: 0, lat: a.latitude, lng: a.longitude, accidents: [] };
    }
    areaMap[key].count++;
    areaMap[key].severityTotal += severityScore(a.severity);
    areaMap[key].accidents.push(a);
  });
  return Object.entries(areaMap).map(([name, val]) => ({
    name,
    score: val.count * (val.severityTotal / val.count),
    lat: val.lat,
    lng: val.lng,
    accidents: val.accidents,
  }));
};

// Render map safely
const renderMap = async () => {
  if (!map.value) return;
  await nextTick();

  map.value.whenReady(() => {
    try {
      if (markerLayer.value && map.value.hasLayer(markerLayer.value)) {
        markerLayer.value.clearLayers();
        map.value.removeLayer(markerLayer.value);
      }
      if (heatLayer.value && map.value.hasLayer(heatLayer.value)) {
        map.value.removeLayer(heatLayer.value);
      }
      if (dangerZonesLayer.value && map.value.hasLayer(dangerZonesLayer.value)) {
        map.value.removeLayer(dangerZonesLayer.value);
      }
    } catch {}

    markerLayer.value = L.layerGroup();
    const heatPoints = [];

    const filtered = accidents.value.filter((a) => {
      const sev = (a.severity || "").toLowerCase();
      if (severityFilter.value === "all") return true;
      if (severityFilter.value === "severe" && (sev === "severe" || sev === "high")) return true;
      if (severityFilter.value === "moderate" && (sev === "moderate" || sev.includes("med"))) return true;
      if (severityFilter.value === "minor" && (sev === "minor" || sev === "low")) return true;
      return false;
    });

    filtered.forEach((acc) => {
      const lat = parseFloat(acc.latitude);
      const lng = parseFloat(acc.longitude);
      if (isNaN(lat) || isNaN(lng)) return;

      const sev = (acc.severity || "").toLowerCase();
      const color = sev === "severe" || sev === "high" ? "red" : sev === "moderate" ? "orange" : "green";

      const marker = L.circleMarker([lat, lng], { color, fillColor: color, fillOpacity: 0.7, radius: 8 });
      const areas = computeAreaScores(accidents.value);
      const areaObj = areas.find((a) => a.name === acc.address);
      const areaLevel = areaObj ? scoreToWords(areaObj.score) : "Unknown";

      const popup = `<div class="popup-card">
        <b>${acc.address || "Unknown"}</b><br/>
        <span>Severity: ${acc.severity || "N/A"}</span><br/>
        <span>Casualties: ${acc.casualties ?? 0}</span><br/>
        <span>Description: ${acc.description || "N/A"}</span><br/>
        <span>Vehicles: ${acc.vehicles?.length ? acc.vehicles.map(v => v.type_name).join(", ") : "N/A"}</span><br/>
        <hr/><b style="color:red;">Accident-Prone Level:</b> <span>${areaLevel}</span>
      </div>`;

      marker.bindPopup(popup).bindTooltip(acc.address || "Unknown", { direction: "top", opacity: 0.8 });
      markerLayer.value.addLayer(marker);
      heatPoints.push([lat, lng, severityScore(acc.severity)]);
    });

    if (markerLayer.value && map.value) markerLayer.value.addTo(map.value);
    if (heatPoints.length && map.value) {
      heatLayer.value = L.heatLayer(heatPoints, { radius: 20, blur: 15 });
      heatLayer.value.addTo(map.value);
    }

    // Danger zones
    const areaScores = computeAreaScores(accidents.value).sort((a, b) => b.score - a.score).slice(0, 5);
    dangerZonesLayer.value = L.layerGroup();

    areaScores.forEach((area) => {
      const lat = parseFloat(area.lat);
      const lng = parseFloat(area.lng);
      if (isNaN(lat) || isNaN(lng)) return;

      const circle = L.circle([lat, lng], { color: "red", fillColor: "red", fillOpacity: 0.2, radius: 400 + area.score * 50, weight: 2, interactive: true });
      const popup = `<div class="danger-zone-popup">
        <div class="dz-title">⚠️ ACCIDENT‑PRONE AREA</div>
        <div class="dz-name"><b>${area.name}</b></div>
        <div class="dz-level"><b>Level:</b> ${scoreToWords(area.score)}</div>
        <div class="dz-list">
          <u>Accidents in this area:</u><br/>
          ${area.accidents.map(a => `&bull; ${a.address || "Unknown"} (${a.severity || "N/A"})`).join("<br/>")}
        </div>
      </div>`;

      circle.on("mouseover", () => { circle.setStyle({ fillOpacity: 0.4 }); circle.bindPopup(popup).openPopup(); });
      circle.on("mouseout", () => { circle.setStyle({ fillOpacity: 0.2 }); circle.closePopup(); });

      dangerZonesLayer.value.addLayer(circle);
    });

    if (dangerZonesLayer.value && map.value) dangerZonesLayer.value.addTo(map.value);
  });
};

// List item click
const onListItemClick = (acc) => {
  selectedAccidentId.value = acc.accident_id;
  const lat = parseFloat(acc.latitude);
  const lng = parseFloat(acc.longitude);
  if (!isNaN(lat) && !isNaN(lng) && map.value) {
    map.value.whenReady(() => map.value.setView([lat, lng], 15, { animate: true }));
  }
};

// Fetch accidents
const fetchAccidents = async () => {
  try {
    const data = await getData("/accidents");
    accidents.value = data;

    const today = new Date().toISOString().slice(0, 10);
    todaysAccidents.value = data.filter((a) => (a.accident_date || a.created_at || "").startsWith(today));

    await nextTick();
    setTimeout(renderMap, 100);
  } catch (err) {
    console.error(err);
  }
};

onMounted(async () => {
  map.value = L.map("leafletMap").setView([16.993, 121.421], 12);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map.value);

  await nextTick();
  map.value.whenReady(() => fetchAccidents());
  setInterval(fetchAccidents, 1500);
});

// Watches
watch(severityFilter, renderMap, { deep: true });
watch(accidents, renderMap, { deep: true });
</script>

<style scoped>
.map-container { width: 100%; height: 500px; }
.legend-on-map { position: absolute; bottom: 10px; left: 10px; z-index: 1000; }
.accident-list { max-height: 350px; overflow-y: auto; margin-top: 10px; background-color: #1e2235; border-radius: 6px; color: #f1f1f1; }
.acc-item { padding: 8px; margin-bottom: 6px; background-color: #2a2e45; border-radius: 6px; cursor: pointer; transition: background-color 0.2s; }
.acc-item:hover { background-color: #414766; }
.acc-item.selected { background-color: #353535; color: #f1f1f1; border-left: 4px solid #ffc107; }
.popup-card { font-size: 0.9rem; line-height: 1.3; }
.popup-card b { font-size: 1rem; }
.danger-zone-popup-wrapper .danger-zone-popup { background: #fff; color: #000; padding: 10px 14px; border-radius: 8px; min-width: 200px; box-shadow: 0 2px 8px rgba(0,0,0,0.3); }
.danger-zone-popup .dz-title { font-weight: bold; font-size: 1.05rem; color: red; margin-bottom: 6px; }
.danger-zone-popup .dz-name { margin-bottom: 4px; }
.danger-zone-popup .dz-level { margin-bottom: 6px; }
.danger-zone-popup .dz-list { font-size: 0.85rem; line-height: 1.25; }

.search-bar { position: relative; }
.suggestions-list { list-style: none; margin: 0; padding: 0; width: 100%; max-height: 200px; overflow-y: auto; border: 1px solid #ccc; border-radius: 4px; z-index: 1001; top: 100%; left: 0; }
.suggestions-list li { padding: 6px 10px; cursor: pointer; }
.suggestions-list li:hover { background-color: #f0f0f0; }
</style>
