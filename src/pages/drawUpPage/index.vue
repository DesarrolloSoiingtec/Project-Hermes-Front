<template>
  <div class="email-app">
    <!-- App Bar Principal -->

    <VContainer fluid class="pa-0 email-container">
      <VRow no-gutters class="fill-height">
        <!-- Sidebar Navegación -->
        <VCol cols="12" md="2" class="sidebar-col">
          <VCard flat class="sidebar-card fill-height" rounded="0">
            <VCardText class="pa-4">
              <!-- Botón Redactar -->
              <VBtn
                color="primary"
                block
                size="large"
                elevation="2"
                class="mb-6 compose-button"
                @click="showComposeDialog = true"
              >
                <VIcon icon="ri-edit-2-line" start />
                Redactar
              </VBtn>

              <!-- Lista de Carpetas -->
              <VList nav density="comfortable" class="folder-list">
                <VListItem
                  v-for="folder in folders"
                  :key="folder.id"
                  :value="folder.id"
                  :class="{ 'active-folder': activeFolder === folder.id }"
                  rounded="lg"
                  @click="selectFolder(folder.id)"
                >
                  <template v-slot:prepend>
                    <VIcon :icon="folder.icon" :color="activeFolder === folder.id ? 'primary' : 'grey-darken-1'" />
                  </template>
                  
                  <VListItemTitle :class="{ 'font-weight-bold': activeFolder === folder.id }">
                    {{ folder.name }}
                  </VListItemTitle>
                  
                  <template v-slot:append v-if="folder.count > 0">
                    <VChip 
                      :color="activeFolder === folder.id ? 'primary' : 'secondary'"
                      size="small"
                      variant="tonal"
                      class="count-chip"
                    >
                      {{ folder.count }}
                    </VChip>
                  </template>
                </VListItem>
              </VList>

              <VDivider class="my-4" />

              <!-- Etiquetas -->
              <div class="text-caption text-grey-darken-1 mb-3 px-4">ETIQUETAS</div>
              <VList nav density="compact">
                <VListItem
                  v-for="label in labels"
                  :key="label.id"
                  rounded="lg"
                >
                  <template v-slot:prepend>
                    <VIcon icon="ri-price-tag-3-line" :color="label.color" size="small" />
                  </template>
                  <VListItemTitle class="text-body-2">{{ label.name }}</VListItemTitle>
                </VListItem>
              </VList>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Lista de Correos -->
        <VCol cols="12" md="4" class="email-list-col">
          <VCard flat class="email-list-card fill-height" rounded="0">
            <!-- Header de Lista -->
            <VToolbar flat density="comfortable" color="surface-container">
              <VToolbarTitle class="text-h6 font-weight-bold">
                {{ getCurrentFolderName() }}
              </VToolbarTitle>
              
              <VSpacer />
              
              <VBtn icon size="small" variant="text" @click="refreshEmails">
                <VIcon icon="ri-refresh-line" />
              </VBtn>
              
              <VMenu>
                <template v-slot:activator="{ props }">
                  <VBtn icon size="small" variant="text" v-bind="props">
                    <VIcon icon="ri-filter-3-line" />
                  </VBtn>
                </template>
                <VList density="compact">
                  <VListItem @click="setFilter('all')">
                    <VListItemTitle>Todos</VListItemTitle>
                  </VListItem>
                  <VListItem @click="setFilter('unread')">
                    <VListItemTitle>No leídos</VListItemTitle>
                  </VListItem>
                  <VListItem @click="setFilter('starred')">
                    <VListItemTitle>Destacados</VListItemTitle>
                  </VListItem>
                  <VListItem @click="setFilter('attachments')">
                    <VListItemTitle>Con adjuntos</VListItemTitle>
                  </VListItem>
                </VList>
              </VMenu>
            </VToolbar>

            <!-- Barra de búsqueda -->
            <div class="pa-3 search-bar">
              <VTextField
                v-model="searchQuery"
                placeholder="Buscar en esta carpeta..."
                prepend-inner-icon="ri-search-line"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                class="search-field"
                rounded
              />
            </div>

            <VDivider />

            <!-- Lista de emails -->
            <VList class="email-list" lines="three">
              <template v-for="email in filteredEmails" :key="email.id">
                <VListItem
                  :class="{ 
                    'email-unread': !email.read,
                    'email-selected': selectedEmail?.id === email.id 
                  }"
                  @click="selectEmail(email)"
                  class="email-item"
                >
                  <template v-slot:prepend>
                    <VAvatar 
                      color="primary" 
                      size="44"
                      class="email-avatar"
                    >
                      <span class="text-white font-weight-medium">
                        {{ getInitials(email.sender) }}
                      </span>
                    </VAvatar>
                  </template>

                  <VListItemTitle class="d-flex align-center justify-space-between mb-1">
                    <span class="email-sender text-truncate">{{ email.sender }}</span>
                    <span class="email-time text-caption">{{ formatTime(email.date) }}</span>
                  </VListItemTitle>
                  
                  <VListItemSubtitle class="email-subject mb-2">
                    <div class="d-flex align-center">
                      <VIcon 
                        v-if="email.starred" 
                        icon="ri-star-fill" 
                        size="16" 
                        color="warning" 
                        class="mr-2"
                      />
                      <span class="text-truncate subject-text">{{ email.subject }}</span>
                      <VChip 
                        v-if="email.priority === 'high'" 
                        size="x-small" 
                        color="error" 
                        variant="tonal"
                        class="ml-2 priority-chip"
                      >
                        <VIcon icon="ri-alert-line" start size="12" />
                        Urgente
                      </VChip>
                    </div>
                  </VListItemSubtitle>
                  
                  <VListItemSubtitle class="email-preview">
                    {{ email.preview }}
                  </VListItemSubtitle>

                  <template v-slot:append>
                    <div class="d-flex flex-column align-center email-actions">
                      <VBtn
                        icon
                        size="x-small"
                        variant="text"
                        @click.stop="toggleStar(email)"
                        class="star-btn"
                      >
                        <VIcon 
                          :icon="email.starred ? 'ri-star-fill' : 'ri-star-line'"
                          :color="email.starred ? 'warning' : 'secondary'"
                          size="18"
                        />
                      </VBtn>
                      <VIcon 
                        v-if="email.hasAttachments" 
                        icon="ri-attachment-2" 
                        size="16"
                        color="secondary"
                        class="mt-1 attachment-icon"
                      />
                    </div>
                  </template>
                </VListItem>
                <VDivider />
              </template>
            </VList>
          </VCard>
        </VCol>

        <!-- Vista Detalle del Correo -->
        <VCol cols="12" md="6" class="email-detail-col">
          <VCard flat class="email-detail-card fill-height" rounded="0">
            <template v-if="selectedEmail">
              <!-- Toolbar de acciones -->
              <VToolbar flat density="comfortable" color="surface" class="email-toolbar">
                <VBtn icon variant="text" @click="selectedEmail = null" class="d-md-none">
                  <VIcon icon="ri-arrow-left-line" />
                </VBtn>
                
                <VSpacer />
                
                <VBtn icon variant="text" @click="archiveEmail">
                  <VIcon icon="ri-archive-line" />
                </VBtn>
                
                <VBtn icon variant="text" @click="markAsSpam">
                  <VIcon icon="ri-spam-2-line" />
                </VBtn>
                
                <VBtn icon variant="text" @click="deleteEmail">
                  <VIcon icon="ri-delete-bin-line" />
                </VBtn>
                
                <VDivider vertical class="mx-2" />
                
                <VBtn icon variant="text" @click="replyEmail">
                  <VIcon icon="ri-reply-line" />
                </VBtn>
                
                <VBtn icon variant="text" @click="replyAllEmail">
                  <VIcon icon="ri-reply-all-line" />
                </VBtn>
                
                <VBtn icon variant="text" @click="forwardEmail">
                  <VIcon icon="ri-share-forward-line" />
                </VBtn>
                
                <VMenu>
                  <template v-slot:activator="{ props }">
                    <VBtn icon variant="text" v-bind="props">
                      <VIcon icon="ri-more-2-line" />
                    </VBtn>
                  </template>
                  <VList density="compact">
                    <VListItem @click="printEmail">
                      <template v-slot:prepend>
                        <VIcon icon="ri-printer-line" />
                      </template>
                      <VListItemTitle>Imprimir</VListItemTitle>
                    </VListItem>
                    <VListItem @click="markAsUnread">
                      <template v-slot:prepend>
                        <VIcon icon="ri-mail-unread-line" />
                      </template>
                      <VListItemTitle>Marcar como no leído</VListItemTitle>
                    </VListItem>
                    <VListItem @click="addLabel">
                      <template v-slot:prepend>
                        <VIcon icon="ri-price-tag-3-line" />
                      </template>
                      <VListItemTitle>Añadir etiqueta</VListItemTitle>
                    </VListItem>
                  </VList>
                </VMenu>
              </VToolbar>

              <VDivider />

              <!-- Contenido del email -->
              <VCardText class="email-content-wrapper">
                <!-- Asunto -->
                <h2 class="text-h4 font-weight-bold mb-4 email-title">
                  {{ selectedEmail.subject }}
                </h2>

                <!-- Labels -->
                <div v-if="selectedEmail.labels?.length" class="mb-4">
                  <VChip
                    v-for="label in selectedEmail.labels"
                    :key="label"
                    :color="getLabelColor(label)"
                    size="small"
                    variant="tonal"
                    class="mr-2 mb-2 label-chip"
                  >
                    <VIcon icon="ri-price-tag-3-line" start size="14" />
                    {{ label }}
                  </VChip>
                </div>

                <!-- Información del remitente -->
                <VCard variant="outlined" class="sender-card mb-4" elevation="0">
                  <VCardText class="d-flex align-center justify-space-between pa-4">
                    <div class="d-flex align-center">
                      <VAvatar color="primary" size="48" class="mr-3 sender-avatar">
                        <span class="text-white font-weight-medium">
                          {{ getInitials(selectedEmail.sender) }}
                        </span>
                      </VAvatar>
                      <div>
                        <div class="text-h6 font-weight-medium">{{ selectedEmail.sender }}</div>
                        <div class="text-body-2 text-medium-emphasis">{{ selectedEmail.senderEmail }}</div>
                      </div>
                    </div>
                    <div class="text-right">
                      <div class="text-body-2 font-weight-medium">{{ formatFullDate(selectedEmail.date) }}</div>
                      <div class="text-caption text-medium-emphasis">{{ formatTime(selectedEmail.date) }}</div>
                    </div>
                  </VCardText>
                </VCard>

                <!-- Destinatarios -->
                <VExpansionPanels v-if="selectedEmail.cc || selectedEmail.bcc" variant="accordion" class="mb-4">
                  <VExpansionPanel elevation="0">
                    <VExpansionPanelTitle class="text-body-2">
                      Ver detalles del mensaje
                    </VExpansionPanelTitle>
                    <VExpansionPanelText>
                      <div class="text-body-2">
                        <div><strong>Para:</strong> {{ selectedEmail.recipient }}</div>
                        <div v-if="selectedEmail.cc"><strong>CC:</strong> {{ selectedEmail.cc }}</div>
                        <div v-if="selectedEmail.bcc"><strong>CCO:</strong> {{ selectedEmail.bcc }}</div>
                      </div>
                    </VExpansionPanelText>
                  </VExpansionPanel>
                </VExpansionPanels>

                <!-- Contenido del correo -->
                <div class="email-body" v-html="selectedEmail.content"></div>

                <!-- Archivos adjuntos -->
                <div v-if="selectedEmail.attachments?.length" class="attachments-section mt-6 mb-8">
                  <h3 class="text-h6 mb-3">
                    <VIcon icon="ri-attachment-2" class="mr-2" />
                    Archivos adjuntos ({{ selectedEmail.attachments.length }})
                  </h3>
                  <div class="attachments-container">
                    <VRow>
                      <VCol 
                        v-for="attachment in selectedEmail.attachments" 
                        :key="attachment.id"
                        cols="12" sm="6" md="4"
                      >
                        <VCard 
                          variant="outlined" 
                          class="attachment-card"
                          @click="downloadAttachment(attachment)"
                          elevation="0"
                          hover
                        >
                          <VCardText class="d-flex align-center pa-3">
                            <VIcon 
                              :icon="getFileIcon(attachment.name)" 
                              size="32"
                              :color="getFileIconColor(attachment.name)"
                              class="mr-3"
                            />
                            <div class="flex-grow-1">
                              <div class="text-body-2 font-weight-medium text-truncate">
                                {{ attachment.name }}
                              </div>
                              <div class="text-caption text-medium-emphasis">{{ attachment.size }}</div>
                            </div>
                            <VBtn icon size="small" variant="text">
                              <VIcon icon="ri-download-2-line" size="18" />
                            </VBtn>
                          </VCardText>
                        </VCard>
                      </VCol>
                    </VRow>
                  </div>
                </div>

                <!-- Espaciado adicional al final -->
                <div class="pb-8"></div>


              </VCardText>
            </template>

            <!-- Estado vacío -->
            <div v-else class="empty-state d-flex flex-column align-center justify-center fill-height pa-8">
              <VIcon icon="ri-mail-open-line" size="80" color="surface-variant" class="mb-4" />
              <h3 class="text-h5 text-medium-emphasis mb-2">Selecciona un correo</h3>
              <p class="text-body-1 text-medium-emphasis text-center">
                Elige un correo de la lista para ver su contenido completo
              </p>
            </div>
          </VCard>
        </VCol>
      </VRow>
    </VContainer>

    <!-- Componente de envío de correo -->
    <SendMailComponent 
      v-model="showComposeDialog"
      :initial-data="composeInitialData"
      @email-sent="handleEmailSent"
      @draft-saved="handleDraftSaved"
      @notification="showNotification"
    />

    <!-- Snackbar para notificaciones -->
    <VSnackbar
      v-model="showSnackbar"
      :color="snackbarColor"
      :timeout="3000"
      location="bottom right"
    >
      <VIcon :icon="snackbarIcon" class="mr-2" />
      {{ snackbarText }}
      
      <template v-slot:actions>
        <VBtn variant="text" @click="showSnackbar = false">
          Cerrar
        </VBtn>
      </template>
    </VSnackbar>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import SendMailComponent from './sendMailComponent.vue'

// Estados reactivos
const activeFolder = ref('inbox')
const selectedEmail = ref(null)
const searchQuery = ref('')
const globalSearch = ref('')
const showComposeDialog = ref(false)
const composeInitialData = ref({})
const sending = ref(false)
const editingEmail = ref(null)
const showSnackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')
const snackbarIcon = ref('ri-check-line')

const currentFilter = ref('all')

// Configuración de carpetas mejorada
const folders = ref([
  { id: 'inbox', name: 'Bandeja de entrada', icon: 'ri-inbox-line', count: 5 },
  { id: 'sent', name: 'Enviados', icon: 'ri-send-plane-line', count: 0 },
  { id: 'drafts', name: 'Borradores', icon: 'ri-draft-line', count: 2 },
  { id: 'starred', name: 'Destacados', icon: 'ri-star-line', count: 3 },
  { id: 'spam', name: 'Spam', icon: 'ri-spam-2-line', count: 0 },
  { id: 'trash', name: 'Papelera', icon: 'ri-delete-bin-line', count: 0 }
])

// Etiquetas
const labels = ref([
  { id: 1, name: 'Trabajo', color: 'blue' },
  { id: 2, name: 'Personal', color: 'green' },
  { id: 3, name: 'Importante', color: 'red' },
  { id: 4, name: 'Proyectos', color: 'purple' }
])

// Datos de ejemplo mejorados
const emails = ref([
  {
    id: 1,
    folder: 'inbox',
    sender: 'Juan Pérez',
    senderEmail: 'juan.perez@empresa.com',
    recipient: 'mi@correo.com',
    subject: 'Reunión de proyecto - Próxima semana',
    preview: 'Hola, quisiera coordinar una reunión para revisar el avance del proyecto...',
    content: `
      <p>Hola,</p>
      <p>Espero que estés bien. Quisiera coordinar una reunión para revisar el avance del proyecto Hermes.</p>
      <p>¿Podrías confirmar tu disponibilidad para la próxima semana?</p>
      <p>Opciones:</p>
      <ul>
        <li>Martes 13 de agosto - 10:00 AM</li>
        <li>Miércoles 14 de agosto - 2:00 PM</li>
        <li>Jueves 15 de agosto - 9:00 AM</li>
      </ul>
      <p>Saludos,<br>Juan Pérez</p>
    `,
    date: new Date('2025-08-11T09:30:00'),
    read: false,
    starred: true,
    priority: 'high',
    hasAttachments: true,
    labels: ['Trabajo', 'Importante'],
    attachments: [
      { id: 1, name: 'agenda_reunion.pdf', size: '245 KB', type: 'pdf' },
      { id: 2, name: 'presentacion_proyecto.pptx', size: '1.2 MB', type: 'pptx' }
    ]
  },
  {
    id: 2,
    folder: 'inbox',
    sender: 'María González',
    senderEmail: 'maria.gonzalez@cliente.com',
    recipient: 'mi@correo.com',
    subject: 'Consulta sobre servicios de desarrollo',
    preview: 'Buenos días, me gustaría obtener más información sobre los servicios que ofrecen...',
    content: `
      <p>Buenos días,</p>
      <p>Me gustaría obtener más información sobre los servicios que ofrecen.</p>
      <p>Específicamente estoy interesada en:</p>
      <ul>
        <li>Desarrollo de aplicaciones web</li>
        <li>Servicios de consultoría</li>
        <li>Mantenimiento de sistemas</li>
      </ul>
      <p>¿Podrían enviarme un catálogo de servicios y precios?</p>
      <p>Gracias,<br>María González</p>
    `,
    date: new Date('2025-08-10T14:15:00'),
    read: false,
    starred: false,
    priority: 'normal',
    hasAttachments: false,
    labels: ['Trabajo'],
    attachments: []
  },
  {
    id: 3,
    folder: 'inbox',
    sender: 'Carlos Rodríguez',
    senderEmail: 'carlos.rodriguez@proveedor.com',
    recipient: 'mi@correo.com',
    subject: 'Actualización de precios - Catálogo 2025',
    preview: 'Adjunto el nuevo catálogo con los precios actualizados para este año...',
    content: `
      <p>Estimado cliente,</p>
      <p>Espero que se encuentre bien. Le escribo para informarle sobre la actualización de nuestro catálogo de precios para 2025.</p>
      <p>Los principales cambios incluyen:</p>
      <ul>
        <li>Descuentos por volumen mejorados</li>
        <li>Nuevos productos en el catálogo</li>
        <li>Precios especiales para clientes frecuentes</li>
      </ul>
      <p>Adjunto encontrará el catálogo completo en formato PDF.</p>
      <p>Quedamos a su disposición para cualquier consulta.</p>
      <p>Atentamente,<br>Carlos Rodríguez<br>Departamento Comercial</p>
    `,
    date: new Date('2025-08-09T11:00:00'),
    read: true,
    starred: false,
    priority: 'normal',
    hasAttachments: true,
    labels: ['Trabajo'],
    attachments: [
      { id: 3, name: 'catalogo_2025.pdf', size: '3.5 MB', type: 'pdf' },
      { id: 4, name: 'condiciones_comerciales.docx', size: '125 KB', type: 'docx' }
    ]
  },
  {
    id: 4,
    folder: 'starred',
    sender: 'Ana Martínez',
    senderEmail: 'ana.martinez@socio.com',
    recipient: 'mi@correo.com',
    subject: 'Propuesta de colaboración estratégica',
    preview: 'He estado revisando las oportunidades de colaboración entre nuestras empresas...',
    content: `
      <p>Estimado socio,</p>
      <p>Tras nuestra conversación de la semana pasada, he preparado una propuesta inicial de colaboración.</p>
      <p>La propuesta incluye:</p>
      <ul>
        <li>Objetivos compartidos</li>
        <li>Plan de acción conjunto</li>
        <li>Distribución de recursos</li>
        <li>Cronograma tentativo</li>
      </ul>
      <p>Me gustaría discutir esto con más detalle en una reunión.</p>
      <p>Saludos cordiales,<br>Ana Martínez</p>
    `,
    date: new Date('2025-08-08T16:45:00'),
    read: true,
    starred: true,
    priority: 'high',
    hasAttachments: true,
    labels: ['Importante', 'Proyectos'],
    attachments: [
      { id: 5, name: 'propuesta_colaboracion.pdf', size: '856 KB', type: 'pdf' }
    ]
  },
  {
    id: 5,
    folder: 'sent',
    sender: 'Yo',
    senderEmail: 'mi@correo.com',
    recipient: 'equipo@empresa.com',
    subject: 'Resumen de la reunión de hoy',
    preview: 'Les comparto el resumen de los puntos tratados en la reunión de esta mañana...',
    content: `
      <p>Equipo,</p>
      <p>Como acordamos, les envío el resumen de la reunión de hoy:</p>
      <ol>
        <li>Revisión del progreso del proyecto</li>
        <li>Asignación de nuevas tareas</li>
        <li>Fechas límite actualizadas</li>
        <li>Próximos pasos</li>
      </ol>
      <p>Por favor, revisen y confirmen si hay algo que agregar.</p>
      <p>Saludos,<br>Tu nombre</p>
    `,
    date: new Date('2025-08-11T15:30:00'),
    read: true,
    starred: false,
    priority: 'normal',
    hasAttachments: false,
    labels: ['Trabajo'],
    attachments: []
  }
])

// Computed
const filteredEmails = computed(() => {
  let filtered = emails.value.filter(email => {
    if (activeFolder.value === 'starred') {
      return email.starred
    }
    return email.folder === activeFolder.value
  })
  
  // Aplicar filtro adicional
  if (currentFilter.value === 'unread') {
    filtered = filtered.filter(email => !email.read)
  } else if (currentFilter.value === 'starred') {
    filtered = filtered.filter(email => email.starred)
  } else if (currentFilter.value === 'attachments') {
    filtered = filtered.filter(email => email.hasAttachments)
  }
  
  // Aplicar búsqueda
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(email => 
      email.sender.toLowerCase().includes(query) ||
      email.subject.toLowerCase().includes(query) ||
      email.preview.toLowerCase().includes(query)
    )
  }
  
  return filtered.sort((a, b) => new Date(b.date) - new Date(a.date))
})

// Métodos
const getCurrentFolderName = () => {
  const folder = folders.value.find(f => f.id === activeFolder.value)
  return folder ? folder.name : 'Correos'
}

const getUserInitials = () => {
  return 'JD' // Iniciales del usuario actual
}

const getInitials = (name) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

const formatTime = (date) => {
  const now = new Date()
  const emailDate = new Date(date)
  const diffMs = now - emailDate
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  
  if (diffMins < 1) return 'Ahora'
  if (diffMins < 60) return `Hace ${diffMins} min`
  if (diffHours < 24) return `Hace ${diffHours}h`
  if (diffDays < 7) return `Hace ${diffDays}d`
  
  return emailDate.toLocaleDateString('es-ES', { 
    day: '2-digit', 
    month: 'short' 
  })
}

const formatFullDate = (date) => {
  return new Date(date).toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const formatFileSize = (bytes) => {
  if (typeof bytes === 'string') return bytes
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const getFileIcon = (filename) => {
  const ext = filename.split('.').pop().toLowerCase()
  const iconMap = {
    pdf: 'ri-file-pdf-line',
    doc: 'ri-file-word-line',
    docx: 'ri-file-word-line',
    xls: 'ri-file-excel-line',
    xlsx: 'ri-file-excel-line',
    ppt: 'ri-file-ppt-line',
    pptx: 'ri-file-ppt-line',
    zip: 'ri-file-zip-line',
    rar: 'ri-file-zip-line',
    jpg: 'ri-image-line',
    jpeg: 'ri-image-line',
    png: 'ri-image-line',
    gif: 'ri-image-line',
    mp4: 'ri-video-line',
    mp3: 'ri-music-line'
  }
  return iconMap[ext] || 'ri-file-line'
}

const getFileIconColor = (filename) => {
  const ext = filename.split('.').pop().toLowerCase()
  const colorMap = {
    pdf: 'red',
    doc: 'blue',
    docx: 'blue',
    xls: 'green',
    xlsx: 'green',
    ppt: 'orange',
    pptx: 'orange',
    zip: 'purple',
    rar: 'purple'
  }
  return colorMap[ext] || 'grey'
}

const getLabelColor = (label) => {
  const labelObj = labels.value.find(l => l.name === label)
  return labelObj ? labelObj.color : 'grey'
}

const selectFolder = (folderId) => {
  activeFolder.value = folderId
  selectedEmail.value = null
}

const selectEmail = (email) => {
  selectedEmail.value = email
  if (!email.read) {
    email.read = true
    const folder = folders.value.find(f => f.id === email.folder)
    if (folder && folder.count > 0) {
      folder.count--
    }
  }
}

const setFilter = (filter) => {
  currentFilter.value = filter
}

const refreshEmails = () => {
  showNotification('Bandeja actualizada', 'success', 'ri-check-line')
}

const toggleStar = (email) => {
  email.starred = !email.starred
  showNotification(
    email.starred ? 'Marcado como destacado' : 'Desmarcado',
    'info',
    email.starred ? 'ri-star-fill' : 'ri-star-line'
  )
}

const archiveEmail = () => {
  if (!selectedEmail.value) return
  showNotification('Correo archivado', 'success', 'ri-archive-line')
  selectedEmail.value = null
}

const markAsSpam = () => {
  if (!selectedEmail.value) return
  selectedEmail.value.folder = 'spam'
  showNotification('Marcado como spam', 'warning', 'ri-spam-2-line')
  selectedEmail.value = null
}

const deleteEmail = () => {
  if (!selectedEmail.value) return
  
  if (confirm('¿Estás seguro de que quieres eliminar este correo?')) {
    const index = emails.value.findIndex(e => e.id === selectedEmail.value.id)
    if (index > -1) {
      emails.value[index].folder = 'trash'
      selectedEmail.value = null
      showNotification('Correo movido a la papelera', 'success', 'ri-delete-bin-line')
    }
  }
}

const replyEmail = () => {
  if (!selectedEmail.value) return
  
  composeInitialData.value = {
    to: [selectedEmail.value.senderEmail],
    cc: [],
    bcc: [],
    subject: `Re: ${selectedEmail.value.subject}`,
    content: `\n\n--- Mensaje original ---\nDe: ${selectedEmail.value.sender}\nFecha: ${formatFullDate(selectedEmail.value.date)}\n\n${selectedEmail.value.content.replace(/<[^>]*>/g, '')}`,
    priority: 'normal',
    attachments: []
  }
  showComposeDialog.value = true
}

const replyAllEmail = () => {
  if (!selectedEmail.value) return
  
  const ccEmails = selectedEmail.value.cc ? selectedEmail.value.cc.split(',').map(e => e.trim()) : []
  
  composeInitialData.value = {
    to: [selectedEmail.value.senderEmail],
    cc: ccEmails,
    bcc: [],
    subject: `Re: ${selectedEmail.value.subject}`,
    content: `\n\n--- Mensaje original ---\nDe: ${selectedEmail.value.sender}\nFecha: ${formatFullDate(selectedEmail.value.date)}\n\n${selectedEmail.value.content.replace(/<[^>]*>/g, '')}`,
    priority: 'normal',
    attachments: []
  }
  showComposeDialog.value = true
}

const forwardEmail = () => {
  if (!selectedEmail.value) return
  
  composeInitialData.value = {
    to: [],
    cc: [],
    bcc: [],
    subject: `Fwd: ${selectedEmail.value.subject}`,
    content: `\n\n--- Mensaje reenviado ---\nDe: ${selectedEmail.value.sender}\nPara: ${selectedEmail.value.recipient}\nFecha: ${formatFullDate(selectedEmail.value.date)}\nAsunto: ${selectedEmail.value.subject}\n\n${selectedEmail.value.content.replace(/<[^>]*>/g, '')}`,
    priority: 'normal',
    attachments: [...(selectedEmail.value.attachments || [])]
  }
  showComposeDialog.value = true
}

// Métodos para manejar eventos del componente SendMail
const handleEmailSent = (sentEmail) => {
  emails.value.push(sentEmail)
}

const handleDraftSaved = (draftEmail) => {
  emails.value.push(draftEmail)
  
  const draftsFolder = folders.value.find(f => f.id === 'drafts')
  if (draftsFolder) {
    draftsFolder.count++
  }
}

const markAsUnread = () => {
  if (!selectedEmail.value) return
  selectedEmail.value.read = false
  const folder = folders.value.find(f => f.id === selectedEmail.value.folder)
  if (folder) {
    folder.count++
  }
  showNotification('Marcado como no leído', 'info', 'ri-mail-unread-line')
}

const addLabel = () => {
  // Implementar dialog para añadir etiquetas
  showNotification('Función de etiquetas próximamente', 'info', 'ri-price-tag-3-line')
}

const printEmail = () => {
  if (!selectedEmail.value) return
  window.print()
}

const downloadAttachment = (attachment) => {
  showNotification(`Descargando ${attachment.name}`, 'info', 'ri-download-2-line')
}

const showNotification = (message, color = 'success', icon = 'ri-check-line') => {
  snackbarText.value = message
  snackbarColor.value = color
  snackbarIcon.value = icon
  showSnackbar.value = true
}

// Lifecycle
onMounted(() => {
  // Simular recepción de nuevos correos
  setInterval(() => {
    const inboxFolder = folders.value.find(f => f.id === 'inbox')
    if (Math.random() > 0.95 && inboxFolder) {
      inboxFolder.count = Math.min(inboxFolder.count + 1, 99)
    }
  }, 30000)
})
</script>

<style scoped>
.email-app {
  height: 80vh;
  background: rgb(var(--v-theme-surface-variant));
  overflow: hidden;
}

.email-container {
  height: calc(100vh - 64px);
  overflow: hidden;
}

.sidebar-col,
.email-list-col,
.email-detail-col {
  height: 100%;
  overflow: hidden;
}

.sidebar-card,
.email-list-card,
.email-detail-card {
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: rgb(var(--v-theme-surface));
  border-right: 1px solid rgb(var(--v-theme-outline-variant));
}

.compose-button {
  text-transform: none;
  font-weight: 500;
  letter-spacing: 0.5px;
  border-radius: 24px;
}

.folder-list .v-list-item {
  margin-bottom: 4px;
  border-radius: 12px;
}

.folder-list .active-folder {
  background: rgba(var(--v-theme-primary), 0.12);
  color: rgb(var(--v-theme-primary));
}

.folder-list .active-folder .v-list-item-title {
  color: rgb(var(--v-theme-primary));
  font-weight: 600;
}

.count-chip {
  min-width: 24px;
  height: 24px;
  font-size: 0.75rem;
  font-weight: 500;
}

.search-bar {
  background: rgb(var(--v-theme-surface-container));
  border-bottom: 1px solid rgb(var(--v-theme-outline-variant));
}

.search-field {
  border-radius: 28px;
}

.email-list {
  flex: 1;
  overflow-y: auto;
  padding: 0;
}

.email-item {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 0;
  border-bottom: 1px solid rgb(var(--v-theme-outline-variant));
  padding: 16px;
}

.email-item:hover {
  background: rgba(var(--v-theme-primary), 0.04);
}

.email-unread {
  background: rgba(var(--v-theme-primary), 0.04);
  border-left: 3px solid rgb(var(--v-theme-primary));
}

.email-unread .email-sender {
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
}

.email-unread .email-subject .subject-text {
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface)) !important;
}

.email-selected {
  background: rgba(var(--v-theme-secondary), 0.12) !important;
  border-left: 4px solid rgb(var(--v-theme-secondary));
}

/* Asegurar que solo los correos seleccionados tengan el estilo */
.email-item:not(.email-selected):not(.email-unread) {
  border-left: none;
}

.email-avatar {
  flex-shrink: 0;
}

.email-sender {
  font-size: 0.95rem;
  font-weight: 500;
  color: rgb(var(--v-theme-on-surface));
  flex: 1;
  min-width: 0;
}

.email-time {
  color: rgb(var(--v-theme-on-surface-variant));
  white-space: nowrap;
  font-size: 0.8rem;
  flex-shrink: 0;
  margin-left: 8px;
}

.email-subject {
  font-size: 0.9rem;
  color: rgb(var(--v-theme-on-surface-variant));
  line-height: 1.4;
  margin-bottom: 4px;
}

.subject-text {
  color: rgb(var(--v-theme-on-surface)) !important;
  font-weight: 500;
}

.email-preview {
  font-size: 0.85rem;
  color: rgb(var(--v-theme-on-surface-variant));
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: 0.8;
}

.priority-chip {
  height: 22px;
  font-size: 0.7rem;
  border-radius: 11px;
  font-weight: 500;
}

.email-actions {
  flex-shrink: 0;
  gap: 4px;
}

.star-btn {
  opacity: 0.7;
  transition: opacity 0.2s ease;
}

.star-btn:hover {
  opacity: 1;
}

.attachment-icon {
  opacity: 0.6;
}

.email-toolbar {
  border-bottom: 1px solid rgb(var(--v-theme-outline-variant));
  background: rgb(var(--v-theme-surface));
}

.email-content-wrapper {
  flex: 1;
  overflow-y: auto;
  padding: 24px 32px 32px 32px;
  background: rgb(var(--v-theme-surface));
  max-height: calc(100vh - 140px);
  min-height: calc(100vh - 140px);
}

.email-title {
  color: rgb(var(--v-theme-on-surface));
  line-height: 1.3;
}

.sender-card {
  background: rgb(var(--v-theme-surface-container));
  border: 1px solid rgb(var(--v-theme-outline-variant));
  border-radius: 16px;
}

.sender-avatar {
  flex-shrink: 0;
}

.label-chip {
  height: 28px;
  border-radius: 14px;
}

.email-body {
  font-size: 1rem;
  line-height: 1.7;
  color: rgb(var(--v-theme-on-surface));
  padding: 20px 0;
}

.email-body p {
  margin-bottom: 16px;
}

.email-body ul,
.email-body ol {
  margin-left: 24px;
  margin-bottom: 16px;
}

.attachments-section {
  background: rgb(var(--v-theme-surface-container));
  padding: 20px;
  border-radius: 16px;
  border: 1px solid rgb(var(--v-theme-outline-variant));
  max-height: 400px;
}

.attachments-container {
  max-height: 300px;
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 8px;
  margin-right: -8px;
}

.attachment-card {
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 12px;
  border: 1px solid rgb(var(--v-theme-outline-variant));
  margin-bottom: 8px;
}

.attachment-card:hover {
  background: rgba(var(--v-theme-primary), 0.04);
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(var(--v-theme-shadow), 0.12);
}

.empty-state {
  background: rgb(var(--v-theme-surface));
}

/* Scrollbar personalizado - más visible */
::-webkit-scrollbar {
  width: 12px;
  height: 12px;
}

::-webkit-scrollbar-track {
  background: rgb(var(--v-theme-surface-variant));
  border-radius: 6px;
}

::-webkit-scrollbar-thumb {
  background: rgb(var(--v-theme-outline));
  border-radius: 6px;
  border: 2px solid rgb(var(--v-theme-surface-variant));
}

::-webkit-scrollbar-thumb:hover {
  background: rgb(var(--v-theme-on-surface-variant));
}

/* Scrollbar específico para archivos adjuntos */
.attachments-container::-webkit-scrollbar {
  width: 8px;
}

.attachments-container::-webkit-scrollbar-track {
  background: transparent;
  border-radius: 4px;
}

.attachments-container::-webkit-scrollbar-thumb {
  background: rgba(var(--v-theme-outline), 0.6);
  border-radius: 4px;
  border: none;
}

.attachments-container::-webkit-scrollbar-thumb:hover {
  background: rgb(var(--v-theme-outline));
}

/* Animaciones */
@keyframes slideInLeft {
  from {
    transform: translateX(-16px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.email-item {
  animation: slideInLeft 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Responsive */
@media (max-width: 960px) {
  .email-container {
    height: calc(100vh - 56px);
  }
  
  .sidebar-col {
    display: none;
  }
  
  .email-list-col {
    max-width: 100%;
    flex: 0 0 100%;
  }
  
  .email-detail-col {
    position: fixed;
    top: 56px;
    left: 100%;
    width: 100%;
    height: calc(100vh - 56px);
    transition: left 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    z-index: 100;
  }
  
  .email-detail-col.active {
    left: 0;
  }
  
  .email-content-wrapper {
    padding: 16px;
  }
}

/* Mejoras específicas para Material Design 3 */
.v-theme--light {
  .email-app {
    background: #fef7ff;
  }
  
  .sidebar-card,
  .email-list-card,
  .email-detail-card {
    background: #ffffff;
  }
  
  .search-bar {
    background: #ffffff;
  }
  
  .sender-card {
    background: #fde7e2;
  }
  
  .attachments-section {
    background: #fde7e2;
  }
  
  /* Mejoras de legibilidad para tema claro */
  .email-preview {
    color: #424242 !important;
    opacity: 1 !important;
  }
  
  .email-subject {
    color: #525252 !important;
  }
  
  .subject-text {
    color: #1a1a1a !important;
  }
  
  .email-sender {
    color: #1a1a1a !important;
  }
  
  .email-time {
    color: #666666 !important;
  }
  
  .text-medium-emphasis {
    color: #555555 !important;
  }
}

.v-theme--dark {
  .email-app {
    background: #141218;
  }
  
  .sidebar-card,
  .email-list-card,
  .email-detail-card {
    background: #1d1b20;
    border-right-color: #49454f;
  }
  
  .search-bar {
    background: #2b2930;
  }
  
  .sender-card {
    background: #2b2930;
    border-color: #49454f;
  }
  
  .attachments-section {
    background: #2b2930;
    border-color: #49454f;
  }
  
  .email-item {
    border-bottom-color: #49454f;
  }
  
  .email-toolbar {
    background: #1d1b20;
    border-bottom-color: #49454f;
  }
  
  .email-content-wrapper {
    background: #1d1b20;
  }
  
  .attachment-card {
    border-color: #49454f;
  }
  
  .email-preview {
    color: #cac4d0 !important;
    opacity: 0.9;
  }
  
  /* Scrollbar para tema oscuro - más visible */
  ::-webkit-scrollbar-track {
    background: #2b2930;
  }
  
  ::-webkit-scrollbar-thumb {
    background: #49454f;
    border: 2px solid #2b2930;
  }
  
  ::-webkit-scrollbar-thumb:hover {
    background: #625b71;
  }
  
  /* Scrollbar específico para archivos adjuntos en tema oscuro */
  .attachments-container::-webkit-scrollbar-track {
    background: transparent;
  }
  
  .attachments-container::-webkit-scrollbar-thumb {
    background: rgba(73, 69, 79, 0.6);
  }
  
  .attachments-container::-webkit-scrollbar-thumb:hover {
    background: #49454f;
  }
}
</style>
