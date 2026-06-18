<template>
  <div id="app">
    <nav v-if="showNav" class="navbar">
      <div class="nav-container">
        <div class="logo">🌾 AgriMonitor</div>
        <div class="nav-links">
          <router-link to="/dashboard">Tableau de bord</router-link>
          <router-link v-if="!isAdmin" to="/sensors">Mes Capteurs</router-link>
          <router-link v-if="isAdmin" to="/admin/users" class="admin-link">👥 Utilisateurs</router-link>
         
          <button @click="logout" class="btn-logout">Déconnexion</button>
        </div>
      </div>
    </nav>

    <main :class="showNav ? 'main-content' : 'main-full'">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();
const isAdmin = ref(false);

const showNav = computed(() => {
  return route.path !== '/login' && route.path !== '/register';
});

const checkAdminStatus = () => {
  const token = localStorage.getItem('userToken');
  if (!token) return;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    isAdmin.value = payload.isAdmin === true;
  } catch {
    isAdmin.value = false;
  }
};

onMounted(() => checkAdminStatus());
router.afterEach(() => checkAdminStatus());

const logout = () => {
  localStorage.removeItem('userToken');
  router.push('/login');
};
</script>

<style>
* { box-sizing: border-box; margin: 0; padding: 0; }

#app {
  font-family: 'Inter', sans-serif;
  background: #0f172a;
  min-height: 100vh;
  color: white;
}

.navbar {
  background: #1e293b;
  padding: 1rem 2rem;
  border-bottom: 1px solid #334155;
}

.nav-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1400px;
  margin: 0 auto;
}

.logo {
  font-size: 1.1rem;
  font-weight: 800;
  color: #38bdf8;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
}

.nav-links a {
  color: #94a3b8;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
  transition: color 0.2s;
}

.nav-links a:hover { color: #e2e8f0; }
.nav-links a.router-link-active { color: #38bdf8; font-weight: 700; }

.admin-link {
  background: rgba(249, 115, 22, 0.1);
  border: 1px solid #f97316;
  color: #f97316 !important;
  padding: 6px 14px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.85rem;
  transition: all 0.2s;
}

.admin-link:hover {
  background: #f97316;
  color: white !important;
}

.admin-link.router-link-active {
  background: #f97316;
  color: white !important;
}

.btn-logout {
  background: none;
  border: none;
  color: #ef4444;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  transition: color 0.2s;
}
.btn-logout:hover { color: #fca5a5; }

.main-content {
  padding: 32px;
  max-width: 1400px;
  margin: 0 auto;
}

.main-full {
  padding: 0;
  margin: 0;
  width: 100%;
  height: 100vh;
  overflow: hidden;
}
</style>