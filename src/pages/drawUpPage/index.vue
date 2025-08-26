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
              
              <VBtn 
                icon 
                size="small" 
                variant="text" 
                @click="refreshEmails"
                :loading="loadingEmails"
              >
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
              <!-- Loading state -->
              <div v-if="loadingEmails" class="d-flex justify-center align-center pa-8">
                <VProgressCircular
                  indeterminate
                  color="primary"
                  size="48"
                />
                <span class="ml-4 text-body-1">Cargando correos...</span>
              </div>

              <!-- Email list -->
              <template v-else>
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
                <div v-if="selectedEmail.attachments?.length" class="attachments-section mt-6 mb-16">
                <div class="attachments-header mb-4">
                  <h3 class="text-h6 font-weight-bold d-flex align-center">
                    <VIcon icon="ri-attachment-2" class="mr-3" color="primary" />
                    Archivos adjuntos
                    <VChip 
                      size="small" 
                      color="primary" 
                      variant="tonal" 
                      class="ml-3"
                    >
                      {{ selectedEmail.attachments.length }}
                    </VChip>
                  </h3>
                  <p class="text-caption text-medium-emphasis mt-1 mb-0">
                    Haz clic en cualquier archivo para descargarlo
                  </p>
                </div>
                
                <div class="attachments-grid">
                  <VCard
                    v-for="attachment in selectedEmail.attachments" 
                    :key="attachment.id"
                    class="attachment-item"
                    variant="outlined"
                    elevation="0"
                    @click="downloadAttachment(attachment)"
                    ripple
                  >
                    <VCardText class="attachment-content">
                      <div class="attachment-icon-wrapper">
                        <VIcon 
                          :icon="getFileIcon(attachment.name)" 
                          size="28"
                          :color="getFileIconColor(attachment.name)"
                        />
                        <div class="file-type-badge">
                          {{ getFileExtension(attachment.name) }}
                        </div>
                        
                      </div>
                      
                      <div class="attachment-info">
                        <div class="attachment-name text-body-2 font-weight-medium">
                          {{ attachment.name }}
                        </div>
                        <div class="attachment-meta">
                          <span class="attachment-size text-caption text-medium-emphasis">
                            {{ attachment.size }}
                          </span>
                        </div>
                        
                        <!-- Chip de vista previa con mejor posicionamiento -->
                        <div v-if="canPreview(attachment.name)" class="preview-chip-container">
                          <VChip
                            size="small"
                            color="primary"
                            variant="flat"
                            class="preview-chip-prominent"
                          >
                            <VIcon icon="ri-eye-line" start size="14" />
                            Vista previa disponible
                          </VChip>
                        </div>
                      </div>
                      
                      <div class="attachment-actions">
                        <!-- Botón de vista previa (solo si es compatible) -->
                        <VBtn 
                          v-if="canPreview(attachment.name)"
                          icon
                          size="small" 
                          variant="flat"
                          color="primary"
                          class="preview-btn"
                          @click.stop="openPreview(attachment)"
                        >
                          <VIcon icon="ri-eye-line" size="18" />
                          <VTooltip activator="parent" location="bottom">
                            Vista previa
                          </VTooltip>
                        </VBtn>
                        
                        <!-- Botón de descarga directa -->
                        <VBtn 
                          icon
                          size="small" 
                          variant="text"
                          class="download-btn"
                          @click.stop="downloadAttachment(attachment, true)"
                        >
                          <VIcon icon="ri-download-2-line" size="18" />
                          <VTooltip activator="parent" location="bottom">
                            Descargar
                          </VTooltip>
                        </VBtn>
                      </div>
                    </VCardText>
                    
                    <!-- Indicador de progreso de descarga -->
                    <VProgressLinear
                      v-if="attachment.downloading"
                      indeterminate
                      color="primary"
                      height="2"
                      class="attachment-progress"
                    />
                  </VCard>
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

    <!-- Modal de previsualización de archivos -->
    <VDialog
      v-model="showPreviewModal"
      max-width="90vw"
      max-height="90vh"
      scrollable
      class="preview-modal"
    >
      <VCard class="preview-card" elevation="8">
        <!-- Header del modal -->
        <VToolbar 
          color="surface-container" 
          density="comfortable"
          class="preview-toolbar"
        >
          <VIcon 
            :icon="getFileIcon(selectedAttachment?.name || '')" 
            :color="getFileIconColor(selectedAttachment?.name || '')"
            class="mr-3"
          />
          
          <VToolbarTitle class="text-h6 font-weight-medium">
            {{ selectedAttachment?.name || 'Archivo' }}
          </VToolbarTitle>
          
          <VSpacer />
          
          <VChip 
            size="small" 
            color="primary" 
            variant="tonal"
            class="mr-3"
          >
            {{ selectedAttachment?.size }}
          </VChip>
          
          <VBtn 
            icon 
            variant="text"
            @click="downloadAttachment(selectedAttachment, true)"
            class="mr-2"
          >
            <VIcon icon="ri-download-2-line" />
            <VTooltip activator="parent" location="bottom">
              Descargar archivo
            </VTooltip>
          </VBtn>
          
          <VBtn 
            icon 
            variant="text"
            @click="closePreviewModal"
          >
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VToolbar>

        <!-- Contenido del preview -->
        <VCardText class="preview-content pa-0">
          <div class="preview-container">
            <!-- Loading state -->
            <div v-if="loadingPreview" class="preview-loading">
              <VProgressCircular
                indeterminate
                color="primary"
                size="48"
                class="mb-4"
              />
              <div class="text-body-1 text-medium-emphasis">
                Cargando vista previa...
              </div>
            </div>

            <!-- Error state -->
            <div v-else-if="previewError" class="preview-error">
              <VIcon icon="ri-error-warning-line" size="64" color="error" class="mb-4" />
              <div class="text-h6 mb-2">No se pudo cargar la vista previa</div>
              <div class="text-body-2 text-medium-emphasis mb-4">
                {{ previewError }}
              </div>
              <VBtn 
                color="primary" 
                variant="outlined"
                @click="downloadAttachment(selectedAttachment, true)"
              >
                <VIcon icon="ri-download-2-line" start />
                Descargar archivo
              </VBtn>
            </div>

            <!-- Preview content -->
            <div v-else-if="selectedAttachment" class="preview-wrapper">
              <!-- PDF Preview -->
              <iframe
                v-if="isPreviewableType(selectedAttachment.name, 'pdf')"
                :src="getPreviewUrl(selectedAttachment)"
                class="pdf-preview"
                frameborder="0"
              ></iframe>

              <!-- Image Preview -->
              <div 
                v-else-if="isPreviewableType(selectedAttachment.name, 'image')"
                class="image-preview-wrapper"
              >
                <img 
                  :src="getPreviewUrl(selectedAttachment)"
                  :alt="selectedAttachment.name"
                  class="image-preview"
                  @load="onImageLoad"
                  @error="onPreviewError"
                />
              </div>

              <!-- Video Preview -->
              <video 
                v-else-if="isPreviewableType(selectedAttachment.name, 'video')"
                :src="getPreviewUrl(selectedAttachment)"
                class="video-preview"
                controls
                preload="metadata"
                @error="onPreviewError"
              >
                Tu navegador no soporta la reproducción de video.
              </video>

              <!-- Text Preview -->
              <div 
                v-else-if="isPreviewableType(selectedAttachment.name, 'text')"
                class="text-preview-wrapper"
              >
                <VCard variant="outlined" class="text-preview-card">
                  <VCardText class="text-preview-content">
                    <pre v-if="textContent" class="text-preview">{{ textContent }}</pre>
                    <div v-else class="text-center pa-8">
                      <VProgressCircular indeterminate color="primary" size="32" />
                      <div class="mt-2 text-caption">Cargando contenido...</div>
                    </div>
                  </VCardText>
                </VCard>
              </div>

              <!-- Office Documents Preview (simulado) -->
              <div 
                v-else-if="isPreviewableType(selectedAttachment.name, 'office')"
                class="office-preview-wrapper"
              >
                <VCard variant="outlined" class="office-preview-card">
                  <VCardText class="text-center pa-8">
                    <VIcon 
                      :icon="getFileIcon(selectedAttachment.name)" 
                      size="80" 
                      :color="getFileIconColor(selectedAttachment.name)"
                      class="mb-4"
                    />
                    <div class="text-h6 mb-2">{{ selectedAttachment.name }}</div>
                    <div class="text-body-2 text-medium-emphasis mb-4">
                      Vista previa no disponible para archivos de Office
                    </div>
                    <VBtn 
                      color="primary" 
                      variant="outlined"
                      @click="downloadAttachment(selectedAttachment, true)"
                    >
                      <VIcon icon="ri-download-2-line" start />
                      Descargar para abrir
                    </VBtn>

                  </VCardText>
                </VCard>
              </div>

              <!-- Unsupported file type -->
              <div v-else class="unsupported-preview">
                <VIcon icon="ri-file-line" size="80" color="secondary" class="mb-4" />
                <div class="text-h6 mb-2">Vista previa no disponible</div>
                <div class="text-body-2 text-medium-emphasis mb-4">
                  Este tipo de archivo no soporta vista previa
                </div>
                <VBtn 
                  color="primary" 
                  variant="outlined"
                  @click="downloadAttachment(selectedAttachment, true)"
                >
                  <VIcon icon="ri-download-2-line" start />
                  Descargar archivo
                </VBtn>
              </div>
            </div>
          </div>
        </VCardText>
      </VCard>
    </VDialog>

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
const showComposeDialog = ref(false)
const composeInitialData = ref({})
const showSnackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')
const snackbarIcon = ref('ri-check-line')
const loadingEmails = ref(false)
const currentFilter = ref('all')

const showPreviewModal = ref(false)
const selectedAttachment = ref(null)
const loadingPreview = ref(false)
const previewError = ref('')
const textContent = ref('')

const isPreviewableType = (filename, category) => {
  const ext = filename.split('.').pop().toLowerCase()
  
  const previewableTypes = {
    pdf: ['pdf'],
    image: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'],
    video: ['mp4', 'webm', 'ogg', 'mov', 'avi'],
    text: ['md', 'json', 'xml', 'csv', 'log', 'yml', 'yaml'],
    office: ['doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx']
  }
  
  return previewableTypes[category]?.includes(ext) || false
}

const canPreview = (filename) => {
  return isPreviewableType(filename, 'pdf') ||
         isPreviewableType(filename, 'image') ||
         isPreviewableType(filename, 'video') ||
         isPreviewableType(filename, 'text')
}

const getPreviewUrl = (attachment) => {
  // Si el attachment tiene una URL directa, usarla
  if (attachment.url) {
    return attachment.url
  }
  
  // Si no, construir la URL basándose en el path
  return `https://webhookapi.ngrok.app/storage${attachment.path}`
}

const openPreview = async (attachment) => {
  try {
    console.log('🔍 === INICIO PREVIEW ===')
    console.log('🔍 Attachment:', attachment)
    console.log('🔍 Can preview:', canPreview(attachment.name))
    
    if (!canPreview(attachment.name)) {
      console.log('❌ No se puede previsualizar, redirigiendo a descarga')
      await downloadAttachment(attachment, true)
      return
    }
    
    // Configurar el modal
    selectedAttachment.value = attachment
    previewError.value = ''
    textContent.value = ''
    loadingPreview.value = true
    showPreviewModal.value = true
    
    console.log('📂 Modal abierto, cargando contenido...')
    
    try {
      // Para archivos de texto, cargar el contenido
      if (isPreviewableType(attachment.name, 'text')) {
        console.log('📝 Cargando contenido de texto...')
        await loadTextContent(attachment)
      }
      
      loadingPreview.value = false
      console.log('✅ Preview cargado exitosamente')
      
    } catch (loadError) {
      console.error('❌ Error al cargar contenido:', loadError)
      previewError.value = 'Error al cargar la vista previa del archivo'
      loadingPreview.value = false
    }
    
  } catch (error) {
    console.error('❌ === ERROR EN PREVIEW ===')
    console.error('❌ Error completo:', error)
    previewError.value = 'Error al abrir la vista previa'
    loadingPreview.value = false
    
    // Si hay error abriendo preview, ofrecer descarga directa
    showNotification('Error en vista previa, iniciando descarga', 'warning', 'ri-download-2-line')
    await downloadAttachment(attachment, true)
  }
}

const loadTextContent = async (attachment) => {
  try {
    const response = await fetch(getPreviewUrl(attachment))
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    
    const text = await response.text()
    
    // Limitar el contenido de texto para evitar problemas de rendimiento
    if (text.length > 50000) {
      textContent.value = text.substring(0, 50000) + '\n\n... (archivo truncado por tamaño)'
    } else {
      textContent.value = text
    }
  } catch (error) {
    console.error('Error al cargar contenido de texto:', error)
    previewError.value = 'No se pudo cargar el contenido del archivo de texto'
  }
}

const closePreviewModal = () => {
  showPreviewModal.value = false
  selectedAttachment.value = null
  textContent.value = ''
  previewError.value = ''
}

const onImageLoad = () => {
  loadingPreview.value = false
}

const onPreviewError = (error) => {
  console.error('Error en preview:', error)
  previewError.value = 'No se pudo cargar la vista previa del archivo'
  loadingPreview.value = false
}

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

// Array de emails inicializado vacío - se llenará desde el servidor
const emails = ref([])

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

const getFileExtension = (filename) => {
  const ext = filename.split('.').pop().toLowerCase()
  return ext.length <= 4 ? ext.toUpperCase() : 'FILE'
}

const formatFullDate = (date) => {
  return new Date(date).toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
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

const fetchEmailContent = async (emailId) => {
  try {
    console.log('📧 Obteniendo contenido completo del email:', emailId)
    
    const response = await $api(`3b663339-d1e5-43bc-a3a4-f12cbefb2d27/get/emailOnly/${emailId}`, {
      method: 'GET',
      onResponseError({ response }) {
        console.error('❌ Error al obtener el contenido del email (onResponseError):', response)
        showNotification('Error al cargar el contenido del correo', 'error', 'ri-error-warning-line')
      }
    })

    console.log('📨 Respuesta completa del servidor (fetchEmailContent):', response)
    
    if (response && response.ok && response.data) {
      const { email, documents, documents_count, from } = response.data
      
      console.log('📧 Email data:', email)
      console.log('📧 From data:', from)
      console.log('📎 Documents:', documents)
      console.log('📊 Documents count:', documents_count)
      
      // Actualizar el email seleccionado con los datos completos del servidor
      if (selectedEmail.value && selectedEmail.value.id === emailId) {
        // Actualizar contenido
        selectedEmail.value.content = email.content || 'Contenido no disponible'
        selectedEmail.value.subject = email.subject || selectedEmail.value.subject
        
        // Actualizar información del remitente usando el objeto from
        if (from && from.email) {
          // Usar el email del remitente como información principal
          selectedEmail.value.sender = from.email || 'Remitente desconocido'
          selectedEmail.value.senderEmail = from.email || ''
          
          // Si hay un nombre en from, usarlo como sender
          if (from.name) {
            selectedEmail.value.sender = from.name
          }
          
          console.log('✅ Remitente actualizado:', selectedEmail.value.sender)
        }
        
        // Procesar y mapear los documentos/adjuntos
        if (documents && documents.length > 0) {
          selectedEmail.value.attachments = documents.map(doc => {
            // Construir la URL completa del archivo
            const fileUrl = `https://webhookapi.ngrok.app/storage${doc.path}`
            
            // Obtener el nombre del archivo desde el path
            const fileName = doc.path.split('/').pop() || `archivo_${doc.id}`
            
            // Obtener la extensión del archivo
            const extension = doc.type ? doc.type.replace('.', '') : fileName.split('.').pop() || 'unknown'
            
            // Convertir el tamaño a formato legible
            const sizeInMB = parseFloat(doc.size)
            let sizeFormatted = `${sizeInMB} MB`
            if (sizeInMB < 1) {
              sizeFormatted = `${(sizeInMB * 1024).toFixed(0)} KB`
            }
            
            return {
              id: doc.id,
              name: fileName,
              filename: fileName,
              size: sizeFormatted,
              size_bytes: sizeInMB * 1024 * 1024,
              type: doc.type || `.${extension}`,
              extension: extension,
              path: doc.path,
              url: fileUrl,
              created_at: doc.created_at,
              updated_at: doc.updated_at
            }
          })
          
          // Actualizar el indicador de adjuntos
          selectedEmail.value.hasAttachments = true
          selectedEmail.value.attachment_count = documents_count
          
          console.log('📎 Attachments procesados:', selectedEmail.value.attachments)
        } else {
          selectedEmail.value.attachments = []
          selectedEmail.value.hasAttachments = false
          selectedEmail.value.attachment_count = 0
        }
      }
      
      return email.content || 'Contenido no disponible'
    }
    
    console.warn('⚠️ Respuesta sin data válida en fetchEmailContent:', response)
    return 'Contenido no disponible'
  } catch (error) {
    console.error('❌ Error al obtener contenido del email (catch):', error)
    showNotification('Error al cargar el contenido del correo', 'error', 'ri-error-warning-line')
    return 'Error al cargar el contenido'
  }
}

const selectEmail = async (email) => {
  selectedEmail.value = email
  
  // Marcar como leído
  if (!email.read) {
    email.read = true
    const folder = folders.value.find(f => f.id === email.folder)
    if (folder && folder.count > 0) {
      folder.count--
    }
  }
  
  // Cargar contenido completo si solo tenemos el preview
  if (email.content === email.preview || !email.content) {
    console.log('📧 Cargando contenido completo del email:', email.id)
    email.content = await fetchEmailContent(email.id)
  }
}

const setFilter = (filter) => {
  currentFilter.value = filter
}

const refreshEmails = async () => {
  await fetchEmails()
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

const debugDownloadUrl = (attachment) => {
  const url = getPreviewUrl(attachment)
  console.log('🔗 URL de descarga generada:', url)
  console.log('📋 Attachment data:', attachment)
  return url
}

const downloadAttachment = async (attachment, forceDownload = false) => {
  try {
    console.log('📥 === INICIO DESCARGA ===')
    console.log('📥 Attachment:', attachment)
    console.log('📥 Force download:', forceDownload)
    console.log('📥 Can preview:', canPreview(attachment.name))
    
    // Si se puede previsualizar y no se fuerza la descarga, abrir preview
    if (!forceDownload && canPreview(attachment.name)) {
      console.log('🔍 Abriendo vista previa para:', attachment.name)
      await openPreview(attachment)
      return
    }
    
    // Proceder con la descarga directa
    console.log('💾 === DESCARGA DIRECTA ===')
    console.log('💾 Archivo:', attachment.name)
    
    const downloadUrl = debugDownloadUrl(attachment)
    
    showNotification(`Descargando ${attachment.name}`, 'info', 'ri-download-2-line')
    
    // Marcar como descargando
    if (attachment) {
      attachment.downloading = true
    }
    
    try {
      // Método 1: Intentar descarga directa con fetch + blob
      console.log('🔄 Intentando descarga con fetch...')
      
      const response = await fetch(downloadUrl, {
        method: 'GET',
        headers: {
          'Accept': '*/*',
        },
      })
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        
        const link = document.createElement('a')
        link.href = url
        link.download = attachment.name
        link.style.display = 'none'
        
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        
        // Limpiar el blob URL
        window.URL.revokeObjectURL(url)
        
        console.log('✅ Descarga con fetch exitosa')
        
      } else {
        throw new Error(`HTTP ${response.status}`)
      }
      
    } catch (fetchError) {
      console.log('⚠️ Fetch falló, intentando método alternativo...')
      console.error('Error de fetch:', fetchError)
      
      // Método 2: Descarga directa con enlace
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = attachment.name
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      link.style.display = 'none'
      
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      console.log('✅ Descarga con enlace directo ejecutada')
    }
    
    // Simular progreso de descarga
    setTimeout(() => {
      if (attachment) {
        attachment.downloading = false
      }
      showNotification(`${attachment.name} descargado`, 'success', 'ri-check-line')
      console.log('✅ === DESCARGA COMPLETADA ===')
    }, 1500)
    
  } catch (error) {
    if (attachment) {
      attachment.downloading = false
    }
    console.error('❌ === ERROR EN DESCARGA ===')
    console.error('❌ Error completo:', error)
    showNotification('Error al descargar el archivo', 'error', 'ri-error-warning-line')
  }
}

const showNotification = (message, color = 'success', icon = 'ri-check-line') => {
  snackbarText.value = message
  snackbarColor.value = color
  snackbarIcon.value = icon
  showSnackbar.value = true
}

// Función para obtener correos del servidor
const fetchEmails = async () => {
  loadingEmails.value = true
  console.log('🔄 Iniciando carga de correos...')
  
  try {
    console.log('📡 Realizando request a:', '3b663339-d1e5-43bc-a3a4-f12cbefb2d27/get/emails')
    
    const response = await $api('3b663339-d1e5-43bc-a3a4-f12cbefb2d27/get/emails', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('❌ Error al obtener los emails (respuesta del servidor):', response)
        showNotification('Error al cargar los correos', 'error', 'ri-error-warning-line')
      }
    })

    console.log('📨 Respuesta completa del servidor:', response)
    
    if (response && response.data && response.data.emails) {
      console.log('✅ Procesando emails del servidor...')
      
      // Procesar y mapear los correos obtenidos del servidor
      emails.value = response.data.emails.map((serverEmail, index) => {
        console.log(`📧 Procesando email ${index + 1}:`, serverEmail)
        
        // Determinar la carpeta basándose en is_received e is_sent
        let folder = 'inbox' // valor por defecto
        if (serverEmail.is_sent) {
          folder = 'sent'
        } else if (serverEmail.is_received) {
          folder = 'inbox'
        }
        
        // Mapear la estructura del servidor a la estructura del componente
        const processedEmail = {
          id: serverEmail.id,
          folder: folder,
          sender: serverEmail.from_name || serverEmail.from || 'Remitente desconocido',
          senderEmail: serverEmail.from || '',
          recipient: serverEmail.to || '',
          cc: '', // No viene en la estructura del servidor
          bcc: '', // No viene en la estructura del servidor
          subject: serverEmail.subject || 'Sin asunto',
          preview: serverEmail.preview || '',
          content: serverEmail.preview || '', // Por ahora usamos preview como content
          date: new Date(serverEmail.created_at),
          read: serverEmail.is_received ? false : true, // Los recibidos se marcan como no leídos por defecto
          starred: false, // No viene en la estructura del servidor
          priority: 'normal', // No viene en la estructura del servidor
          hasAttachments: serverEmail.has_attachments || false,
          labels: [], // No viene en la estructura del servidor
          attachments: serverEmail.has_attachments ? 
            [] : [],
          // Campos adicionales del servidor
          attachment_count: serverEmail.attachment_count,
          is_received: serverEmail.is_received,
          is_sent: serverEmail.is_sent
        }
        
        console.log(`📧 Email procesado ${index + 1}:`, processedEmail)
        return processedEmail
      })
      
      console.log('✅ Emails procesados:', emails.value)
      console.log('✅ Total de emails cargados:', emails.value.length)
      
      // Actualizar contadores de carpetas
      updateFolderCounts()
      console.log('✅ Contadores de carpetas actualizados:', folders.value)
      
      showNotification(`${emails.value.length} correos cargados correctamente`, 'success', 'ri-check-line')
    } else {
      console.error('❌ Estructura de respuesta inesperada:', response)
      showNotification('Error: estructura de respuesta inesperada', 'error', 'ri-error-warning-line')
    }
  } catch (error) {
    console.error('❌ Error completo al obtener emails:', error)
    showNotification('Error al cargar los correos', 'error', 'ri-error-warning-line')
  } finally {
    loadingEmails.value = false
    console.log('🔄 Finalizando carga de correos. Loading:', loadingEmails.value)
  }
}

// Función para actualizar contadores de carpetas
const updateFolderCounts = () => {
  folders.value.forEach(folder => {
    if (folder.id === 'starred') {
      folder.count = emails.value.filter(email => email.starred && !email.read).length
    } else if (folder.id === 'inbox') {
      // Contar correos recibidos no leídos
      folder.count = emails.value.filter(email => 
        email.is_received && !email.read
      ).length
    } else if (folder.id === 'sent') {
      // Los correos enviados no necesitan contador de no leídos
      folder.count = 0
    } else {
      folder.count = emails.value.filter(email => 
        email.folder === folder.id && !email.read
      ).length
    }
  })
}

// Lifecycle
onMounted(async () => {
  // Cargar correos al inicializar el componente
  await fetchEmails()
  
})
</script>

<style>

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
  padding: 24px;
  border-radius: 20px;
  border: 1px solid rgb(var(--v-theme-outline-variant));
  position: relative;
  overflow: hidden;
}

.attachments-header {
  border-bottom: 1px solid rgb(var(--v-theme-outline-variant));
  padding-bottom: 16px;
  margin-bottom: 20px;
}

.attachments-container {
  max-height: 300px;
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 8px;
  margin-right: -8px;
}

.attachments-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
  max-height: 360px;
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 8px;
  margin-right: -8px;
}


.attachment-item:hover {
  background: rgba(var(--v-theme-primary), 0.04);
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(var(--v-theme-shadow), 0.15);
  border-color: rgba(var(--v-theme-primary), 0.3);
}

.attachment-content {
  padding: 20px !important;
  display: flex;
  align-items: center;
  gap: 16px;
  position: relative;
}

.attachment-icon-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: rgba(var(--v-theme-primary), 0.08);
  border-radius: 12px;
  flex-shrink: 0;
}

.file-type-badge {
  position: absolute;
  bottom: -6px;
  right: -6px;
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
  font-size: 0.6rem;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  min-width: 28px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(var(--v-theme-shadow), 0.2);
}

.attachment-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.attachment-name {
  color: rgb(var(--v-theme-on-surface));
  line-height: 1.4;
  word-break: break-word;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical; 
  overflow: hidden;
}

.attachment-size {
  color: rgb(var(--v-theme-on-surface-variant));
  font-weight: 500;
}

.download-btn {
  flex-shrink: 0;
  background: rgba(var(--v-theme-primary), 0.08);
  border-radius: 12px;
  transition: all 0.2s ease;
}

.download-btn:hover {
  background: rgba(var(--v-theme-primary), 0.16);
  transform: scale(1.1);
}

.attachment-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  border-radius: 0 0 16px 16px;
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

@media (max-width: 768px) {
  .attachments-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .attachment-content {
    padding: 14px !important;
    gap: 10px;
    min-height: 80px;
  }
  
  .attachment-icon-wrapper {
    width: 36px;
    height: 36px;
  }
  
  .preview-chip-prominent {
    font-size: 0.65rem;
    height: 24px;
    border-radius: 12px;
  }
}

@media (max-width: 480px) {
  .attachments-section {
    padding: 16px;
    border-radius: 16px;
  }
  
  .attachment-item:hover {
    transform: translateY(-2px);
  }
}

/* Mejoras específicas para Material Design 3 */
.v-theme--light .email-app {
  background: #fef7ff;
}

.v-theme--light .sidebar-card,
.v-theme--light .email-list-card,
.v-theme--light .email-detail-card {
  color: #1a1a1a !important;
  background: #ffffff;
  border-right-color: #49454f;
}

.v-theme--light .search-bar {
  color: #666666 !important;
  background: #ffffff;
}

.v-theme--light .sender-card {
  color: #555555 !important;
  background: #fde7e2;
}

.v-theme--light .attachments-section {
  background: #fde7e2;
}

/* Mejoras de legibilidad para tema claro */
.v-theme--light .email-preview {
  color: #424242 !important;
  opacity: 1 !important;
}

.v-theme--light .subject-text {
  color: #1a1a1a !important;
}

.v-theme--light .email-time {
  color: #666666 !important;
}

.v-theme--light .text-medium-emphasis {
  color: #555555 !important;
}

/* Tema oscuro */
.v-theme--dark .email-app {
  background: #141218;
  border-bottom-color: #49454f;
}

.v-theme--dark .sidebar-card,
.v-theme--dark .email-list-card,
.v-theme--dark .email-detail-card {
  background: #30334e;
  color: #e6e1e6;
  border-right-color: #49454f;
}

.v-theme--dark .search-bar {
  background: #2b2930;
}

.v-theme--dark .sender-card {
  background: #2b2930;
  border-color: #49454f;
}

.v-theme--dark .attachments-section {
  background: #2b2930;
  border-color: #49454f;
}

.v-theme--dark .email-item {
  border-bottom-color: #49454f;
}

.v-theme--dark .email-item:hover {
  background: #625b71;
}

.v-theme--dark .email-toolbar {
  background: #1d1b20;
  border-bottom-color: #49454f;
}

.v-theme--dark .email-content-wrapper {
  background: #1d1b20;
}

.v-theme--dark .email-preview {
  color: #cac4d0 !important;
  opacity: 0.9;
}

/* Scrollbar tweaks for dark theme */
.v-theme--dark ::-webkit-scrollbar-thumb {
  background: rgba(73, 69, 79, 0.6);
}

.v-theme--dark ::-webkit-scrollbar-thumb:hover {
  background: #49454f;
}

.preview-modal .v-overlay__content {
  width: 90vw;
  height: 90vh;
  margin: 0;
}

.preview-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 24px;
  overflow: hidden;
}

.preview-toolbar {
  flex-shrink: 0;
  border-bottom: 1px solid rgb(var(--v-theme-outline-variant));
}

.preview-content {
  flex: 1;
  overflow: hidden;
  height: calc(90vh - 64px);
}

.preview-container {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.preview-loading,
.preview-error,
.unsupported-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 48px;
}

.preview-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* PDF Preview */
.pdf-preview {
  width: 100%;
  height: 100%;
  border: none;
  background: rgb(var(--v-theme-surface));
}

/* Image Preview */
.image-preview-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(var(--v-theme-surface-variant), 0.3);
  overflow: hidden;
}

.image-preview {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(var(--v-theme-shadow), 0.2);
}

/* Video Preview */
.video-preview {
  max-width: 100%;
  max-height: 100%;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(var(--v-theme-shadow), 0.2);
}

/* Text Preview */
.text-preview-wrapper {
  width: 100%;
  height: 100%;
  padding: 24px;
  overflow: hidden;
}

.text-preview-card {
  height: 100%;
  border-radius: 16px;
}

.text-preview-content {
  height: 100%;
  overflow: hidden;
}

.text-preview {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 0.9rem;
  line-height: 1.5;
  white-space: pre-wrap;
  word-wrap: break-word;
  overflow-y: auto;
  height: 100%;
  margin: 0;
  padding: 16px;
  background: rgb(var(--v-theme-surface-container));
  border-radius: 12px;
  color: rgb(var(--v-theme-on-surface));
}

/* Office Preview */
.office-preview-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.office-preview-card {
  max-width: 400px;
  border-radius: 20px;
}

/* Mejoras para attachment cards */
.attachment-content {
  padding: 16px !important;
  display: flex;
  align-items: center;
  gap: 12px;
  position: relative;
}


.attachment-actions {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-shrink: 0;
  align-self: flex-start;
  margin-top: 2px;
}

.preview-btn,
.download-btn {
  background: rgba(var(--v-theme-primary), 0.08);
  border-radius: 12px;
  transition: all 0.2s ease;
}

.preview-btn:hover,
.download-btn:hover {
  background: rgba(var(--v-theme-primary), 0.16);
  transform: scale(1.05);
}

/* Responsive específico para attachments */
@media (max-width: 768px) {
  .attachments-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .attachment-content {
    padding: 14px !important;
    gap: 10px;
    min-height: 70px;
  }
  
  .attachment-icon-wrapper {
    width: 36px;
    height: 36px;
  }
  
  .preview-chip-prominent {
    font-size: 0.65rem;
    height: 22px;
  }
}


/* Acciones alineadas arriba */
.attachment-actions {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-shrink: 0;
  align-self: flex-start;
  margin-top: 2px;
}

/* Botones más distintivos */
.preview-btn {
  background: rgb(var(--v-theme-primary)) !important;
  color: rgb(var(--v-theme-on-primary)) !important;
  border-radius: 12px;
  transition: all 0.2s ease;
}

.preview-btn:hover {
  background: rgba(var(--v-theme-primary), 0.8) !important;
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(var(--v-theme-primary), 0.3);
}

.download-btn {
  background: rgba(var(--v-theme-secondary), 0.12);
  border-radius: 12px;
  transition: all 0.2s ease;
}

.download-btn:hover {
  background: rgba(var(--v-theme-secondary), 0.2);
  transform: scale(1.05);
}

/* Grid mejorado para mejor distribución */
.attachments-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
  max-height: 360px;
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 8px;
  margin-right: -8px;
}

/* Item de attachment más alto para acomodar el contenido */
.attachment-item {
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 16px;
  border: 1px solid rgb(var(--v-theme-outline-variant));
  background: rgb(var(--v-theme-surface));
  position: relative;
  overflow: hidden;
  min-height: 105px;
}

/* Responsive específico para attachments */
@media (max-width: 768px) {
  .attachments-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .attachment-content {
    padding: 14px !important;
    gap: 10px;
    min-height: 70px;
  }
  
  .attachment-icon-wrapper {
    width: 36px;
    height: 36px;
  }
  
  .preview-chip-prominent {
    font-size: 0.65rem;
    height: 22px;
  }
}

</style>
