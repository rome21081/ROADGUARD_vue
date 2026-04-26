<template>
  <div id="wrapper" :class="{ fullwidth: !sidebarVisible }">
    <!-- Sidebar -->
    <Sidebar :visible="sidebarVisible" @toggle-sidebar="toggleSidebar" />

    <!-- Main content -->
    <div id="main-content" class="flex-grow-1">
      <!-- Navbar -->
      <Navbar @toggle-sidebar="toggleSidebar" />

      <!-- Page content -->
      <div class="container-fluid mt-4">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import Sidebar from '../../components/SideBar.vue';
import Navbar from '../../components/NavBar.vue';

// Sidebar state
const sidebarVisible = ref(true);

// Toggle sidebar for desktop and mobile
const toggleSidebar = () => {
  sidebarVisible.value = !sidebarVisible.value;
};

// Optional: listen for global toggle events
onMounted(() => {
  window.addEventListener('toggle-sidebar', toggleSidebar);
});
</script>

<style scoped>
/* Reset body/html to occupy full viewport */
html, body, #app {
  height: 100%;
  margin: 0;
  background-color: #1e293b; /* dark background for full-page */
}

/* Wrapper flex to divide sidebar and main content */
#wrapper {
  display: flex;
  flex-direction: row;
  height: 100%;
  width: 100%;
  overflow: hidden;
}

/* Sidebar styling */
#sidebar {
  width: 230px;
  min-width: 230px;
  height: 100%;
  background-color: #111827; /* dark sidebar */
  color: #fff;
  position: fixed; /* stays fixed on scroll */
  top: 0;
  left: 0;
  z-index: 999;
  overflow-y: auto;
}

/* Main content */
#main-content {
  margin-left: 230px; /* sidebar width */
  width: calc(100% - 230px);
  margin-right: -40px;
  height: 100%;
  overflow-y: auto;
  background-color: #1e293b; /* same dark background */
  transition: margin 0.3s ease-in-out;
  padding: 20px;
}

/* Navbar on top */
.navbar {
  position: sticky;
  top: 0;
  z-index: 1000;
  width: 100%;
  background-color: #041c4d; 
  padding: 10px 20px;
}

/* Full-width toggle (when sidebar is hidden) */
#wrapper.fullwidth #main-content {
  margin-left: 0;
  width: 100%;
}

/* Mobile responsiveness */
@media (max-width: 991px) {
  #sidebar {
    position: fixed;
    left: -230px;
    transition: all 0.3s ease-in-out;
  }

  #wrapper.sidebar-open #sidebar {
    left: 0;
  }

  #main-content {
    margin-left: 0;
    width: 100%;
  }
}
</style>

