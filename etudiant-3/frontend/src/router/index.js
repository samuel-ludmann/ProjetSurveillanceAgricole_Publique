import { createRouter, createWebHistory } from 'vue-router'

import login from '../views/login.vue'
import DashboardView from '../views/DashboardView.vue'
import RegisterView from '../views/RegisterView.vue'
import RegisterAdminView from '../views/RegisterAdminView.vue'
import AddSensorView from '../views/AddSensorView.vue'
import mesures from '../views/mesures.vue'
import SettingsView from '../views/SettingsView.vue'
import SensorsListView from '../views/SensorsListView.vue'
import AdminDashboardView from '../views/AdminDashboardView.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'login', component: login },
  { path: '/register', name: 'register', component: RegisterView },
  { path: '/register-admin', name: 'register-admin', component: RegisterAdminView },
  { path: '/dashboard', name: 'dashboard', component: DashboardView },
  { path: '/sensors', name: 'sensors', component: SensorsListView },
  { path: '/add-sensor', name: 'add-sensor', component: AddSensorView },
  { path: '/measures/:id', name: 'measures', component: mesures },
  { path: '/settings', name: 'settings', component: SettingsView },
  { path: '/settings/:id', name: 'settings-sensor', component: SettingsView },
  { path: '/admin', redirect: '/admin/users' },
  { path: '/admin/users', name: 'admin-users', component: AdminDashboardView },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Protection des routes
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('userToken'); 
  const publicRoutes = ['login', 'register'];

  if (publicRoutes.includes(to.name)) return next();
  if (!token) return next({ name: 'login' });

  // Vérifier le rôle pour les routes admin
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const isAdmin = payload.isAdmin === true;

    if (to.name === 'admin-users' && !isAdmin) return next({ name: 'dashboard' });
    if (to.name === 'dashboard' && isAdmin) return next({ name: 'admin-users' });
  } catch {}

  next();
});

export default router