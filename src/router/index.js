import { createRouter, createWebHistory } from "vue-router";

const routes = [
  {
    path: "/",
    redirect: "/index",
  },
  {
    path: "/index",
    name: "Index",
    component: () => import("../views/pages/IndexPage.vue"),
  },
  {
    path: "/login",
    name: "Login",
    component: () => import("../views/pages/LoginPage.vue"),
  },
  {
    path: "/dash",
    name: "dasssboard",
    component: () => import("../views/pages/DashboardPage.vue"),
  },
  {
    path: "/dashboard",
    component: () => import("../views/layouts/MainLayout.vue"),
    children: [
      {
        path: "",
        name: "Dashboard",
        component: () => import("../views/pages/DashboardPage.vue"),
      },
      {
        path: "profile",
        name: "Profile",
        component: () => import("../views/pages/ProfilePage.vue"),
      },
    ],
  },
  {
    path: "/map",
    component: () => import("../views/layouts/MainLayout.vue"),
    children: [
      {
        path: "",
        name: "Map",
        component: () => import("../views/pages/MapPage.vue"),
      },
      {
        path: "profile",
        name: "Profile",
        component: () => import("../views/pages/ProfilePage.vue"),
      },
    ],
  },
  {
    path: "/navigate",
    component: () => import("../views/layouts/MainLayout.vue"),
    children: [
      {
        path: "",
        name: "Travel",
        component: () => import("../views/pages/NavigatePage.vue"),
      },
      {
        path: "profile",
        name: "Profile",
        component: () => import("../views/pages/ProfilePage.vue"),
      },
    ],
  },
  {
    path: "/report",
    component: () => import("../views/layouts/MainLayout.vue"),
    children: [
      {
        path: "",
        name: "Report",
        component: () => import("../views/pages/ReportPage.vue"),
      },
      {
        path: "profile",
        name: "Profile",
        component: () => import("../views/pages/ProfilePage.vue"),
      },
    ],
  },
  {
    path: "/list",
    component: () => import("../views/layouts/MainLayout.vue"),
    children: [
      {
        path: "",
        name: "AccidentList",
        component: () => import("../views/pages/AccidentsList.vue"),
      },
      {
        path: "profile",
        name: "Profile",
        component: () => import("../views/pages/ProfilePage.vue"),
      },
    ],
  },
 
  {
    path: "/:pathMatch(.*)*",
    redirect: "/index",
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
