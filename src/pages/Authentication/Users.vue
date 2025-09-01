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
                prepend-icon="ri-add-line"
                size="small"
                @click="showComponent = true"
              >
                Crear nuevo
              </VBtn>
            </div>
  
          </div>
        </div>
      </v-card-item>
    </v-card>

    <VCard>
      <VCardText>
        <div class="d-flex align-center justify-space-between mb-4 px-2">
          <!-- Contador de registros (izquierda) -->
          <div class="d-flex align-center ga-2">
              <div>
                Total de registros:
                <VChip color="primary" size="small" class="font-weight-medium">
                   {{ users.length }}
                </VChip>
              </div>
          </div>

          <!-- Botón de actualización y buscador (derecha) -->
          <div class="d-flex align-center ga-3">
            <!-- Botón de actualización -->
            <!-- <VBtn
              icon
              variant="tonal"
              color="secundary"
              size="small"
              @click="refreshData"
              :loading="isLoading"
            >
              <VIcon>ri-restart-fill</VIcon>
            </VBtn> -->
            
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

        <!-- Tabla de datos -->
        <VDataTable
          :headers="headers"
          :items="users"
          :items-per-page="5"
          class="text-no-wrap"
          expand-on-click
          :loading="isLoading"
        >
          <!-- Expanded Row Data -->
          <template #expanded-row="slotProps">
            <tr class="v-data-table__tr">
              <td :colspan="headers.length">
                <div class="pa-6">
                  <!-- Header con logo y nombre de empresa -->
                  <div class="d-flex align-center mb-6 pb-4" style="border-bottom: 1px solid #e0e0e0;">
                    <div v-if="slotProps.item.company_info?.logo_path" class="logo-container mr-4">
                      <img 
                        :src="`https://webhookapi.ngrok.app/storage${slotProps.item.company_info.logo_path}`"
                        :alt="slotProps.item.company_info.name || 'Logo empresa'"
                        class="company-logo"
                      />
                    </div>
                    <div class="flex-grow-1">
                      <h5 class="text-h5 mb-1">{{ slotProps.item.company_info?.name || slotProps.item.company_info?.legal_name || 'Empresa sin nombre' }}</h5>
                      <p class="text-body-2 text-medium-emphasis mb-0">
                        {{ slotProps.item.company_info?.legal_name && slotProps.item.company_info?.name !== slotProps.item.company_info?.legal_name 
                           ? `Razón social: ${slotProps.item.company_info.legal_name}` 
                           : 'Información de la empresa' }}
                      </p>
                    </div>
                  </div>

                  <!-- Grid de información -->
                  <v-row class="mb-4">
                    <v-col cols="12" md="4">
                      <div class="info-section">
                        <h6 class="text-subtitle-1 font-weight-medium mb-3 text-primary">Información básica</h6>
                        <div class="info-item">
                          <span class="info-label">ID:</span>
                          <span class="info-value">{{ slotProps.item.company_info?.id || '-' }}</span>
                        </div>
                        <div class="info-item">
                          <span class="info-label">NIT:</span>
                          <span class="info-value">
                            {{ slotProps.item.company_info?.nit 
                               ? `${slotProps.item.company_info.nit}${slotProps.item.company_info.verification_digit ? `-${slotProps.item.company_info.verification_digit}` : ''}`
                               : '-' }}
                          </span>
                        </div>
                      </div>
                    </v-col>
                    
                    <v-col cols="12" md="4">
                      <div class="info-section">
                        <h6 class="text-subtitle-1 font-weight-medium mb-3 text-primary">Contacto</h6>
                        <div class="info-item">
                          <span class="info-label">Teléfono:</span>
                          <span class="info-value">{{ slotProps.item.company_info?.phone || '-' }}</span>
                        </div>
                        <div class="info-item">
                          <span class="info-label">Dirección:</span>
                          <span class="info-value">{{ slotProps.item.company_info?.address || '-' }}</span>
                        </div>
                      </div>
                    </v-col>
                    
                    <v-col cols="12" md="4">
                      <div class="info-section">
                        <h6 class="text-subtitle-1 font-weight-medium mb-3 text-primary">Sistema</h6>
                        <div class="info-item">
                          <span class="info-label">Dominio:</span>
                          <span class="info-value">{{ slotProps.item.company_info?.domain?.domain || '-' }}</span>
                        </div>
                      </div>
                    </v-col>
                  </v-row>

                  <!-- Resumen -->
                  <div v-if="slotProps.item.company_info?.summary" class="mt-4 pt-4" style="border-top: 1px solid #f0f0f0;">
                    <h6 class="text-subtitle-1 font-weight-medium mb-2 text-primary">Resumen de actividad</h6>
                    <p class="text-body-2 mb-0">{{ slotProps.item.company_info.summary }}</p>
                  </div>
                </div>
              </td>
            </tr>
          </template>

          <!-- Name column -->
          <template #item.name="{ item }">
            <div class="d-flex align-center">
              <VAvatar
                size="32"
                :color="item.avatar ? '' : 'primary'"
                :class="item.avatar ? '' : 'v-avatar-light-bg primary--text'"
                :variant="!item.avatar ? 'tonal' : undefined"
              >
                <VImg
                  v-if="item.avatar"
                  :src="item.avatar"
                />
                <span
                  v-else
                  class="text-sm"
                >{{ avatarText(item.fullName) }}</span>
              </VAvatar>
              <div class="d-flex flex-column ms-3">
                <span class="d-block font-weight-medium text-high-emphasis text-truncate">{{ item.fullName }}</span>
                <small>{{ item.role }}</small>
              </div>
            </div>
          </template>

          <!-- Company column -->
          <template #item.company="{ item }">
            <span>{{ item.company }}</span>
          </template>

          <!-- Status column -->
          <template #item.status="{ item }">
            <VChip
              :color="resolveStatusVariant(item.status).color"
              class="font-weight-medium"
              size="small"
            >
              {{ resolveStatusVariant(item.status).text }}
            </VChip>
          </template>
        </VDataTable>
        
      </VCardText>
    </VCard>
  
    <!-- Componente de validación de empresa -->
    <ValidationCompanyComponent v-if="showComponent" @close="showComponent = false" />
  
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { avatarText } from '@core/utils/formatters'
import ValidationCompanyComponent from './validationCompany_Component.vue'

const isLoading = ref(false)
const searchQuery = ref('')
const users = ref([])
const showComponent = ref(false)

// Headers ajustados para usuarios
const headers = [
  {
    title: '',
    key: 'data-table-expand',
  },
  {
    title: 'NAME',
    key: 'name',
  },
  {
    title: 'EMAIL',
    key: 'email',
  },
  {
    title: 'COMPANY',
    key: 'company',
  },
  {
    title: 'STATUS',
    key: 'status',
  },
]

const resolveStatusVariant = (isActive) => {
  if (isActive) {
    return {
      color: 'success',
      text: 'Activo',
    }
  } else {
    return {
      color: 'error',
      text: 'Inactivo',
    }
  }
}

// Función para obtener usuarios
const fetchUsers = async () => {
  try {
    isLoading.value = true
    const response = await $api('c40aea47-9258-4e35-993e-b54deedec472/users', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener usuarios:', response)
      }
    })
    
    console.log('Respuesta de usuarios:', response)
    
    // Procesar los datos para la tabla
    if (response.status === 'success' && response.data) {
      users.value = response.data.map(user => {
        // Construir nombre completo con todos los campos
        const nameParts = [
          user.name,
          user.second_name,
          user.lastname,
          user.second_lastname
        ].filter(part => part && part.trim() !== '');
        
        return {
          id: user.id,
          name: user.name || '',
          lastname: user.lastname || '',
          // Usar full_name del backend o construir con todos los campos
          fullName: user.full_name || nameParts.join(' ') || 'Sin nombre',
          email: user.email,
          avatar: user.avatar || user.photo,
          role: user.role?.name || 'Sin rol',
          // Mostrar legal_name en la columna de empresa (fallback a name)
          company: user.company?.legal_name || user.company?.name || 'Sin empresa',
          // Mantener objeto completo de company para el desplegable
          company_info: user.company || null,
          status: user.is_active,
          // Datos adicionales (si se necesitan)
          created_at: user.created_at,
          updated_at: user.updated_at,
          email_verified_at: user.email_verified_at,
          role_id: user.role_id,
          password_mail: user.password_mail,
          fingerprint: user.fingerprint
        }
      })
    }
    
  } catch (error) {
    console.error('Error en fetchUsers:', error)
  } finally {
    isLoading.value = false
  }
}

// Llamar al cargar la página
onMounted(() => {
  fetchUsers()
})
</script>

<style scoped>
.logo-container {
  margin-top: 5px;
  display: inline-block;
  max-width: 100px;
  max-height: 50px;
}

.company-logo {
  max-width: 100px;
  max-height: 50px;
  width: auto;
  height: auto;
  object-fit: contain;
  background-color: white;
  border-radius: 4px;
}

.info-section {
  height: 100%;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 8px 0;
  border-bottom: 1px solid #f5f5f5;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-weight: 500;
  color: #666;
  margin-right: 12px;
  min-width: 120px;
  flex-shrink: 0;
}

.info-value {
  color: #333;
  text-align: right;
  word-break: break-word;
}
</style>
