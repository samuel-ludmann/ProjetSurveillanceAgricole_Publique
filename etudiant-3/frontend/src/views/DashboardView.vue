<template>
  <div class="dashboard">

    <!-- BANNIÈRE ALERTE CRITIQUE -->
    <Transition name="slide">
      <div v-if="criticalSensors.length > 0 && !isAcquitted" class="alert-banner">
        <div class="alert-left">
          <span class="alert-icon">🔥</span>
          <div>
            <div class="alert-title">⚠️ ALERTE INCENDIE — INTERVENTION IMMÉDIATE REQUISE</div>
            <div class="alert-desc">
              {{ criticalSensors.length }} capteur{{ criticalSensors.length > 1 ? 's ont' : ' a' }} dépassé le seuil critique de température. Risque d'incendie de fourrage imminent.
            </div>
          </div>
        </div>
        <button @click="isAcquitted = true" class="btn-acquit">ACQUITTER</button>
      </div>
    </Transition>

    <!-- HEADER -->
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">Tableau de bord</h1>
        <div class="farm-block">
          <span class="farm-label">Exploitation</span>
          <span class="farm-name">{{ farmName }}</span>
          <span v-if="farmRegion" class="farm-region">{{ farmRegion }}</span>
        </div>
        <div class="farm-meta">
          <span v-if="ownerName">👤 {{ ownerName }}</span>
          <span v-if="ownerPhone">📞 {{ ownerPhone }}</span>
          <span v-if="farmAddress">📍 {{ farmAddress }}</span>
        </div>
      </div>
      <div class="status-pill" :class="isOnline ? 'online' : 'offline'">
        <span class="dot"></span>
        {{ isOnline ? 'EN LIGNE' : 'HORS LIGNE' }}
      </div>
    </div>

    <!-- COMPTEURS RÉSUMÉ -->
    <div class="summary-grid">
      <div class="summary-card danger-card">
        <div class="summary-icon">⚠️</div>
        <div>
          <div class="summary-value text-danger">{{ criticalSensors.length }}</div>
          <div class="summary-label">Alertes critiques</div>
        </div>
      </div>
      <div class="summary-card warning-card">
        <div class="summary-icon">⚡</div>
        <div>
          <div class="summary-value text-warning">{{ warningSensors.length }}</div>
          <div class="summary-label">Avertissements</div>
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-icon">🌡️</div>
        <div>
          <div class="summary-value text-blue">{{ avgTemp }}°C</div>
          <div class="summary-label">Temp. moyenne</div>
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-icon">💧</div>
        <div>
          <div class="summary-value text-blue">{{ avgHum }}%</div>
          <div class="summary-label">Humid. moyenne</div>
        </div>
      </div>
    </div>

    <!-- LISTE DES CAPTEURS -->
    <div class="section-title">
      Capteurs de l'exploitation ({{ sensors.length }})
    </div>

    <div v-if="sensors.length === 0" class="empty-state">
      Aucun capteur enregistré pour cette ferme.
    </div>

    <div class="sensors-grid">
      <div
        v-for="sensor in sensors"
        :key="sensor.id"
        class="sensor-card"
        :class="getSensorStatus(sensor).class"
      >
        <div class="sensor-top">
          <div>
            <div class="sensor-name">{{ sensor.description || sensor.ttn_dev_eui }}</div>
            <div class="sensor-loc">📍 {{ sensor.description || 'Emplacement non renseigné' }}</div>
          </div>
          <span class="badge" :class="getSensorStatus(sensor).badgeClass">
            {{ getSensorStatus(sensor).label }}
          </span>
        </div>

        <div class="sensor-measures">
          <div class="measure-block">
            <div class="measure-label">🌡️ Température</div>
            <div class="measure-value" :class="getSensorStatus(sensor).tempClass">
              {{ sensor.lastTemp !== null ? sensor.lastTemp + '°C' : '—' }}
            </div>
            <div v-if="getSensorStatus(sensor).label !== 'NORMAL'" class="measure-alert">
              ⚠️ SEUIL CRITIQUE DÉPASSÉ
            </div>
          </div>
          <div class="measure-block">
            <div class="measure-label">💧 Humidité</div>
            <div class="measure-value text-blue">
              {{ sensor.lastHum !== null ? sensor.lastHum + '%' : '—' }}
            </div>
          </div>
        </div>

        <div class="sensor-footer">
          <span class="sensor-status-dot">
            {{ sensor.isOnline ? '📶 Connecté' : '❌ Hors ligne' }}
          </span>
          <span class="sensor-time">{{ sensor.lastUpdate || '—' }}</span>
        </div>

        <button
          v-if="getSensorStatus(sensor).label !== 'NORMAL' && !sensor.acquitted"
          @click="sensor.acquitted = true"
          class="btn-acquit-sensor"
        >
          ✅ Acquitter l'alerte
        </button>
      </div>
    </div>

    <!-- LÉGENDE -->
    <div class="legend-card">
      <div class="legend-title">Seuils de température</div>
      <div class="legend-items">
        <div class="legend-item">
          <span class="legend-dot dot-ok"></span>
          <div>
            <div class="legend-label text-ok">Normal (&lt;seuil × 0.9)</div>
            <div class="legend-desc">Conditions optimales</div>
          </div>
        </div>
        <div class="legend-item">
          <span class="legend-dot dot-warning"></span>
          <div>
            <div class="legend-label text-warning">Attention (90–100% du seuil)</div>
            <div class="legend-desc">Surveillance accrue requise</div>
          </div>
        </div>
        <div class="legend-item">
          <span class="legend-dot dot-danger"></span>
          <div>
            <div class="legend-label text-danger">Danger (≥ seuil)</div>
            <div class="legend-desc">Risque incendie — Intervention requise</div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';

const sensors = ref([]);
const isOnline = ref(false);
const isAcquitted = ref(false);
const farmName = ref('');
const farmRegion = ref('');
const farmAddress = ref('');
const ownerName = ref('');
const ownerPhone = ref('');

const getSensorStatus = (sensor) => {
  const temp = sensor.lastTemp;
  const seuil = sensor.temperature_threshold || 60;
  if (temp === null) return { label: 'INCONNU', class: '', badgeClass: 'badge-unknown', tempClass: '' };
  if (temp >= seuil)       return { label: 'DANGER',    class: 'sensor-danger',  badgeClass: 'badge-danger',  tempClass: 'text-danger' };
  if (temp >= seuil * 0.9) return { label: 'ATTENTION', class: 'sensor-warning', badgeClass: 'badge-warning', tempClass: 'text-warning' };
  return                          { label: 'NORMAL',    class: 'sensor-ok',      badgeClass: 'badge-ok',      tempClass: 'text-ok' };
};

const criticalSensors = computed(() => sensors.value.filter(s => getSensorStatus(s).label === 'DANGER'));
const warningSensors  = computed(() => sensors.value.filter(s => getSensorStatus(s).label === 'ATTENTION'));

const avgTemp = computed(() => {
  const vals = sensors.value.filter(s => s.lastTemp !== null).map(s => s.lastTemp);
  if (!vals.length) return '—';
  return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
});

const avgHum = computed(() => {
  const vals = sensors.value.filter(s => s.lastHum !== null).map(s => s.lastHum);
  if (!vals.length) return '—';
  return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
});

const fetchData = async () => {
  try {
    const token = localStorage.getItem('userToken');
    if (!token) return;

    // Bloquer l'exécution si l'utilisateur est admin
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.isAdmin === true) return;
    } catch {}

    const headers = { Authorization: `Bearer ${token}` };

    // Récupérer ferme + capteurs + profil en parallèle
    const [sensorsRes, farmsRes, profileRes] = await Promise.all([
      axios.get('http://localhost:3000/sensors', { headers }),
      axios.get('http://localhost:3000/farms',   { headers }),
      axios.get('http://localhost:3000/users/me', { headers }).catch(() => null),
    ]);

    // Info ferme pour le sous-titre
    if (farmsRes.data && farmsRes.data.length > 0) {
      const farm = farmsRes.data[0];
      farmName.value    = farm.name;
      farmRegion.value  = farm.region || '';
      farmAddress.value = farm.address || '';
    }

    // Info propriétaire
    if (profileRes?.data) {
      ownerName.value  = profileRes.data.full_name || '';
      ownerPhone.value = profileRes.data.phone || '';
    }

    const rawSensors = sensorsRes.data;

    if (!rawSensors || rawSensors.length === 0) {
      sensors.value = [];
      isOnline.value = false;
      return;
    }

    // Utiliser last_measure déjà fourni par /sensors — aucun appel /measures/:id nécessaire
    const enriched = rawSensors.map(s => {
      const lm = s.last_measure;
      if (lm && lm.temperature !== null && lm.temperature !== undefined) {
        return {
          ...s,
          lastTemp:   parseFloat(lm.temperature),
          lastHum:    lm.humidity !== null ? parseFloat(lm.humidity) : null,
          lastUpdate: new Date(lm.date).toLocaleString('fr-FR'),
          isOnline:   true,
          acquitted:  false,
        };
      }
      return { ...s, lastTemp: null, lastHum: null, lastUpdate: null, isOnline: false, acquitted: false };
    });

    sensors.value = enriched;
    isOnline.value = enriched.some(s => s.isOnline);

    if (criticalSensors.value.length === 0) isAcquitted.value = false;

  } catch (error) {
    console.error('Erreur Dashboard:', error);
    isOnline.value = false;
  }
};

onMounted(() => {
  fetchData();
  setInterval(fetchData, 5000);
});
</script>

<style scoped>
.dashboard {
  padding: 0 4px;
  color: #e2e8f0;
  animation: fadeIn 0.4s ease;
}

.alert-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #450a0a;
  border: 1px solid #ef4444;
  border-radius: 12px;
  padding: 16px 24px;
  margin-bottom: 24px;
  animation: pulse 2s infinite;
}
.alert-left { display: flex; align-items: center; gap: 16px; }
.alert-icon { font-size: 2rem; }
.alert-title { font-weight: 800; font-size: 1rem; color: #fca5a5; }
.alert-desc { font-size: 0.85rem; color: #f87171; margin-top: 4px; }
.btn-acquit {
  background: #fca5a5; color: #7f1d1d; border: none;
  padding: 8px 18px; border-radius: 8px; font-weight: 800;
  cursor: pointer; font-size: 0.8rem; white-space: nowrap;
}
.btn-acquit:hover { background: white; }

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}
.header-left { display: flex; flex-direction: column; gap: 6px; }
.page-title { font-size: 1.8rem; font-weight: 800; color: #38bdf8; margin: 0; }
.farm-block { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.farm-label {
  font-size: 0.72rem; font-weight: 800; text-transform: uppercase;
  letter-spacing: 0.08em; color: #64748b; background: #1e293b;
  border: 1px solid #334155; border-radius: 4px; padding: 2px 8px;
}
.farm-name { font-size: 1.3rem; font-weight: 900; color: #e2e8f0; }
.farm-region {
  font-size: 0.8rem; color: #38bdf8; background: rgba(56,189,248,0.1);
  border: 1px solid rgba(56,189,248,0.3); border-radius: 999px; padding: 2px 10px;
}
.farm-meta {
  display: flex; gap: 20px; flex-wrap: wrap;
  font-size: 0.82rem; color: #64748b;
}
.status-pill {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 16px; border-radius: 999px;
  font-size: 0.75rem; font-weight: 700; letter-spacing: 0.05em;
}
.online  { background: #052e16; color: #34d399; border: 1px solid #166534; }
.offline { background: #1c1c1c; color: #64748b; border: 1px solid #334155; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; animation: blink 1.5s infinite; }

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 16px;
  margin-bottom: 32px;
}
.summary-card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}
.danger-card  { border-color: #ef444440; }
.warning-card { border-color: #f9731640; }
.summary-icon { font-size: 1.8rem; }
.summary-value { font-size: 2rem; font-weight: 900; line-height: 1; }
.summary-label { font-size: 0.78rem; color: #64748b; margin-top: 4px; }

.section-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #94a3b8;
  margin-bottom: 16px;
  padding-bottom: 10px;
  border-bottom: 1px solid #1e3a5f;
}

.sensors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}
.sensor-card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 16px;
  padding: 24px;
  transition: all 0.3s;
}
.sensor-card:hover { transform: translateY(-3px); }
.sensor-danger  { border-color: #ef4444; background: #1a0a0a; }
.sensor-warning { border-color: #f97316; background: #1a0f08; }
.sensor-ok      { border-color: #22c55e40; }

.sensor-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}
.sensor-name { font-weight: 700; font-size: 1rem; color: #e2e8f0; }
.sensor-loc  { font-size: 0.78rem; color: #64748b; margin-top: 4px; }

.badge {
  padding: 4px 12px; border-radius: 999px;
  font-size: 0.7rem; font-weight: 800; letter-spacing: 0.05em; white-space: nowrap;
}
.badge-ok      { background: #052e16; color: #34d399; }
.badge-danger  { background: #450a0a; color: #fca5a5; }
.badge-warning { background: #431407; color: #fb923c; }
.badge-unknown { background: #1e293b; color: #64748b; }

.sensor-measures {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
}
.measure-block {
  background: #0f172a;
  border-radius: 10px;
  padding: 12px;
}
.measure-label { font-size: 0.72rem; color: #64748b; margin-bottom: 6px; }
.measure-value { font-size: 1.6rem; font-weight: 900; line-height: 1; }
.measure-alert { font-size: 0.65rem; color: #ef4444; margin-top: 6px; font-weight: 700; }

.sensor-footer {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: #475569;
  margin-bottom: 12px;
}
.btn-acquit-sensor {
  width: 100%;
  background: #1d4ed8;
  color: white;
  border: none;
  padding: 10px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
  transition: 0.2s;
}
.btn-acquit-sensor:hover { background: #2563eb; }

.legend-card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 16px;
  padding: 24px;
}
.legend-title { font-weight: 700; color: #94a3b8; margin-bottom: 16px; }
.legend-items { display: flex; gap: 40px; flex-wrap: wrap; }
.legend-item  { display: flex; align-items: flex-start; gap: 12px; }
.legend-dot   { width: 14px; height: 14px; border-radius: 4px; margin-top: 2px; flex-shrink: 0; }
.dot-ok      { background: #22c55e; }
.dot-warning { background: #f97316; }
.dot-danger  { background: #ef4444; }
.legend-label { font-size: 0.85rem; font-weight: 700; }
.legend-desc  { font-size: 0.75rem; color: #64748b; margin-top: 2px; }

.empty-state { color: #64748b; text-align: center; padding: 40px; }

.text-ok      { color: #34d399; }
.text-danger  { color: #ef4444; }
.text-warning { color: #fb923c; }
.text-blue    { color: #38bdf8; }

@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes pulse {
  0%   { box-shadow: 0 0 0 0 rgba(239,68,68,0.4); }
  70%  { box-shadow: 0 0 0 10px rgba(239,68,68,0); }
  100% { box-shadow: 0 0 0 0 rgba(239,68,68,0); }
}
@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
.slide-enter-active, .slide-leave-active { transition: all 0.4s ease; }
.slide-enter-from, .slide-leave-to { opacity: 0; transform: translateY(-20px); }
</style>