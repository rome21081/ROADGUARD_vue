<template>
  <div></div>
</template>

<script setup>
import { onMounted, watch } from "vue";
import L from "leaflet";
import "leaflet.heat";

const props = defineProps({
  map: Object,
  accidents: Array,
  severityFilter: String,
});

let markerLayer = null;
let heatLayer = null;

// Severity scoring
const severityScore = (sev) => {
  if (!sev) return 1;
  const s = sev.toLowerCase();
  if (s.includes("low")) return 1;
  if (s.includes("medium") || s.includes("mod")) return 2;
  if (s.includes("high") || s.includes("severe") || s.includes("crit")) return 3;
  return 1;
};

const renderMarkers = () => {
  if (!props.map) return;

  if (markerLayer) markerLayer.clearLayers();
  if (heatLayer) props.map.removeLayer(heatLayer);

  const filtered = props.accidents.filter(
    (a) =>
      props.severityFilter === "all" ||
      (props.severityFilter === "high" &&
        ["high", "severe", "critical"].includes((a.severity || "").toLowerCase())) ||
      (props.severityFilter === (a.severity || "").toLowerCase())
  );

  markerLayer = L.layerGroup();
  const heatPoints = [];

  filtered.forEach((acc) => {
    const color =
      ["high", "severe", "critical"].includes((acc.severity || "").toLowerCase())
        ? "red"
        : (acc.severity || "").toLowerCase() === "medium"
        ? "orange"
        : "green";

    const marker = L.circleMarker([acc.latitude, acc.longitude], {
      color,
      fillColor: color,
      fillOpacity: 0.7,
      radius: 8,
    }).bindPopup(`
      <b>${acc.address || "Unknown"}</b><br/>
      Severity: ${acc.severity || "N/A"}<br/>
      Casualties: ${acc.casualties || 0}<br/>
      Description: ${acc.description || "N/A"}<br/>
      Vehicles: ${acc.vehicles?.length ? acc.vehicles.map(v=>v.type_name).join(", ") : "N/A"}
    `);

    markerLayer.addLayer(marker);
    heatPoints.push([acc.latitude, acc.longitude, severityScore(acc.severity)]);
  });

  markerLayer.addTo(props.map);
  heatLayer = L.heatLayer(heatPoints, { radius: 25, blur: 15 }).addTo(props.map);
};

onMounted(() => renderMarkers());
watch([() => props.accidents, () => props.severityFilter], renderMarkers, { deep: true });
</script>
