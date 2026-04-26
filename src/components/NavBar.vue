<template>
  <nav class="navbar navbar-expand-md navbar-custom">
    <div class="container-fluid mx-2">
      <!-- Navbar Header -->
      <div class="navbar-header d-flex align-items-center">
        <!-- Mobile Sidebar Toggle -->
        <button
          class="navbar-toggler me-3"
          type="button"
          @click="toggleSidebar"
        >
          <i class="uil-bars text-white show-side-btn"></i>
        </button>
        <!-- Brand -->
        <a class="navbar-brand" href="#">
          ROAD<span class="main-color"> Real-Time Observation & Accident Detection</span>
        </a>
      </div>

      <!-- Navbar Links -->
      <div class="collapse navbar-collapse" id="toggle-navbar">
        <ul class="navbar-nav ms-auto align-items-center">
          <!-- Settings Dropdown -->
          <li class="nav-item dropdown">
            <a
              class="nav-link dropdown-toggle"
              href="#"
              role="button"
              @click.prevent="toggleSettings"
            >
              Settings
            </a>
            <ul
              class="dropdown-menu"
              :class="{ show: settingsOpen }"
            >
              <li><a class="dropdown-item" href="#">My account</a></li>
              <li><a class="dropdown-item" href="#">My inbox</a></li>
              <li><a class="dropdown-item" href="#">Help</a></li>
              <li><hr class="dropdown-divider" /></li>
              <li><a class="dropdown-item" href="#">Log out</a></li>
            </ul>
          </li>

          <!-- Messages -->
          <li class="nav-item">
            <a class="nav-link position-relative" href="#">
              <i class="uil-comments-alt"></i>
              <span class="notif-badge">{{ msgCount }}</span>
            </a>
          </li>

          <!-- Notifications -->
          <li class="nav-item">
            <a class="nav-link position-relative" href="#">
              <i class="uil-bell"></i>
              <span class="notif-badge">{{ notifCount }}</span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref } from 'vue';

// Reactive state
const settingsOpen = ref(false);
const msgCount = ref(0);
const notifCount = ref(0);

// Toggle functions
const toggleSettings = () => {
  settingsOpen.value = !settingsOpen.value;
};

// Sidebar toggle (emit event to parent layout to open sidebar)
const toggleSidebar = () => {
  const event = new CustomEvent('toggle-sidebar');
  window.dispatchEvent(event);
};
</script>

<style scoped>
.navbar-custom {
  background-color: #6f6486; /* same as sidebar accent */
  padding: 0.5rem 1rem;
  border-bottom: none;
}

.navbar-brand {
  color: #fff;
  font-weight: 600;
  font-size: 1rem;
}

.main-color {
  color: #ffc107;
}

.nav-link {
  color: #eee !important;
  font-weight: 500;
  position: relative;
}

.nav-link:hover {
  color: #fff !important;
}

.dropdown-menu {
  background-color: #2a2b3d;
  border: none;
  min-width: 180px;
}

.dropdown-item {
  color: #eee !important;
  font-size: 0.9rem;
}

.dropdown-item:hover {
  background-color: #3b3f5c !important;
  color: #fff !important;
}

/* Notification badges */
.notif-badge {
  position: absolute;
  top: -5px;
  right: -8px;
  background-color: #f44336;
  color: #fff;
  font-size: 0.7rem;
  font-weight: 600;
  border-radius: 50%;
  padding: 2px 5px;
}
</style>
