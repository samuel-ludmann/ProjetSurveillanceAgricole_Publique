<template>
  <div class="user-management">
    <!-- Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">🛡️ Gestion des Utilisateurs</h1>
        <p class="page-subtitle">Gérez les comptes utilisateurs et leurs accès aux fermes</p>
      </div>
    </div>

    <!-- Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-info">
          <div class="stat-label">Total utilisateurs</div>
          <div class="stat-value" :class="totalUsers > 0 ? 'text-green' : 'text-gray'">{{ totalUsers }}</div>
        </div>
        <div class="stat-icon green">👥</div>
      </div>
      <div class="stat-card">
        <div class="stat-info">
          <div class="stat-label">Utilisateurs actifs</div>
          <div class="stat-value text-blue">{{ activeUsers }}</div>
        </div>
        <div class="stat-icon blue">✓</div>
      </div>
      <div class="stat-card">
        <div class="stat-info">
          <div class="stat-label">Administrateurs</div>
          <div class="stat-value text-orange">{{ adminCount }}</div>
        </div>
        <div class="stat-icon orange">🛡️</div>
      </div>
    </div>

    <!-- Barre de recherche et bouton ajouter -->
    <div class="action-bar">
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Rechercher un utilisateur..."
          class="search-input"
        >
      </div>
      <button @click="openAddModal" class="btn-add">
        <span>➕</span> Ajouter un utilisateur
      </button>
    </div>

    <!-- Liste des utilisateurs -->
    <div class="users-section">
      <h2 class="section-title">👥 Liste des utilisateurs ({{ filteredUsers.length }})</h2>
      
      <div v-if="loading" class="loading">Chargement...</div>
      
      <div v-else-if="filteredUsers.length === 0" class="no-results">
        Aucun utilisateur trouvé
      </div>

      <div v-else class="users-list">
        <div 
          v-for="user in filteredUsers" 
          :key="user.id" 
          class="user-card"
          :class="{ 'is-admin': user.role === 'admin', 'is-current': user.id === currentUserId }"
        >
          <div class="user-main">
            <div class="user-name-row">
              <span class="user-name">{{ user.full_name || 'Utilisateur' }}</span>
              <div class="badges">
                <span v-if="user.role === 'admin'" class="badge badge-admin">Admin</span>
                <span v-if="user.id === currentUserId" class="badge badge-you">Vous</span>
              </div>
            </div>
            <div class="user-email">✉️ {{ user.email }}</div>
            <div v-if="user.farm_name" class="user-farm">🏡 {{ user.farm_name }}</div>
            <div v-if="user.role === 'admin'" class="admin-access">🛡️ Accès à toutes les fermes</div>
          </div>
          
          <div class="user-details">
            <div v-if="user.phone" class="user-detail">
              <span class="detail-icon">📱</span>
              <span>{{ user.phone }}</span>
            </div>
            <div v-if="user.region" class="user-detail">
              <span class="detail-icon">📍</span>
              <span>{{ user.region }}</span>
            </div>
          </div>

          <div class="user-actions">
            <button @click="suspendUser(user)" class="btn-action btn-suspend" title="Suspendre">
              ✕
            </button>
            <button @click="editUser(user)" class="btn-action btn-edit" title="Modifier">
              ✎
            </button>
            <button @click="deleteUser(user)" class="btn-action btn-delete" title="Supprimer">
              🗑️
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal d'ajout/modification -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <div class="modal-header">
          <h2>{{ editingUser ? 'Modifier' : 'Ajouter' }} un utilisateur</h2>
          <button @click="closeModal" class="btn-close">✕</button>
        </div>
        
        <form @submit.prevent="saveUser" class="modal-form">
          <div class="form-group">
            <label>Email *</label>
            <input v-model="formData.email" type="email" required :disabled="!!editingUser">
          </div>
          
          <div class="form-group">
            <label>Mot de passe {{ editingUser ? '(laisser vide pour ne pas changer)' : '*' }}</label>
            <input v-model="formData.password" type="password" :required="!editingUser">
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label>Nom complet</label>
              <input v-model="formData.full_name" type="text">
            </div>
            <div class="form-group">
              <label>Téléphone</label>
              <input v-model="formData.phone" type="tel">
            </div>
          </div>
          
          <div class="form-group">
            <label>Nom de l'exploitation</label>
            <input v-model="formData.farm_name" type="text">
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label>Région</label>
              <input v-model="formData.region" type="text">
            </div>
            <div class="form-group">
              <label>Rôle</label>
              <select v-model="formData.role" class="role-select">
                <option value="user">Utilisateur</option>
                <option value="admin">Administrateur</option>
              </select>
            </div>
          </div>
          
          <div class="form-group">
            <label>Adresse complète</label>
            <textarea v-model="formData.address" rows="2"></textarea>
          </div>

          <div class="modal-actions">
            <button type="button" @click="closeModal" class="btn-cancel">Annuler</button>
            <button type="submit" class="btn-save">
              {{ editingUser ? 'Modifier' : 'Créer' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';

const users = ref([]);
const loading = ref(true);
const searchQuery = ref('');
const showModal = ref(false);
const editingUser = ref(null);
const currentUserId = ref(null);

const formData = ref({
  email: '',
  password: '',
  full_name: '',
  phone: '',
  farm_name: '',
  region: '',
  address: '',
  role: 'user'
});

// Stats calculées
const totalUsers = computed(() => users.value.length);
const activeUsers = computed(() => users.value.filter(u => u.active !== false).length);
const adminCount = computed(() => users.value.filter(u => u.role === 'admin').length);

// Filtrage des utilisateurs
const filteredUsers = computed(() => {
  if (!searchQuery.value) return users.value;
  const query = searchQuery.value.toLowerCase();
  return users.value.filter(user => 
    user.email?.toLowerCase().includes(query) ||
    user.full_name?.toLowerCase().includes(query) ||
    user.farm_name?.toLowerCase().includes(query)
  );
});

// Charger les utilisateurs
const fetchUsers = async () => {
  try {
    const token = localStorage.getItem('userToken');
    const response = await axios.get('http://localhost:3000/admin/users', {
      headers: { Authorization: `Bearer ${token}` }
    });
    users.value = response.data;
    
    // Récupérer l'ID de l'utilisateur courant
    const currentUser = localStorage.getItem('userId');
    currentUserId.value = currentUser ? parseInt(currentUser) : null;
  } catch (error) {
    console.error('Erreur chargement utilisateurs:', error);
    alert('Erreur lors du chargement des utilisateurs');
  } finally {
    loading.value = false;
  }
};

// Ouvrir modal d'ajout
const openAddModal = () => {
  editingUser.value = null;
  formData.value = {
    email: '',
    password: '',
    full_name: '',
    phone: '',
    farm_name: '',
    region: '',
    address: '',
    role: 'user'
  };
  showModal.value = true;
};

// Éditer un utilisateur
const editUser = (user) => {
  editingUser.value = user;
  formData.value = {
    email: user.email || '',
    password: '',
    full_name: user.full_name || '',
    phone: user.phone || '',
    farm_name: user.farm_name || '',
    region: user.region || '',
    address: user.address || '',
    role: user.role || 'user'
  };
  showModal.value = true;
};

// Sauvegarder (créer ou modifier)
const saveUser = async () => {
  try {
    const token = localStorage.getItem('userToken');
    const data = { ...formData.value };
    
    // Ne pas envoyer le mot de passe s'il est vide en mode édition
    if (editingUser.value && !data.password) {
      delete data.password;
    }
    
    if (editingUser.value) {
      // Modification
      await axios.put(`http://localhost:3000/admin/users/${editingUser.value.id}`, data, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } else {
      // Création
      await axios.post('http://localhost:3000/admin/users', data, {
        headers: { Authorization: `Bearer ${token}` }
      });
    }
    
    closeModal();
    await fetchUsers();
  } catch (error) {
    console.error('Erreur sauvegarde:', error);
    alert('Erreur lors de la sauvegarde: ' + (error.response?.data?.error || error.message));
  }
};

// Fermer modal
const closeModal = () => {
  showModal.value = false;
  editingUser.value = null;
};

// Suspendre un utilisateur
const suspendUser = async (user) => {
  if (!confirm(`Suspendre l'accès de ${user.full_name || user.email} ?`)) return;
  
  try {
    const token = localStorage.getItem('userToken');
    await axios.patch(`http://localhost:3000/admin/users/${user.id}/suspend`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    await fetchUsers();
  } catch (error) {
    console.error('Erreur suspension:', error);
    alert('Erreur lors de la suspension');
  }
};

// Supprimer un utilisateur
const deleteUser = async (user) => {
  if (!confirm(`Supprimer définitivement ${user.full_name || user.email} ?\nCette action est irréversible.`)) return;
  
  try {
    const token = localStorage.getItem('userToken');
    await axios.delete(`http://localhost:3000/admin/users/${user.id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    await fetchUsers();
  } catch (error) {
    console.error('Erreur suppression:', error);
    alert('Erreur lors de la suppression');
  }
};

onMounted(() => {
  fetchUsers();
});
</script>

<style scoped>
.user-management {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
  background: linear-gradient(135deg, #ffe4e1 0%, #ffdab9 100%);
  min-height: 100vh;
}

/* Header */
.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 2.2rem;
  font-weight: 800;
  color: #c2410c;
  margin: 0 0 8px 0;
}

.page-subtitle {
  color: #7c2d12;
  font-size: 1rem;
  margin: 0;
}

/* Stats */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 16px;
  padding: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 2px solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 0.85rem;
  color: #64748b;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 2.5rem;
  font-weight: 800;
}

.text-green { color: #16a34a; }
.text-blue { color: #2563eb; }
.text-orange { color: #ea580c; }
.text-gray { color: #94a3b8; }

.stat-icon {
  font-size: 2.5rem;
  opacity: 0.3;
}
.stat-icon.green { color: #16a34a; }
.stat-icon.blue { color: #2563eb; }
.stat-icon.orange { color: #ea580c; }

/* Action bar */
.action-bar {
  display: flex;
  gap: 16px;
  margin-bottom: 32px;
}

.search-box {
  flex: 1;
  position: relative;
}

.search-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1.1rem;
}

.search-input {
  width: 100%;
  padding: 14px 16px 14px 48px;
  border: 2px solid rgba(255, 255, 255, 0.5);
  border-radius: 12px;
  font-size: 0.95rem;
  background: rgba(255, 255, 255, 0.9);
  outline: none;
  transition: all 0.2s;
}

.search-input:focus {
  border-color: #f97316;
  box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
}

.btn-add {
  background: #16a34a;
  color: white;
  border: none;
  padding: 14px 24px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-add:hover {
  background: #15803d;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(22, 163, 74, 0.3);
}

/* Users section */
.users-section {
  background: rgba(255, 255, 255, 0.6);
  border-radius: 16px;
  padding: 24px;
  border: 2px solid rgba(255, 255, 255, 0.5);
}

.section-title {
  font-size: 1.3rem;
  font-weight: 700;
  color: #c2410c;
  margin: 0 0 24px 0;
}

.loading, .no-results {
  text-align: center;
  padding: 40px;
  color: #7c2d12;
  font-size: 1.1rem;
}

.users-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.user-card {
  background: white;
  border-radius: 12px;
  padding: 20px 24px;
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 24px;
  align-items: center;
  border: 2px solid transparent;
  transition: all 0.2s;
}

.user-card:hover {
  border-color: #f97316;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.user-card.is-admin {
  border-left: 4px solid #f97316;
  background: linear-gradient(90deg, rgba(249, 115, 22, 0.05) 0%, white 100%);
}

.user-card.is-current {
  border-color: #3b82f6;
  background: linear-gradient(90deg, rgba(59, 130, 246, 0.05) 0%, white 100%);
}

.user-main {
  flex: 1;
}

.user-name-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.user-name {
  font-size: 1.15rem;
  font-weight: 700;
  color: #1e293b;
}

.badges {
  display: flex;
  gap: 8px;
}

.badge {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.badge-admin {
  background: #fed7aa;
  color: #c2410c;
}

.badge-you {
  background: #dbeafe;
  color: #1d4ed8;
}

.user-email {
  color: #64748b;
  font-size: 0.9rem;
  margin-bottom: 4px;
}

.user-farm {
  color: #475569;
  font-size: 0.9rem;
  font-weight: 500;
}

.admin-access {
  color: #c2410c;
  font-size: 0.85rem;
  font-weight: 600;
  margin-top: 4px;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 200px;
}

.user-detail {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #64748b;
  font-size: 0.9rem;
}

.detail-icon {
  opacity: 0.6;
}

.user-actions {
  display: flex;
  gap: 8px;
}

.btn-action {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-suspend {
  background: #f1f5f9;
  color: #64748b;
}
.btn-suspend:hover {
  background: #e2e8f0;
  color: #1e293b;
}

.btn-edit {
  background: #dbeafe;
  color: #2563eb;
}
.btn-edit:hover {
  background: #2563eb;
  color: white;
}

.btn-delete {
  background: #fee2e2;
  color: #dc2626;
}
.btn-delete:hover {
  background: #dc2626;
  color: white;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal {
  background: white;
  border-radius: 16px;
  padding: 32px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.modal-header h2 {
  font-size: 1.5rem;
  color: #1e293b;
  margin: 0;
}

.btn-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #64748b;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-close:hover {
  background: #f1f5f9;
  color: #1e293b;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-weight: 600;
  color: #475569;
  font-size: 0.9rem;
}

.form-group input,
.form-group textarea,
.role-select {
  padding: 12px;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.95rem;
  outline: none;
  transition: all 0.2s;
}

.form-group input:focus,
.form-group textarea:focus,
.role-select:focus {
  border-color: #f97316;
  box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.role-select {
  cursor: pointer;
  background: white;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 8px;
}

.btn-cancel {
  background: #f1f5f9;
  color: #475569;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel:hover {
  background: #e2e8f0;
}

.btn-save {
  background: #f97316;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-save:hover {
  background: #ea580c;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
}

/* Responsive */
@media (max-width: 768px) {
  .user-card {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .user-actions {
    justify-content: flex-end;
  }
  
  .action-bar {
    flex-direction: column;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>