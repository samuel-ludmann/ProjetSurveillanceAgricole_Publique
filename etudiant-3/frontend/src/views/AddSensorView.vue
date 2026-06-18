<template>
  <div class="page">
    <div class="card">
      <div class="card-header">
        <div class="icon-wrap">📡</div>
        <div>
          <h1 class="title">Ajouter un Capteur</h1>
          <p class="subtitle">Enregistrer un nouveau capteur LoRa</p>
        </div>
        <span class="badge">LoRaWAN</span>
      </div>

      <form @submit.prevent="handleAddSensor" class="form">

        <div class="section-label">Ferme associée</div>
        <div class="input-group">
          <label class="card-label">🏡 Ferme</label>
          <select v-model="form.farm_id" required>
            <option value="" disabled>Sélectionner une ferme</option>
            <option v-for="farm in farms" :key="farm.id" :value="farm.id">
              {{ farm.name }} — {{ farm.region }}
            </option>
          </select>
          <span v-if="farmsError" class="hint error-hint">{{ farmsError }}</span>
        </div>

        <div class="section-label">Identification</div>
        <div class="grid-2">
          <div class="input-group">
            <label class="card-label">TTN Dev EUI</label>
            <input v-model="form.ttn_dev_eui" type="text" placeholder="Ex: 0004A30B001C0530" required>
          </div>
          <div class="input-group">
            <label class="card-label">Description</label>
            <input v-model="form.description" type="text" placeholder="Ex: Hangar Principal">
          </div>
        </div>

        <div class="section-label">Seuils d'alerte</div>
        <div class="grid-2">
          <div class="input-group">
            <label class="card-label">🌡️ Température (°C)</label>
            <input v-model="form.temperature_threshold" type="number" placeholder="Ex: 60" required>
            <span class="hint">Alerte déclenchée au-dessus de cette valeur</span>
          </div>
          <div class="input-group">
            <label class="card-label">💧 Humidité (%)</label>
            <input v-model="form.humidity_threshold" type="number" placeholder="Ex: 80" required>
            <span class="hint">Alerte déclenchée au-dessus de cette valeur</span>
          </div>
        </div>

        <Transition name="fade">
          <div v-if="successMessage" class="success-msg">✅ {{ successMessage }}</div>
          <div v-else-if="errorMessage" class="error-msg">❌ {{ errorMessage }}</div>
        </Transition>

        <button type="submit" class="btn" :disabled="isLoading">
          {{ isLoading ? 'ENREGISTREMENT...' : '＋ ENREGISTRER LE CAPTEUR' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const form = ref({
  farm_id: '',
  ttn_dev_eui: '',
  description: '',
  temperature_threshold: 0,
  humidity_threshold: 0
});

const farms = ref([]);
const farmsError = ref('');
const isLoading = ref(false);
const successMessage = ref('');
const errorMessage = ref('');

// Charger les fermes de l'utilisateur au montage
onMounted(async () => {
  try {
    const token = localStorage.getItem('userToken');
    const res = await axios.get('http://localhost:3000/farms', {
      headers: { Authorization: `Bearer ${token}` }
    });
    farms.value = res.data;
    if (farms.value.length === 0) {
      farmsError.value = 'Aucune ferme trouvée. Créez une ferme avant d\'ajouter un capteur.';
    }
  } catch (e) {
    farmsError.value = 'Impossible de charger les fermes.';
  }
});

const handleAddSensor = async () => {
  isLoading.value = true;
  successMessage.value = '';
  errorMessage.value = '';
  try {
    const token = localStorage.getItem('userToken');
    await axios.post('http://localhost:3000/sensors', form.value, {
      headers: { Authorization: `Bearer ${token}` }
    });
    successMessage.value = 'Capteur ajouté avec succès !';
    form.value = { farm_id: '', ttn_dev_eui: '', description: '', temperature_threshold: 0, humidity_threshold: 0 };
  } catch (error) {
    errorMessage.value = error.response?.data?.error || "Erreur lors de l'ajout.";
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
.page {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 80vh;
  padding: 40px 20px;
}

.card {
  width: 100%;
  max-width: 680px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 16px;
  padding: 36px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.3);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid #334155;
}

.icon-wrap {
  font-size: 2rem;
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 12px;
  line-height: 1;
}

.title {
  color: white;
  font-size: 1.5rem;
  font-weight: 800;
  margin: 0 0 4px 0;
}

.subtitle {
  color: #94a3b8;
  font-size: 0.85rem;
  margin: 0;
}

.badge {
  margin-left: auto;
  background: #0f172a;
  border: 1px solid #38bdf8;
  color: #38bdf8;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.section-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #475569;
  border-bottom: 1px solid #1e3a5f;
  padding-bottom: 8px;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-label {
  color: #38bdf8;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

input, select {
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 12px 14px;
  color: white;
  font-size: 0.95rem;
  outline: none;
  transition: border-color 0.2s;
}

input:focus, select:focus { border-color: #38bdf8; }
input::placeholder { color: #475569; }
select option { background: #1e293b; }

.hint {
  color: #475569;
  font-size: 0.75rem;
}

.error-hint {
  color: #f87171;
}

.btn {
  background: #38bdf8;
  color: #0f172a;
  border: none;
  padding: 14px;
  border-radius: 8px;
  font-weight: 800;
  font-size: 0.95rem;
  cursor: pointer;
  transition: 0.2s;
  letter-spacing: 0.05em;
}

.btn:hover:not(:disabled) { background: #7dd3fc; transform: translateY(-1px); }
.btn:disabled { background: #334155; color: #64748b; cursor: not-allowed; }

.success-msg {
  color: #34d399;
  background: rgba(52, 211, 153, 0.1);
  border: 1px solid rgba(52, 211, 153, 0.2);
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 0.9rem;
}

.error-msg {
  color: #f87171;
  background: rgba(248, 113, 113, 0.1);
  border: 1px solid rgba(248, 113, 113, 0.2);
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 0.9rem;
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>