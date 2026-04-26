<template>
  <div class="map-legend p-2 rounded bg-light">
    <h6>Map Legend</h6>
    <div class="legend-item"><span class="marker red"></span> High/Severe</div>
    <div class="legend-item"><span class="marker orange"></span> Medium</div>
    <div class="legend-item"><span class="marker green"></span> Low</div>
    <div class="legend-item"><span class="marker circle"></span> Accident-Prone Area</div>
  </div>
</template>

<style scoped>
.map-legend { 
  width: 180px; 
  font-size: 0.85rem; 
  position: absolute;
  bottom: 10px;
  left: 10px;
  z-index: 1000;
}
.legend-item { display: flex; align-items: center; margin-bottom: 4px; }
.marker { display: inline-block; width: 16px; height: 16px; border-radius: 50%; margin-right: 6px; }
.marker.red { background-color: red; }
.marker.orange { background-color: orange; }
.marker.green { background-color: green; }
.marker.circle { 
  width: 20px; 
  height: 20px; 
  background-color: red; 
  opacity: 0.2; 
  border-radius: 50%; 
}
</style>
