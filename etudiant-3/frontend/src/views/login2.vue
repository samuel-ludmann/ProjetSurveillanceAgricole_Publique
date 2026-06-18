<template>
  <div class="login-page">
    <!-- Background -->
    <div class="background-image">
      <img src="/lorawan.png" alt="LoRaWAN" class="bg-img" />
      <div class="overlay"></div>
    </div>

    <!-- Contenu Gauche -->
    <div class="left-content-float">
      <div class="left-badge">🌾 AgriMonitor</div>
      <h2 class="left-title">Surveillance Agricole<br>par LoRaWAN</h2>
      <p class="left-desc">Capteurs IoT · The Things Network · Alertes en temps réel</p>
      <div class="tech-tags">
        <span class="tag">LoRa</span>
        <span class="tag">MQTT</span>
        <span class="tag">Vue.js</span>
        <span class="tag">Node.js</span>
        <span class="tag">MariaDB</span>
      </div>
    </div>

    <!-- Centre -->
    <div class="main-container">
      <div class="login-card">
        <div class="card-header">
          <h1 class="title">Connexion</h1>
          <span class="badge-success">SÉCURISÉ</span>
        </div>
        <p class="subtitle">Accès à la Surveillance Agricole</p>

        <form @submit.prevent="handleLogin" class="login-form"> 
          <div class="input-group">
            <label class="card-label">Email</label>
            <input v-model="email" type="email" placeholder="agriculteur@domaine.fr" required>
          </div>

          <div class="input-group">
            <label class="card-label">Mot de passe</label>
            <div class="password-input-wrapper">
              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="••••••••"
                required
              >
              <button type="button" class="toggle-password" @click="showPassword = !showPassword">
                {{ showPassword ? '🙈' : '👁️' }}
              </button>
            </div>
          </div>

          <Transition name="fade">
            <div v-if="errorMessage" class="error-msg">{{ errorMessage }}</div>
          </Transition>

          <button type="submit" class="btn-login" :disabled="isLoading">
            {{ isLoading ? 'CONNEXION...' : 'SE CONNECTER' }}
          </button>

          <p class="register-link">
            Pas encore de compte ?
            <router-link to="/register">S'inscrire ici</router-link>
          </p>
        </form>
      </div>

      <!-- ✅ BOUTONS ICI -->
      <div class="cta-buttons-wrapper">
        <button @click="router.push('/register')" class="btn-cta-primary">
          Protéger mon exploitation →
        </button>
        <button @click="scrollToForm" class="btn-cta-secondary">
          En savoir plus
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const email = ref('');
const password = ref('');
const showPassword = ref(false);
const errorMessage = ref('');
const isLoading = ref(false);
const router = useRouter();

const scrollToForm = () => {
  document.querySelector('.main-container').scrollIntoView({ behavior: 'smooth' });
};

const handleLogin = async () => {
  isLoading.value = true;
  errorMessage.value = '';
  try {
    const response = await axios.post('http://localhost:3000/auth/login', {
      email: email.value,
      password: password.value
    });
    localStorage.setItem('userToken', response.data.token);
    router.push('/dashboard');
  } catch (error) {
    errorMessage.value = error.response?.data?.error || "Erreur de connexion";
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: #0f172a;
  position: relative;
  overflow-x: hidden;
}

.background-image {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.bg-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.4;
}

.overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at center, rgba(15, 23, 42, 0.3), rgba(15, 23, 42, 0.95));
}

.left-content-float {
  position: fixed;
  top: 50%;
  left: 60px;
  transform: translateY(-50%);
  z-index: 10;
  max-width: 500px;
  color: white;
  pointer-events: none;
}

.left-badge {
  display: inline-block;
  background: rgba(56, 189, 248, 0.2);
  border: 1px solid #38bdf8;
  color: #38bdf8;
  padding: 8px 20px;
  border-radius: 999px;
  font-weight: 700;
  margin-bottom: 18px;
}

.left-title {
  font-size: 3rem;
  font-weight: 900;
  line-height: 1.1;
  margin-bottom: 16px;
  text-shadow: 0 4px 20px rgba(0,0,0,0.5);
}

.left-desc {
  color: #e2e8f0;
  font-size: 1.1rem;
  margin-bottom: 20px;
}

.tech-tags {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.tag {
  background: rgba(56, 189, 248, 0.15);
  border: 1px solid rgba(56, 189, 248, 0.4);
  color: #7dd3fc;
  padding: 6px 16px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
}

.main-container {
  position: relative;
  z-index: 20;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px 100px;
}

.login-card {
  background: rgba(15, 23, 42, 0.95);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(56, 189, 248, 0.3);
  border-radius: 24px;
  padding: 40px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  width: 100%;
  max-width: 450px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.title {
  color: white;
  font-size: 2rem;
  font-weight: 800;
  margin: 0;
}

.subtitle {
  color: #cbd5e1;
  font-size: 0.95rem;
  margin-bottom: 32px;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-label {
  color: #38bdf8;
  font-size: 0.8rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.password-input-wrapper {
  position: relative;
}

input {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(56, 189, 248, 0.3);
  border-radius: 12px;
  padding: 16px;
  color: white;
  font-size: 1rem;
  width: 100%;
  outline: none;
  transition: all 0.2s;
}

input:focus {
  border-color: #38bdf8;
  background: rgba(255, 255, 255, 0.15);
  box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.2);
}

.toggle-password {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  opacity: 0.7;
}

.toggle-password:hover {
  opacity: 1;
}

.btn-login {
  background: linear-gradient(135deg, #38bdf8 0%, #0ea5e9 100%);
  color: #0f172a;
  border: none;
  padding: 16px;
  border-radius: 12px;
  font-weight: 800;
  font-size: 1rem;
  cursor: pointer;
  width: 100%;
  transition: all 0.2s;
}

.btn-login:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(56, 189, 248, 0.5);
}

.btn-login:disabled {
  background: #334155;
  color: #64748b;
  cursor: not-allowed;
}

.error-msg {
  color: #f87171;
  background: rgba(248, 113, 113, 0.15);
  border: 1px solid rgba(248, 113, 113, 0.3);
  padding: 14px;
  border-radius: 12px;
  font-size: 0.9rem;
}

.register-link {
  text-align: center;
  color: #cbd5e1;
  font-size: 0.9rem;
  margin: 8px 0 0;
}

.register-link a {
  color: #38bdf8;
  text-decoration: none;
  font-weight: 700;
}

/* ✅ TEST DEBUG - À SUPPRIMER APRÈS */
.cta-buttons-wrapper {
  display: flex !important;
  gap: 12px !important;
  margin-top: 30px !important;
  width: 100% !important;
  max-width: 450px !important;
  justify-content: center !important;
  flex-wrap: wrap !important;
  
  /* Styles de debug pour voir le conteneur */
  border: 3px dashed lime !important;
  background: rgba(0, 255, 0, 0.2) !important;
  padding: 15px !important;
  box-sizing: border-box !important;
}

.btn-cta-primary {
  background: red !important;
  color: white !important;
  border: none !important;
  padding: 14px 24px !important;
  border-radius: 12px !important;
  font-weight: 700 !important;
  font-size: 1rem !important;
  cursor: pointer !important;
  box-shadow: none !important;
  flex: 1 !important;
  min-width: 200px !important;
  opacity: 1 !important;
  visibility: visible !important;
  display: inline-block !important;
  z-index: 9999 !important;
  position: relative !important;
}

.btn-cta-secondary {
  background: blue !important;
  color: white !important;
  border: 3px solid yellow !important;
  padding: 14px 24px !important;
  border-radius: 12px !important;
  font-weight: 700 !important;
  font-size: 1rem !important;
  cursor: pointer !important;
  flex: 1 !important;
  min-width: 200px !important;
  opacity: 1 !important;
  visibility: visible !important;
  display: inline-block !important;
}

.badge-success {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 700;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 1200px) {
  .left-content-float {
    left: 40px;
  }
  .left-title {
    font-size: 2.5rem;
  }
}

@media (max-width: 968px) {
  .left-content-float {
    display: none;
  }
  .main-container {
    padding: 20px;
  }
  .cta-buttons-wrapper {
    flex-direction: column !important;
    align-items: center !important;
  }
  .btn-cta-primary,
  .btn-cta-secondary {
    width: 100% !important;
    max-width: 300px !important;
  }
}
</style>