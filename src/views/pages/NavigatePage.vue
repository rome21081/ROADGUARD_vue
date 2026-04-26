<template>
  <div class="nav-page">

    <!-- Controls -->
    <div class="controls bg-dark text-white p-3 d-flex flex-column gap-2">
      <div class="d-flex gap-2">
        <input v-model="startQuery" @input="fetchStartSuggestions" type="text" class="form-control" placeholder="Start location..." />
        <button class="btn btn-info" @click="useMyLocation">📍 Use My Location</button>
        <button class="btn btn-warning" @click="enablePinStart">📌 Pin Start</button>
      </div>
      <ul v-if="startSuggestions.length" class="suggestions bg-white text-dark">
        <li v-for="place in startSuggestions" :key="place.place_id" @click="selectStart(place)">{{ place.display_name }}</li>
      </ul>

      <div class="d-flex gap-2">
        <input v-model="endQuery" @input="fetchEndSuggestions" type="text" class="form-control" placeholder="Destination..." />
        <button class="btn btn-primary" @click="getRoute">Go</button>
        <button class="btn btn-warning" @click="enablePinEnd">📌 Pin Destination</button>
      </div>
      <ul v-if="endSuggestions.length" class="suggestions bg-white text-dark">
        <li v-for="place in endSuggestions" :key="place.place_id" @click="selectEnd(place)">{{ place.display_name }}</li>
      </ul>
    </div>

    <!-- Map -->
    <div id="navMap" class="map-container"></div>

    <!-- Navigation Info Panel -->
    <div v-if="navigationActive" class="nav-info-panel glass-panel">
      <div class="nav-stats">
        <div class="stat-box">
          <span class="stat-label">ETA</span>
          <span class="stat-value">{{ etaDisplay }}</span>
        </div>
        <div class="stat-box">
          <span class="stat-label">Distance</span>
          <span class="stat-value">{{ distanceRemaining.toFixed(2) }} km</span>
        </div>
        <div class="stat-box">
          <span class="stat-label">Speed</span>
          <span class="stat-value">{{ speed.toFixed(0) }} km/h</span>
        </div>
      </div>

      <!-- Progress bar -->
      <div class="progress-wrap mb-2">
        <div class="progress-label">Progress: {{ progressPercent.toFixed(0) }}%</div>
        <div class="progress">
          <div class="progress-bar" role="progressbar" :style="{ width: progressPercent + '%' }"></div>
        </div>
      </div>

      <div class="d-flex gap-2">
        <button class="stop-nav-btn flex-fill" @click="stopNavigation">Stop Navigation</button>
        <button class="btn btn-success" @click="recenterOnCar">Center</button>
      </div>
    </div>

    <!-- Centered Danger / Collision Alert Popup -->
    <div v-if="showDangerAlert" class="center-overlay">
      <div class="danger-card center-card">
        <h5>{{ dangerAlertTitle }}</h5>
        <p>{{ dangerAlertMessage }}</p>
        <div class="d-flex gap-2 justify-content-end">
          <button class="btn btn-secondary" @click="dismissDangerAlert">Dismiss</button>
          <button class="btn btn-danger" @click="stopNavigationAndAcknowledge">Stop Navigation</button>
        </div>
      </div>
    </div>

    <!-- Arrival popup (center) -->
    <div v-if="showArrival" class="center-overlay">
      <div class="arrival-card center-card">
        <h4>You've arrived 🎉</h4>
        <p>Destination reached.</p>
        <button class="btn btn-primary" @click="dismissArrival">OK</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getData } from "@/services/api";

// --- Fix default icon (Leaflet) ---
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// --- VARIABLES ---
const map = ref(null);
const startMarker = ref(null);
const endMarker = ref(null);
const carMarker = ref(null);
const routeLayer = ref(null);
const dangerZonesLayer = ref(null);
const dangerCircles = ref([]); // { circle, id, center:LatLng, radius }

const navigationActive = ref(false);
const distanceRemaining = ref(0);
const eta = ref(0);
const speed = ref(0);

const startQuery = ref("");
const endQuery = ref("");
const startCoord = ref(null);
const endCoord = ref(null);
const routeCoords = ref([]);
const startSuggestions = ref([]);
const endSuggestions = ref([]);

const accidents = ref([]);

// --- Pinning flags ---
const pinStartActive = ref(false);
const pinEndActive = ref(false);

// --- Simulation & watch handles ---
const simulationInterval = ref(null);
const simulatedIndex = ref(0);
const usingSimulation = ref(true); // true when we simulate
let geoWatchId = null;

// --- Tracking route initial distance for progress bar ---
const initialRouteDistance = ref(0);

// --- Danger alert state ---
const showDangerAlert = ref(false);
const dangerAlertTitle = ref("");
const dangerAlertMessage = ref("");
// map of dangerId -> Set of stage keys (so each zone tracked separately)
const dangerAlertStagesById = ref(new Map());

// --- Arrival state ---
const showArrival = ref(false);

// --- Fetch Start/End Suggestions (restricted to Isabela) ---
const fetchStartSuggestions = async () => {
  if (!startQuery.value.trim()) return (startSuggestions.value = []);
  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(startQuery.value)} Isabela&limit=5`);
  startSuggestions.value = await res.json();
};
const fetchEndSuggestions = async () => {
  if (!endQuery.value.trim()) return (endSuggestions.value = []);
  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(endQuery.value)} Isabela&limit=5`);
  endSuggestions.value = await res.json();
};

// --- Select Start/End ---
const selectStart = (place) => {
  startQuery.value = place.display_name;
  startCoord.value = [parseFloat(place.lat), parseFloat(place.lon)];
  startSuggestions.value = [];
  if (startMarker.value) map.value.removeLayer(startMarker.value);
  startMarker.value = L.marker(startCoord.value).addTo(map.value);
  map.value.setView(startCoord.value, 15);
};
const selectEnd = (place) => {
  endQuery.value = place.display_name;
  endCoord.value = [parseFloat(place.lat), parseFloat(place.lon)];
  endSuggestions.value = [];
  if (endMarker.value) map.value.removeLayer(endMarker.value);
  endMarker.value = L.marker(endCoord.value).addTo(map.value);
};

// --- Use My Location ---
const useMyLocation = () => {
  navigator.geolocation.getCurrentPosition((pos) => {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    startCoord.value = [lat, lng];
    startQuery.value = "My Current Location";
    if (startMarker.value) map.value.removeLayer(startMarker.value);
    startMarker.value = L.marker([lat, lng]).addTo(map.value);
    map.value.setView([lat, lng], 16);
  }, (err)=> { console.error(err); alert("Unable to get location"); }, { enableHighAccuracy: true });
};

// --- Enable Pin Start/End ---
const enablePinStart = () => { pinStartActive.value = true; pinEndActive.value = false; alert("Click on the map to pin the START location"); };
const enablePinEnd = () => { pinEndActive.value = true; pinStartActive.value = false; alert("Click on the map to pin the DESTINATION location"); };

// --- Severity Score ---
const severityScore = (sev) => {
  if (!sev) return 1;
  const s = sev.toLowerCase();
  if (s.includes("minor") || s.includes("low")) return 1;
  if (s.includes("moderate") || s.includes("med")) return 2;
  if (s.includes("severe") || s.includes("high")) return 3;
  return 1;
};

// --- Get Route ---
const getRoute = async () => {
  if (!startCoord.value || !endCoord.value) return alert("Select start & destination.");
  const url = `https://router.project-osrm.org/route/v1/driving/${startCoord.value[1]},${startCoord.value[0]};${endCoord.value[1]},${endCoord.value[0]}?overview=full&geometries=geojson`;
  const res = await fetch(url);
  const data = await res.json();
  if (!data.routes?.length) return alert("Route not found.");

  routeCoords.value = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
  if (routeLayer.value) map.value.removeLayer(routeLayer.value);
  routeLayer.value = L.polyline(routeCoords.value, { color: "blue", weight: 5 }).addTo(map.value);
  map.value.fitBounds(routeLayer.value.getBounds());

  // Compute total route distance in km and store for progress
  initialRouteDistance.value = computeRouteDistance(routeCoords.value);
  distanceRemaining.value = initialRouteDistance.value;

  startNavigation();
};

// --- Compute distance along polyline ---
const computeRouteDistance = (coords) => {
  let total = 0;
  for (let i = 1; i < coords.length; i++) {
    total += L.latLng(coords[i]).distanceTo(L.latLng(coords[i-1]));
  }
  return total / 1000; // km
};

// --- Start Navigation ---
const startNavigation = () => {
  navigationActive.value = true;

  if (carMarker.value) map.value.removeLayer(carMarker.value);
  carMarker.value = L.marker(startCoord.value, {
    icon: L.icon({ iconUrl: "https://cdn-icons-png.flaticon.com/512/61/61168.png", iconSize: [38, 38] })
  }).addTo(map.value);

  prevPos = L.latLng(startCoord.value);
  prevTime = Date.now();

  watchGPS();
  startSimulatedMovement();
  fetchAccidentsAndRender();
  startFlashingDangerZones();
};

// --- Simulated Movement Along Route ---
const startSimulatedMovement = () => {
  if (!routeCoords.value.length) return;
  simulatedIndex.value = 0;
  usingSimulation.value = true;

  if (simulationInterval.value) clearInterval(simulationInterval.value);

  simulationInterval.value = setInterval(() => {
    // Stop if reached end
    if (simulatedIndex.value >= routeCoords.value.length - 1) {
      clearInterval(simulationInterval.value);
      checkAutoFinish(); // ensure arrival
      return;
    }

    // If GPS is active and user is moving, don't simulate
    if (!usingSimulation.value) return;

    simulatedIndex.value++;

    const nextPos = L.latLng(routeCoords.value[simulatedIndex.value][0], routeCoords.value[simulatedIndex.value][1]);

    // Move car marker
    if (carMarker.value) carMarker.value.setLatLng(nextPos);

    // Compute distance remaining
    distanceRemaining.value = computeRouteDistanceAlong(nextPos);

    // Simulated speed (km/h) - small variation
    speed.value = 45 + (Math.sin(simulatedIndex.value / 5) * 3);

    // ETA (min)
    eta.value = speed.value > 0 ? (distanceRemaining.value / speed.value) * 60 : eta.value;

    map.value.setView(nextPos, 17);

    // Danger & arrival checks
    handleDangerAlerts(nextPos);
    checkAutoFinish();

  }, 1000); // update every second
};

// --- Watch GPS & update distance/ETA/speed dynamically ---
let prevPos = null;
let prevTime = null;

const watchGPS = () => {
  if (!navigator.geolocation) {
    usingSimulation.value = true;
    return;
  }
  if (geoWatchId !== null && navigator.geolocation.clearWatch) {
    navigator.geolocation.clearWatch(geoWatchId);
    geoWatchId = null;
  }
  geoWatchId = navigator.geolocation.watchPosition((pos) => {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    const current = L.latLng(lat, lng);
    const currentTime = Date.now();

    // Compute simple movement detection (meters)
    const movedMeters = prevPos ? current.distanceTo(prevPos) : 0;

    // If GPS reports non-trivial movement, use GPS; otherwise leave simulation
    if (movedMeters > 2) {
      // Switch to GPS-driven navigation
      usingSimulation.value = false;
      if (simulationInterval.value) {
        clearInterval(simulationInterval.value);
        simulationInterval.value = null;
      }
    } else {
      // may still simulate
      usingSimulation.value = true;
    }

    if (!usingSimulation.value) {
      // apply GPS updates
      if (carMarker.value) carMarker.value.setLatLng(current);

      distanceRemaining.value = computeRouteDistanceAlong(current);

      // Speed calculation (km/h)
      const distMeters = prevPos ? current.distanceTo(prevPos) : 0;
      const timeHours = prevTime ? (currentTime - prevTime) / 3600000 : 0.00001;
      speed.value = distMeters / 1000 / timeHours;

      // ETA (min)
      eta.value = speed.value > 0 ? (distanceRemaining.value / speed.value) * 60 : eta.value;

      map.value.setView(current, 17);

      // Danger & arrival checks
      handleDangerAlerts(current);
      checkAutoFinish();
    }

    prevPos = current;
    prevTime = currentTime;

  }, (err) => {
    console.error("GPS watch error", err);
    usingSimulation.value = true;
  }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 5000 });
};

// --- Compute remaining distance along route from current position ---
const computeRouteDistanceAlong = (current) => {
  if (!routeCoords.value.length) return 0;
  let total = 0;
  let foundIndex = 0;

  // Find closest segment index
  let minDist = Infinity;
  routeCoords.value.forEach((c, i) => {
    const d = current.distanceTo(L.latLng(c));
    if (d < minDist) { minDist = d; foundIndex = i; }
  });

  // Sum remaining segments
  for (let i = foundIndex + 1; i < routeCoords.value.length; i++) {
    total += L.latLng(routeCoords.value[i]).distanceTo(L.latLng(routeCoords.value[i-1]));
  }
  // also add the small piece from current to that nearest point
  total += minDist;

  return total / 1000; // km
};

// --- Fetch Accidents & Render ---
const fetchAccidentsAndRender = async () => {
  try {
    const data = await getData("/accidents");
    // Expecting array of { id, latitude, longitude, severity, ... }
    accidents.value = data || [];
    renderDangerZones();
  } catch (err) { console.error(err); }
};

// --- Render Danger Zones ---
const renderDangerZones = () => {
  if (!map.value) return;
  if (dangerZonesLayer.value) map.value.removeLayer(dangerZonesLayer.value);

  dangerZonesLayer.value = L.layerGroup();
  dangerCircles.value = [];

  accidents.value.forEach((a, idx) => {
    const id = a.id ?? idx;
    const radius = 400 + severityScore(a.severity) * 50; // base radius by severity
    const circle = L.circle([a.latitude, a.longitude], {
      color: "red",
      fillColor: "red",
      fillOpacity: 0.2,
      radius: radius,
      weight: 2
    }).bindPopup(`<b>Accident</b><br/>Severity: ${a.severity || 'n/a'}`);
    dangerZonesLayer.value.addLayer(circle);
    dangerCircles.value.push({ circle, id, center: L.latLng(a.latitude, a.longitude), radius });
  });

  dangerZonesLayer.value.addTo(map.value);
};

// --- Flashing Danger Zones ---
let flashState = false;
let flashInterval = null;
const startFlashingDangerZones = () => {
  if (flashInterval) clearInterval(flashInterval);
  flashInterval = setInterval(() => {
    dangerCircles.value.forEach(item => {
      item.circle.setStyle({ fillOpacity: flashState ? 0.6 : 0.2 });
    });
    flashState = !flashState;
  }, 700);
};

// --- Handle Map Click for Pinning ---
const handleMapClick = (e) => {
  const coord = [e.latlng.lat, e.latlng.lng];
  if (pinStartActive.value) {
    startCoord.value = coord;
    startQuery.value = "Pinned Start";
    if (startMarker.value) map.value.removeLayer(startMarker.value);
    startMarker.value = L.marker(coord).addTo(map.value);
    pinStartActive.value = false;
  } else if (pinEndActive.value) {
    endCoord.value = coord;
    endQuery.value = "Pinned Destination";
    if (endMarker.value) map.value.removeLayer(endMarker.value);
    endMarker.value = L.marker(coord).addTo(map.value);
    pinEndActive.value = false;
  }
};

// --- Continuous Danger Alert System ---
// Stages templates (meters)
const dangerStages = [
  { key: "1000", threshold: 1000, msg: "You are 1 km away from an accident-prone area. Slow down and proceed carefully." },
  { key: "750", threshold: 750, msg: "You are 750 m away from an accident-prone area. Slow down and proceed carefully." },
  { key: "500", threshold: 500, msg: "You are 500 m away from an accident-prone area. Slow down and proceed carefully." },
  { key: "250", threshold: 250, msg: "You are 250 m away from an accident-prone area. Slow down and proceed carefully." },
  { key: "near", threshold: 150, msg: "You are nearly approaching the accident-prone area. Slow down and proceed carefully." },
  { key: "inside", threshold: 100, msg: "⚠ You entered a danger zone (within 100 m). Slow down and proceed carefully!" },
];

// Compute distance (meters) between two LatLngs
const computeDistanceMeters = (a, b) => a.distanceTo(b);

// Main handler called from GPS or simulation every update
const handleDangerAlerts = (userLatLng) => {
  if (!dangerCircles.value.length) return;

  // Find nearest danger zone (by center distance)
  let nearest = null;
  let nearestDist = Infinity;
  dangerCircles.value.forEach(item => {
    const d = computeDistanceMeters(userLatLng, item.center);
    if (d < nearestDist) {
      nearestDist = d;
      nearest = item;
    }
  });

  if (!nearest) return;

  const zoneId = nearest.id;
  // ensure a set exists for this zone
  if (!dangerAlertStagesById.value.has(zoneId)) {
    dangerAlertStagesById.value.set(zoneId, new Set());
  }
  const stagesReached = dangerAlertStagesById.value.get(zoneId);

  // If user is far (>1200m) clear this zone's stages so alerts will repeat next approach
  if (nearestDist > 1200) {
    stagesReached.clear();
    // Also hide popup if visible for that zone
    // (we won't auto-hide if user dismissed manually)
    return;
  }

  // Check each stage in ascending threshold order
  for (const stage of dangerStages) {
    if (nearestDist <= stage.threshold && !stagesReached.has(stage.key)) {
      // Add stage so we don't spam repeatedly for same stage while inside threshold
      stagesReached.add(stage.key);

      // Show centered popup
      dangerAlertTitle.value = stage.key === "inside" ? "Entered Danger Zone" : "Warning";
      dangerAlertMessage.value = stage.msg;
      showDangerAlert.value = true;

      // Optional: could play beep or use speechSynthesis here
      break;
    }
  }
};

// --- Dismiss danger alert ---
const dismissDangerAlert = () => { showDangerAlert.value = false; };

// --- Stop navigation and acknowledge alert ---
const stopNavigationAndAcknowledge = () => {
  stopNavigation();
  showDangerAlert.value = false;
};

// --- Auto-finish detection ---
const checkAutoFinish = () => {
  if (distanceRemaining.value <= 0.05) { // 50 meters threshold
    handleArrival();
  }
};

const handleArrival = () => {
  stopNavigation();
  showArrival.value = true;
  if (endCoord.value && map.value) map.value.setView(endCoord.value, 17);
};
const dismissArrival = () => { showArrival.value = false; };

// --- Stop Navigation ---
const stopNavigation = () => {
  navigationActive.value = false;
  prevPos = null;
  prevTime = null;
  usingSimulation.value = false;

  if (simulationInterval.value) {
    clearInterval(simulationInterval.value);
    simulationInterval.value = null;
  }
  if (geoWatchId !== null && navigator.geolocation.clearWatch) {
    navigator.geolocation.clearWatch(geoWatchId);
    geoWatchId = null;
  }
  if (flashInterval) {
    clearInterval(flashInterval);
    flashInterval = null;
  }
};

// --- Recenter on car ---
const recenterOnCar = () => {
  if (carMarker.value) map.value.setView(carMarker.value.getLatLng(), 17);
};

// --- Arrival helpers / UI formatting ---
const etaDisplay = computed(() => {
  if (!eta.value || !isFinite(eta.value)) return "--";
  if (eta.value < 1) return "< 1 min";
  return `${Math.round(eta.value)} min`;
});

// Progress percent
const progressPercent = computed(() => {
  if (!initialRouteDistance.value || initialRouteDistance.value === 0) return 0;
  const completed = Math.max(0, initialRouteDistance.value - distanceRemaining.value);
  let p = (completed / initialRouteDistance.value) * 100;
  if (!isFinite(p)) p = 0;
  return Math.min(100, Math.max(0, p));
});

// --- Handle Map Click for pinning wired to map ---
const handleMapClickPublic = (e) => handleMapClick(e);

// --- Map onMounted ---
onMounted(() => {
  map.value = L.map("navMap").setView([16.7212, 121.6887], 13);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map.value);
  map.value.on("click", handleMapClickPublic);

  // fetch accidents initially
  fetchAccidentsAndRender();
});
</script>

<style scoped>
.map-container { width: 100%; height: 600px; }
.controls { z-index: 2000; }
.suggestions { list-style: none; border: 1px solid #ccc; padding: 0; margin-top: 2px; max-height: 150px; overflow-y: auto; border-radius: 4px; }
.suggestions li { padding: 6px 10px; cursor: pointer; }
.suggestions li:hover { background: #eee; }

.glass-panel {
  position: absolute;
  bottom: 18px;
  left: 55%;
  transform: translateX(-50%);
  width: 80%;
  padding: 18px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(12px);
  box-shadow: 0px 4px 18px rgba(0, 0, 0, 0.25);
  z-index: 3000;
}

.nav-stats { display: flex; justify-content: space-between; margin-bottom: 12px; }
.stat-box { flex: 1; text-align: center; }
.stat-label { display: block; font-size: 0.75rem; opacity: 0.7; }
.stat-value { display: block; font-size: 1.4rem; font-weight: bold; margin-top: 3px; }

.stop-nav-btn { width: 100%; padding: 12px; background: rgba(220, 53, 69, 0.9); color: white; font-weight: bold; border: none; border-radius: 12px; font-size: 1rem; }

.progress-wrap { width: 100%; }
.progress-label { font-size: 0.85rem; margin-bottom: 6px; color: rgba(0,0,0,0.75); }
.progress { width: 100%; height: 10px; background: rgba(0,0,0,0.08); border-radius: 6px; overflow: hidden; }
.progress-bar { height: 100%; background: rgba(40, 167, 69, 0.9); transition: width 0.5s ease; }

/* center overlay used for danger & arrival popups */
.center-overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 5000;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
}

/* center card styling (used by danger + arrival) */
.center-card {
  width: 340px;
  padding: 16px;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 12px 30px rgba(0,0,0,0.2);
  text-align: left;
}

/* Danger specific styles (slightly tinted) */
.danger-card.center-card {
  background: #fff6f6;
  border: 1px solid rgba(220,53,69,0.12);
}
.danger-card h5 { margin: 0 0 8px 0; color: #c82333; }
.danger-card p { margin: 0 0 12px 0; }

/* arrival */
.arrival-card.center-card {
  text-align: center;
}
</style>
