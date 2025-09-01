<template>
  <div class="pa-4">
    <v-card class="mb-6" elevation="2">
      <v-card-item>
        <div class="d-flex align-center">
          <v-avatar
            size="40"
            color="primary"
            variant="tonal"
            class="mr-3"
          >
            <v-icon>ri-group-line</v-icon>
          </v-avatar>
          <div class="flex-grow-1">
            <v-card-title class="text-h5 pa-0">Usuarios</v-card-title>
            <v-card-subtitle class="pa-0">
              Administra las cuentas y credenciales
            </v-card-subtitle>
          </div>
          <div class="d-flex align-center ga-3">
            <!-- Mostrar logo existente y botón editar -->
            <div class="d-flex align-center ga-3">
              <div>
              </div>
              <VBtn
                variant="outlined"
                color="primary"
                prepend-icon="ri-download-line"
                size="small"
              >
                Exportar
              </VBtn>
            </div>
  
          </div>
        </div>
      </v-card-item>
    </v-card>

    <VCard>
      <VCardText>
        <!-- Barra de progreso -->
        <v-progress-linear
          v-if="isLoading"
          indeterminate
          color="primary"
          class="mb-4"
        />
        
        <div class="d-flex align-center justify-space-between mb-4 px-2">
          <!-- Contador de registros (izquierda) -->
          <div class="d-flex align-center ga-2">
              <!-- AQUI IRAN LAS PILDORAS PARA CONTAR LOS REGISTROS -->
          </div>

          <!-- Botón de actualización y buscador (derecha) -->
          <div class="d-flex align-center ga-3">
            <!-- Botón de actualización -->
            <VBtn
              icon
              variant="tonal"
              color="secundary"
              size="small"
              @click="refreshData"
              :loading="isLoading"
            >
              <VIcon>ri-restart-fill</VIcon>
            </VBtn>
            
            <!-- Buscador -->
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
        </div>
        
      </VCardText>
    </VCard>
  
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'

const isLoading = ref(false)

</script>

<style scoped>

</style>
