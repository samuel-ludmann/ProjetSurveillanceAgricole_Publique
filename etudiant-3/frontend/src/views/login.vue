<template>
  <div class="login-page">
    <div class="background-image">
      <img src="/lorawan.png" alt="Schéma LoRaWAN" class="bg-img" />
      <div class="overlay"></div>
    </div>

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

      <div class="cta-buttons">
        <button @click="showContactModal = true" class="btn-cta-primary">
          Protéger mon exploitation →
        </button>
        <button @click="scrollToForm" class="btn-cta-secondary">
          En savoir plus
        </button>
      </div>
    </div>

    <!-- MODAL CONTACT -->
    <Transition name="modal">
      <div v-if="showContactModal" class="modal-overlay" @click.self="showContactModal = false">
        <div class="modal-box">
          <div class="modal-header">
            <div>
              <h2 class="modal-title">Contactez-nous</h2>
              <p class="modal-subtitle">Nous serons ravis de vous aider à protéger votre exploitation agricole.</p>
            </div>
            <button class="modal-close" @click="showContactModal = false">×</button>
          </div>

          <div class="modal-form">
            <div class="modal-input-group">
              <label class="modal-label">Nom</label>
              <input v-model="contact.nom" type="text" placeholder="Votre nom" class="modal-input" />
            </div>
            <div class="modal-input-group">
              <label class="modal-label">Email</label>
              <input v-model="contact.email" type="email" placeholder="Votre email" class="modal-input" />
            </div>
            <div class="modal-input-group">
              <label class="modal-label">Téléphone</label>
              <input v-model="contact.telephone" type="tel" placeholder="Votre téléphone" class="modal-input" />
            </div>
            <div class="modal-input-group">
              <label class="modal-label">Message</label>
              <textarea v-model="contact.message" placeholder="Votre message" class="modal-input modal-textarea"></textarea>
            </div>

            <Transition name="fade">
              <div v-if="contactError" class="contact-error">❌ {{ contactError }}</div>
            </Transition>

            <Transition name="fade">
              <div v-if="contactSuccess" class="contact-success">✅ Message envoyé ! Nous vous recontacterons bientôt.</div>
            </Transition>

            <button @click="sendContact" class="btn-send" :disabled="isSending">
              {{ isSending ? 'Envoi...' : 'Envoyer' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <div class="center-panel">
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
              <button
                type="button"
                class="toggle-password"
                @click="showPassword = !showPassword"
              >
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
            Pas encore de compte ? Contactez votre administrateur ou
          <a href="#" @click.prevent="showContactModal = true">demandez un accès</a>.
        </p>
        </form>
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

// ── Modal contact ──────────────────────────────────────────
const showContactModal = ref(false);
const isSending = ref(false);
const contactSuccess = ref(false);
const contactError = ref('');
const contact = ref({ nom: '', email: '', telephone: '', message: '' });

const sendContact = async () => {
  contactError.value = '';
  if (!contact.value.nom || !contact.value.email || !contact.value.message) {
    contactError.value = 'Veuillez remplir les champs Nom, Email et Message.';
    return;
  }
  isSending.value = true;
  try {
    await axios.post('http://localhost:3000/contact', contact.value);
    contactSuccess.value = true;
    contact.value = { nom: '', email: '', telephone: '', message: '' };
    setTimeout(() => {
      contactSuccess.value = false;
      showContactModal.value = false;
    }, 2500);
  } catch (err) {
    contactError.value = err.response?.data?.error || "Erreur lors de l'envoi. Réessayez.";
  } finally {
    isSending.value = false;
  }
};

// ── Connexion ──────────────────────────────────────────────
const scrollToForm = () => {
  document.querySelector('.center-panel').scrollIntoView({ behavior: 'smooth' });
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
    if (response.data.isAdmin) {
      router.push('/admin/users');
    } else {
      router.push('/dashboard');
    }
  } catch (error) {
    errorMessage.value = error.response?.data?.error || 'Identifiants invalides ou serveur hors ligne.';
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
/* ─── PAGE ─── */
.login-page {
  position: relative;
  height: 100vh;
  width: 100%;
  overflow: hidden;
  background: #0f172a;
}

.background-image {
  position: absolute;
  top: 0; left: 0;
  width: 100%; height: 100%;
  z-index: 0;
}

.bg-img {
  width: 100%; height: 100%;
  object-fit: contain;
  object-position: center;
  opacity: 0.9;
}

.overlay {
  position: absolute;
  top: 0; left: 0;
  width: 100%; height: 100%;
  background: linear-gradient(135deg, rgba(15,23,42,0.3) 0%, rgba(30,41,59,0.2) 100%);
}

/* ─── GAUCHE ─── */
.left-content-float {
  position: absolute;
  top: 40px; left: 60px;
  z-index: 3;
  max-width: 480px;
  max-height: calc(100vh - 80px);
  overflow: hidden;
  color: white;
}

.left-badge {
  display: inline-block;
  background: rgba(56,189,248,0.2);
  border: 1px solid #38bdf8;
  color: #38bdf8;
  padding: 8px 20px;
  border-radius: 999px;
  font-size: 0.95rem;
  font-weight: 700;
  margin-bottom: 18px;
  backdrop-filter: blur(10px);
}

.left-title {
  font-size: 2.5rem;
  font-weight: 900;
  color: white;
  line-height: 1.1;
  margin-bottom: 16px;
  text-shadow: 0 4px 20px rgba(0,0,0,0.5);
}

.left-desc {
  color: #e2e8f0;
  font-size: 1rem;
  margin-bottom: 20px;
}

.tech-tags { display: flex; gap: 10px; flex-wrap: wrap; }

.tag {
  background: rgba(56,189,248,0.15);
  border: 1px solid rgba(56,189,248,0.4);
  color: #7dd3fc;
  padding: 6px 16px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
  backdrop-filter: blur(10px);
}

.cta-buttons {
  display: flex;
  gap: 16px;
  margin-top: 28px;
  flex-wrap: wrap;
}

.btn-cta-primary {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
  border: none;
  padding: 16px 28px;
  border-radius: 12px;
  font-weight: 800;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 15px rgba(239,68,68,0.4);
}
.btn-cta-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(239,68,68,0.5);
}

.btn-cta-secondary {
  background: transparent;
  color: #ef4444;
  border: 2px solid #ef4444;
  padding: 16px 28px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-cta-secondary:hover { background: rgba(239,68,68,0.1); }

/* ─── MODAL ─── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.7);
  backdrop-filter: blur(4px);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-box {
  background: #1e293b;
  border: 1px solid rgba(56,189,248,0.3);
  border-radius: 20px;
  padding: 36px;
  width: 100%;
  max-width: 480px;
  box-shadow: 0 30px 60px rgba(0,0,0,0.6);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.modal-title {
  font-size: 1.6rem;
  font-weight: 800;
  color: white;
  margin: 0 0 6px 0;
}

.modal-subtitle {
  font-size: 0.85rem;
  color: #94a3b8;
  margin: 0;
}

.modal-close {
  background: rgba(255,255,255,0.1);
  border: none;
  color: #94a3b8;
  font-size: 1.4rem;
  width: 34px; height: 34px;
  border-radius: 8px;
  cursor: pointer;
  line-height: 1;
  transition: all 0.2s;
  flex-shrink: 0;
}
.modal-close:hover { background: rgba(255,255,255,0.2); color: white; }

.modal-form { display: flex; flex-direction: column; gap: 16px; }

.modal-input-group { display: flex; flex-direction: column; gap: 6px; }

.modal-label {
  font-size: 0.8rem;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.modal-input {
  background: rgba(255,255,255,0.07);
  border: 1px solid rgba(56,189,248,0.2);
  border-radius: 10px;
  padding: 14px 16px;
  color: white;
  font-size: 0.95rem;
  outline: none;
  width: 100%;
  box-sizing: border-box;
  transition: all 0.2s;
  font-family: inherit;
}
.modal-input:focus {
  border-color: #38bdf8;
  background: rgba(255,255,255,0.1);
  box-shadow: 0 0 0 3px rgba(56,189,248,0.15);
}
.modal-input::placeholder { color: #475569; }

.modal-textarea { resize: vertical; min-height: 100px; }

.btn-send {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
  border: none;
  padding: 14px;
  border-radius: 10px;
  font-weight: 800;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 15px rgba(239,68,68,0.3);
  margin-top: 4px;
}
.btn-send:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(239,68,68,0.4);
}
.btn-send:disabled { opacity: 0.5; cursor: not-allowed; }

.contact-success {
  background: rgba(16,185,129,0.15);
  border: 1px solid rgba(16,185,129,0.4);
  color: #34d399;
  padding: 12px 16px;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  text-align: center;
}

.contact-error {
  background: rgba(248,113,113,0.15);
  border: 1px solid rgba(248,113,113,0.3);
  color: #f87171;
  padding: 12px 16px;
  border-radius: 10px;
  font-size: 0.9rem;
}

/* ─── CONNEXION ─── */
.center-panel {
  position: absolute;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
  width: 100%;
  max-width: 450px;
  padding: 0 20px;
}

.login-card {
  width: 100%;
  background: rgba(15,23,42,0.95);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(56,189,248,0.3);
  border-radius: 24px;
  padding: 40px;
  box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.title { color: white; font-size: 2rem; font-weight: 800; }

.subtitle { color: #cbd5e1; font-size: 0.95rem; margin-bottom: 32px; }

.login-form { display: flex; flex-direction: column; gap: 24px; }

.input-group { display: flex; flex-direction: column; gap: 8px; }

.card-label {
  color: #38bdf8;
  font-size: 0.8rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.password-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

input {
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(56,189,248,0.3);
  border-radius: 12px;
  padding: 16px;
  color: white;
  outline: none;
  font-size: 1rem;
  width: 100%;
  transition: all 0.2s;
  box-sizing: border-box;
}
input:focus {
  border-color: #38bdf8;
  background: rgba(255,255,255,0.15);
  box-shadow: 0 0 0 3px rgba(56,189,248,0.2);
}
input::placeholder { color: #94a3b8; }

.toggle-password {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  padding: 4px 8px;
  border-radius: 6px;
  transition: all 0.2s;
  opacity: 0.7;
}
.toggle-password:hover { opacity: 1; background: rgba(56,189,248,0.2); }
.toggle-password:active { transform: scale(0.95); }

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
  box-shadow: 0 4px 15px rgba(56,189,248,0.4);
}
.btn-login:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(56,189,248,0.5);
}
.btn-login:disabled {
  background: #334155;
  color: #64748b;
  cursor: not-allowed;
  box-shadow: none;
}

.error-msg {
  color: #f87171;
  background: rgba(248,113,113,0.15);
  border: 1px solid rgba(248,113,113,0.3);
  padding: 14px;
  border-radius: 12px;
  font-size: 0.9rem;
}

.register-link {
  text-align: center;
  font-size: 0.9rem;
  color: #cbd5e1;
  margin-top: 8px;
}
.register-link a {
  color: #38bdf8;
  text-decoration: none;
  font-weight: 700;
}
.register-link a:hover { text-decoration: underline; }

.badge-success {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(16,185,129,0.3);
}

/* ─── TRANSITIONS ─── */
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.modal-enter-active, .modal-leave-active { transition: all 0.3s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; transform: scale(0.95); }

/* ─── RESPONSIVE ─── */
@media (max-width: 1200px) {
  .left-content-float { left: 40px; max-width: 400px; }
  .left-title { font-size: 2rem; }
}

@media (max-width: 968px) {
  .left-content-float { display: none; }
  .center-panel {
    position: relative;
    top: auto; left: auto;
    transform: none;
    width: 100%;
    max-width: 420px;
    margin: 0 auto;
    padding: 40px 20px;
  }
  .login-page {
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>