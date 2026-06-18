<template>
  <div class="page">

    <!-- HEADER -->
    <div class="page-header">
      <div>
        <h1 class="page-title">📋 Historique des mesures</h1>
        <p class="page-sub">Capteur #{{ $route.params.id }}</p>
      </div>

      <div style="display: flex; gap: 12px;">
        <!-- BOUTON RETOUR -->
        <router-link to="/dashboard" class="btn-retour">
          ← Tableau de bord
        </router-link>

        <button @click="fetchMeasures" class="btn-refresh" :disabled="loading">
          {{ loading ? '⏳ Chargement...' : '🔄 Rafraîchir' }}
        </button>
      </div>
    </div>

    <!-- CHARGEMENT -->
    <div v-if="loading" class="loading-box">
      <div class="spinner"></div>
      <span>Récupération des données sécurisées...</span>
    </div>

    <!-- ERREUR -->
    <div v-else-if="error" class="error-box">
      ❌ {{ error }}
    </div>

    <!-- LISTE DES MESURES -->
    <div v-else-if="measures.length > 0" class="mesures-list">

      <!-- STATS RAPIDES -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Total mesures</div>
          <div class="stat-value">{{ measures.length }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Temp. max</div>
          <div class="stat-value text-danger">{{ tempMax }}°C</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Temp. min</div>
          <div class="stat-value text-ok">{{ tempMin }}°C</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Alertes critiques</div>
          <div class="stat-value text-danger">{{ alertCount }}</div>
        </div>
      </div>

      <!-- CARTES MESURES -->
      <div
        v-for="m in [...measures].reverse()"
        :key="m.id"
        class="mesure-card"
        :class="{ critique: m.temperature > 60 }"
      >
        <div class="mesure-left">
          <div class="mesure-date">🕐 {{ formatDate(m.date) }}</div>
          <div class="mesure-valeurs">
            <span class="val temp" :class="{ hot: m.temperature > 60 }">
              🌡️ {{ m.temperature }}°C
            </span>
            <span class="val hum">
              💧 {{ m.humidity }}%
            </span>
          </div>
        </div>
        <div class="mesure-right">
          <span v-if="m.temperature > 60" class="badge-critique">⚠️ CRITIQUE</span>
          <span v-else class="badge-normal">✅ NORMAL</span>
        </div>
      </div>

    </div>

    <!-- AUCUNE MESURE -->
    <div v-else class="empty-box">
      <div style="font-size: 3rem; margin-bottom: 16px;">📭</div>
      <div>Aucune mesure trouvée pour ce capteur.</div>
      <p style="margin-top: 12px; font-size: 0.9rem; color: #64748b;">
        Vérifiez que votre capteur envoie bien des données via LoRaWAN.
      </p>
    </div>

  </div>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      measures: [],
      loading: true,
      error: null
    }
  },
  computed: {
    tempMax() {
      if (!this.measures.length) return 0;
      return Math.max(...this.measures.map(m => m.temperature));
    },
    tempMin() {
      if (!this.measures.length) return 0;
      return Math.min(...this.measures.map(m => m.temperature));
    },
    alertCount() {
      return this.measures.filter(m => m.temperature > 60).length;
    }
  },
  mounted() {
    this.fetchMeasures();
  },
  methods: {
    async fetchMeasures() {
      this.loading = true;
      this.error = null;
      
      try {
        const token = localStorage.getItem('userToken');
        const sensorId = this.$route.params.id;

        const res = await axios.get(`http://localhost:3000/measures/${sensorId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.measures = res.data || [];
      } catch (e) {
        console.error('Erreur API mesures:', e);
        this.error = e.response?.data?.error || "Impossible de charger les mesures. Vérifiez votre connexion.";
        
        if (e.response?.status === 401) {
          alert("Session expirée, reconnectez-vous.");
        }
      } finally {
        this.loading = false;
      }
    },

    formatDate(dateStr) {
      if (!dateStr) return '—';
      return new Date(dateStr).toLocaleString('fr-FR', {
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric',
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit'
      });
    }
  }
}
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
.page-title {
  font-size: 1.6rem;
  font-weight: 800;
  color: #38bdf8;
  margin: 0 0 6px 0;
}
.page-sub { color: #64748b; font-size: 0.85rem; margin: 0; }

/* BOUTONS */
.btn-retour, .btn-refresh {
  background: #1e293b;
  border: 1px solid #334155;
  color: #94a3b8;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.85rem;
  text-decoration: none;
  transition: 0.2s;
  cursor: pointer;
}
.btn-retour:hover { border-color: #94a3b8; background: #0f172a; }
.btn-refresh:hover:not(:disabled) { border-color: #38bdf8; background: #0f172a; color: #38bdf8; }
.btn-refresh:disabled { opacity: 0.5; cursor: not-allowed; }

/* LOADING */
.loading-box {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 40px;
  justify-content: center;
  color: #64748b;
}
.spinner {
  width: 24px; height: 24px;
  border: 3px solid #334155;
  border-top-color: #38bdf8;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

/* ERREUR */
.error-box {
  text-align: center;
  padding: 40px;
  color: #f87171;
  background: #1e293b;
  border: 1px solid #ef4444;
  border-radius: 16px;
  font-size: 1.1rem;
}

/* STATS */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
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

/* MESURES */
.mesures-list { display: flex; flex-direction: column; gap: 10px; }

.mesure-card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 18px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: 0.2s;
}
.mesure-card:hover { border-color: #38bdf8; transform: translateX(4px); }
.mesure-card.critique { border-color: #ef4444; background: #1a0a0a; }

.mesure-date { font-size: 0.78rem; color: #64748b; margin-bottom: 8px; }
.mesure-valeurs { display: flex; gap: 24px; }

.val {
  font-size: 1.1rem;
  font-weight: 700;
  color: #e2e8f0;
}
.val.temp { color: #38bdf8; }
.val.temp.hot { color: #ef4444; }
.val.hum { color: #7dd3fc; }

.badge-critique {
  background: #450a0a;
  color: #fca5a5;
  border: 1px solid #ef4444;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 800;
}
.badge-normal {
  background: #052e16;
  color: #34d399;
  border: 1px solid #166534;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 800;
}

/* EMPTY */
.empty-box {
  text-align: center;
  padding: 60px;
  color: #64748b;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 16px;
}

@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes spin { to { transform: rotate(360deg); } }
</style>