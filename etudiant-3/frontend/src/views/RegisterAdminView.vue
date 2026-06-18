<template>
  <div class="login-page">
    <div class="login-card card-data border-admin">
      <div class="card-header">
        <h1 class="title">Admin</h1>
        <span class="badge badge-danger">ROOT</span>
      </div>
      <p class="subtitle">Ajouter un nouvel administrateur</p>

      <form @submit.prevent="handleRegisterAdmin" class="login-form">
        <div class="input-group">
          <label class="card-label">Email Admin</label>
          <input v-model="email" type="email" required>
        </div>
        <div class="input-group">
          <label class="card-label">Mot de passe</label>
          <input v-model="password" type="password" required>
        </div>
        <button type="submit" class="btn-admin" :disabled="isLoading">
          CRÉER L'ADMINISTRATEUR
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';

const email = ref('');
const password = ref('');
const isLoading = ref(false);

const handleRegisterAdmin = async () => {
  isLoading.value = true;
  const token = localStorage.getItem('userToken'); // Récupération du token [cite: 12]

  try {
    await axios.post('http://localhost:3000/auth/register-admin', 
      { email: email.value, password: password.value },
      { headers: { Authorization: `Bearer ${token}` } } // Header obligatoire 
    );
    alert("Nouvel administrateur ajouté !");
  } catch (error) {
    alert("Accès refusé ou erreur serveur.");
  } finally { isLoading.value = false; }
};
</script>

<style scoped>
/* Même CSS, mais tu peux changer la couleur du bouton en rouge pour l'Admin */
.border-admin { border-color: #ef4444; }
.btn-admin { background: #ef4444; color: white; border: none; padding: 14px; border-radius: 6px; font-weight: 800; cursor: pointer; }
</style>