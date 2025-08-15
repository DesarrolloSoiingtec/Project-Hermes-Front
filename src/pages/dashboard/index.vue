<template>
  <div class="dashboard-container">
    <!-- Header profesional -->
    <VCard class="dashboard-header mb-8" elevation="0" variant="outlined">
      <VCardText class="pa-6">
        <div class="d-flex justify-space-between align-center">
          <div>
            <h1 class="text-h4 font-weight-bold text-primary mb-1">Dashboard</h1>
            <p class="text-body-1 text-medium-emphasis mb-0">{{ getCurrentDateTime() }}</p>
          </div>
          <div class="d-flex align-center ga-4">
            <VTextField
              v-model="startDate"
              type="date"
              variant="outlined"
              density="compact"
              hide-details
              label="Fecha inicial"
              class="date-picker"
            />
            <VTextField
              v-model="endDate"
              type="date"
              variant="outlined"
              density="compact"
              hide-details
              label="Fecha final"
              class="date-picker"
            />
            <VBtn
              variant="outlined"
              color="primary"
              prepend-icon="ri-download-line"
              size="small"
            >
              Exportar
            </VBtn>
            <VAvatar
              size="40"
              color="primary"
              variant="tonal"
            >
              <VImg v-if="userAvatar" :src="userAvatar" />
              <VIcon v-else icon="ri-user-line" />
            </VAvatar>
          </div>
        </div>
      </VCardText>
    </VCard>

    <!-- Métricas principales -->
    <VRow class="mb-6">
      <VCol
        v-for="(metric, index) in metrics"
        :key="index"
        cols="12"
        sm="6"
        md="3"
      >
        <VCard
          class="metric-card"
          elevation="0"
          variant="outlined"
        >
          <VCardText class="pa-6">
            <!-- Skeleton Loading -->
            <div v-if="isLoadingMetrics" class="skeleton-content">
              <div class="d-flex align-center justify-space-between mb-3">
                <VSkeleton type="avatar" width="24" height="24" />
                <VSkeleton type="chip" width="60" height="24" />
              </div>
              <VSkeleton type="heading" class="mb-2" width="80%" />
              <VSkeleton type="text" width="100%" class="mb-1" />
              <VSkeleton type="text" width="60%" />
            </div>
            
            <!-- Contenido real -->
            <div v-else class="metric-content">
              <div class="d-flex align-center justify-space-between mb-3">
                <VIcon
                  :icon="metric.icon"
                  :color="metric.color"
                  size="24"
                />
                <VChip
                  :color="metric.trend === 'up' ? 'success' : 'error'"
                  variant="tonal"
                  size="small"
                  :prepend-icon="metric.trend === 'up' ? 'ri-arrow-up-line' : 'ri-arrow-down-line'"
                >
                  {{ metric.change }}
                </VChip>
              </div>
              <h3 class="text-h5 font-weight-bold mb-1">{{ metric.value }}</h3>
              <p class="text-body-2 text-medium-emphasis mb-0">{{ metric.title }}</p>
              <p class="text-caption text-disabled">{{ metric.subtitle }}</p>
            </div>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <!-- Acciones rápidas -->
    <VCard class="mb-6" elevation="0" variant="outlined">
      <VCardItem>
        <VCardTitle class="text-h6 font-weight-medium">Acciones Rápidas</VCardTitle>
      </VCardItem>
      <VCardText>
        <VRow>
          <VCol
            v-for="(action, index) in quickActions"
            :key="index"
            cols="12"
            sm="6"
            md="3"
          >
            <VBtn
              :color="action.color"
              variant="tonal"
              size="large"
              block
              class="quick-action-btn"
              @click="navigateTo(action.route)"
            >
              <VIcon :icon="action.icon" start />
              {{ action.title }}
            </VBtn>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Actividad reciente -->
    <VRow>
      <VCol cols="12" md="8">
        <VCard elevation="0" variant="outlined">
          <VCardItem>
            <VCardTitle class="text-h6 font-weight-medium">Blog y noticias</VCardTitle>
            <template #append>
              <VBtn
                variant="text"
                color="primary"
                size="small"
                append-icon="ri-arrow-right-line"
              >
                Ver todo
              </VBtn>
            </template>
          </VCardItem>
          <VDivider />
          <VCardText class="pa-0">
            <VList lines="two">
              <VListItem
                v-for="(activity, index) in recentActivity"
                :key="index"
                class="activity-item"
                :class="{ 'clickable': activity.clickable }"
                @click="handleActivityClick(activity)"
              >
                <template #prepend>
                  <VAvatar
                    :color="activity.color"
                    variant="tonal"
                    size="40"
                  >
                    <VIcon :icon="activity.icon" />
                  </VAvatar>
                </template>
                <VListItemTitle class="font-weight-medium">
                  {{ activity.title }}
                </VListItemTitle>
                <VListItemSubtitle class="text-medium-emphasis">
                  {{ activity.description }}
                </VListItemSubtitle>
                <template #append>
                  <span class="text-caption text-disabled">{{ activity.time }}</span>
                </template>
              </VListItem>
            </VList>
          </VCardText>
        </VCard>
      </VCol>
      
      <VCol cols="12" md="4">
        <VCard elevation="0" variant="outlined" class="h-100">
          <VCardItem>
            <VCardTitle class="text-h6 font-weight-medium">Recursos utilizados</VCardTitle>
          </VCardItem>
          <VDivider />
          <VCardText>
            <div class="system-info">
              <div class="info-item mb-4">
                <div class="d-flex justify-space-between align-center mb-2">
                  <span class="text-body-2 font-weight-medium">Correos rebotados</span>
                  <span class="text-body-2 font-weight-bold">{{ calculateBouncePercentage() }}%</span>
                </div>
                <VProgressLinear
                  :model-value="parseFloat(calculateBouncePercentage())"
                  color="error"
                  height="6"
                  rounded
                />
              </div>
              
              <div class="info-item mb-4">
                <div class="d-flex justify-space-between align-center mb-2">
                  <span class="text-body-2 font-weight-medium">Correos recepcionados</span>
                  <span class="text-body-2 font-weight-bold">0%</span>
                </div>
                <VProgressLinear
                  :model-value="0"
                  color="warning"
                  height="6"
                  rounded
                />
              </div>
              
              <div class="info-item">
                <div class="d-flex justify-space-between align-center mb-2">
                  <span class="text-body-2 font-weight-medium">Almacenamiento</span>
                  <span class="text-body-2 font-weight-bold">0%</span>
                </div>
                <VProgressLinear
                  :model-value="0"
                  color="success"
                  height="6"
                  rounded
                />
              </div>
            </div>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <!-- Modal de Próxima Fecha de Pago -->
    <VDialog
      v-model="showPaymentDialog"
      max-width="500"
      persistent
    >
      <VCard>
        <VCardItem>
          <VCardTitle class="d-flex align-center mb-3 justify-space-between">
            <div class="d-flex align-center">
              <VIcon 
          icon="ri-calendar-schedule-line" 
          color="warning" 
          size="24" 
          class="mr-3"
              />
              Próxima fecha de pago
            </div>
            <VBtn
              icon
              variant="text"
              color="error"
              size="small"
              @click="showPaymentDialog = false"
              aria-label="Cerrar"
            >
              <VIcon icon="ri-close-line" />
            </VBtn>
          </VCardTitle>
        </VCardItem>
        
        <VDivider />
        
        <VCardText class="pa-6">
          <div class="text-center">
            <VIcon 
              icon="ri-calendar-check-line" 
              size="64" 
              color="warning" 
              class="mb-4"
            />
            <h3 class="text-h5 font-weight-bold mb-3">
              Tu próxima fecha de pago es:
            </h3>
            <VChip
              color="warning"
              variant="tonal"
              size="large"
              class="mb-4 payment-date-chip"
            >
              <VIcon icon="ri-calendar-line" start />
              1 de Septiembre, 2025
            </VChip>
            <p class="text-body-1 text-medium-emphasis mb-0">
              Te enviaremos un recordatorio por correo electrónico 3 días antes de la fecha de vencimiento.
            </p>
          </div>
        </VCardText>
        
        <VDivider />
        
        <VCardActions class="pa-4 justify-center">
          <VBtn
            color="secundary"
            variant="text"
            prepend-icon="ri-calendar-line"
            @click="addToCalendar"
          >
            Añadir al calendario
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Modal de Actualización de Servicios -->
    <VDialog
      v-model="showEventDialog"
      max-width="700"
      persistent
    >
      <eventPageComponent @close="showEventDialog = false" />
    </VDialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { $api } from '@/utils/api'
import eventPageComponent from './eventPageComponent.vue'

const router = useRouter()

// Referencias para datos del usuario
const userAvatar = ref(null)
const userDisplayName = ref('Usuario')
const startDate = ref('')
const endDate = ref('')
const isLoadingMetrics = ref(true)
const showPaymentDialog = ref(false)
const showEventDialog = ref(false)

// Métricas principales (reactivas)
const metrics = ref([
  {
    title: 'Correos Enviados',
    subtitle: 'Entre fechas',
    value: '0',
    icon: 'ri-mail-send-line',
    color: 'info',
    change: '+0%',
    trend: 'up'
  },
  {
    title: 'Correos Rebotados',
    subtitle: 'Entre fechas',
    value: '0',
    icon: 'ri-mail-close-line',
    color: 'error',
    change: '+0%',
    trend: 'up'
  },
  {
    title: 'Conteo de Destinatarios',
    subtitle: 'Entre fechas',
    value: '0',
    icon: 'ri-contacts-line',
    color: 'success',
    change: '+0%',
    trend: 'up'
  },
  {
    title: 'Costo Total',
    subtitle: 'En USD',
    value: '$0,00',
    icon: 'ri-money-dollar-circle-line',
    color: 'warning',
    change: '+0%',
    trend: 'up'
  }
])

// Función para obtener datos del dashboard
const fetchDashboardData = async () => {
  try {
    isLoadingMetrics.value = true
    
    const response = await $api('4e975d0e-1021-45bf-acc8-bd5499a2afaf/dashboard/data', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener información del dashboard:', response)
      }
    })
    
    console.log('Datos del dashboard recibidos:', response)
    
    // Simular un pequeño delay para mostrar mejor el skeleton (opcional)
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // Actualizar las métricas con los datos recibidos
    if (response) {
      // Función para formatear números con comas
      const formatNumber = (num) => {
        return new Intl.NumberFormat('es-ES').format(num)
      }
      
      // Actualizar Correos Enviados
      metrics.value[0].value = formatNumber(response.enviados || 0)
      metrics.value[0].subtitle = `${response.enviados || 0} entre fechas`
      
      // Actualizar Correos Recibidos
      metrics.value[1].value = formatNumber(response.recibidos || 0)
      metrics.value[1].subtitle = `${response.recibidos || 0} entre fechas`
      
      // Actualizar Destinatarios
      metrics.value[2].value = formatNumber(response.destinatarios || 0)
      metrics.value[2].subtitle = `${response.destinatarios || 0} entre fechas`
      
      // Actualizar Costo (formateado en USD)
      const costoFormateado = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2
      }).format(response.costo || 0)
      metrics.value[3].value = costoFormateado
      metrics.value[3].subtitle = `Costo total en USD`
    }
    
  } catch (error) {
    console.error('Error en la petición del dashboard:', error)
  } finally {
    isLoadingMetrics.value = false
  }
}

// Cargar datos del usuario desde localStorage al montar el componente
onMounted(() => {
  try {
    const userDataStr = localStorage.getItem('user')
    if (userDataStr) {
      const userData = JSON.parse(userDataStr)
      if (userData.avatar_url) {
        userAvatar.value = userData.avatar_url
      }
      if (userData.name) {
        userDisplayName.value = userData.name
      }
    }
  } catch (error) {
    console.error('Error al cargar datos del usuario:', error)
  }

  // Establecer fechas por defecto (últimos 7 días) usando fecha local
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  
  const sevenDaysAgo = new Date(today)
  sevenDaysAgo.setDate(today.getDate() - 7)
  const sevenYear = sevenDaysAgo.getFullYear()
  const sevenMonth = String(sevenDaysAgo.getMonth() + 1).padStart(2, '0')
  const sevenDay = String(sevenDaysAgo.getDate()).padStart(2, '0')
  
  endDate.value = `${year}-${month}-${day}`
  startDate.value = `${sevenYear}-${sevenMonth}-${sevenDay}`
  
  // Obtener datos del dashboard
  fetchDashboardData()
})

// Acciones rápidas
const quickActions = [
  {
    title: 'Redactar correo',
    icon: 'ri-add-line',
    color: 'primary',
    route: '/correos'
  },
  {
    title: 'Suscripción',
    icon: 'ri-task-line',
    color: 'success',
    route: '/tasks/new'
  },
  {
    title: 'Ver Reportes',
    icon: 'ri-bar-chart-line',
    color: 'info',
    route: '/reports'
  },
  {
    title: 'Configuración',
    icon: 'ri-settings-line',
    color: 'warning',
    route: '/settings'
  }
]

// Actividad reciente
const recentActivity = [
  {
    title: 'Actualización de servicios',
    description: 'Agendado para: 05/08/2025 10:00 AM',
    time: 'Hace 2h',
    icon: 'ri-folder-add-line',
    color: 'primary',
    clickable: true,
    action: 'showEventDialog'
  },
  {
    title: 'Próxima fecha de pago',
    description: 'Recordar: 06/09/2025',
    time: 'Hace 4h',
    icon: 'ri-calendar-schedule-line',
    color: 'warning',
    clickable: true,
    action: 'showPaymentDialog'
  },
  {
    title: 'Factura generada',
    description: 'Ya puedes acceder a tu factura de Julio de 2025',
    time: 'Hace 1d',
    icon: 'ri-file-text-line',
    color: 'info',
    clickable: true,
    url: 'https://documentview.siigo.com/document?data=XOtJbdH5f5r7GKfl2NDfrjF3pF%2FgqL%2F4i4jiWqHobVZ621RUlQUg61K421ab0%2BHhMdhLN0rSbYwEFzSXKWaBIEhR%2B2UudjEm5sKysnJ6LcLAup1xQpZwYxMSRvF3WivX&extraFields=MjpTT0xVQ0lPTkVTSU5GT1JNQVRJQ0FTRUlOR0VOSUVSSUFERVRFTEVDT01VTklDQUNJT05FU1NBUzoxMjkyMjE5OkZhbHNlOjlkYWZmNzhiLTdjZGYtNDg2Yy1hOWUzLWEzZThiZjhkNTZjNjpGYWxzZQ%3D%3D'
  }
]

// Obtener fecha y hora actual formateada
const getCurrentDateTime = () => {
  const now = new Date()
  const options = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  }
  return now.toLocaleDateString('es-ES', options)
}

// Función para navegar a rutas
const navigateTo = (route) => {
  router.push(route)
}

// Función para manejar clics en elementos de actividad
const handleActivityClick = (activity) => {
  if (activity.clickable && activity.url) {
    window.open(activity.url, '_blank')
  } else if (activity.clickable && activity.action === 'showPaymentDialog') {
    showPaymentDialog.value = true
  } else if (activity.clickable && activity.action === 'showEventDialog') {
    showEventDialog.value = true
  }
}

// Función para calcular el porcentaje de rebote
const calculateBouncePercentage = () => {
  const enviados = parseInt(metrics.value[0].value.replace(/,/g, '')) || 0
  const rebotados = parseInt(metrics.value[1].value.replace(/,/g, '')) || 0
  
  if (enviados === 0) return '0'
  
  const percentage = (rebotados / enviados) * 100
  return percentage.toFixed(1)
}

// Función para agregar recordatorio al calendario
const addToCalendar = () => {
  const event = {
    title: 'Fecha de Pago - Hermes',
    start: '2025-09-01',
    description: 'Recordatorio: Próxima fecha de pago del servicio'
  }
  
  // Crear URL para Google Calendar
  const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=20250901/20250901&details=${encodeURIComponent(event.description)}`
  
  window.open(googleCalendarUrl, '_blank')
  showPaymentDialog.value = false
}

definePage({
  meta: {
    permission: 'all'
  },
})
</script>

<style scoped>
/* Usar variables CSS de Vuetify para soporte de temas */
.dashboard-container {
  padding: 24px;
  background-color: rgb(var(--v-theme-background));
  min-height: 100vh;
}

.dashboard-header {
  background-color: rgb(var(--v-theme-surface));
  border-radius: 8px;
}

.date-picker {
  min-width: 150px;
}

.metric-card {
  transition: all 0.2s ease;
  background-color: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-theme-on-surface), 0.20) !important;
}

.metric-card:hover {
  box-shadow: 0 4px 12px rgba(var(--v-theme-primary), 0.18);
  border-color: rgb(var(--v-theme-primary)) !important;
  background-color: rgba(var(--v-theme-primary), 0.08);
  /* Opcional: color de texto más visible en hover */
}

.skeleton-content {
  min-height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.metric-content {
  min-height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.quick-action-btn {
  height: 56px;
  font-weight: 500;
  text-transform: none;
  letter-spacing: normal;
}

.activity-item {
  padding: 16px 24px;
  transition: background-color 0.2s ease;
}

.activity-item.clickable {
  cursor: pointer;
}

.activity-item.clickable:hover {
  background-color: rgba(var(--v-theme-primary), 0.08);
}

.activity-item:not(:last-child) {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}

.system-info .info-item {
  padding: 0;
}

/* Usar variables de tema en lugar de colores fijos */
.v-card {
  background-color: rgb(var(--v-theme-surface)) !important;
}

/* Tipografía usando variables de tema */
.text-h4 {
  color: rgb(var(--v-theme-on-surface));
}

.text-h6 {
  color: rgb(var(--v-theme-on-surface));
}

.text-medium-emphasis {
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.text-disabled {
  color: rgba(var(--v-theme-on-surface), 0.4);
}

/* Responsive adjustments */
@media (max-width: 960px) {
  .dashboard-container {
    padding: 16px;
  }
  
  .dashboard-header {
    padding: 16px;
  }
  
  .dashboard-header .d-flex {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
}

/* Mejoras adicionales para tema oscuro */
.v-list-item:hover {
  background-color: rgba(var(--v-theme-on-surface), 0.04);
}

.v-progress-linear {
  background-color: rgba(var(--v-theme-on-surface), 0.1);
}

/* Estilos para el modal de fecha de pago */
.payment-date-chip {
  font-size: 1.1rem;
  font-weight: 600;
  padding: 12px 24px;
  height: auto;
}

.v-dialog .v-card {
  border-radius: 16px;
}

.v-dialog .v-card-item {
  padding: 20px 24px 16px;
}

.v-dialog .v-card-actions {
  background-color: #fff;
}
</style>
