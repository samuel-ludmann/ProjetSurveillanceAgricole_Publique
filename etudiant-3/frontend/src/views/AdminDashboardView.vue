<template>
  <div class="admin-dashboard">

    <!-- HEADER -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Administration</h1>
        <p class="page-sub">Gestion des fermes et des comptes agriculteurs</p>
      </div>
      <div class="header-actions">
        <button class="btn-create-user" @click="openCreateUserModal">
          + Nouvel agriculteur
        </button>
        <button class="btn-create" @click="openCreateModal">
          + Créer une ferme
        </button>
      </div>
    </div>

    <!-- STATS RÉSUMÉ -->
    <div class="summary-grid">
      <div class="summary-card">
        <div class="summary-icon">🏡</div>
        <div>
          <div class="summary-value text-blue">{{ farms.length }}</div>
          <div class="summary-label">Fermes enregistrées</div>
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-icon">👤</div>
        <div>
          <div class="summary-value text-green">{{ totalUsers }}</div>
          <div class="summary-label">Agriculteurs</div>
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-icon">📶</div>
        <div>
          <div class="summary-value text-blue">{{ totalSensors }}</div>
          <div class="summary-label">Capteurs au total</div>
        </div>
      </div>
    </div>

    <!-- LISTE DES FERMES -->
    <div class="section-title">
      Fermes ({{ farms.length }})
    </div>

    <div v-if="loading" class="empty-state">Chargement...</div>
    <div v-else-if="farms.length === 0" class="empty-state">
      Aucune ferme enregistrée. Créez-en une pour commencer.
    </div>

    <div class="farms-list">
      <div v-for="farm in farms" :key="farm.id" class="farm-card">
        <div class="farm-header">
          <div class="farm-title-block">
            <span class="farm-icon">🏡</span>
            <div>
              <div class="farm-name">{{ farm.name }}</div>
              <div class="farm-region">📍 {{ farm.region || farm.location || 'Région non renseignée' }}</div>
            </div>
          </div>
          <div class="farm-actions">
            <button class="btn-edit" @click="openEditModal(farm)" title="Modifier">
              ✏️ Modifier
            </button>
            <button class="btn-delete" @click="confirmDelete(farm)" title="Supprimer">
              🗑️
            </button>
          </div>
        </div>

        <div class="farm-details">
          <div class="farm-detail-item">
            <span class="detail-icon">👤</span>
            <span class="detail-label">Propriétaire :</span>
            <span class="detail-value">{{ farm.owner_name || '—' }}</span>
          </div>
          <div class="farm-detail-item">
            <span class="detail-icon">📞</span>
            <span class="detail-label">Téléphone :</span>
            <span class="detail-value">{{ farm.phone || '—' }}</span>
          </div>
          <div class="farm-detail-item">
            <span class="detail-icon">✉️</span>
            <span class="detail-label">Email :</span>
            <span class="detail-value">{{ farm.email || '—' }}</span>
          </div>
          <div class="farm-detail-item">
            <span class="detail-icon">📍</span>
            <span class="detail-label">Adresse :</span>
            <span class="detail-value">{{ farm.address || '—' }}</span>
          </div>
        </div>

        <div class="farm-footer">
          <div class="farm-stat">
            <span class="stat-icon">👥</span>
            <span class="stat-label">Utilisateurs</span>
            <span class="stat-value text-blue">{{ farm.user_count || 0 }}</span>
          </div>
          <div class="farm-stat">
            <span class="stat-icon">📶</span>
            <span class="stat-label">Capteurs</span>
            <span class="stat-value text-green">{{ farm.sensor_count || 0 }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL CRÉER AGRICULTEUR -->
    <Transition name="modal">
      <div v-if="showUserModal" class="modal-overlay" @click.self="closeUserModal">
        <div class="modal">
          <div class="modal-header">
            <h2>👤 Nouvel agriculteur</h2>
            <button class="modal-close" @click="closeUserModal">✕</button>
          </div>

          <div class="modal-body">
            <div class="form-divider" style="border-top:none; padding-top:0; margin-top:0;">Compte</div>
            <div class="form-group">
              <label>Email *</label>
              <input v-model="userForm.email" type="email" placeholder="Ex: jean@ferme.fr" />
            </div>
            <div class="form-group">
              <label>Mot de passe *</label>
              <input v-model="userForm.password" type="password" placeholder="Mot de passe du compte" />
            </div>
            <div class="form-group">
              <label>Nom complet</label>
              <input v-model="userForm.full_name" placeholder="Ex: Jean Dupont" />
            </div>
            <div class="form-group">
              <label>Téléphone</label>
              <input v-model="userForm.phone" placeholder="Ex: +33 6 12 34 56 78" />
            </div>

            <div class="form-divider">Ferme associée (optionnel)</div>

            <div class="form-group">
              <label>Nom de la ferme</label>
              <input v-model="userForm.farm_name" placeholder="Ex: Ferme des Champs" />
            </div>
            <div class="form-group">
              <label>Région</label>
              <input v-model="userForm.region" placeholder="Ex: Normandie" />
            </div>
            <div class="form-group">
              <label>Adresse</label>
              <input v-model="userForm.address" placeholder="Ex: 12 Chemin des Prés, 14000 Caen" />
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-cancel" @click="closeUserModal">Annuler</button>
            <button class="btn-confirm" @click="submitUserForm" :disabled="submitting">
              {{ submitting ? 'Création...' : 'Créer le compte' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- MODAL CRÉER / MODIFIER -->

    <Transition name="modal">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal">
          <div class="modal-header">
            <h2>{{ editingFarm ? 'Modifier la ferme' : 'Nouvelle ferme' }}</h2>
            <button class="modal-close" @click="closeModal">✕</button>
          </div>

          <div class="modal-body">
            <div class="form-group">
              <label>Nom de la ferme *</label>
              <input v-model="form.name" placeholder="Ex: Ferme des Champs" />
            </div>
            <div class="form-group">
              <label>Région</label>
              <input v-model="form.region" placeholder="Ex: Normandie" />
            </div>
            <div class="form-group">
              <label>Adresse</label>
              <input v-model="form.address" placeholder="Ex: 12 Chemin des Prés, 14000 Caen" />
            </div>

            <div class="form-divider">Compte agriculteur</div>

            <div class="form-group">
              <label>Nom du propriétaire</label>
              <input v-model="form.owner_name" placeholder="Ex: Jean Dupont" />
            </div>
            <div class="form-group">
              <label>Email *</label>
              <input v-model="form.email" type="email" placeholder="Ex: jean@ferme.fr" />
            </div>
            <div class="form-group" v-if="!editingFarm">
              <label>Mot de passe *</label>
              <input v-model="form.password" type="password" placeholder="Mot de passe du compte" />
            </div>
            <div class="form-group">
              <label>Téléphone</label>
              <input v-model="form.phone" placeholder="Ex: +33 6 12 34 56 78" />
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-cancel" @click="closeModal">Annuler</button>
            <button class="btn-confirm" @click="submitForm" :disabled="submitting">
              {{ submitting ? 'En cours...' : (editingFarm ? 'Enregistrer' : 'Créer') }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- MODAL CONFIRMATION SUPPRESSION -->
    <Transition name="modal">
      <div v-if="showDeleteConfirm" class="modal-overlay" @click.self="showDeleteConfirm = false">
        <div class="modal modal-small">
          <div class="modal-header">
            <h2>⚠️ Supprimer la ferme</h2>
            <button class="modal-close" @click="showDeleteConfirm = false">✕</button>
          </div>
          <div class="modal-body">
            <p class="delete-warning">
              Vous êtes sur le point de supprimer <strong>{{ farmToDelete?.name }}</strong>.<br>
              Cette action supprimera également le compte de l'agriculteur et tous ses capteurs.
            </p>
            <p class="delete-warning text-danger">Cette action est irréversible.</p>
          </div>
          <div class="modal-footer">
            <button class="btn-cancel" @click="showDeleteConfirm = false">Annuler</button>
            <button class="btn-delete-confirm" @click="deleteFarm" :disabled="submitting">
              {{ submitting ? 'Suppression...' : 'Supprimer définitivement' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- TOAST NOTIFICATION -->
    <Transition name="toast">
      <div v-if="toast.show" class="toast" :class="toast.type">
        {{ toast.message }}
      </div>
    </Transition>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';

const farms     = ref([]);
const loading   = ref(true);
const submitting = ref(false);

const showModal        = ref(false);
const showDeleteConfirm = ref(false);
const showUserModal    = ref(false);
const editingFarm      = ref(null);
const farmToDelete     = ref(null);

const userForm = ref({
  email: '', password: '', full_name: '', phone: '',
  farm_name: '', region: '', address: ''
});

const form = ref({
  name: '', region: '', address: '',
  owner_name: '', email: '', password: '', phone: ''
});

const toast = ref({ show: false, message: '', type: 'success' });

const totalUsers   = computed(() => farms.value.reduce((s, f) => s + (f.user_count  || 0), 0));
const totalSensors = computed(() => farms.value.reduce((s, f) => s + (f.sensor_count || 0), 0));

const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('userToken')}`
});

const showToast = (message, type = 'success') => {
  toast.value = { show: true, message, type };
  setTimeout(() => { toast.value.show = false; }, 3000);
};

const fetchFarms = async () => {
  try {
    loading.value = true;
    const res = await axios.get('http://localhost:3000/farms', { headers: getHeaders() });
    farms.value = res.data || [];
  } catch (err) {
    console.error('Erreur fetchFarms:', err);
    showToast('Erreur lors du chargement des fermes', 'error');
  } finally {
    loading.value = false;
  }
};

const openCreateUserModal = () => {
  userForm.value = { email: '', password: '', full_name: '', phone: '', farm_name: '', region: '', address: '' };
  showUserModal.value = true;
};

const closeUserModal = () => {
  showUserModal.value = false;
};

const submitUserForm = async () => {
  if (!userForm.value.email || !userForm.value.password) {
    showToast('Email et mot de passe sont obligatoires', 'error');
    return;
  }
  try {
    submitting.value = true;
    await axios.post('http://localhost:3000/admin/users', userForm.value, { headers: getHeaders() });
    showToast('Agriculteur créé avec succès');
    closeUserModal();
    await fetchFarms();
  } catch (err) {
    console.error('Erreur submitUserForm:', err);
    showToast(err.response?.data?.error || 'Une erreur est survenue', 'error');
  } finally {
    submitting.value = false;
  }
};

const openCreateModal = () => {
  editingFarm.value = null;
  form.value = { name: '', region: '', address: '', owner_name: '', email: '', password: '', phone: '' };
  showModal.value = true;
};

const openEditModal = (farm) => {
  editingFarm.value = farm;
  form.value = {
    name: farm.name || '',
    region: farm.region || '',
    address: farm.address || '',
    owner_name: farm.owner_name || '',
    email: farm.email || '',
    password: '',
    phone: farm.phone || ''
  };
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingFarm.value = null;
};

const submitForm = async () => {
  if (!form.value.name || !form.value.email) {
    showToast('Le nom et l\'email sont obligatoires', 'error');
    return;
  }
  if (!editingFarm.value && !form.value.password) {
    showToast('Le mot de passe est obligatoire pour un nouveau compte', 'error');
    return;
  }
  try {
    submitting.value = true;
    if (editingFarm.value) {
      await axios.put(`http://localhost:3000/farms/${editingFarm.value.id}`, form.value, { headers: getHeaders() });
      showToast('Ferme mise à jour avec succès');
    } else {
      await axios.post('http://localhost:3000/farms', form.value, { headers: getHeaders() });
      showToast('Ferme créée avec succès');
    }
    closeModal();
    await fetchFarms();
  } catch (err) {
    console.error('Erreur submitForm:', err);
    showToast(err.response?.data?.message || 'Une erreur est survenue', 'error');
  } finally {
    submitting.value = false;
  }
};

const confirmDelete = (farm) => {
  farmToDelete.value = farm;
  showDeleteConfirm.value = true;
};

const deleteFarm = async () => {
  try {
    submitting.value = true;
    await axios.delete(`http://localhost:3000/farms/${farmToDelete.value.id}`, { headers: getHeaders() });
    showToast('Ferme supprimée avec succès');
    showDeleteConfirm.value = false;
    farmToDelete.value = null;
    await fetchFarms();
  } catch (err) {
    console.error('Erreur deleteFarm:', err);
    showToast(err.response?.data?.message || 'Erreur lors de la suppression', 'error');
  } finally {
    submitting.value = false;
  }
};

onMounted(fetchFarms);
</script>

<style scoped>
.admin-dashboard {
  padding: 0 4px;
  color: #e2e8f0;
  animation: fadeIn 0.4s ease;
}

/* HEADER */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}
.page-title { font-size: 1.8rem; font-weight: 800; color: #38bdf8; margin: 0 0 6px 0; }
.page-sub   { color: #64748b; font-size: 0.85rem; margin: 0; }

.header-actions { display: flex; gap: 10px; align-items: center; }

.btn-create-user {
  background: #065f46;
  color: #34d399;
  border: 1px solid #166534;
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.2s;
  white-space: nowrap;
}
.btn-create-user:hover { background: #047857; }

.btn-create {
  background: #1d4ed8;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.2s;
  white-space: nowrap;
}
.btn-create:hover { background: #2563eb; }

/* SUMMARY */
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
.summary-icon  { font-size: 1.8rem; }
.summary-value { font-size: 2rem; font-weight: 900; line-height: 1; }
.summary-label { font-size: 0.78rem; color: #64748b; margin-top: 4px; }

/* SECTION TITLE */
.section-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #94a3b8;
  margin-bottom: 16px;
  padding-bottom: 10px;
  border-bottom: 1px solid #1e3a5f;
}

/* FARMS LIST */
.farms-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.farm-card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 16px;
  padding: 24px;
  transition: transform 0.2s;
}
.farm-card:hover { transform: translateY(-2px); }

.farm-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}
.farm-title-block {
  display: flex;
  align-items: center;
  gap: 14px;
}
.farm-icon   { font-size: 1.8rem; }
.farm-name   { font-size: 1.15rem; font-weight: 800; color: #e2e8f0; }
.farm-region { font-size: 0.78rem; color: #64748b; margin-top: 4px; }

.farm-actions { display: flex; gap: 8px; align-items: center; }

.btn-edit {
  background: #0f172a;
  border: 1px solid #334155;
  color: #94a3b8;
  padding: 7px 14px;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}
.btn-edit:hover { border-color: #38bdf8; color: #38bdf8; }

.btn-delete {
  background: #0f172a;
  border: 1px solid #334155;
  color: #ef4444;
  padding: 7px 12px;
  border-radius: 8px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: 0.2s;
}
.btn-delete:hover { border-color: #ef4444; background: #450a0a; }

/* FARM DETAILS */
.farm-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 20px;
}
.farm-detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
}
.detail-icon  { font-size: 0.9rem; }
.detail-label { color: #64748b; white-space: nowrap; }
.detail-value { color: #cbd5e1; }

/* FARM FOOTER */
.farm-footer {
  display: flex;
  gap: 24px;
  padding-top: 16px;
  border-top: 1px solid #1e3a5f;
}
.farm-stat {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
}
.stat-icon  { font-size: 1rem; }
.stat-label { color: #64748b; }
.stat-value { font-weight: 800; font-size: 1.1rem; }

/* MODAL */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}
.modal {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 20px;
  width: 100%;
  max-width: 520px;
  max-height: 90vh;
  overflow-y: auto;
}
.modal-small { max-width: 420px; }

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #334155;
}
.modal-header h2 { font-size: 1.1rem; font-weight: 800; color: #38bdf8; margin: 0; }
.modal-close {
  background: none; border: none; color: #64748b;
  font-size: 1.2rem; cursor: pointer; padding: 4px;
}
.modal-close:hover { color: #e2e8f0; }

.modal-body { padding: 24px; }

.form-group { margin-bottom: 16px; }
.form-group label {
  display: block;
  font-size: 0.8rem;
  font-weight: 600;
  color: #94a3b8;
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.form-group input {
  width: 100%;
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 10px 14px;
  color: #e2e8f0;
  font-size: 0.9rem;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.2s;
}
.form-group input:focus { border-color: #38bdf8; }

.form-divider {
  font-size: 0.75rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  padding: 12px 0 8px;
  border-top: 1px solid #1e3a5f;
  margin: 8px 0 16px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #334155;
}
.btn-cancel {
  background: #0f172a; border: 1px solid #334155;
  color: #94a3b8; padding: 10px 20px;
  border-radius: 10px; font-weight: 600; cursor: pointer;
}
.btn-cancel:hover { color: #e2e8f0; }
.btn-confirm {
  background: #1d4ed8; color: white; border: none;
  padding: 10px 24px; border-radius: 10px;
  font-weight: 700; cursor: pointer; transition: background 0.2s;
}
.btn-confirm:hover:not(:disabled) { background: #2563eb; }
.btn-confirm:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-delete-confirm {
  background: #ef4444; color: white; border: none;
  padding: 10px 24px; border-radius: 10px;
  font-weight: 700; cursor: pointer; transition: background 0.2s;
}
.btn-delete-confirm:hover:not(:disabled) { background: #dc2626; }
.btn-delete-confirm:disabled { opacity: 0.5; cursor: not-allowed; }

.delete-warning {
  color: #94a3b8; font-size: 0.9rem; line-height: 1.6; margin: 0 0 12px;
}

/* TOAST */
.toast {
  position: fixed;
  bottom: 24px;
  right: 24px;
  padding: 14px 24px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.9rem;
  z-index: 2000;
  box-shadow: 0 4px 20px rgba(0,0,0,0.4);
}
.toast.success { background: #052e16; border: 1px solid #166534; color: #34d399; }
.toast.error   { background: #450a0a; border: 1px solid #ef4444; color: #fca5a5; }

/* EMPTY STATE */
.empty-state { color: #64748b; text-align: center; padding: 40px; }

/* COLORS */
.text-blue   { color: #38bdf8; }
.text-green  { color: #34d399; }
.text-danger { color: #ef4444; }

/* ANIMATIONS */
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
.modal-enter-active, .modal-leave-active { transition: all 0.25s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; transform: scale(0.95); }
.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(20px); }
</style>