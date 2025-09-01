<template>
  <v-app-bar 
    :elevation="1"
    color="surface"
    class="mail-header"
    height="64"
    app
    fixed
  >
    <!-- Barra de búsqueda -->
    <div class="search-container">
      <VTextField
        v-model="searchQuery"
        variant="outlined"
        density="compact"
        hide-details
        placeholder="Buscar por email..."
        prepend-inner-icon="ri-search-line"
        clearable
        style="min-width: 300px;"
      />
    </div>

    <!-- Botón cambio de tema -->
    <div class="theme-switcher-container">
      <NavbarThemeSwitcher />
    </div>

    <v-spacer></v-spacer>

    <!-- Información del usuario -->
    <div class="user-info-container">
      <div class="user-name text-high-emphasis">
        {{ userName }}
      </div>
      <div class="user-email text-medium-emphasis">
        {{ userEmail }}
      </div>
    </div>

    <!-- Componente de perfil de usuario -->
    <div class="user-profile-container">
      <UserProfile />
    </div>
  </v-app-bar>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import UserProfile from '@/layouts/components/UserProfile.vue'
import NavbarThemeSwitcher from '@/layouts/components/NavbarThemeSwitcher.vue'

const searchQuery = ref('')
const userEmail = ref('')
const userName = ref('')

onMounted(() => {
  // Obtener información del usuario desde localStorage
  try {
    const userData = localStorage.getItem('user')
    if (userData) {
      const user = JSON.parse(userData)
      userEmail.value = user?.email || ''
      
      // Concatenar name + lastname
      const fullName = `${user?.name || ''} ${user?.lastname || ''}`.trim()
      userName.value = fullName || 'Usuario'
    }
  } catch (error) {
    console.error('Error parsing user data:', error)
  }
})
</script>

<style scoped>
.mail-header {
  position: fixed !important;
  top: 0 !important;
  left: 280px !important;
  width: calc(100vw - 280px) !important;
  z-index: 1005;
  border-bottom: 1px solid rgb(var(--v-theme-outline));
}

.search-container {
  width: 100%;
  max-width: 600px;
  margin-left: 16px;
}

.user-info-container {
  margin-right: 16px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  text-align: right;
}

.user-name {
  font-weight: bold;
  font-size: 0.875rem;
  line-height: 0.9;
  margin-bottom: 3px;
}

.user-email {
  font-size: 0.79rem;
  line-height: 1.2;
}

.theme-switcher-container {
  margin-left: 16px;
  margin-right: 8px;
}

.user-profile-container {
  margin-right: 16px;
}

.main-content {
  margin-left: 280px !important;
  padding-top: 64px !important;
}

@media (max-width: 768px) {
  .search-container {
    max-width: 300px;
  }
  
  .user-info-container {
    display: none;
  }
  
  .theme-switcher-container {
    margin-left: 8px;
    margin-right: 4px;
  }
}
</style>
