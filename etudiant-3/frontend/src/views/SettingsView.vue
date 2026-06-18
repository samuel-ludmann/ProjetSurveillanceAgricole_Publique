<template>
  <div class="page">

    <!-- HEADER -->
    <div class="page-header">
      <div>
        <h1 class="page-title">📡 Mes Capteurs</h1>
        <p class="page-sub">Liste de vos sondes LoRaWAN enregistrées</p>
      </div>
      <router-link to="/add-sensor" class="btn-add">＋ Ajouter un capteur</router-link>
    </div>

    <!-- CHARGEMENT -->
    <div v-if="loading" class="loading-box">
      <div class="spinner"></div>
      <span>Récupération des capteurs...</span>
    </div>

    <!-- LISTE -->
    <div v-else-if="sensors.length > 0" class="sensors-list">

      <!-- STATS -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Total capteurs</div>
          <div class="stat-value">{{ sensors.length }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Capteurs en alerte</div>
          <div class="stat-value text-danger">{{ alertCount }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Capteurs normaux</div>
          <div class="stat-value text-ok">{{ sensors.length - alertCount }}</div>
        </div>
      </div>

      <!-- CARTES CAPTEURS -->
      <div
        v-for="sensor in sensors"
        :key="sensor.id"
        class="sensor-card"
        :class="{ danger: sensor.last_measure && sensor.last_measure.temperature > sensor.temperature_threshold }"
      >
        <div class="sensor-left">
          <div class="sensor-icon">📡</div>
          <div>
            <div class="sensor-name">{{ sensor.description || 'Sans nom' }}</div>
            <div class="sensor-eui">EUI : {{ sensor.ttn_dev_eui }}</div>
            <div class="sensor-seuils">
              🌡️ Seuil temp : {{ sensor.temperature_threshold }}°C &nbsp;·&nbsp;
              💧 Seuil hum : {{ sensor.humidity_threshold }}%
            </div>
          </div>
        </div>

        <div class="sensor-right">
          <!-- DERNIÈRE MESURE -->
          <div v-if="sensor.last_measure" class="last-measure">
            <div class="lm-val" :class="{ hot: sensor.last_measure.temperature > sensor.temperature_threshold }">
              🌡️ {{ sensor.last_measure.temperature }}°C
            </div>
            <div class="lm-val">💧 {{ sensor.last_measure.humidity }}%</div>
            <div class="lm-date">{{ formatDate(sensor.last_measure.date) }}</div>
          </div>
          <div v-else class="no-measure">Aucune mesure</div>

          <!-- BADGE -->
          <span
            v-if="sensor.last_measure && sensor.last_measure.temperature > sensor.temperature_threshold"
            class="badge-critique">⚠️ CRITIQUE</span>
          <span v-else class="badge-normal">✅ NORMAL</span>

          <!-- BOUTONS -->
          <div class="sensor-actions">
            <router-link :to="'/measures/' + sensor.id" class="btn-see">
              📋 Historique
            </router-link>
            <!-- ✅ CORRECTION : on passe l'ID du capteur dans l'URL -->
            <router-link :to="'/settings/' + sensor.id" class="btn-edit">
              ⚙️ Modifier
            </router-link>
            <button @click="deleteSensor(sensor.id)" class="btn-delete">
              🗑️ Supprimer
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- AUCUN CAPTEUR -->
    <div v-else class="empty-box">
      <div style="font-size: 3rem; margin-bottom: 16px;">📭</div>
      <div style="margin-bottom: 16px;">Aucun capteur enregistré.</div>
      <router-link to="/add-sensor" class="btn-add">＋ Ajouter mon premier capteur</router-link>
    </div>

    <!-- MODALE DE MODIFICATION -->
    <div v-if="editingSensor" class="modal-overlay" @click.self="closeEdit">
      <div class="modal">
        <h2 class="modal-title">⚙️ Modifier le capteur</h2>

        <div class="form-group">
          <label>Nom / Description</label>
          <input v-model="editForm.description" type="text" placeholder="Ex: Hangar Principal" />
        </div>

        <div class="form-group">
          <label>Seuil température (°C)</label>
          <input v-model.number="editForm.temperature_threshold" type="number" placeholder="Ex: 70" />
        </div>

        <div class="form-group">
          <label>Seuil humidité (%)</label>
          <input v-model.number="editForm.humidity_threshold" type="number" placeholder="Ex: 80" />
        </div>

        <div v-if="editError" class="edit-error">{{ editError }}</div>

        <div class="modal-actions">
          <button @click="closeEdit" class="btn-cancel">Annuler</button>
          <button @click="saveEdit" class="btn-save" :disabled="saving">
            {{ saving ? 'Enregistrement...' : '✅ Enregistrer' }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';

const route = useRoute();
const router = useRouter();

const sensors = ref([]);
const loading = ref(true);
const editingSensor = ref(null);
const editForm = ref({ description: '', temperature_threshold: 0, humidity_threshold: 0 });
const saving = ref(false);
const editError = ref('');

const alertCount = computed(() => {
  return sensors.value.filter(s =>
    s.last_measure && s.last_measure.temperature > s.temperature_threshold
  ).length;
});

const fetchSensors = async () => {
  loading.value = true;
  try {
    const token = localStorage.getItem('userToken');
    const res = await axios.get('http://localhost:3000/sensors', {
      headers: { Authorization: `Bearer ${token}` }
    });
    sensors.value = res.data;
  } catch (e) {
    console.error('Erreur:', e);
    if (e.response?.status === 401) alert("Session expirée, reconnectez-vous.");
  } finally {
    loading.value = false;
  }
};

// Ouvre la modale si un :id est présent dans l'URL
const openEditFromRoute = () => {
  const id = route.params.id;
  if (!id || sensors.value.length === 0) return;

  const sensor = sensors.value.find(s => String(s.id) === String(id));
  if (sensor) {
    editingSensor.value = sensor;
    editForm.value = {
      description: sensor.description || '',
      temperature_threshold: sensor.temperature_threshold,
      humidity_threshold: sensor.humidity_threshold,
    };
    editError.value = '';
  }
};

const closeEdit = () => {
  editingSensor.value = null;
  editError.value = '';
  router.push({ name: 'sensors' });
};

const saveEdit = async () => {
  saving.value = true;
  editError.value = '';
  try {
    const token = localStorage.getItem('userToken');
    await axios.put(
      `http://localhost:3000/sensors/${editingSensor.value.id}`,
      {
        description: editForm.value.description,
        temperature_threshold: editForm.value.temperature_threshold,
        humidity_threshold: editForm.value.humidity_threshold,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    // Mise à jour locale
    const idx = sensors.value.findIndex(s => s.id === editingSensor.value.id);
    if (idx !== -1) {
      sensors.value[idx] = { ...sensors.value[idx], ...editForm.value };
    }
    closeEdit();
  } catch (e) {
    editError.value = e.response?.data?.error || 'Erreur lors de la sauvegarde.';
  } finally {
    saving.value = false;
  }
};

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
};

const deleteSensor = async (id) => {
  if (!confirm('Supprimer ce capteur ? Cette action est irréversible.')) return;
  try {
    const token = localStorage.getItem('userToken');
    await axios.delete(`http://localhost:3000/sensors/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    sensors.value = sensors.value.filter(s => s.id !== id);
  } catch (e) {
    alert(e.response?.data?.error || 'Erreur lors de la suppression.');
  }
};

// On attend que les capteurs soient chargés avant d'ouvrir la modale
watch(sensors, () => {
  openEditFromRoute();
}, { once: true });

onMounted(fetchSensors);
</script>

<style scoped>
.page {
  padding: 0 4px;
  color: #e2e8f0;
  animation: fadeIn 0.4s ease;
}

/* HEADER */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 28px;
}
.page-title { font-size: 1.6rem; font-weight: 800; color: #38bdf8; margin: 0 0 6px 0; }
.page-sub { color: #64748b; font-size: 0.85rem; margin: 0; }

.btn-add {
  background: #38bdf8;
  color: #0f172a;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 800;
  font-size: 0.85rem;
  text-decoration: none;
  transition: 0.2s;
}
.btn-add:hover { background: #7dd3fc; }

/* LOADING */
.loading-box {
  display: flex; align-items: center; gap: 16px;
  padding: 40px; justify-content: center; color: #64748b;
}
.spinner {
  width: 24px; height: 24px;
  border: 3px solid #334155;
  border-top-color: #38bdf8;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

/* STATS */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
  margin-bottom: 24px;
}
.stat-card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 16px 20px;
}
.stat-label { font-size: 0.72rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; }
.stat-value { font-size: 1.6rem; font-weight: 800; color: #e2e8f0; }
.text-danger { color: #ef4444; }
.text-ok { color: #34d399; }

/* CAPTEURS */
.sensors-list { display: flex; flex-direction: column; gap: 12px; }

.sensor-card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 14px;
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  transition: 0.2s;
}
.sensor-card:hover { border-color: #38bdf8; transform: translateX(4px); }
.sensor-card.danger { border-color: #ef4444; background: #1a0a0a; }

.sensor-left { display: flex; align-items: center; gap: 16px; }
.sensor-icon {
  font-size: 1.8rem;
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 10px;
  line-height: 1;
}
.sensor-name { font-size: 1.05rem; font-weight: 700; color: #e2e8f0; margin-bottom: 4px; }
.sensor-eui { font-size: 0.78rem; color: #64748b; margin-bottom: 4px; font-family: monospace; }
.sensor-seuils { font-size: 0.78rem; color: #475569; }

.sensor-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  min-width: 180px;
}

.last-measure { text-align: right; }
.lm-val { font-size: 0.95rem; font-weight: 700; color: #38bdf8; }
.lm-val.hot { color: #ef4444; }
.lm-date { font-size: 0.72rem; color: #64748b; margin-top: 2px; }
.no-measure { font-size: 0.8rem; color: #475569; font-style: italic; }

.badge-critique {
  background: #450a0a; color: #fca5a5;
  border: 1px solid #ef4444;
  padding: 4px 12px; border-radius: 999px;
  font-size: 0.72rem; font-weight: 800;
}
.badge-normal {
  background: #052e16; color: #34d399;
  border: 1px solid #166534;
  padding: 4px 12px; border-radius: 999px;
  font-size: 0.72rem; font-weight: 800;
}

.sensor-actions { display: flex; gap: 8px; margin-top: 4px; }

.btn-see, .btn-edit {
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 700;
  text-decoration: none;
  transition: 0.2s;
}
.btn-see {
  background: #0f172a;
  border: 1px solid #38bdf8;
  color: #38bdf8;
}
.btn-see:hover { background: #38bdf8; color: #0f172a; }
.btn-edit {
  background: #0f172a;
  border: 1px solid #475569;
  color: #94a3b8;
}
.btn-edit:hover { border-color: #94a3b8; color: white; }
.btn-delete {
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 700;
  background: #0f172a;
  border: 1px solid #ef4444;
  color: #ef4444;
  cursor: pointer;
  transition: 0.2s;
}
.btn-delete:hover { background: #ef4444; color: white; }

/* EMPTY */
.empty-box {
  text-align: center; padding: 60px; color: #64748b;
  background: #1e293b; border: 1px solid #334155; border-radius: 16px;
}

/* MODALE */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  animation: fadeIn 0.2s ease;
}

.modal {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 16px;
  padding: 32px;
  width: 100%;
  max-width: 440px;
  box-shadow: 0 25px 60px rgba(0,0,0,0.5);
  animation: slideUp 0.25s ease;
}

.modal-title {
  font-size: 1.2rem;
  font-weight: 800;
  color: #38bdf8;
  margin: 0 0 24px 0;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
}

.form-group label {
  font-size: 0.78rem;
  color: #94a3b8;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.form-group input {
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 10px 14px;
  color: #e2e8f0;
  font-size: 0.9rem;
  outline: none;
  transition: 0.2s;
}
.form-group input:focus {
  border-color: #38bdf8;
  box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.15);
}

.edit-error {
  color: #f87171;
  font-size: 0.82rem;
  margin-bottom: 12px;
  background: #450a0a;
  border: 1px solid #ef4444;
  border-radius: 6px;
  padding: 8px 12px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 24px;
}

.btn-cancel {
  padding: 9px 20px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 700;
  background: transparent;
  border: 1px solid #475569;
  color: #94a3b8;
  cursor: pointer;
  transition: 0.2s;
}
.btn-cancel:hover { border-color: #94a3b8; color: #e2e8f0; }

.btn-save {
  padding: 9px 20px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 700;
  background: #38bdf8;
  border: none;
  color: #0f172a;
  cursor: pointer;
  transition: 0.2s;
}
.btn-save:hover:not(:disabled) { background: #7dd3fc; }
.btn-save:disabled { opacity: 0.5; cursor: not-allowed; }

@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
@keyframes spin { to { transform: rotate(360deg); } }
</style>