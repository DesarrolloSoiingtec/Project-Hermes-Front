<template>
  <div class="pa-4">
    <!-- Tarjeta simple con título y botón -->
    <v-card class="mb-6" elevation="2">
      <v-card-item>
        <div class="d-flex align-center">
          <v-avatar
            size="40"
            color="primary"
            variant="tonal"
            class="mr-3"
          >
            <v-icon>ri-mail-send-line</v-icon>
          </v-avatar>
          <div class="flex-grow-1">
            <v-card-title class="text-h5 pa-0">Eventos por correo</v-card-title>
            <v-card-subtitle class="pa-0">
              Administra tu base de contactos
            </v-card-subtitle>
          </div>
          <div class="d-flex align-center ga-3">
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
              color="secondary"
              prepend-icon="ri-search-line"
              size="small"
            >
              Buscar
            </VBtn>
          </div>
        </div>
      </v-card-item>
    </v-card>

    <!-- Tabla de destinatarios -->
    <VCard>
      <VCardText>
        <div class="d-flex align-center justify-space-between mb-4 px-2">
          <!-- Contador de registros (izquierda) -->
          <div class="d-flex align-center ga-2">
            <v-icon size="20" color="info">ri-file-list-3-line</v-icon>
            <span class="text-body-2 font-weight-medium text-medium-emphasis">
              Total de registros:
            </span>
            <v-chip 
              size="small" 
              color="info" 
              variant="tonal"
              @click="clearAllFilters"
              style="cursor:pointer"
              class="position-relative"
            >
              {{ filteredData.length }}
              <!-- Indicador visual cuando no hay filtros activos -->
              <v-icon 
                v-if="!showErrorEventsOnly && !showBouncedEventsOnly && !searchQuery" 
                size="12" 
                class="ml-1"
              >
                ri-check-line
              </v-icon>
            </v-chip>

            <span class="text-body-2 font-weight-medium text-medium-emphasis ml-3">
              No entregados:
            </span>
            <v-chip
              size="small"
              :color="showErrorEventsOnly ? 'error' : 'error'"
              :variant="showErrorEventsOnly ? 'flat' : 'tonal'"
              @click="getEventError"
              style="cursor:pointer"
              class="position-relative"
            >
              {{ countEventError }}
              <!-- Indicador visual cuando el filtro está activo -->
              <v-icon 
                v-if="showErrorEventsOnly" 
                size="12" 
                class="ml-1"
              >
                ri-check-line
              </v-icon>
            </v-chip>

            <span class="text-body-2 font-weight-medium text-medium-emphasis ml-3">
              Rebotados:
            </span>
            <v-chip
              size="small"
              :color="showBouncedEventsOnly ? 'warning' : 'warning'"
              :variant="showBouncedEventsOnly ? 'flat' : 'tonal'"
              @click="getBouncedEvents"
              style="cursor:pointer"
              class="position-relative"
            >
              {{ countBouncedEvents }}
              <!-- Indicador visual cuando el filtro está activo -->
              <v-icon 
                v-if="showBouncedEventsOnly" 
                size="12" 
                class="ml-1"
              >
                ri-check-line
              </v-icon>
            </v-chip>
          </div>

          <!-- Botón de actualización y buscador (derecha) -->
          <div class="d-flex align-center ga-3">
            <!-- Botón para limpiar filtros -->
            <VBtn
              v-if="showErrorEventsOnly || showBouncedEventsOnly || searchQuery"
              icon
              variant="tonal"
              color="error"
              size="small"
              @click="clearAllFilters"
              title="Limpiar todos los filtros"
            >
              <VIcon>ri-filter-off-line</VIcon>
            </VBtn>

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

        <VDataTable
          :headers="headers"
          :items="filteredData"
          :items-per-page="5"
          :items-per-page-options="[
            { value: 5, title: '5' },
            { value: 10, title: '10' },
            { value: 25, title: '25' },
            { value: 50, title: '50' },
            { value: -1, title: 'Todos' }
          ]"
          class="text-no-wrap"
          items-per-page-text="Filas por página:"
          item-value="_uniqueId"
          :key="filteredData.length"
        >
          <template #item.id="{ item }">
            <span class="text-h6">{{ item.id }}</span>
          </template>
          <template #item.estadoEvento="{ item }">
            <VChip
              :color="getEventTypeColor(item.estadoEvento)"
              size="small"
              variant="tonal"
              :prepend-icon="getEventTypeIcon(item.estadoEvento)"
              @click="verEvento(item)"
              style="cursor: pointer"
              class="hover-effect"
            >
              {{ getEventTypeLabel(item.estadoEvento) }}
            </VChip>
          </template>
          <template #item.accion="{ item }">
            <div class="d-flex ga-2">
              <IconBtn 
                color="info" 
                size="small"
                @click="reenviar(item)"
              >
                <VIcon icon="ri-loop-left-line" />
              </IconBtn>
              <IconBtn 
                color="error" 
                size="small"
                @click="deshabilitar(item)"
              >
                <VIcon icon="ri-prohibited-2-line" />
              </IconBtn>
            </div>
          </template>
        </VDataTable>
      </VCardText>
    </VCard>
   
    <!-- Dialog para mostrar eventos -->
    <VDialog v-model="dialogEvents" max-width="800">
      <VCard>
        <VCardTitle class="d-flex align-center ga-3 pa-6">
          <VIcon color="primary">ri-timeline-view</VIcon>
          <div>
            <div class="text-h5">Eventos del Email</div>
            <div class="text-body-2 text-medium-emphasis">
              {{ selectedItemEvents?.email }}
            </div>
          </div>
          <VSpacer />
          <VBtn
            icon
            variant="text"
            size="small"
            @click="dialogEvents = false"
          >
            <VIcon>ri-close-line</VIcon>
          </VBtn>
        </VCardTitle>
        
        <VDivider />
        
        <VCardText class="pa-6">
          <div v-if="eventsData.length === 0" class="text-center py-8">
            <VIcon size="48" color="grey-lighten-1">ri-inbox-line</VIcon>
            <div class="text-body-1 mt-4">No hay eventos registrados</div>
          </div>
          
          <div v-else>
            <!-- Resumen de eventos -->
            <div class="mb-6">
              <div class="text-subtitle-1 mb-3">Resumen de eventos</div>
              <div class="d-flex ga-2 flex-wrap">
                <VChip
                  v-for="(count, eventType) in eventsSummary"
                  :key="eventType"
                  :color="getEventTypeColor(eventType)"
                  size="small"
                  variant="tonal"
                >
                  {{ getEventTypeLabel(eventType) }}: {{ count }}
                </VChip>
              </div>
            </div>

            <VDivider class="mb-4" />

            <!-- Lista de eventos -->
            <div class="text-subtitle-1 mb-3">Historial de eventos</div>
            
            <VTimeline density="compact" side="end">
              <VTimelineItem
                v-for="(event, index) in sortedEvents"
                :key="event.id"
                :dot-color="getEventTypeColor(event.event_type)"
                size="small"
              >
                <template #icon>
                  <VIcon size="16" :color="getEventTypeColor(event.event_type)">
                    {{ getEventTypeIcon(event.event_type) }}
                  </VIcon>
                </template>
                
                <VCard variant="tonal" :color="getEventTypeColor(event.event_type)">
                  <VCardText class="pa-4">
                    <div class="d-flex align-center justify-space-between mb-2">
                      <VChip
                        :color="getEventTypeColor(event.event_type)"
                        size="small"
                        variant="flat"
                      >
                        {{ getEventTypeLabel(event.event_type) }}
                      </VChip>
                      <span class="text-caption text-medium-emphasis">
                        {{ formatDate(event.timestamp) }}
                      </span>
                    </div>
                    
                    <div class="text-body-2 mb-2">
                      <strong>ID del evento:</strong> {{ event.external_event_id }}
                    </div>
                    
                    <div class="text-body-2">
                      <strong>Procesado:</strong> {{ formatDate(event.inserted_at) }}
                    </div>
                  </VCardText>
                </VCard>
              </VTimelineItem>
            </VTimeline>
          </div>
        </VCardText>
        
        <VDivider />
        
        <VCardActions class="pa-6">
          <VSpacer />
          <VBtn
            color="primary"
            variant="text"
            @click="dialogEvents = false"
          >
            Cerrar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Modal de carga -->
    <VDialog v-model="loadingDialog" persistent max-width="400">
      <VCard class="pa-6 text-center">
        <VCardText>
          <div class="mb-4">
            <VProgressCircular
              indeterminate
              color="primary"
              size="64"
              width="4"
            />
          </div>
          
          <div class="text-h6 mb-2">Actualizando datos</div>
          <div class="text-body-2 text-medium-emphasis">
            Cargando nuevos datos, por favor espere...
          </div>
        </VCardText>
      </VCard>
    </VDialog>

  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { $api } from '@/utils/api'
import { get } from '@vueuse/core'

const dialogEvents = ref(false)
const selectedItemEvents = ref(null)
const eventsData = ref([])
const allMessagesData = ref([])
const isLoading = ref(false)
const loadingDialog = ref(false)

const eventsSummary = computed(() => {
  const summary = {}
  eventsData.value.forEach(event => {
    const eventType = event.event_type
    summary[eventType] = (summary[eventType] || 0) + 1
  })
  return summary
})

// Variable computada para eventos ordenados por fecha
const sortedEvents = computed(() => {
  return [...eventsData.value].sort((a, b) => 
    new Date(b.timestamp) - new Date(a.timestamp)
  )
})

const refreshData = async () => {
  isLoading.value = true
  loadingDialog.value = true
  
  try {
    console.log('Iniciando actualización de datos...')
    
    // Pequeña demora para que se vea el modal (opcional)
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // Llamar a la función que obtiene los datos
    await fetchRecipientsData()
    
    console.log('Datos actualizados correctamente')
    
  } catch (error) {
    console.error('Error al actualizar los datos:', error)
    
    // Opcional: Mostrar mensaje de error
    // Podrías añadir un snackbar o alert aquí si quieres
    
  } finally {
    // Cerrar el modal y detener el loading
    isLoading.value = false
    loadingDialog.value = false
  }
}

const showErrorEventsOnly = ref(false)
const showBouncedEventsOnly = ref(false)

const getEventError = async () => {
  try {
    console.log("Filtrando eventos con error...")
    
    // Alternar el estado del filtro
    showErrorEventsOnly.value = !showErrorEventsOnly.value
    
    // Si se activa este filtro, desactivar el de rebotados
    if (showErrorEventsOnly.value) {
      showBouncedEventsOnly.value = false
    }
    
    console.log("Filtro de eventos con error:", showErrorEventsOnly.value ? "ACTIVADO" : "DESACTIVADO")
    
  } catch (error) {
    console.error('Error al filtrar los eventos con error:', error)
  }
}

const getBouncedEvents = async () => {
  try {
    console.log("Filtrando eventos rebotados...")
    
    // Alternar el estado del filtro
    showBouncedEventsOnly.value = !showBouncedEventsOnly.value
    
    // Si se activa este filtro, desactivar el de errores
    if (showBouncedEventsOnly.value) {
      showErrorEventsOnly.value = false
    }
    
    console.log("Filtro de eventos rebotados:", showBouncedEventsOnly.value ? "ACTIVADO" : "DESACTIVADO")
    
  } catch (error) {
    console.error('Error al filtrar los eventos rebotados:', error)
  }
}

// Función para obtener el color según el tipo de evento
const getEventTypeColor = (eventType) => {
  switch (eventType) {
    case 'accepted': return 'info'
    case 'failed': return 'error'
    case 'deferred': return 'error'
    case 'rejected': return 'error'
    case 'complained': return 'error'
    case 'delivered': return 'success'
    case 'opened': return 'secondary'
    case 'clicked': return 'secondary'
    case 'bounced': return 'warning'
    case 'unsubscribed': return 'primary'
    case 'sent': return 'default'
    default: return 'secondary'
  }
}

// OPTIMIZACIÓN: Caché para mapear IDs de mensajes con sus datos de eventos
const messagesEventsCache = ref(new Map())

// OPTIMIZACIÓN: Función optimizada para ver eventos usando caché
const verEvento = (item) => {
  console.log('Ver evento:', item)
  
  // Usar el ID del mensaje directamente
  const cachedData = messagesEventsCache.value.get(item.id)
  
  if (cachedData && cachedData.events) {
    selectedItemEvents.value = item
    eventsData.value = cachedData.events
    dialogEvents.value = true
  } else {
    // Fallback: buscar en allMessagesData si no está en caché
    const messageWithEvents = allMessagesData.value.find(msg => msg.message.id === item.id)
    
    if (messageWithEvents && messageWithEvents.message.events) {
      selectedItemEvents.value = item
      eventsData.value = messageWithEvents.message.events
      dialogEvents.value = true
    } else {
      // Si no hay eventos, mostrar mensaje vacío
      selectedItemEvents.value = item
      eventsData.value = []
      dialogEvents.value = true
    }
  }
}

// Función para obtener la etiqueta según el tipo de evento
const getEventTypeLabel = (eventType) => {
  switch (eventType) {
    case 'accepted': return 'Aceptado'
    case 'delivered': return 'Entregado'
    case 'opened': return 'Abierto'
    case 'clicked': return 'Click'
    case 'bounced': return 'Rebotado'
    case 'complained': return 'Queja'
    case 'unsubscribed': return 'Desuscrito'
    case 'failed': return 'Fallido'
    case 'deferred': return 'Diferido'
    case 'rejected': return 'Rechazado'
    case 'sent': return 'Enviado'
    default: return eventType
  }
}

// Función para obtener el ícono según el tipo de evento
const getEventTypeIcon = (eventType) => {
  switch (eventType) {
    case 'accepted': return 'ri-check-line'
    case 'delivered': return 'ri-mail-check-line'
    case 'opened': return 'ri-mail-open-line'
    case 'clicked': return 'ri-cursor-line'
    case 'bounced': return 'ri-mail-close-line'
    case 'complained': return 'ri-spam-line'
    case 'unsubscribed': return 'ri-user-unfollow-line'
    case 'failed': return 'ri-close-circle-line'
    case 'deferred': return 'ri-time-line'
    case 'rejected': return 'ri-error-warning-line'
    case 'sent': return 'ri-mail-send-line'
    default: return 'ri-information-line'
  }
}

// OPTIMIZACIÓN: Variables y funciones de filtrado optimizadas
const searchQuery = ref('')

// OPTIMIZACIÓN: Computed optimizado para identificar registros con errores usando Set (O(1) lookup)
const errorRecordsSet = computed(() => {
  const errorIds = new Set()
  
  allMessagesData.value.forEach(messageItem => {
    const events = messageItem.message?.events || []
    const hasErrorEvent = events.some(event => 
      ['failed', 'deferred', 'rejected', 'complained'].includes(event.event_type)
    )
    
    if (hasErrorEvent) {
      // Agregar los _uniqueId de las filas que corresponden a este mensaje
      data.value.forEach(row => {
        if (row.id === messageItem.message.id) {
          errorIds.add(row._uniqueId)  // Usar el ID único interno
        }
      })
    }
  })
  
  return errorIds
})

const bouncedRecordsSet = computed(() => {
  const bouncedIds = new Set()
  
  allMessagesData.value.forEach(messageItem => {
    const events = messageItem.message?.events || []
    const hasBouncedEvent = events.some(event => 
      event.event_type === 'bounced'
    )
    
    if (hasBouncedEvent) {
      // Agregar los _uniqueId de las filas que corresponden a este mensaje
      data.value.forEach(row => {
        if (row.id === messageItem.message.id) {
          bouncedIds.add(row._uniqueId)  // Usar el ID único interno
        }
      })
    }
  })
  
  return bouncedIds
})

// OPTIMIZACIÓN: Función optimizada de filtrado con múltiples mejoras de rendimiento
const filteredData = computed(() => {
  const startTime = performance.now()
  
  let result = data.value
  
  // Optimización 1: Filtro de búsqueda por email mejorado
  if (searchQuery.value && searchQuery.value.trim() !== '') {
    const query = searchQuery.value.trim().toLowerCase()
    
    // Usar una expresión más eficiente
    result = result.filter(item => {
      const email = item.email?.toLowerCase() || ''
      return email.includes(query)
    })
  }
  
  // Optimización 2: Filtro de eventos con error usando Set (O(1) lookup)
  if (showErrorEventsOnly.value) {
    result = result.filter(item => errorRecordsSet.value.has(item.id))
  }
  
  // Optimización 3: Filtro de eventos rebotados usando Set (O(1) lookup)
  if (showBouncedEventsOnly.value) {
    result = result.filter(item => bouncedRecordsSet.value.has(item.id))
  }
  
  const endTime = performance.now()
  console.log(`Filtrado completado en ${(endTime - startTime).toFixed(2)}ms - ${result.length} resultados`)
  
  return result
})

// Función para limpiar todos los filtros
const clearAllFilters = () => {
  const wasFiltered = searchQuery.value || showErrorEventsOnly.value || showBouncedEventsOnly.value
  
  searchQuery.value = ''
  showErrorEventsOnly.value = false
  showBouncedEventsOnly.value = false
  
  if (wasFiltered) {
    console.log('✅ Todos los filtros han sido limpiados - Mostrando todos los registros')
  } else {
    console.log('ℹ️ No había filtros activos - Ya se muestran todos los registros')
  }
}

// Función para obtener información detallada de un registro con errores
const getErrorEventDetails = (item) => {
  const messageId = item.messageId || item.id.split('_')[0]
  const cachedData = messagesEventsCache.value.get(messageId)
  
  if (cachedData && cachedData.events) {
    const errorEvents = cachedData.events.filter(event => 
      ['failed', 'deferred', 'rejected', 'complained', 'bounced'].includes(event.event_type)
    )
    
    return {
      email: item.email,
      totalEvents: cachedData.events.length,
      errorEvents: errorEvents,
      errorEventTypes: errorEvents.map(e => e.event_type),
      latestErrorEvent: errorEvents.sort((a, b) => 
        new Date(b.timestamp) - new Date(a.timestamp)
      )[0]
    }
  }
  
  return null
}

// Variables computadas para los contadores
const completados = computed(() => {
  return data.value.filter(item => 
    item.accion === 'Entregado' || 
    item.accion === 'Leído' || 
    item.accion === 'Interacción'
  ).length
})

const pendientes = computed(() => {
  return data.value.filter(item => 
    item.accion === 'Error' || 
    item.accion === 'Baja'
  ).length
})

// Definir las variables globalmente
const countEventError = ref(0)
const countBouncedEvents = ref(0)

// OPTIMIZACIÓN: Función fetchRecipientsData optimizada con caché y procesamiento mejorado
const fetchRecipientsData = async () => {
  try {
    const response = await $api('/4e975d0e-1021-45bf-acc8-bd5499a2afaf/recipients/get/table', {
      method: 'GET',
    })

    console.log('Datos recibidos de la API:', response)
    
    // Guardar todos los datos de mensajes (incluyendo eventos)
    allMessagesData.value = response
    
    // OPTIMIZACIÓN: Crear caché optimizado de eventos por mensaje ID
    const eventsCache = new Map()
    let errorCount = 0
    let bouncedCount = 0
    
    // Procesar los datos una sola vez para optimizar rendimiento
    const processedData = []
    let uniqueRowId = 0  // Contador para IDs únicos internos
    
    response.forEach(messageItem => {
      const { message, recipients } = messageItem
      
      // OPTIMIZACIÓN: Crear caché de eventos para este mensaje
      eventsCache.set(message.id, {
        events: message.events || [],
        hasError: (message.events || []).some(event =>
          ['failed', 'rejected', 'complained', 'deferred'].includes(event.event_type)
        ),
        hasBounced: (message.events || []).some(event =>
          event.event_type === 'bounced'
        )
      })
      
      // Contar eventos de error (excluyendo bounced)
      errorCount += (message.events || []).filter(event =>
        ['failed', 'rejected', 'complained', 'deferred'].includes(event.event_type)
      ).length
      
      // Contar eventos rebotados
      bouncedCount += (message.events || []).filter(event =>
        event.event_type === 'bounced'
      ).length
      
      // Procesar cada destinatario
      recipients.forEach((recipientItem, recipientIndex) => {
        processedData.push({
          // ✅ IMPORTANTE: Mantener el ID original del mensaje para mostrar
          id: message.id,  // Este es el ID que se muestra en la tabla
          // ✅ Crear un identificador único interno para el tracking de Vue
          _uniqueId: `${message.id}_${recipientIndex}_${uniqueRowId++}`, 
          email: recipientItem.recipient.email?.trim() || '',
          startDate: formatDate(message.date_message),
          estadoEvento: getLatestEventType(message.events),
          accion: getLatestEventStatus(message.events)
        })
      })
    })
    
    // OPTIMIZACIÓN: Actualizar caché global y contadores
    messagesEventsCache.value = eventsCache
    countEventError.value = errorCount
    countBouncedEvents.value = bouncedCount
    data.value = processedData
    
    console.log('Datos procesados para la tabla:', processedData.length, 'registros')
    console.log('Conteo de eventos con error:', countEventError.value)
    console.log('Conteo de eventos rebotados:', countBouncedEvents.value)
    console.log('Caché de eventos creado con', eventsCache.size, 'entradas')
    
  } catch (error) {
    console.error('Error al obtener los datos:', error)
    allMessagesData.value = []
    messagesEventsCache.value = new Map()
    countEventError.value = 0
    countBouncedEvents.value = 0
  }
}

const getLatestEventType = (events) => {
  if (!events || events.length === 0) return 'sent'
  
  // Ordenar eventos por timestamp (más reciente primero)
  const sortedEvents = [...events].sort((a, b) => 
    new Date(b.timestamp) - new Date(a.timestamp)
  )
  
  return sortedEvents[0].event_type
}

const getLatestEventStatus = (events) => {
  if (!events || events.length === 0) return 'Enviado'
  
  // Ordenar eventos por timestamp (más reciente primero)
  const sortedEvents = [...events].sort((a, b) => 
    new Date(b.timestamp) - new Date(a.timestamp)
  )
  
  const latestEvent = sortedEvents[0]
  
  switch (latestEvent.event_type) {
    case 'delivered': return 'Entregado'
    case 'opened': return 'Leído'
    case 'clicked': return 'Interacción'
    case 'bounced': return 'Error'
    case 'complained': return 'Queja'
    case 'unsubscribed': return 'Baja'
    default: return 'Enviado'
  }
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleString('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Datos iniciales para la tabla
const data = ref([])

// Función para obtener el color según el estado
const getStatusColor = (accion) => {
  switch (accion) {
    case 'Entregado': return 'success'
    case 'Leído': return 'info'
    case 'Interacción': return 'primary'
    case 'Error': return 'error'
    case 'Baja': return 'warning'
    default: return 'default'
  }
}

const reenviar = (item) => {
  console.log('Reenviar a:', item.email)
  // Aquí puedes agregar la lógica para reenviar
}

const deshabilitar = (item) => {
  console.log('Deshabilitar:', item.email)
  // Aquí puedes agregar la lógica para deshabilitar
}

// Variables para fechas
const startDate = ref('')
const endDate = ref('')

// Variables originales (si las necesitas)
const selectedFilter = ref('Todos')
const filterOptions = ['Todos', 'Activos', 'Inactivos', 'Pausados']

// Headers de la tabla
const headers = [
  {
    title: 'ID',
    key: 'id',
  },
  {
    title: 'CORREO',
    key: 'email',
  },
  {
    title: 'FECHA Y HORA',
    key: 'startDate',
  },
  {
    title: 'ESTADO EVENTO',
    key: 'estadoEvento',
  },
  {
    title: 'ACCIÓN',
    key: 'accion',
  },
]

// Watcher para resetear página cuando cambien los filtros (opcional, más para debugging)
watch([searchQuery, showErrorEventsOnly, showBouncedEventsOnly], () => {
  console.log('🔄 Filtros cambiados - La tabla debería resetear automáticamente')
}, { immediate: false })

onMounted(() => {
  console.log('Componente montado, cargando datos...')
  fetchRecipientsData()
})
</script>

<style scoped>
.date-picker {
  min-width: 150px;
}

.hover-effect {
  transition: all 0.3s ease;
}

.hover-effect:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>
