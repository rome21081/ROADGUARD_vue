<template>
  <div>
    <!-- Navbar -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark fixed-top py-3">
      <div class="container">
        <a class="navbar-brand gradient-text" href="#">🛡️ RoadGuard</a>
        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse justify-content-end" id="navbarNav">
          <div class="d-flex gap-2">
            <button class="btn btn-outline-light" @click="login">Login</button>
            <button class="btn btn-gradient" @click="register">Sign Up</button>
          </div>
        </div>
      </div>
    </nav>

    <!-- Hero Section -->
    <section class="hero-section d-flex align-items-center">
      <div class="container">
        <div class="row align-items-center">
          <!-- Hero Text -->
          <div class="col-lg-6 text-center text-lg-start mb-5 mb-lg-0">
            <h1 class="display-4 fw-bold">
              Drive Safer with
              <span class="gradient-text">Real-Time Alerts</span>
            </h1>
            <p class="lead mt-3">
              Stay ahead of danger zones. Report accidents, track high-risk areas, 
              and receive instant warnings when approaching accident-prone locations.
            </p>
            <div class="d-flex flex-column flex-sm-row gap-3 mt-4">
              <button class="btn btn-custom-primary btn-lg" @click="getStarted">Get Started</button>
              <button class="btn btn-outline-light btn-lg" @click="watchDemo">Watch Demo</button>
            </div>
          </div>

          <!-- Hero Visual -->
          <div class="col-lg-6 d-flex justify-content-center">
            <div class="hero-visual d-flex flex-column gap-4">
              <!-- Phone Mockup -->
              <div class="phone-mockup p-3 rounded-4 shadow-lg">
                <div class="alert-notification p-3 rounded-3 mb-3">
                  <div class="d-flex align-items-center gap-2 mb-2">
                    <div>⚠️</div>
                    <div class="fw-bold">DANGER ZONE AHEAD</div>
                  </div>
                  <div>You are approaching a high-risk accident area. Drive carefully!</div>
                </div>
                <!-- Mini Map -->
                <div id="miniMap" class="mini-map rounded-3 mb-3" style="height: 400px;"></div>
                <div class="d-grid">
                  <button class="btn btn-custom-primary" @click="reportNow">📍 Report Now</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Spacer before Features -->
      <div class="hero-section"></div>

    <!-- Features Section -->
    <section class="py-5 bg-dark text-white mb-5">
      <div class="container">
        <h2 class="text-center mb-5">Powerful Safety Features</h2>
        <div class="row g-4">
          <div class="col-md-6 col-lg-4" v-for="(feature, index) in features" :key="index">
            <div class="card bg-secondary bg-opacity-10 text-white h-100 p-4 rounded-4 shadow-sm">
              <div class="fs-1 mb-3">{{ feature.icon }}</div>
              <h5>{{ feature.title }}</h5>
              <p>{{ feature.desc }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Stats Section -->
    <section class="py-5 text-white">
      <div class="container text-center">
        <div class="row g-4">
          <div class="col-md-4" v-for="(stat, index) in stats" :key="index">
            <h2 class="display-5 gradient-text">{{ stat.value }}</h2>
            <p class="lead">{{ stat.label }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const router = useRouter()

// Button Handlers
const login = () => router.push('/login')
const register = () => router.push('/register')
const getStarted = () => alert("Getting started...")
const watchDemo = () => alert("Playing demo...")
const reportNow = () => alert("Accident reporting feature coming soon!")

// Features Data
const features = reactive([
  { icon: "📍", title: "Report Accidents", desc: "Instantly report accidents at your location. Help build a comprehensive safety database for your community." },
  { icon: "🗺️", title: "Interactive Risk Map", desc: "View real-time accident data on an interactive map. See danger zones and accident severity at a glance." },
  { icon: "🚨", title: "Proximity Alerts", desc: "Receive automatic warnings when entering high-risk areas. Stay informed and drive with confidence." },
  { icon: "📊", title: "Risk Analytics", desc: "Detailed statistics and trends for accident-prone areas. Make informed decisions about your routes." },
  { icon: "👥", title: "Community Driven", desc: "Join thousands of users contributing to safer roads. Together we create a safer driving environment." },
  { icon: "⚡", title: "Real-Time Updates", desc: "Get instant notifications about new accidents and changing road conditions in your area." }
])

// Stats Data
const stats = reactive([
  { value: "1.2M+", label: "Reports Filed" },
  { value: "850K+", label: "Active Users" },
  { value: "99.9%", label: "Accuracy Rate" }
])

// Accident & Danger Zone Sample Data (Isabela, Region 2)
const accidentData = [
  { lat: 17.013, lng: 121.775, type: 'high' },
  { lat: 17.050, lng: 121.780, type: 'medium' },
  { lat: 17.030, lng: 121.760, type: 'high' },
  { lat: 17.020, lng: 121.770, type: 'medium' },
  { lat: 17.040, lng: 121.765, type: 'high' }
]

onMounted(() => {
  const miniMap = L.map('miniMap', { zoomControl: false }).setView([17.03, 121.77], 13)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(miniMap)

  accidentData.forEach(acc => {
    const color = acc.type === 'high' ? 'red' : 'orange'
    L.circle([acc.lat, acc.lng], {
      color,
      fillColor: color,
      fillOpacity: 0.4,
      radius: 200
    }).addTo(miniMap)
  })
})
</script>

<style scoped>
@import "https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css";

/* Gradient Text */
.gradient-text {
  background: linear-gradient(45deg, #ff6b6b, #feca57);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Custom Primary Button Gradient */
.btn-gradient, .btn-custom-primary {
  background: linear-gradient(45deg, #ff6b6b, #feca57);
  color: #fff;
  border: none;
}

.btn-gradient:hover, .btn-custom-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 107, 107, 0.5);
}

/* Hero Section Gradient Background */
.hero-section {
  background: linear-gradient(135deg, #031B89 0%, #6196FE 50%, #A9B5FF 100%);
  color: #fff;
  padding-top: 80px; /* navbar offset */
}

/* Phone mockup shadow & styling */
.phone-mockup {
  background: #1a1a2e;
  width: 350px;
  max-width: 100%;
}

/* Alert Notification */
.alert-notification {
  background: linear-gradient(135deg, #ff6b6b 0%, #feca57 100%);
  color: #fff;
}

/* Mini Map Styling */
.mini-map {
  background: #16213e;
}

/* Features Section Margin Bottom */
section.py-5.bg-dark {
  margin-bottom: 100px;
}
</style>
