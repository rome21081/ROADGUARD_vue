<template>
  <section class="dashboard-wrapper p-4">
    <!-- 1. Welcome -->
    <div class="welcome mb-4">
      <div class="content rounded-3 p-3">
        <h1 class="fs-3">Welcome to Dashboard</h1>
        <p class="mb-0">Monitor real-time accidents and danger zones.</p>
      </div>
    </div>

    <!-- 2. Danger Zone Alerts Ticker -->
    <div id="danger-alerts" class="mb-4">
      <transition name="fade">
        <div v-if="currentAlert" class="alert danger-alert p-2 rounded-2">
          <strong>{{ currentAlert.name }}</strong>
          <div class="small text-light">
            {{ currentAlert.totalCount }} incidents reported —
            {{ currentAlert.severeCount }} severe —
            {{ currentAlert.probability }}% severe
          </div>
        </div>
      </transition>
    </div>

    <!-- 2a. AI Prediction Card -->
    <div class="ai-prediction mb-4 p-3 rounded-2">
      <h5 class="mb-2">AI Prediction for Next Month</h5>
      <p class="mb-0">
        Predicted Accidents: <strong>{{ nextMonthPrediction }}</strong>
      </p>
    </div>

    <!-- 3. KPI Stats -->
    <section class="statistics mb-4">
      <div class="row g-3">
        <div
          v-for="(kpi, index) in kpis"
          :key="index"
          class="col-12 col-md-6 col-lg-3"
        >
          <div class="kpi-box rounded-2 p-3 d-flex align-items-center">
            <i :class="kpi.icon + ' kpi-icon me-3'"></i>
            <div class="kpi-info text-center w-100">
              <h2 class="mb-1">{{ kpi.value }}</h2>
              <div class="kpi-label">{{ kpi.label }}</div>
              <small class="text-muted">{{ kpi.period }}</small>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. Charts (2x2) -->
    <section class="charts mb-4">
      <div class="row g-4">
        <div class="col-12 col-md-6">
          <div class="chart-container rounded-2 p-3 fixed-chart">
            <h3 class="fs-6 mb-3">Monthly Accident Trend</h3>
            <canvas ref="monthlyTrend" class="chart-canvas"></canvas>
          </div>
        </div>
        <div class="col-12 col-md-6">
          <div class="chart-container rounded-2 p-3 fixed-chart">
            <h3 class="fs-6 mb-3">Severity Distribution</h3>
            <canvas ref="severityPie" class="chart-canvas"></canvas>
          </div>
        </div>
        <div class="col-12 col-md-6">
          <div class="chart-container rounded-2 p-3 fixed-chart">
            <h3 class="fs-6 mb-3">Casualties by Vehicle Type</h3>
            <canvas ref="vehicleChart" class="chart-canvas"></canvas>
          </div>
        </div>
        <div class="col-12 col-md-6">
          <div class="chart-container rounded-2 p-3 fixed-chart">
            <h3 class="fs-6 mb-3">Light Conditions (AM vs PM)</h3>
            <canvas ref="lightChart" class="chart-canvas"></canvas>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. Recent Reports -->
    <section class="admins mb-4">
      <div class="box p-3 rounded-2" id="recentReports">
        <h5 class="mb-3">Recent Accident Reports (Today)</h5>
        <div v-if="recentReports.length === 0" class="text-muted small">
          No recent reports available today.
        </div>
        <div
          v-for="(report, idx) in recentReports"
          :key="idx"
          class="report-card"
        >
          <div class="report-info">
            <strong>{{ report.location }}</strong>
            <small>{{ report.time }}</small>
          </div>
          <span class="severity-badge" :class="report.severity">{{
            report.severity
          }}</span>
        </div>
      </div>
    </section>

    <!-- 6. Danger Zone Modal -->
    <div v-if="dangerZone.active" class="danger-zone-modal d-flex">
      <div class="modal-content rounded-3 p-4 text-center">
        <h2>⚠️ DANGER ZONE ALERT</h2>
        <p>{{ dangerZone.details }}</p>
        <strong>{{ dangerZone.name }}</strong>
        <button @click="dangerZone.active = false" class="btn btn-light mt-3">
          OK
        </button>
      </div>
    </div>

    <audio ref="dangerAudio">
      <source
        src="https://actions.google.com/sounds/v1/alarms/beep_short.ogg"
        type="audio/ogg"
      />
    </audio>
  </section>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { getData } from "@/services/api";
import Chart from "chart.js/auto";

const kpis = ref([
  {
    label: "Total Accidents",
    value: 0,
    icon: "uil-exclamation-circle",
    period: "All time",
  },
  {
    label: "Total Casualties",
    value: 0,
    icon: "uil-user-md",
    period: "Reported",
  },
  {
    label: "Severe Cases",
    value: 0,
    icon: "uil-ambulance",
    period: "Critical",
  },
  {
    label: "Active Danger Zones",
    value: 0,
    icon: "uil-map-marker-plus",
    period: "Locations",
  },
]);

const dangerZones = ref([]);
const currentAlertIndex = ref(0);
const currentAlert = ref(null);
const recentReports = ref([]);
const dangerZone = ref({ active: false, name: "", details: "" });
const nextMonthPrediction = ref(0);

const monthlyTrend = ref(null);
const severityPie = ref(null);
const vehicleChart = ref(null);
const lightChart = ref(null);
let charts = { monthly: null, severity: null, vehicle: null, light: null };

async function fetchAccidents() {
  try {
    const accidents = await getData("/accidents");

    // KPIs
    kpis.value[0].value = accidents.length;
    kpis.value[1].value = accidents.reduce(
      (a, b) => a + (b.casualties || 1),
      0
    );
    kpis.value[2].value = accidents.filter((a) =>
      ["severe", "critical"].includes((a.severity || "").toLowerCase())
    ).length;
    kpis.value[3].value = [
      ...new Set(accidents.map((a) => a.location || a.address || "Unknown")),
    ].length;

    // Danger Zones
    dangerZones.value = buildDangerZones(accidents);
    if (dangerZones.value.length > 0) currentAlert.value = dangerZones.value[0];
    if (dangerZones.value.length > 1) {
      setInterval(() => {
        currentAlertIndex.value =
          (currentAlertIndex.value + 1) % dangerZones.value.length;
        currentAlert.value = dangerZones.value[currentAlertIndex.value];
      }, 4000);
    }

    // Recent Reports
    const todayStr = new Date().toISOString().slice(0, 10);
    recentReports.value = accidents
      .filter((a) =>
        (a.accident_date || a.created_at || "").startsWith(todayStr)
      )
      .map((a) => ({
        location: a.address || a.location || "Unknown",
        time: a.accident_date || a.created_at,
        severity: (a.severity || "unknown").toLowerCase(),
      }));

    buildCharts(accidents);
  } catch (err) {
    console.error(err);
  }
}

function buildDangerZones(accidents) {
  if (!accidents || accidents.length === 0) return [];
  const zonesMap = {};
  accidents.forEach((a) => {
    const key = a.location || a.address || "Unknown";
    if (!zonesMap[key])
      zonesMap[key] = {
        name: key,
        severeCount: 0,
        totalCount: 0,
        probability: 0,
      };
    zonesMap[key].totalCount++;
    if (["severe", "critical"].includes((a.severity || "").toLowerCase()))
      zonesMap[key].severeCount++;
  });
  return Object.values(zonesMap)
    .map((z) => {
      z.probability = Math.round(
        (z.severeCount / Math.max(1, z.totalCount)) * 100
      );
      return z;
    })
    .slice(0, 5);
}

function buildCharts(accidents) {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const monthlyCounts = Array(12).fill(0);
  const severityCounts = { severe: 0, moderate: 0, minor: 0, unknown: 0 };
  const vehicleMap = {};
  let am = 0,
    pm = 0;

  accidents.forEach((a) => {
    const dt = new Date(a.accident_date || a.created_at || a.date);
    if (!isNaN(dt)) monthlyCounts[dt.getMonth()]++;

    const s = (a.severity || "unknown").toLowerCase();
    if (s.includes("sev") || s.includes("crit")) severityCounts.severe++;
    else if (s.includes("mod")) severityCounts.moderate++;
    else if (s.includes("min")) severityCounts.minor++;
    else severityCounts.unknown++;

    if (Array.isArray(a.vehicles))
      a.vehicles.forEach(
        (v) =>
          (vehicleMap[v.type_name || "Unknown"] =
            (vehicleMap[v.type_name || "Unknown"] || 0) + (a.casualties || 1))
      );
    else
      vehicleMap[a.vehicle_type_name || "Unknown"] =
        (vehicleMap[a.vehicle_type_name || "Unknown"] || 0) +
        (a.casualties || 1);

    const h = dt.getHours();
    if (h >= 6 && h < 18) am++;
    else pm++;
  });

  // Prediction = average of last 3 actual months
  const lastThree = monthlyCounts.slice(-3);
  const prediction = Math.round(lastThree.reduce((a, b) => a + b, 0) / 3);
  nextMonthPrediction.value = prediction;

  if (charts.monthly) charts.monthly.destroy();

  const pointColors = monthlyCounts.map(() => "#fb7a8e"); // actual months color
  pointColors.push("#ffc107"); // predicted month color (e.g., yellow)

  charts.monthly = new Chart(monthlyTrend.value.getContext("2d"), {
    type: "line",
    data: {
      labels: [...months, "Next"], // Add predicted month label
      datasets: [
        {
          label: "Accidents (Actual + Predicted)",
          data: [...monthlyCounts, prediction],
          borderColor: "#fb7a8e",
          backgroundColor: "transparent",
          borderWidth: 2,
          tension: 0.2,
          pointBackgroundColor: pointColors,
          pointRadius: 5,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true },
      },
    },
  });

  // Severity Pie
  if (charts.severity) charts.severity.destroy();
  charts.severity = new Chart(severityPie.value.getContext("2d"), {
    type: "doughnut",
    data: {
      labels: ["Severe", "Moderate", "Minor", "Unknown"],
      datasets: [
        {
          data: Object.values(severityCounts),
          backgroundColor: ["#d9534f", "#f0ad4e", "#5cb85c", "#6b7280"],
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } },
    },
  });

  // Vehicle Chart
  if (charts.vehicle) charts.vehicle.destroy();
  charts.vehicle = new Chart(vehicleChart.value.getContext("2d"), {
    type: "bar",
    data: {
      labels: Object.keys(vehicleMap),
      datasets: [
        {
          label: "Accidents",
          data: Object.values(vehicleMap),
          backgroundColor: [
            "#ffae00",
            "#f74600",
            "#6196FE",
            "#A9B5FF",
            "#031B89",
          ],
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
    },
  });

  // Light Chart
  if (charts.light) charts.light.destroy();
  charts.light = new Chart(lightChart.value.getContext("2d"), {
    type: "bar",
    data: {
      labels: ["AM", "PM"],
      datasets: [
        {
          label: "Incidents",
          data: [am, pm],
          backgroundColor: ["#6196FE", "#fb7a8e"],
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
    },
  });
}

onMounted(() => {
  fetchAccidents();
  setInterval(fetchAccidents, 15000);
});
</script>

<style scoped>
.dashboard-wrapper {
  background-color: #14182f;
  color: #fff;
  min-height: 100vh;
}
.welcome .content {
  background-color: #1e2235;
  color: #fff;
}
.ai-prediction {
  background-color: #1e2235;
  text-align: center;
  color: #fff;
}
.kpi-box {
  background-color: #1e2235;
  display: flex;
  align-items: center;
  padding: 12px;
}
.kpi-icon {
  font-size: 2.2rem;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}
.kpi-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
}
.kpi-info h2 {
  font-size: 1.8rem;
  margin-bottom: 2px;
}
.kpi-label {
  font-weight: 500;
}
.chart-container {
  background-color: #1e2235;
  color: #fff;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.fixed-chart {
  height: 280px;
}
.chart-canvas {
  width: 100% !important;
  height: 100% !important;
}
.admins .box {
  background-color: #1e2235;
}
.report-card {
  background: #2a2e45;
  border-radius: 10px;
  padding: 12px 15px;
  margin-bottom: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.severity-badge.mild {
  background-color: rgba(88, 214, 141, 0.2);
  color: #58d68d;
}
.severity-badge.moderate {
  background-color: rgba(255, 193, 7, 0.2);
  color: #ffc107;
}
.severity-badge.severe {
  background-color: rgba(244, 67, 54, 0.2);
  color: #f44336;
}
.danger-alert {
  background-color: #dc3545;
  color: #fff;
  border-left: 4px solid #b71c1c;
  padding: 10px;
  border-radius: 5px;
  margin-bottom: 8px;
  transition: all 0.5s ease;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.danger-zone-modal {
  display: flex;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  justify-content: center;
  align-items: center;
  z-index: 9999;
}
.danger-zone-modal .modal-content {
  background: #b91c1c;
  color: white;
  text-align: center;
  width: 320px;
  box-shadow: 0 0 25px rgba(255, 0, 0, 0.7);
}
</style>
