<template>
  <div class="register-page">
    <div class="register-card">

      <!-- TOP BAR -->
      <div class="card-top">
        <button class="btn-back" @click="router.push('/login')">
          ← Retour
        </button>
      </div>

      <div class="brand-header">
        <div class="brand-title">🌾 AgriMonitor</div>
        <div class="brand-sub">Surveillance intelligente pour l'agriculture</div>
      </div>

      <div class="divider"></div>

      <div class="card-header">
        <h1 class="title">Inscription</h1>
        <span class="badge">NOUVEAU</span>
      </div>
      <p class="subtitle">Créez votre compte agriculteur</p>

      <form @submit.prevent="handleRegister" class="login-form">
        <div class="input-row">
          <div class="input-group">
            <label class="card-label">Prénom &amp; Nom</label>
            <input v-model="fullName" type="text" placeholder="Jean Dupont">
          </div>
          <div class="input-group">
            <label class="card-label">Téléphone</label>
            <input v-model="phone" type="tel" placeholder="+33 6 12 34 56 78">
          </div>
        </div>

        <div class="input-group">
          <label class="card-label">Email</label>
          <input v-model="email" type="email" placeholder="votre@email.com" required>
        </div>

        <div class="input-group">
          <label class="card-label">Mot de passe</label>
          <input v-model="password" type="password" placeholder="••••••••" required>
        </div>

        <Transition name="fade">
          <div v-if="errorMessage" class="error-msg">{{ errorMessage }}</div>
          <div v-else-if="successMessage" class="success-msg">{{ successMessage }}</div>
        </Transition>

        <button type="submit" class="btn-login" :disabled="isLoading">
          {{ isLoading ? 'CRÉATION...' : 'CRÉER MON COMPTE' }}
        </button>

        <p class="login-link">
          Déjà inscrit ?
          <router-link to="/login">Connectez-vous</router-link>
        </p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const email = ref('');
const password = ref('');
const fullName = ref('');
const phone = ref('');
const isLoading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const router = useRouter();

const handleRegister = async () => {
  isLoading.value = true;
  errorMessage.value = '';
  successMessage.value = '';
  try {
    await axios.post('http://localhost:3000/auth/register', {
      email: email.value,
      password: password.value,
      full_name: fullName.value || null,
      phone: phone.value || null,
    });
    successMessage.value = "Compte créé avec succès !";
    setTimeout(() => router.push('/login'), 1500);
  } catch (error) {
    if (error.response) {
      errorMessage.value = error.response.data.error || 'Erreur serveur.';
    } else if (error.request) {
      errorMessage.value = "Le serveur ne répond pas.";
    } else {
      errorMessage.value = "Erreur de configuration.";
    }
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
/* ─── PAGE / FOND ─── */
.register-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
  position: relative;
  background-color: #0f172a;
}

.register-page::after {
  content: '';
  position: absolute;
  inset: 0;
  background: url('/lorawan2.png') center / cover no-repeat;
  image-rendering: crisp-edges;
  image-rendering: -webkit-optimize-contrast;
  z-index: 0;
}

.register-page::before {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(10, 18, 35, 0.20);
  z-index: 1;
}

/* ─── CARD ─── */
.register-card {
  position: relative;
  z-index: 2;
  background: rgba(30, 41, 59, 0.88);
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  padding: 28px 40px 36px;
  border-radius: 18px;
  width: 100%;
  max-width: 500px;
  border: 1px solid rgba(56, 189, 248, 0.2);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
}

/* ─── TOP BAR ─── */
.card-top {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
}

.btn-back {
  background: transparent;
  border: 1px solid #334155;
  color: #94a3b8;
  padding: 6px 14px;
  border-radius: 8px;
  font-size: 0.82rem;
  cursor: pointer;
  transition: 0.2s;
}
.btn-back:hover {
  border-color: #38bdf8;
  color: #38bdf8;
}

/* ─── BRAND ─── */
.brand-header {
  margin-bottom: 20px;
}

.brand-title {
  font-size: 1.5rem;
  font-weight: 900;
  color: #38bdf8;
  margin-bottom: 4px;
}

.brand-sub {
  font-size: 0.82rem;
  color: #38bdf8;
  opacity: 0.8;
}

.divider {
  height: 1px;
  background: #334155;
  margin-bottom: 26px;
}

/* ─── HEADER ─── */
.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.title {
  color: white;
  font-size: 1.6rem;
  font-weight: 800;
  margin: 0;
}

.badge {
  background: #10b981;
  color: white;
  padding: 4px 9px;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 700;
}

.subtitle {
  color: #94a3b8;
  margin-bottom: 26px;
  font-size: 0.92rem;
}

/* ─── FORM ─── */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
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
  letter-spacing: 0.06em;
}

input {
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid #334155;
  padding: 13px 15px;
  border-radius: 9px;
  color: white;
  outline: none;
  width: 100%;
  font-size: 0.98rem;
  transition: border-color 0.2s;
  box-sizing: border-box;
}
input:focus { border-color: #38bdf8; }
input::placeholder { color: #475569; }

/* ─── BOUTON PRINCIPAL ─── */
.btn-login {
  background: #38bdf8;
  color: #0f172a;
  border: none;
  padding: 15px;
  border-radius: 9px;
  font-weight: 800;
  cursor: pointer;
  width: 100%;
  font-size: 0.98rem;
  letter-spacing: 0.04em;
  transition: background 0.2s, transform 0.15s;
}
.btn-login:hover:not(:disabled) {
  background: #7dd3fc;
  transform: translateY(-2px);
}
.btn-login:disabled {
  background: #334155;
  color: #64748b;
  cursor: not-allowed;
}

/* ─── MESSAGES ─── */
.error-msg {
  color: #f87171;
  background: rgba(248, 113, 113, 0.1);
  border: 1px solid rgba(248, 113, 113, 0.25);
  padding: 11px 15px;
  border-radius: 8px;
  font-size: 0.87rem;
}

.success-msg {
  color: #34d399;
  background: rgba(52, 211, 153, 0.1);
  border: 1px solid rgba(52, 211, 153, 0.25);
  padding: 11px 15px;
  border-radius: 8px;
  font-size: 0.87rem;
}

/* ─── LIEN ─── */
.login-link {
  text-align: center;
  font-size: 0.9rem;
  color: #64748b;
  margin: 0;
}
.login-link a {
  color: #38bdf8;
  text-decoration: none;
  font-weight: 700;
}

/* ─── TRANSITIONS ─── */
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>