<template>
  <aside
    id="show-side-navigation1"
    class="sidebar position-fixed top-0 left-0 overflow-auto h-100"
    :class="{ active: sidebarActive }"
  >
    <!-- Mobile close button -->
    <i
      class="uil-bars close-aside d-md-none d-lg-none"
      @click="toggleSidebar"
    ></i>

    <!-- Sidebar Header -->
    <div
      class="sidebar-header d-flex justify-content-center align-items-center px-3 py-4"
    >
      <img
        class="rounded-pill img-fluid"
        width="65"
        :src="user.avatar || ''"
        alt="avatar"
      />
      <div class="ms-2">
        <h5 class="fs-6 mb-0 name-text">
          <a class="text-decoration-none" href="#">{{ user.name }}</a>
        </h5>
        <p class="mt-1 mb-0 role-text">{{ user.role }}</p>
      </div>
    </div>

    <!-- Search Box -->
    <div class="search position-relative text-center px-4 py-3 mt-2">
      <input
        type="text"
        class="form-control search-input w-100 border-0"
        placeholder="Search here"
        v-model="searchQuery"
      />
      <i class="fa fa-search position-absolute d-block fs-6"></i>
    </div>

    <!-- Sidebar Menu -->
    <ul class="categories list-unstyled">
      <li
        v-for="(item, index) in filteredMenu"
        :key="index"
        :class="{
          'has-dropdown': item.children,
          opened: openDropdown === index,
        }"
      >
        <i :class="item.icon"></i>
        <a
          href="#"
          @click.prevent="
            item.children ? toggleDropdown(index) : navigateTo(item)
          "
        >
          {{ item.label }}
        </a>

        <!-- Dropdown -->
        <ul
          v-if="item.children"
          class="sidebar-dropdown list-unstyled"
          :class="{ active: openDropdown === index }"
        >
          <li v-for="(child, cIndex) in item.children" :key="cIndex">
            <a @click.prevent="navigateTo(child)" href="#">{{ child.label }}</a>
          </li>
        </ul>
      </li>
    </ul>
  </aside>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";

// Sidebar state
const sidebarActive = ref(false);
const openDropdown = ref(null);
const searchQuery = ref("");

// Vue Router
const router = useRouter();

// Dynamic user
const user = ref({
  name: "",
  role: "",
  avatar: "",
});


onMounted(() => {
  const storedUser = JSON.parse(localStorage.getItem("user"));
  if (storedUser) {
    if (storedUser.username === "root") {
      user.value.name = "JEROME";
      user.value.role = "Admin";
      user.value.avatar = ""; // optional
    } else {
      user.value.name = storedUser.fullname || storedUser.username || "User";
      user.value.role = storedUser.role || "User";
      user.value.avatar = storedUser.avatar || "";
    }
  }
});

// Sidebar menu
const menu = ref([
  { label: "Dashboard", icon: "uil-estate fa-fw", route: "Dashboard" },
  { label: "Map", icon: "uil-map-marker", route: "Map" },
  { label: "Travel", icon: "uil-map-marker", route: "Travel" },
  { label: "Report Accident", icon: "uil-clipboard-alt", route: "Report" },
  { label: "List of Accidents", icon: "uil-list-ul", route: "AccidentList" },
  { label: "Users", icon: "uil-users-alt", route: "users" },
  { label: "Settings", icon: "uil-cog", route: "settings" },
]);

// Navigation function using Vue Router
const navigateTo = (item) => {
  if (item.route) {
    router.push({ name: item.route });
    sidebarActive.value = false; // close sidebar on mobile
  }
};

// Dropdown toggle
const toggleDropdown = (index) => {
  openDropdown.value = openDropdown.value === index ? null : index;
};

// Sidebar toggle
const toggleSidebar = () => {
  sidebarActive.value = !sidebarActive.value;
};

// Filter menu by search query and role
const filteredMenu = computed(() => {
  const baseMenu = menu.value.filter(item => {
    // Only show "Users" if role is admin
    if (item.route === "users" && user.value.role.toLowerCase() !== "admin") return false;
    return true;
  });

  if (!searchQuery.value) return baseMenu;
  return baseMenu.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});
</script>

<style>
/* --- Keep your current design --- */
:root {
  --sidebar-bg-color: #252636;
  --sidebar-width: 250px;
  --dk-gray-400: #9ca3af;
  --accent-color: #a9b5ff;
  --search-bg: #3b3f5c;
}

.sidebar {
  width: var(--sidebar-width);
  background-color: var(--sidebar-bg-color);
  transition: all 0.3s ease-in-out;
  z-index: 9999;
  overflow-y: auto;
  padding-top: 10px;
}

.name-text a {
  color: #ffffff;
  font-weight: 600;
  display: block;
}
.role-text {
  color: var(--accent-color);
  font-weight: 500;
  font-size: 0.85rem;
}

.search-input {
  background-color: var(--search-bg);
  color: #fff;
  border-radius: 10px;
  padding: 0.5rem 0.75rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
}

.categories li {
  padding: 0.7rem 1.75rem;
  cursor: pointer;
  color: var(--dk-gray-400);
  display: flex;
  align-items: center;
}
.categories li a {
  color: inherit;
  text-decoration: none;
  font-weight: 500;
  margin-left: 0.5rem;
}
.categories li:hover {
  background-color: rgba(255, 255, 255, 0.1);
}
.categories li.has-dropdown > a:after {
  content: "\eb3a";
  font-family: "unicons-line";
  font-size: 1rem;
  float: right;
  color: var(--dk-gray-400);
}

.sidebar ul .sidebar-dropdown {
  padding-left: 1rem;
  display: none;
}
.sidebar ul .sidebar-dropdown.active {
  display: block;
}
.sidebar ul .sidebar-dropdown li a {
  font-size: 0.85rem;
  padding: 0.5rem 0;
  display: block;
  margin-left: 0.5rem;
}

#show-side-navigation1.active {
  transform: translateX(0);
}

@media (max-width: 991px) {
  #show-side-navigation1 {
    transform: translateX(-100%);
    position: fixed;
    z-index: 1000;
  }
}

.sidebar::-webkit-scrollbar {
  width: 5px;
}
.sidebar::-webkit-scrollbar-thumb {
  background-color: #3c3f58;
}
.sidebar::-webkit-scrollbar-thumb:hover {
  background-color: rgba(0, 0, 0, 0.3);
}
</style>
