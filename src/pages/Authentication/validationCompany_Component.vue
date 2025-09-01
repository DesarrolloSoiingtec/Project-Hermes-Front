<template>
  <VDialog
    :model-value="true"
    @update:model-value="$emit('close')"
    max-width="700"
    persistent
  >
    <VCard>
      <VCardTitle class="d-flex align-center justify-space-between">
        <span class="text-h5">Crear Nuevo Usuario</span>
        <VBtn
          icon="ri-close-line"
          variant="text"
          size="small"
          @click="close"
        />
      </VCardTitle>

      <VCardText class="pa-6">
        <!-- Selector de empresa -->
        <div class="mb-6">
          <VSelect
            v-model="selectedCompany"
            :items="companies"
            item-title="name"
            item-value="id"
            label="Seleccionar empresa"
            variant="outlined"
            placeholder="Elige una empresa..."
            clearable
            prepend-inner-icon="ri-building-line"
            :loading="loadingCompanies"
          >
            <template #item="{ props, item }">
              <VListItem v-bind="props">
                <template #prepend>
                  <VAvatar
                    size="32"
                    color="primary"
                    variant="tonal"
                    class="mr-3"
                  >
                    <VIcon size="18">ri-building-line</VIcon>
                  </VAvatar>
                </template>
                <VListItemTitle>{{ item.raw.name }}</VListItemTitle>
                <VListItemSubtitle>{{ item.raw.nit }}</VListItemSubtitle>
              </VListItem>
            </template>
          </VSelect>
        </div>

        <!-- Información del plan seleccionado -->
        <div v-if="selectedCompanyInfo" class="plan-info-card">
          <VCard 
            variant="outlined" 
            class="mb-4"
            :color="selectedCompanyInfo.plan.color"
          >
            <VCardText class="pa-4">
              <div class="d-flex align-center justify-space-between mb-3">
                <div class="d-flex align-center">
                  <VIcon 
                    :icon="selectedCompanyInfo.plan.icon" 
                    :color="selectedCompanyInfo.plan.color"
                    size="24" 
                    class="mr-3"
                  />
                  <div>
                    <h6 class="text-h6 mb-1">{{ selectedCompanyInfo.name }}</h6>
                    <p class="text-caption text-medium-emphasis mb-0">{{ selectedCompanyInfo.nit }}</p>
                  </div>
                </div>
                <VChip
                  :color="selectedCompanyInfo.plan.color"
                  variant="tonal"
                  size="small"
                >
                  {{ selectedCompanyInfo.plan.name }}
                </VChip>
              </div>

              <!-- Estadísticas del plan -->
              <VRow class="mb-3">
                <VCol cols="6">
                  <div class="text-center">
                    <div class="text-h4 font-weight-bold" :class="`text-${selectedCompanyInfo.plan.color}`">
                      {{ selectedCompanyInfo.plan.maxUsers }}
                    </div>
                    <div class="text-caption text-medium-emphasis">Usuarios máximos</div>
                  </div>
                </VCol>
                <VCol cols="6">
                  <div class="text-center">
                    <div class="text-h4 font-weight-bold" :class="`text-${availableSlots > 0 ? 'success' : 'error'}`">
                      {{ availableSlots }}
                    </div>
                    <div class="text-caption text-medium-emphasis">Espacios disponibles</div>
                  </div>
                </VCol>
              </VRow>

              <!-- Barra de progreso -->
              <div class="mb-3">
                <div class="d-flex justify-space-between align-center mb-2">
                  <span class="text-body-2">Uso actual</span>
                  <span class="text-body-2">
                    {{ selectedCompanyInfo.plan.currentUsers }}/{{ selectedCompanyInfo.plan.maxUsers }}
                  </span>
                </div>
                <VProgressLinear
                  :model-value="usagePercentage"
                  :color="usagePercentage >= 90 ? 'error' : usagePercentage >= 75 ? 'warning' : 'success'"
                  height="8"
                  rounded
                />
              </div>

              <!-- Alert si no hay espacios disponibles -->
              <VAlert
                v-if="availableSlots <= 0"
                type="error"
                variant="tonal"
                class="mb-0"
              >
                <template #prepend>
                  <VIcon>ri-error-warning-line</VIcon>
                </template>
                Esta empresa ha alcanzado el límite máximo de usuarios. 
                <strong>No se pueden crear más cuentas.</strong>
              </VAlert>

              <!-- Alert si quedan pocos espacios -->
              <VAlert
                v-else-if="availableSlots <= 2"
                type="warning"
                variant="tonal"
                class="mb-0"
              >
                <template #prepend>
                  <VIcon>ri-alert-line</VIcon>
                </template>
                Quedan solo <strong>{{ availableSlots }} espacios</strong> disponibles. 
                Considera actualizar el plan pronto.
              </VAlert>
            </VCardText>
          </VCard>
        </div>

        <!-- Placeholder cuando no hay empresa seleccionada -->
        <div v-else class="text-center py-8">
          <VIcon 
            icon="ri-building-line" 
            size="64" 
            color="grey-lighten-2" 
            class="mb-4"
          />
          <p class="text-body-1 text-medium-emphasis mb-0">
            Selecciona una empresa para ver la información del plan
          </p>
        </div>
      </VCardText>

      <VCardActions class="pa-6 pt-0">
        <VSpacer />
        <VBtn
          variant="outlined"
          @click="close"
        >
          Cancelar
        </VBtn>
        <VBtn
          color="primary"
          :disabled="!selectedCompany || availableSlots <= 0"
          @click="createUser"
        >
          <VIcon start>ri-user-add-line</VIcon>
          Crear Usuario
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, computed, defineEmits, onMounted } from 'vue'

const emit = defineEmits(['close'])

// Estados reactivos
const selectedCompany = ref(null)
const loadingCompanies = ref(false)

// Datos falsos de empresas con sus planes
const companies = ref([
  {
    id: 1,
    name: 'TechCorp Solutions S.A.S',
    nit: '900.123.456-7',
    plan: {
      id: 1,
      name: 'Plan Empresarial',
      maxUsers: 50,
      currentUsers: 23,
      color: 'primary',
      icon: 'ri-vip-crown-line'
    }
  },
  {
    id: 2,
    name: 'Innovación Digital Ltda',
    nit: '800.987.654-3',
    plan: {
      id: 2,
      name: 'Plan Profesional',
      maxUsers: 25,
      currentUsers: 24,
      color: 'success',
      icon: 'ri-medal-line'
    }
  },
  {
    id: 3,
    name: 'StartUp Creativa S.A.S',
    nit: '901.456.789-2',
    plan: {
      id: 3,
      name: 'Plan Básico',
      maxUsers: 10,
      currentUsers: 3,
      color: 'info',
      icon: 'ri-rocket-line'
    }
  },
  {
    id: 4,
    name: 'Mega Corporation S.A',
    nit: '890.111.222-9',
    plan: {
      id: 4,
      name: 'Plan Enterprise',
      maxUsers: 100,
      currentUsers: 87,
      color: 'purple',
      icon: 'ri-building-2-line'
    }
  },
  {
    id: 5,
    name: 'PyME Tradicional Ltda',
    nit: '800.555.666-1',
    plan: {
      id: 5,
      name: 'Plan Básico',
      maxUsers: 5,
      currentUsers: 5,
      color: 'warning',
      icon: 'ri-store-line'
    }
  }
])

// Computed properties
const selectedCompanyInfo = computed(() => {
  if (!selectedCompany.value) return null
  return companies.value.find(c => c.id === selectedCompany.value)
})

const availableSlots = computed(() => {
  if (!selectedCompanyInfo.value) return 0
  return selectedCompanyInfo.value.plan.maxUsers - selectedCompanyInfo.value.plan.currentUsers
})

const usagePercentage = computed(() => {
  if (!selectedCompanyInfo.value) return 0
  const { currentUsers, maxUsers } = selectedCompanyInfo.value.plan
  return (currentUsers / maxUsers) * 100
})

// Métodos
function close() {
  emit('close')
}

function createUser() {
  if (!selectedCompany.value || availableSlots.value <= 0) return
  
  // Aquí iría la lógica para crear el usuario
  console.log('Creando usuario para empresa:', selectedCompanyInfo.value.name)
  
  // Simular proceso de creación
  // En la implementación real aquí harías la llamada a la API
  
  close()
}

// Simular carga de empresas
onMounted(() => {
  loadingCompanies.value = true
  setTimeout(() => {
    loadingCompanies.value = false
  }, 800)
})
</script>

<style scoped>
.plan-info-card {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
