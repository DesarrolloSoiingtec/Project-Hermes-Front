<template>
  <v-app>
    <sidebarMail_Component />
    <headerMail_Component />
   
    <v-main class="main-content">
      <v-container fluid class="pa-4">
        <v-card elevation="2" class="mx-auto mail-container">         
          <!-- Layout dividido -->
          <div class="mail-layout">
            <!-- Panel izquierdo - Lista de correos (40%) -->
            <div class="mail-list-panel">
              <div class="mail-list-header">
                <div class="d-flex justify-space-between align-center pa-4">
                  <div class="text-subtitle-2 text-medium-emphasis">
                    <v-icon class="ml-3 mr-3" color="primary">ri-mail-line</v-icon>
                      Bandeja de entrada
                  </div>
                  <div>
                    <v-btn icon size="small" variant="text">
                      <v-icon>ri-refresh-line</v-icon>
                    </v-btn>
                    <v-btn icon size="small" variant="text">
                      <v-icon>ri-more-line</v-icon>
                    </v-btn>
                  </div>
                </div>
                <v-divider></v-divider>
              </div>

              <!-- Lista de correos -->
              <div class="mail-list-content">
                <perfect-scrollbar class="mail-scroll">
                  <!-- Estado vacío -->
                  <div v-if="emails.length === 0" class="empty-state pa-6">
                    <div class="text-center text-medium-emphasis">
                      <v-icon size="48" color="surface-variant" class="mb-3">ri-inbox-line</v-icon>
                      <h4 class="text-subtitle-1 mb-2">No hay mensajes</h4>
                      <p class="text-body-2">
                        Los correos aparecerán aquí cuando lleguen.
                      </p>
                    </div>
                  </div>

                  <!-- Lista de emails -->
                  <v-list v-else density="compact" class="pa-0">
                    <v-list-item
                      v-for="(email, index) in emails"
                      :key="email.id"
                      @click="selectEmail(email)"
                      :active="selectedEmail?.id === email.id"
                      class="mail-item"
                      :class="{ 'mail-unread': !email.read }"
                    >
                      <template #prepend>
                        <v-avatar
                          size="32"
                          class="mr-3"
                          :class="selectedAvatarId === email.id ? 'avatar-primary' : 'avatar-secondary'"
                          @click.stop="onAvatarClick(email)"
                        >
                          <v-img
                            v-if="email.avatar"
                            :src="email.avatar"
                            @error="onAvatarError(email)"
                            @click.stop="onAvatarClick(email)"
                          ></v-img>
                          <span
                            v-else
                            class="avatar-initial text-caption"
                            :title="email.sender"
                          >
                            {{ getInitials(email.sender) }}
                          </span>
                        </v-avatar>
                      </template>

                      <v-list-item-title class="mail-sender">
                        {{ email.sender }}
                      </v-list-item-title>
                      
                      <v-list-item-subtitle class="mail-subject">
                        {{ email.subject }}
                      </v-list-item-subtitle>

                      <template #append>
                        <div class="mail-meta">
                          <div class="text-caption text-medium-emphasis">
                            {{ formatDate(email.date) }}
                          </div>
                          <div class="mail-actions">
                            <v-btn
                              v-if="email.starred"
                              icon
                              size="x-small"
                              variant="text"
                              color="warning"
                            >
                              <v-icon>ri-star-fill</v-icon>
                            </v-btn>
                            <v-btn
                              v-if="email.hasAttachment"
                              icon
                              size="x-small"
                              variant="text"
                            >
                              <v-icon>ri-attachment-line</v-icon>
                            </v-btn>
                          </div>
                        </div>
                      </template>
                    </v-list-item>
                  </v-list>
                </perfect-scrollbar>
              </div>
            </div>

            <!-- Panel derecho - Vista del correo (60%) -->
            <div class="mail-view-panel">
              <!-- Estado sin selección -->
              <div v-if="!selectedEmail" class="empty-mail-view">
                <div class="text-center text-medium-emphasis pa-8">
                  <v-icon size="64" color="surface-variant" class="mb-4">ri-mail-open-line</v-icon>
                  <h3 class="text-h6 mb-2">Selecciona un mensaje</h3>
                  <p class="text-body-2">
                    Elige un correo de la lista para verlo aquí.
                  </p>
                </div>
              </div>

              <!-- Vista del correo seleccionado -->
              <div v-else class="mail-content">
                <!-- Header del correo -->
                <div class="mail-header pa-4">
                  <div class="d-flex justify-space-between align-start mb-3">
                    <div class="flex-grow-1">
                      <h2 class="text-h6 mb-2">{{ selectedEmail.subject }}</h2>
                      <div class="d-flex align-center gap-2 mb-2">
                        <v-avatar
                          size="32"
                          :class="selectedAvatarId === selectedEmail?.id ? 'avatar-primary' : 'avatar-secondary'"
                          @click.stop="onAvatarClick(selectedEmail)"
                        >
                          <v-img
                            v-if="selectedEmail?.avatar"
                            :src="selectedEmail.avatar"
                            @error="onAvatarError(selectedEmail)"
                            @click.stop="onAvatarClick(selectedEmail)"
                          ></v-img>
                          <span
                            v-else
                            class="avatar-initial text-caption"
                            :title="selectedEmail?.sender"
                          >
                            {{ getInitials(selectedEmail?.sender || '') }}
                          </span>
                        </v-avatar>
                        <div>
                          <div class="text-body-2 font-weight-medium">
                            {{ selectedEmail.sender }}
                          </div>
                          <div class="text-caption text-medium-emphasis">
                            {{ selectedEmail.email }}
                          </div>
                        </div>
                      </div>
                      <div class="text-caption text-medium-emphasis">
                        {{ formatFullDate(selectedEmail.date) }}
                      </div>
                    </div>

                    <!-- Acciones del correo -->
                    <div class="mail-actions-toolbar">
                      <v-btn icon size="small" variant="text">
                        <v-icon>ri-reply-line</v-icon>
                      </v-btn>
                      <v-btn icon size="small" variant="text">
                        <v-icon>ri-reply-all-line</v-icon>
                      </v-btn>
                      <v-btn icon size="small" variant="text">
                        <v-icon>ri-share-forward-line</v-icon>
                      </v-btn>
                      <v-btn icon size="small" variant="text">
                        <v-icon>ri-star-line</v-icon>
                      </v-btn>
                      <v-btn icon size="small" variant="text">
                        <v-icon>ri-delete-bin-line</v-icon>
                      </v-btn>
                    </div>
                  </div>
                  <v-divider></v-divider>
                </div>

                <!-- Contenido del correo -->
                <div class="mail-body pa-4">
                  <perfect-scrollbar>
                    <div v-html="selectedEmail.content" class="mail-text"></div>
                  </perfect-scrollbar>
                </div>
              </div>
            </div>
          </div>
        </v-card>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import sidebarMail_Component from './sidebarMail_Component.vue'
import headerMail_Component from './headerMail_Component.vue'

// Estado reactivo
const selectedEmail = ref(null)
const selectedAvatarId = ref(null)

// Datos de ejemplo - reemplaza con tu API
const emails = ref([
  {
    id: 1,
    sender: "María García",
    email: "maria@empresa.com",
    subject: "Reunión de proyecto - Actualización semanal",
    content: `
      <p>Hola equipo,</p>
      <p>Espero que todos estén bien. Quería compartir las actualizaciones de esta semana:</p>
      <ul>
        <li>Completamos el diseño de la interfaz</li>
        <li>Las pruebas unitarias están al 80%</li>
        <li>Necesitamos revisar la documentación</li>
      </ul>
      <p>¿Podemos agendar una reunión para el viernes?</p>
      <p>Saludos,<br>María</p>
    `,
    date: new Date('2024-01-15T10:30:00'),
    read: false,
    starred: true,
    hasAttachment: false,
    avatar: null
  },
  {
    id: 2,
    sender: "Carlos Mendoza",
    email: "carlos@cliente.com",
    subject: "Propuesta comercial Q1 2024",
    content: `
      <p>Buenos días,</p>
      <p>Adjunto encontrarás la propuesta comercial para el primer trimestre de 2024.</p>
      <p>Por favor, revisa los términos y condiciones. Estoy disponible para cualquier consulta.</p>
      <p>Cordialmente,<br>Carlos Mendoza</p>
    `,
    date: new Date('2024-01-14T16:45:00'),
    read: true,
    starred: false,
    hasAttachment: true,
    avatar: null
  },
  {
    id: 3,
    sender: "Sistema",
    email: "no-reply@sistema.com",
    subject: "Backup completado exitosamente",
    content: `
      <p>El backup programado se ha completado exitosamente:</p>
      <ul>
        <li>Fecha: 14/01/2024</li>
        <li>Hora: 02:00 AM</li>
        <li>Archivos procesados: 1,245</li>
        <li>Tamaño total: 2.3 GB</li>
      </ul>
      <p>Próximo backup programado: 15/01/2024 02:00 AM</p>
    `,
    date: new Date('2024-01-14T02:15:00'),
    read: true,
    starred: false,
    hasAttachment: false,
    avatar: null
  }
])

// Métodos
const selectEmail = (email) => {
  selectedEmail.value = email
  // Marcar como leído
  if (!email.read) {
    email.read = true
  }
}

const onAvatarClick = (email) => {
  // Lógica para manejar el clic en el avatar
  // Por ejemplo, abrir un perfil de usuario o mostrar más información
  console.log('Avatar clicado:', email.sender)
}

/* --- Nuevo: utilidades para iniciales y color --- */
const getInitials = (name) => {
  if (!name) return '?'
  const parts = String(name).trim().split(/\s+/)
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase()
}

const stringToColor = (str) => {
  if (!str) return '#7c8aa1' // fallback color
  // Simple hash para generar tono basado en nombre
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  const h = Math.abs(hash) % 360
  // HSL con saturación y luminosidad agradables
  return `hsl(${h} 60% 45%)`
}

/* Si la carga de la imagen falla, eliminamos la propiedad avatar para que muestre initiales */
const onAvatarError = (item) => {
  if (!item) return
  // Esto es reactivo; modifica el objeto para forzar fallback
  item.avatar = null
}
/* --- fin utilidades --- */

const formatDate = (date) => {
  if (!date) return ''
  
  const dateObj = typeof date === 'string' ? new Date(date) : date
  if (isNaN(dateObj)) return ''
  
  const now = new Date()
  const diff = now - dateObj
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (days === 0) {
    return dateObj.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  } else if (days === 1) {
    return 'Ayer'
  } else if (days < 7) {
    return `${days} días`
  } else {
    return dateObj.toLocaleDateString('es-ES', { 
      day: '2-digit', 
      month: '2-digit' 
    })
  }
}

const formatFullDate = (date) => {
  if (!date) return ''
  
  const dateObj = typeof date === 'string' ? new Date(date) : date
  if (isNaN(dateObj)) return ''
  
  return dateObj.toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const fetchEmails = async () => {
  try {
    const response = await $api(`3b663339-d1e5-43bc-a3a4-f12cbefb2d27/get/emails`, {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener emails:', response)
      }
    })
    
    console.log('Respuesta de la API:', response)
    
    if (response && Array.isArray(response)) {
      emails.value = response
    } else if (response) {
      emails.value = [response]
    }
  } catch (error) {
    console.error('Error en fetchEmails:', error)
  }
}

onMounted(() => {
  fetchEmails()
})
</script>

<style scoped>
.main-content {
  padding-top: 64px !important;
}

.mail-container {
  height: calc(100vh - 112px);
  display: flex;
  flex-direction: column;
}

.border-b {
  border-bottom: 1px solid rgba(var(--v-theme-outline), 0.12);
}

.mail-layout {
  display: flex;
  flex: 1;
  height: 100%;
}

/* Panel izquierdo - Lista de correos */
.mail-list-panel {
  width: 40%;
  border-right: 1px solid rgba(var(--v-theme-outline), 0.12);
  display: flex;
  flex-direction: column;
}

.mail-list-content {
  flex: 1;
  overflow: hidden;
}

.mail-scroll {
  height: 100%;
}

.mail-item {
  border-bottom: 1px solid rgba(var(--v-theme-outline), 0.06);
  transition: background-color 0.2s;
}

.mail-item:hover {
  background-color: rgba(var(--v-theme-primary), 0.04);
}

.mail-unread {
  background-color: rgba(var(--v-theme-primary), 0.02);
}

.mail-unread .mail-sender {
  font-weight: 600;
}

.mail-sender {
  font-size: 0.875rem;
  margin-bottom: 2px;
}

.mail-subject {
  font-size: 0.8rem;
  opacity: 0.8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mail-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.mail-actions {
  display: flex;
  gap: 2px;
}

/* Panel derecho - Vista del correo */
.mail-view-panel {
  width: 60%;
  display: flex;
  flex-direction: column;
  background-color: rgb(var(--v-theme-surface-variant), 0.02);
}

.empty-mail-view {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.mail-content {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.mail-header {
  border-bottom: 1px solid rgba(var(--v-theme-outline), 0.12);
  background-color: rgb(var(--v-theme-surface));
}

.mail-actions-toolbar {
  display: flex;
  gap: 4px;
}

.mail-body {
  flex: 1;
  overflow: hidden;
}

.mail-text {
  line-height: 1.6;
  color: rgb(var(--v-theme-on-surface));
}

.mail-text p {
  margin-bottom: 16px;
}

.mail-text ul {
  margin-left: 20px;
  margin-bottom: 16px;
}

.avatar-initial {
  width: 100%;
  height: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-weight: 600;
  font-size: 0.85rem;
  text-transform: uppercase;
}

.avatar-primary {
  border: 2px solid var(--v-primary-base);
}

.avatar-secondary {
  border: 2px solid transparent;
}

/* Responsive */
@media (max-width: 768px) {
  .mail-layout {
    flex-direction: column;
  }
  
  .mail-list-panel {
    width: 100%;
    height: 40vh;
    border-right: none;
    border-bottom: 1px solid rgba(var(--v-theme-outline), 0.12);
  }
  
  .mail-view-panel {
    width: 100%;
    height: 60vh;
  }
}
</style>
