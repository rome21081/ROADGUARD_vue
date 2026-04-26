<template>
  <div class="report-accident-page p-4" style="background:white;">
    <!-- Welcome Section -->
    <div class="welcome mb-4">
      <div class="content rounded-3 p-3 bg-light">
        <h1 class="fs-3">Report a New Accident</h1>
        <p class="mb-0">Please fill out the form below to report an accident.</p>
      </div>
    </div>

    <!-- Accident Reporting Form -->
    <form @submit.prevent="handleSubmit" class="mt-4">
      <!-- Section 1: Date, Time & Location -->
      <div class="form-section">
        <h3>Date, Time & Location</h3>
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label">Date</label>
            <input type="date" v-model="form.date" class="form-control" required />
          </div>
          <div class="col-md-6">
            <label class="form-label">Time</label>
            <input type="time" v-model="form.time" class="form-control" required />
          </div>
          <div class="col-12">
            <label class="form-label">Location / Address</label>
            <input
              type="text"
              v-model="form.addressInput"
              :placeholder="form.address || 'Enter accident location'"
              class="form-control"
            />
            <div class="mt-2 d-flex gap-2">
              <button type="button" class="btn btn-sm btn-outline-secondary" @click="useCurrentLocation">Use Current Location</button>
              <button type="button" class="btn btn-sm btn-outline-primary" @click="openMapModal">Plot on Map</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Section 2: Accident Details -->
      <div class="form-section mt-4">
        <h3>Accident Details</h3>
        <div class="row g-3">
          <div class="col-12">
            <label class="form-label">Vehicle Type</label>
            <div class="d-flex flex-wrap gap-2">
              <div class="form-check" v-for="vehicle in vehicleOptions" :key="vehicle.value">
                <input type="checkbox" class="form-check-input" :id="vehicle.id" :value="vehicle.value" v-model="form.vehicles" @change="toggleOtherVehicle(vehicle)">
                <label class="form-check-label" :for="vehicle.id">{{ vehicle.label }}</label>
                <input v-if="vehicle.value === 'Other'" type="text" class="form-control mt-1" v-show="showOtherVehicle" v-model="form.otherVehicle" placeholder="Specify" />
              </div>
            </div>
          </div>

          <div class="col-md-6">
            <label class="form-label">Accident Type</label>
            <select class="form-select" v-model="form.accidentType" required>
              <option disabled value="">Select accident type</option>
              <option>Hit another vehicle</option>
              <option>Hit person</option>
              <option>Hit object</option>
              <option>Fell alone</option>
            </select>
          </div>

          <div class="col-md-6">
            <label class="form-label">Severity</label>
            <select class="form-select" v-model="form.severity" required>
              <option disabled value="">Select severity</option>
              <option>No injuries</option>
              <option>Minor injuries</option>
              <option>Serious injuries</option>
              <option>Fatal</option>
            </select>
          </div>

          <div class="col-md-6">
            <label class="form-label">Number of Persons Involved</label>
            <input type="number" v-model.number="form.personsInvolved" min="1" class="form-control" />
          </div>

          <div class="col-md-6">
            <label class="form-label">Weather Condition</label>
            <select class="form-select" v-model="form.weather" required>
              <option disabled value="">Select Weather Condition</option>
              <option>Clear</option>
              <option>Light Rain</option>
              <option>Heavy Rain</option>
              <option>Thunderstorm</option>
              <option>Flooded</option>
              <option>Foggy</option>
              <option>Other</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Section 3: Vehicle Description -->
      <div class="form-section mt-4">
        <h3>Vehicle Description</h3>
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label">Plate Number</label>
            <input type="text" v-model="form.vehicle.plateNumber" class="form-control" placeholder="e.g., ABC-1234" />
          </div>
          <div class="col-md-4">
            <label class="form-label">Vehicle Type</label>
            <select class="form-select" v-model="form.vehicle.type">
              <option disabled value="">Select vehicle type</option>
              <option>Car</option>
              <option>Motorcycle</option>
              <option>Truck</option>
              <option>Bus</option>
              <option>Bicycle</option>
              <option>Other</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label">Color</label>
            <input type="text" v-model="form.vehicle.color" class="form-control" placeholder="e.g., Red" />
          </div>
          <div class="col-md-6">
            <label class="form-label">Brand</label>
            <input type="text" v-model="form.vehicle.brand" class="form-control" placeholder="e.g., Toyota" />
          </div>
          <div class="col-md-6">
            <label class="form-label">Model</label>
            <input type="text" v-model="form.vehicle.model" class="form-control" placeholder="e.g., Vios" />
          </div>
          <div class="col-md-4">
            <label class="form-label">Year</label>
            <input type="number" v-model.number="form.vehicle.year" min="1980" max="2025" class="form-control" placeholder="e.g., 2020" />
          </div>
          <div class="col-12">
            <label class="form-label">Additional Description</label>
            <textarea v-model="form.vehicle.notes" rows="3" class="form-control" placeholder="Damage details, specific notes, or remarks"></textarea>
          </div>
          <div class="col-12">
            <label class="form-label">Upload Vehicle Image</label>
            <input type="file" @change="handleVehicleImage" accept="image/*" class="form-control" />
            <div v-if="vehicleImagePreview" class="mt-2">
              <img :src="vehicleImagePreview" class="img-fluid rounded" />
            </div>
          </div>
        </div>
      </div>

      <!-- Section 4: Description & Image -->
      <div class="form-section mt-4">
        <h3>Description & Image</h3>
        <div class="mb-3">
          <label class="form-label">Description / Notes</label>
          <textarea v-model="form.description" rows="4" class="form-control" placeholder="How did the accident happen? Which part of the vehicle was damaged?"></textarea>
        </div>
        <div class="mb-3">
          <label class="form-label">Upload Image</label>
          <input type="file" @change="handleAccidentImage" accept="image/*" class="form-control" />
          <div v-if="accidentImagePreview" class="mt-2">
            <img :src="accidentImagePreview" class="img-fluid rounded" />
          </div>
        </div>
      </div>

      <!-- Submit Button -->
      <button type="submit" class="btn btn-primary btn-lg w-100 mt-3">Submit Report</button>

      <!-- Response -->
      <div class="mt-3" v-html="formResponse"></div>
    </form>

    <!-- Map Modal -->
    <div v-if="showMapModal" class="map-modal position-fixed top-50 start-50 translate-middle p-2 shadow rounded">
      <div class="d-flex mb-2 gap-2">
        <input type="text" v-model="mapSearchQuery" placeholder="Search location..." class="form-control" />
        <button class="btn btn-primary btn-sm" @click="searchMap">⌕</button>
        <button class="btn btn-danger btn-sm" @click="closeMap">X</button>
      </div>
      <div id="map" style="width:100%;height:85%;border-radius:10px;"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/services/api.js'

const form = ref({
  date: '',
  time: '',
  address: '',          // address from map
  addressInput: '',     // user input for typing
  latitude: null,
  longitude: null,
  vehicles: [],
  otherVehicle: '',
  accidentType: '',
  severity: '',
  personsInvolved: 1,
  weather: '',
  vehicle: {
    plateNumber: '',
    type: '',
    brand: '',
    model: '',
    color: '',
    year: null,
    notes: ''
  },
  description: '',
  vehicleImage: null,
  accidentImage: null
})

const vehicleOptions = [
  { id:'vehicleCar', value:'Car', label:'🚗 Car' },
  { id:'vehicleMotorcycle', value:'Motorcycle', label:'🏍️ Motorcycle' },
  { id:'vehicleBus', value:'Bus', label:'🚌 Bus' },
  { id:'vehicleTruck', value:'Truck', label:'🚚 Truck' },
  { id:'vehicleBicycle', value:'Bicycle', label:'🚲 Bicycle' },
  { id:'vehiclePerson', value:'Person', label:'🚶 Person' },
  { id:'vehicleOther', value:'Other', label:'Other' }
]

const showOtherVehicle = ref(false)
const vehicleImagePreview = ref(null)
const accidentImagePreview = ref(null)
const formResponse = ref('')
const showMapModal = ref(false)
const mapSearchQuery = ref('')
let map, marker

function toggleOtherVehicle(vehicle) {
  showOtherVehicle.value = form.value.vehicles.includes('Other')
}

function handleVehicleImage(event){
  const file = event.target.files[0]
  if(file){
    form.value.vehicleImage = file
    const reader = new FileReader()
    reader.onload = e => vehicleImagePreview.value = e.target.result
    reader.readAsDataURL(file)
  }
}

function handleAccidentImage(event){
  const file = event.target.files[0]
  if(file){
    form.value.accidentImage = file
    const reader = new FileReader()
    reader.onload = e => accidentImagePreview.value = e.target.result
    reader.readAsDataURL(file)
  }
}

async function useCurrentLocation(){
  if(!navigator.geolocation) return alert('Geolocation not supported.')
  navigator.geolocation.getCurrentPosition(async pos=>{
    form.value.latitude = pos.coords.latitude
    form.value.longitude = pos.coords.longitude
    form.value.address = await reverseGeocodePH(form.value.latitude, form.value.longitude)
  }, err => alert(err.message))
}

async function updateAddressFromMap(lat,lng){
  form.value.address = await reverseGeocodePH(lat,lng)
  if(!form.value.addressInput) form.value.addressInput = ''
}

function openMapModal(){
  showMapModal.value = true
  setTimeout(() => {
    if(!map){
      map = L.map('map',{ zoomControl:false }).setView([16.5,121.5], 9)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{ attribution:'&copy; OpenStreetMap contributors'}).addTo(map)
    }
    map.invalidateSize()

    if(form.value.latitude && form.value.longitude){
      if(marker) marker.remove()
      marker = L.marker([form.value.latitude, form.value.longitude], { draggable: true }).addTo(map)
      map.setView([form.value.latitude, form.value.longitude], 15)
    } else {
      marker = L.marker([16.5,121.5], { draggable: true }).addTo(map)
    }

    marker.on('dragend', async e => {
      const pos = e.target.getLatLng()
      form.value.latitude = pos.lat
      form.value.longitude = pos.lng
      await updateAddressFromMap(pos.lat, pos.lng)
    })

    map.on('click', async e => {
      const { lat, lng } = e.latlng
      marker.setLatLng([lat,lng])
      form.value.latitude = lat
      form.value.longitude = lng
      await updateAddressFromMap(lat,lng)
    })

  }, 50)
}

function closeMap(){
  showMapModal.value = false
}

async function searchMap(){
  if(!mapSearchQuery.value) return alert('Enter a location to search')
  try{
    const bbox='121.1,16.0,122.0,17.0'
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(mapSearchQuery.value+', Isabela, Philippines')}&bounded=1&viewbox=${bbox}`)
    const results = await res.json()
    if(!results.length) return alert('Location not found in Isabela')
    const {lat, lon} = results[0]
    marker.setLatLng([lat, lon])
    map.setView([lat, lon],15)
    form.value.latitude = lat
    form.value.longitude = lon
    await updateAddressFromMap(lat, lon)
  }catch(err){
    console.error(err)
    alert('Error searching location')
  }
}

async function reverseGeocodePH(lat,lng){
  try{
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`)
    const data = await res.json()
    const addr = data.address||{}
    let street=addr.road||addr.neighbourhood||addr.hamlet||addr.suburb||''
    let barangay=addr.village||addr.barangay||''
    let municipality=addr.city||addr.town||addr.municipality||addr.county||''
    let province=addr.state||addr.region||''
    return `${street}, ${barangay}, ${municipality}, ${province}`.replace(/,\s*,/g,',').replace(/,\s*$/,'').replace(/^\s*,\s*/,'').trim() || 'Unknown Location'
  }catch(err){ console.error(err); return 'Unknown Location' }
}

async function handleSubmit(){
  try{
    const loggedInUser = JSON.parse(localStorage.getItem('user'))
    if(!loggedInUser) return alert('User not logged in')
    const payload = {
      accident_date:`${form.value.date} ${form.value.time}:00`,
      latitude:form.value.latitude,
      longitude:form.value.longitude,
      address:form.value.addressInput || form.value.address,
      description:form.value.description,
      severity:form.value.severity,
      reported_by:loggedInUser.user_id,
      type_id:1,
      category:'Other',
      vehicle:{
        plate_number:form.value.vehicle.plateNumber,
        type:form.value.vehicle.type,
        brand:form.value.vehicle.brand,
        model:form.value.vehicle.model,
        color:form.value.vehicle.color,
        year:form.value.vehicle.year,
        notes:form.value.vehicle.notes
      }
    }

    if(form.value.accidentImage){
      const reader = new FileReader()
      reader.onload = async e=>{
        payload.image=e.target.result
        await submitReport(payload)
      }
      reader.readAsDataURL(form.value.accidentImage)
    } else await submitReport(payload)
  }catch(err){ console.error(err) }
}

async function submitReport(payload){
  try{
    const res = await api.post('/accidents', payload)
    if(res.success) formResponse.value=`<div class="alert alert-success">Report submitted successfully!</div>`
    else formResponse.value=`<div class="alert alert-danger">Failed to submit report.</div>`
  }catch(err){ formResponse.value=`<div class="alert alert-danger">Server error.</div>`; console.error(err)}
}

onMounted(()=>{
  const link = document.createElement('link')
  link.rel='stylesheet'
  link.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
  document.head.appendChild(link)
  const script = document.createElement('script')
  script.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
  document.body.appendChild(script)
})
</script>

<style scoped>
.map-modal{
  position:fixed;
  top:50%;
  left:50%;
  transform:translate(-50%,-50%);
  width:450px;
  height:450px;
  background:white;
  z-index:9999;
  border-radius:10px;
  box-shadow:0 4px 10px rgba(0,0,0,0.3);
  padding:8px;
}
</style>
