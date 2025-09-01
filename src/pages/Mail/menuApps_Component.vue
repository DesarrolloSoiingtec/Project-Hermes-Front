<template>
  <VMenu
    v-model="isVisible"
    activator="parent"
    width="300"
    location="bottom end"
    offset="10px"
    :close-on-content-click="false"
  >
    <VCard elevation="8" class="menu-apps-card">
      <VCardText class="pa-4">
        <!-- Grid de aplicaciones principales -->
        <div class="apps-grid">
          <div 
            class="app-item" 
            v-for="app in apps" 
            :key="app.name" 
            @click="openApp(app)"
            :class="{ 'app-disabled': !app.available }"
          >
            <div 
              class="app-icon" 
              :class="app.color === 'primary' ? 'app-icon-primary' : 'app-icon-secondary'"
            >
              <VIcon color="white" size="24">{{ app.icon }}</VIcon>
            </div>
            <span class="app-name">{{ app.name }}</span>
          </div>
        </div>
       
        <!-- Sección Nuevo -->
        <VDivider class="my-3"></VDivider>
        
        <div class="nuevo-section">
          <span class="nuevo-label">Nuevo</span>
          <div class="nuevo-apps">
            <div 
              class="app-item" 
              v-for="newApp in newApps" 
              :key="newApp.name" 
              @click="openApp(newApp)"
              :class="{ 'app-disabled': !newApp.available }"
            >
              <div 
                class="app-icon" 
                :class="newApp.color === 'primary' ? 'app-icon-primary' : 'app-icon-secondary'"
              >
                <VIcon color="white" size="24">{{ newApp.icon }}</VIcon>
              </div>
              <span class="app-name">{{ newApp.name }}</span>
            </div>
          </div>
        </div>
      </VCardText>
    </VCard>
  </VMenu>
</template>

<script setup>
import { defineProps, defineEmits, defineModel } from 'vue'

// Model para v-model
const isVisible = defineModel('isVisible', { default: false })

// Emits
const emit = defineEmits(['app-selected', 'close-menu'])

// Data
const apps = [
  { name: 'Drive', icon: 'ri-hard-drive-line', color: 'primary', available: true },
  { name: 'Docs', icon: 'ri-file-text-line', color: 'secondary', available: false },
  { name: 'Email', icon: 'ri-mail-line', color: 'secondary', available: false },
  { name: 'Pass', icon: 'ri-key-line', color: 'secondary', available: false },
  { name: 'IA', icon: 'ri-chat-3-line', color: 'primary', available: true },
  { name: 'Auto', icon: 'ri-settings-3-line', color: 'secondary', available: false },
]

const newApps = [
  { name: 'HermesAI', icon: 'ri-brain-line', color: 'secondary', available: false }
]

// Methods
const openApp = (app) => {
  if (!app.available) {
    // Mostrar mensaje de que está en desarrollo
    console.log(`${app.name} está en desarrollo`)
    return
  }
  
  emit('app-selected', app)
  isVisible.value = false // Cerrar el menú al seleccionar una app
}
</script>

<style scoped>
/* Card del menú */
.menu-apps-card {
  border-radius: 12px !important;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12) !important;
}

/* Grid de aplicaciones */
.apps-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 8px;
}

.app-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  padding: 12px 8px;
  border-radius: 8px;
  transition: all 0.2s ease;
  position: relative;
}

.app-item:hover {
  background-color: rgba(var(--v-theme-primary), 0.08);
  transform: translateY(-1px);
}

.app-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.app-icon-primary {
  background-color: rgb(var(--v-theme-primary));
}

.app-icon-secondary {
  background-color: rgb(var(--v-theme-secondary));
}

/* Estilos para apps en desarrollo */
.app-disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.app-disabled:hover {
  background-color: rgba(var(--v-theme-surface-variant), 0.1);
  transform: none;
}

.app-disabled .app-icon:hover {
  transform: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.app-item:hover .app-icon {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.app-name {
  font-size: 12px;
  color: rgb(var(--v-theme-on-surface));
  text-align: center;
  font-weight: 500;
  line-height: 1.2;
}

/* Sección Nuevo */
.nuevo-section {
  padding-top: 4px;
}

.nuevo-label {
  color: rgb(var(--v-theme-primary));
  font-size: 11px;
  font-weight: 600;
  margin-bottom: 12px;
  display: block;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  opacity: 0.8;
}

.nuevo-apps {
  display: flex;
  gap: 16px;
  justify-content: center;
}

/* Responsive para el menú */
@media (max-width: 768px) {
  .apps-grid {
    gap: 12px;
  }
  
  .app-icon {
    width: 44px;
    height: 44px;
  }
  
  .nuevo-apps {
    gap: 12px;
  }
}
</style>
