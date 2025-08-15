<template>
  <VDialog 
    v-model="localShowDialog" 
    max-width="900"
    persistent
    scrollable
    transition="dialog-bottom-transition"
  >
    <VCard elevation="12">
      <!-- Header más compacto y elegante -->
      <VToolbar 
        flat 
        :color="isDraft ? 'orange-darken-2' : 'primary'" 
        dark
        density="compact"
        class="px-4"
      >
        <VIcon icon="ri-mail-line" size="20" />
        <VToolbarTitle class="text-h6 font-weight-medium text-white">
          {{ editingEmail ? 'Editar borrador' : 'Nuevo mensaje' }}
        </VToolbarTitle>
        
        <VSpacer />
        
        <VChip 
          v-if="autoSaving" 
          size="small" 
          variant="outlined" 
          color="white"
          class="mr-3"
        >
          <VIcon icon="ri-save-line" start size="14" />
          <span class="text-white">Guardando...</span>
        </VChip>
        
        <VBtn 
          icon="ri-subtract-line" 
          variant="text" 
          @click="minimizeCompose" 
          size="small"
          color="white"
          class="mr-1"
        />
        <VBtn 
          icon="ri-close-line" 
          variant="text" 
          @click="closeComposeDialog" 
          size="small"
          color="white"
        />
      </VToolbar>

      <VCardText class="pa-0">
        <VForm ref="composeForm" @submit.prevent="sendEmail">
          <!-- Contenedor con menos padding -->
          <div class="pa-4">
            <!-- Campo Para mejorado con input directo -->
            <VTextField
              v-model="emailToInput"
              label="Para"
              variant="outlined"
              density="compact"
              prepend-inner-icon="ri-user-line"
              placeholder="ejemplo@correo.com"
              @keydown.enter="addEmailRecipient"
              :rules="[rules.emailFormat]"
              hint="Presiona Enter para agregar múltiples destinatarios"
              persistent-hint
              class="mb-2"
            >
              <template v-slot:append-inner>
                <VBtn
                  icon="ri-add-line"
                  variant="text"
                  size="x-small"
                  @click="addEmailRecipient"
                  :disabled="!isValidEmail(emailToInput)"
                />
              </template>
            </VTextField>

            <!-- Chips de destinatarios -->
            <div v-if="newEmail.to.length > 0" class="mb-3">
              <VChip
                v-for="(email, index) in newEmail.to"
                :key="index"
                closable
                size="small"
                color="primary"
                variant="tonal"
                class="ma-1"
                @click:close="removeRecipient(index)"
              >
                <VIcon icon="ri-mail-line" start size="14" />
                {{ email }}
              </VChip>
            </div>

            <!-- CC y CCO - Mostrar solo si es necesario -->
            <VExpandTransition>
              <VRow v-if="showCcBcc" dense class="mb-2">
                <VCol cols="12" md="6">
                  <VTextField
                    v-model="emailCcInput"
                    label="CC"
                    variant="outlined"
                    density="compact"
                    prepend-inner-icon="ri-user-add-line"
                    placeholder="cc@ejemplo.com"
                    @keydown.enter="addCcRecipient"
                    hide-details
                  />
                </VCol>
                <VCol cols="12" md="5">
                  <VTextField
                    v-model="emailBccInput"
                    label="CCO"
                    variant="outlined"
                    density="compact"
                    prepend-inner-icon="ri-user-star-line"
                    placeholder="cco@ejemplo.com"
                    @keydown.enter="addBccRecipient"
                    hide-details
                  />
                </VCol>
                <VCol cols="12" md="1" class="d-flex align-center justify-center">
                  <VBtn 
                    variant="text" 
                    size="small" 
                    @click="showCcBcc = false"
                    color="primary"
                  >
                    Ocultar
                  </VBtn>
                </VCol>
              </VRow>
            </VExpandTransition>
            
            <!-- Botón para mostrar CC/CCO -->
            <div v-if="!showCcBcc" class="text-right mb-2">
              <VBtn 
                variant="text" 
                size="small" 
                @click="showCcBcc = true"
                color="primary"
              >
                <VIcon icon="ri-add-line" start size="14" />
                CC/CCO
              </VBtn>
            </div>

            <!-- Asunto más compacto -->
            <VTextField
              v-model="newEmail.subject"
              label="Asunto"
              variant="outlined"
              density="compact"
              prepend-inner-icon="ri-text"
              :rules="[rules.required]"
              :counter="100"
              maxlength="100"
              class="mb-3"
              hide-details="auto"
            />

            <!-- Editor de contenido simplificado -->
            <VCard variant="outlined" class="mb-3">
              <!-- Toolbar del editor más compacto -->
              <VToolbar density="compact" flat color="grey-lighten-4">
                <VBtnToggle
                  v-model="textFormat"
                  multiple
                  density="compact"
                  variant="text"
                  divided
                  class="format-buttons no-border-inline-end"
                >
                  <VBtn value="bold" size="small" @click="applyFormat('bold')">
                  <VIcon icon="ri-bold" size="16" />
                  </VBtn>
                  <VBtn value="italic" size="small" @click="applyFormat('italic')">
                  <VIcon icon="ri-italic" size="16" />
                  </VBtn>
                  <VBtn value="underline" size="small" @click="applyFormat('underline')">
                  <VIcon icon="ri-underline" size="16" />
                  </VBtn>
                </VBtnToggle>
                
                <VDivider vertical class="mx-2" />
                
                <VBtn icon="ri-list-unordered" size="small" variant="text" @click="insertList('ul')" />
                <VBtn icon="ri-list-ordered-2" size="small" variant="text" @click="insertList('ol')" />
                
                <VDivider vertical class="mx-2" />
                
                <VBtn icon="ri-link" size="small" variant="text" @click="insertLink" />
                
                <VSpacer />
                
                <!-- Plantillas -->
                <VMenu>
                  <template v-slot:activator="{ props }">
                    <VBtn 
                      variant="text" 
                      size="small" 
                      v-bind="props"
                    >
                      <VIcon icon="ri-file-text-line" start size="14" />
                      Plantillas
                    </VBtn>
                  </template>
                  <VList density="compact">
                    <VListItem 
                      v-for="template in emailTemplates" 
                      :key="template.id"
                      @click="applyTemplate(template)"
                      :title="template.name"
                      :subtitle="template.description"
                    />
                  </VList>
                </VMenu>

                <VBtn
                  icon="ri-sparkling-line"
                  variant="text"
                  size="small"
                  @click="openAIChat"
                  color="primary"
                />
              </VToolbar>
              
              <!-- Área de texto con preview formateado -->
              <div class="text-editor-container">
                <!-- Vista de preview (solo lectura con formato visual) -->
                <div 
                  v-if="showFormattedPreview && newEmail.content && !isEditing"
                  class="formatted-preview pa-3"
                  v-html="formatTextForDisplay(newEmail.content)"
                  @click="startEditing"
                  @dblclick="startEditing"
                ></div>
                
                <!-- Textarea real (oculto cuando se muestra el preview) -->
                <VTextarea
                  ref="contentTextarea"
                  v-model="newEmail.content"
                  placeholder="Escribe tu mensaje aquí..."
                  variant="plain"
                  rows="10"
                  hide-details
                  :rules="[rules.required]"
                  :class="['pa-3', { 'textarea-hidden': showFormattedPreview && newEmail.content && !isEditing }]"
                  @keydown.ctrl.enter="sendEmail"
                  @focus="startEditing"
                  @blur="handleTextareaBlur"
                  @mousedown="startEditing"
                />
                
                <!-- Toggle para alternar entre vista raw y formateada -->
                <VBtn
                  v-if="newEmail.content && hasFormattedContent"
                  icon
                  size="x-small"
                  variant="text"
                  class="preview-toggle"
                  @click="togglePreview"
                  @mousedown.prevent
                  :color="showFormattedPreview ? 'primary' : 'grey'"
                >
                  <VIcon :icon="showFormattedPreview ? 'ri-eye-line' : 'ri-code-line'" size="14" />
                </VBtn>
              </div>
              
              <!-- Barra de estado -->
              <VDivider />
              <div class="d-flex align-center pa-2 text-caption grey--text">
                <VIcon icon="ri-text" size="14" class="mr-1" />
                {{ wordCount }} palabras | {{ characterCount }} caracteres
                <VSpacer />
                <span class="text-caption">Ctrl+Enter para enviar</span>
              </div>
            </VCard>

            <!-- Sistema de Alertas -->
            <div v-if="alerts.length > 0" class="alerts-container mb-3">
              <VAlert
                v-for="alert in alerts"
                :key="alert.id"
                v-model="alert.show"
                variant="tonal"
                density="compact"
                :color="getAlertColor(alert.type)"
                border="start"
                class="mb-2"
                closable
                @click:close="hideAlert(alert.id)"
              >
                <template v-slot:prepend>
                  <VIcon :icon="getAlertIcon(alert.type)" />
                </template>
                {{ alert.message }}
              </VAlert>
            </div>

            <!-- Alerta específica para archivos adjuntos -->
            <VAlert
              v-if="newEmail.attachments.length > 0"
              variant="tonal"
              density="compact"
              color="info"
              border="start"
              class="mb-3"
            >
              <template v-slot:prepend>
                <VIcon icon="ri-attachment-line" />
              </template>
              {{ newEmail.attachments.length }} archivo(s) adjunto(s) - {{ totalAttachmentSize }}
            </VAlert>

            <!-- Archivos adjuntos -->
            <VSlideYTransition>
              <VCard v-if="newEmail.attachments.length" flat color="grey-lighten-5" class="pa-3 mb-3">
                <div class="text-subtitle-2 mb-2 d-flex align-center">
                  <VIcon icon="ri-attachment-line" class="mr-2" size="16" />
                  Archivos adjuntos ({{ totalAttachmentSize }})
                </div>
                
                <VRow dense>
                  <VCol
                    v-for="(file, index) in newEmail.attachments"
                    :key="index"
                    cols="12"
                    sm="6"
                    md="4"
                  >
                    <VCard variant="outlined" density="compact">
                      <VListItem density="compact">
                        <template v-slot:prepend>
                          <VIcon 
                            :icon="getFileIcon(file.name)" 
                            :color="getFileColor(file.name)"
                            size="20"
                          />
                        </template>
                        <VListItemTitle class="text-body-2">
                          {{ file.name }}
                        </VListItemTitle>
                        <VListItemSubtitle>
                          {{ formatFileSize(file.size) }}
                        </VListItemSubtitle>
                        <template v-slot:append>
                          <VBtn 
                            icon="ri-close-line"
                            size="x-small" 
                            variant="text"
                            @click="removeAttachment(index)"
                          />
                        </template>
                      </VListItem>
                    </VCard>
                  </VCol>
                </VRow>
              </VCard>
            </VSlideYTransition>
          </div>
        </VForm>
      </VCardText>

      <VDivider />

      <!-- Acciones optimizadas -->
      <VCardActions class="pa-4">
        <!-- Botones principales -->
        <VBtn 
          color="primary" 
          variant="flat"
          @click="sendEmail"
          :loading="sending"
          :disabled="!canSend"
          prepend-icon="ri-send-plane-line"
        >
          Enviar
        </VBtn>
        
        <VBtn
          variant="outlined"
          @click="saveDraft"
          :loading="savingDraft"
          prepend-icon="ri-save-line"
        >
          Guardar
        </VBtn>

        <VSpacer />

        <!-- Acciones secundarias: selector mini para adjuntar archivos -->
        <VMenu>
          <template v-slot:activator="{ props }">
            <VBtn
              icon="ri-attachment-line"
              variant="text"
              size="small"
              v-bind="props"
            />
          </template>
          <VList density="compact">
            <VListItem @click="attachFile">
              <VListItemTitle>Desde mi computadora</VListItemTitle>
              <VListItemSubtitle>Cargar un archivo</VListItemSubtitle>
            </VListItem>
            <VListItem @click="openLibraryPicker">
              <VListItemTitle>Seleccionar Archivo</VListItemTitle>
              <VListItemSubtitle>Seleccionar de la librería</VListItemSubtitle>
            </VListItem>
          </VList>
        </VMenu>
        
        <VBtn
          icon="ri-timer-line"
          variant="text"
          @click="scheduleEmail"
          size="small"
        />
        
        <VMenu>
          <template v-slot:activator="{ props }">
            <VBtn 
              icon="ri-more-2-line"
              variant="text"
              size="small"
              v-bind="props"
            />
          </template>
          <VList density="compact">
            <VListItem @click="setEmailPriority('high')">
              <template v-slot:prepend>
                <VIcon icon="ri-flag-line" color="error" size="18" />
              </template>
              <VListItemTitle>Alta prioridad</VListItemTitle>
            </VListItem>
            <VListItem @click="requestReadReceipt">
              <template v-slot:prepend>
                <VIcon icon="ri-eye-line" size="18" />
              </template>
              <VListItemTitle>Confirmación de lectura</VListItemTitle>
            </VListItem>
            <VListItem @click="insertSignature">
              <template v-slot:prepend>
                <VIcon icon="ri-quill-pen-line" size="18" />
              </template>
              <VListItemTitle>Insertar firma</VListItemTitle>
            </VListItem>
          </VList>
        </VMenu>
      </VCardActions>
    </VCard>
  </VDialog>

  <!-- Input de archivo oculto -->
  <input
    ref="fileInput"
    type="file"
    multiple
    style="display: none"
    @change="handleFileSelect"
  />

  <!-- Mini selector: Librería de archivos local (simulada) -->
  <VDialog v-model="showLibraryDialog" max-width="480">
    <VCard>
      <VCardTitle>Seleccionar archivo desde librería</VCardTitle>
      <VCardText>
        <VList density="compact">
          <VListItem v-for="file in libraryFiles" :key="file.id" @click="selectLibraryFile(file)">
            <template v-slot:prepend>
              <VIcon icon="ri-file-line" />
            </template>
            <VListItemTitle>{{ file.name }}</VListItemTitle>
            <VListItemSubtitle>{{ formatFileSize(file.size) }}</VListItemSubtitle>
          </VListItem>
        </VList>
      </VCardText>
      <VCardActions>
        <VSpacer />
        <VBtn variant="text" @click="showLibraryDialog = false">Cerrar</VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'

// Props y Emits
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  initialData: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['update:modelValue', 'email-sent', 'draft-saved', 'notification'])

// Estado del diálogo
const localShowDialog = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// Estados
const sending = ref(false)
const savingDraft = ref(false)
const autoSaving = ref(false)
const editingEmail = ref(null)
const showCcBcc = ref(false)
const textFormat = ref([])
const fileInput = ref(null)
const composeForm = ref(null)
const contentTextarea = ref(null)
const showFormattedPreview = ref(false)
const isEditing = ref(false)
const blurTimeout = ref(null)

// Sistema de alertas
const alerts = ref([])

// Inputs separados para los campos de email
const emailToInput = ref('')
const emailCcInput = ref('')
const emailBccInput = ref('')

const openAIChat = () => {
  showAlert('Chat con IA - Próximamente', 'info')
}

// Funciones del sistema de alertas
const showAlert = (message, type = 'info', duration = 5000) => {
  const id = Date.now() + Math.random()
  alerts.value.push({ id, message, type, show: true })
  
  if (duration > 0) {
    setTimeout(() => {
      hideAlert(id)
    }, duration)
  }
}

const hideAlert = (id) => {
  const index = alerts.value.findIndex(alert => alert.id === id)
  if (index > -1) {
    alerts.value.splice(index, 1)
  }
}

const getAlertColor = (type) => {
  const colorMap = {
    'success': 'success',
    'error': 'error',
    'warning': 'warning',
    'info': 'info'
  }
  return colorMap[type] || 'info'
}

const getAlertIcon = (type) => {
  const iconMap = {
    'success': 'ri-check-line',
    'error': 'ri-close-line',
    'warning': 'ri-alert-line',
    'info': 'ri-information-line'
  }
  return iconMap[type] || 'ri-information-line'
}

// Library picker state
const showLibraryDialog = ref(false)
const libraryFiles = ref([
  { id: 'lib-1', name: 'Plantilla - Contrato.pdf', size: 124000 },
  { id: 'lib-2', name: 'Imagen - Logo.png', size: 54000 },
  { id: 'lib-3', name: 'Documento - Política.docx', size: 220000 }
])

const openLibraryPicker = () => {
  showLibraryDialog.value = true
}

const selectLibraryFile = (file) => {
  // Simular la adición del archivo desde librería; marcamos como fromLibrary
  newEmail.value.attachments.push({ name: file.name, size: file.size, fromLibrary: true, libraryId: file.id })
  showAlert(`Archivo "${file.name}" agregado desde librería`, 'success')
  showLibraryDialog.value = false
}

// Datos del email
const newEmail = ref({
  to: [],
  cc: [],
  bcc: [],
  subject: '',
  content: '',
  priority: 'normal',
  attachments: [],
  readReceipt: false
})

// Plantillas
const emailTemplates = ref([
  {
    id: 1,
    name: 'Reunión',
    description: 'Solicitar reunión',
    subject: 'Solicitud de reunión',
    content: 'Estimado/a,\n\nMe gustaría programar una reunión para discutir...\n\nSaludos cordiales,'
  },
  {
    id: 2,
    name: 'Seguimiento',
    description: 'Hacer seguimiento',
    subject: 'Seguimiento',
    content: 'Estimado/a,\n\nLe escribo para hacer seguimiento sobre...\n\nSaludos,'
  }
])

// Computed
const wordCount = computed(() => {
  return newEmail.value.content.trim().split(/\s+/).filter(word => word.length > 0).length
})

const characterCount = computed(() => {
  return newEmail.value.content.length
})

const canSend = computed(() => {
  return newEmail.value.to.length > 0 && 
         newEmail.value.subject.trim() !== '' && 
         newEmail.value.content.trim() !== ''
})

const isDraft = computed(() => {
  return editingEmail.value?.folder === 'drafts'
})

const totalAttachmentSize = computed(() => {
  const totalBytes = newEmail.value.attachments.reduce((sum, file) => sum + file.size, 0)
  return formatFileSize(totalBytes)
})

const hasFormattedContent = computed(() => {
  const content = newEmail.value.content
  return content.includes('**') || content.includes('*') || content.includes('<u>') || content.includes('</u>')
})

// Validaciones
const rules = {
  required: value => {
    if (Array.isArray(value)) return value.length > 0 || 'Campo obligatorio'
    return !!value?.trim() || 'Campo obligatorio'
  },
  emailFormat: value => {
    if (!value) return true
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return pattern.test(value) || 'Email inválido'
  }
}

// Métodos de utilidad
const isValidEmail = (email) => {
  if (!email) return false
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return pattern.test(email.trim())
}

const addEmailRecipient = () => {
  if (emailToInput.value && isValidEmail(emailToInput.value)) {
    const email = emailToInput.value.trim().toLowerCase()
    if (!newEmail.value.to.includes(email)) {
      newEmail.value.to.push(email)
      emailToInput.value = ''
    }
  }
}

const removeRecipient = (index) => {
  newEmail.value.to.splice(index, 1)
}

const addCcRecipient = () => {
  if (emailCcInput.value && isValidEmail(emailCcInput.value)) {
    const email = emailCcInput.value.trim().toLowerCase()
    if (!newEmail.value.cc.includes(email)) {
      newEmail.value.cc.push(email)
      emailCcInput.value = ''
    }
  }
}

const addBccRecipient = () => {
  if (emailBccInput.value && isValidEmail(emailBccInput.value)) {
    const email = emailBccInput.value.trim().toLowerCase()
    if (!newEmail.value.bcc.includes(email)) {
      newEmail.value.bcc.push(email)
      emailBccInput.value = ''
    }
  }
}

const getFileIcon = (filename) => {
  const ext = filename.split('.').pop().toLowerCase()
  const iconMap = {
    pdf: 'ri-file-pdf-line',
    doc: 'ri-file-word-line',
    docx: 'ri-file-word-line',
    xls: 'ri-file-excel-line',
    xlsx: 'ri-file-excel-line',
    jpg: 'ri-image-line',
    jpeg: 'ri-image-line',
    png: 'ri-image-line',
    zip: 'ri-folder-zip-line',
    txt: 'ri-file-text-line'
  }
  return iconMap[ext] || 'ri-file-line'
}

const getFileColor = (filename) => {
  const ext = filename.split('.').pop().toLowerCase()
  const colorMap = {
    pdf: 'error',
    doc: 'info',
    docx: 'info',
    xls: 'success',
    xlsx: 'success',
    jpg: 'purple',
    jpeg: 'purple',
    png: 'purple'
  }
  return colorMap[ext] || 'grey'
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Métodos de formato
const formatTextForDisplay = (text) => {
  if (!text) return ''
  
  let formattedText = text
  
  // Convertir markdown y HTML a formato visual
  // Negrita: **texto** -> <strong>texto</strong>
  formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
  
  // Cursiva: *texto* -> <em>texto</em> (pero evitar conflicto con **)
  formattedText = formattedText.replace(/(?<!\*)\*(?!\*)([^*]+?)\*(?!\*)/g, '<em>$1</em>')
  
  // Subrayado: <u>texto</u> -> mantener como está
  // Ya está en formato HTML correcto
  
  // Convertir saltos de línea a <br>
  formattedText = formattedText.replace(/\n/g, '<br>')
  
  return formattedText
}

const togglePreview = () => {
  // Cancelar cualquier timeout pendiente
  if (blurTimeout.value) {
    clearTimeout(blurTimeout.value)
    blurTimeout.value = null
  }
  
  showFormattedPreview.value = !showFormattedPreview.value
  isEditing.value = !showFormattedPreview.value
  
  if (!showFormattedPreview.value) {
    nextTick(() => {
      const textarea = contentTextarea.value?.$refs?.input || contentTextarea.value?.$el?.querySelector('textarea')
      if (textarea) {
        textarea.focus()
      }
    })
  }
}

const startEditing = () => {
  // Cancelar cualquier timeout pendiente
  if (blurTimeout.value) {
    clearTimeout(blurTimeout.value)
    blurTimeout.value = null
  }
  
  isEditing.value = true
  showFormattedPreview.value = false
  
  nextTick(() => {
    const textarea = contentTextarea.value?.$refs?.input || contentTextarea.value?.$el?.querySelector('textarea')
    if (textarea) {
      textarea.focus()
    }
  })
}

const focusTextarea = () => {
  startEditing()
}

const handleTextareaBlur = (event) => {
  // Verificar si el blur fue causado por un clic en los botones de formato o toggle
  const relatedTarget = event.relatedTarget
  if (relatedTarget && (
    relatedTarget.closest('.format-buttons') || 
    relatedTarget.closest('.preview-toggle') ||
    relatedTarget.closest('.v-toolbar')
  )) {
    // No cambiar a preview si se hizo clic en botones de formato
    return
  }
  
  // Usar timeout para permitir que otros eventos se procesen primero
  blurTimeout.value = setTimeout(() => {
    if (newEmail.value.content && hasFormattedContent.value && !isEditing.value) {
      showFormattedPreview.value = true
    }
    isEditing.value = false
  }, 200)
}

const applyFormat = (format) => {
  // Cancelar cualquier timeout pendiente
  if (blurTimeout.value) {
    clearTimeout(blurTimeout.value)
    blurTimeout.value = null
  }
  
  // Asegurarse de que estamos en modo edición
  isEditing.value = true
  showFormattedPreview.value = false
  
  nextTick(() => {
    const textarea = contentTextarea.value?.$refs?.input || contentTextarea.value?.$el?.querySelector('textarea')
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = newEmail.value.content.substring(start, end)
    
    // Si no hay texto seleccionado, no hacer nada
    if (start === end || !selectedText) {
      showAlert('Selecciona texto primero para aplicar formato', 'warning')
      return
    }
    
    let formattedText = ''
    
    switch (format) {
      case 'bold':
        formattedText = `**${selectedText}**`
        break
      case 'italic':
        formattedText = `*${selectedText}*`
        break
      case 'underline':
        formattedText = `<u>${selectedText}</u>`
        break
      default:
        formattedText = selectedText
    }
    
    // Reemplazar el texto seleccionado con el texto formateado
    const beforeSelection = newEmail.value.content.substring(0, start)
    const afterSelection = newEmail.value.content.substring(end)
    newEmail.value.content = beforeSelection + formattedText + afterSelection
    
    // Restaurar el foco y la posición del cursor
    nextTick(() => {
      textarea.focus()
      const newCursorPos = start + formattedText.length
      textarea.setSelectionRange(newCursorPos, newCursorPos)
    })
    
    showAlert(`Formato ${format === 'bold' ? 'negrita' : format === 'italic' ? 'cursiva' : 'subrayado'} aplicado`, 'success')
  })
}

const insertList = (type) => {
  const listItem = type === 'ul' ? '• ' : '1. '
  newEmail.value.content += '\n' + listItem
}

const insertLink = () => {
  const url = prompt('Ingrese la URL:')
  if (url) {
    newEmail.value.content += ` [enlace](${url}) `
  }
}

const applyTemplate = (template) => {
  newEmail.value.subject = template.subject
  newEmail.value.content = template.content
  showAlert(`Plantilla "${template.name}" aplicada`, 'info')
}

// Métodos principales
const sendEmail = async () => {
  if (!canSend.value) return

  sending.value = true
  try {
    // Determinar si hay File objects reales en attachments
    const hasFileObjects = newEmail.value.attachments.some(att => att instanceof File)

    if (hasFileObjects) {
      // Preparar FormData: files binarios + payload con metadatos/ referencias
      const formData = new FormData()

      // Construir metadata de attachments (sin los binarios) y enviar archivos
      const attachmentsMeta = []
      let fileIndex = 0
      
      newEmail.value.attachments.forEach((att) => {
        if (att instanceof File) {
          // Append file binary con un nombre único para cada archivo
          const fieldName = `file_${fileIndex}`
          formData.append(fieldName, att, att.name)
          attachmentsMeta.push({ 
            name: att.name, 
            size: att.size, 
            fromLibrary: false,
            fieldName: fieldName // Para que el backend sepa qué archivo corresponde
          })
          fileIndex++
        } else if (att.fromLibrary) {
          attachmentsMeta.push({ 
            name: att.name, 
            size: att.size, 
            fromLibrary: true, 
            libraryId: att.libraryId || att.id 
          })
        } else {
          // Fallback por si hay objetos simples
          attachmentsMeta.push({ 
            name: att.name, 
            size: att.size, 
            fromLibrary: false 
          })
        }
      })

      const payloadMeta = {
        to: newEmail.value.to,
        cc: newEmail.value.cc,
        bcc: newEmail.value.bcc,
        subject: newEmail.value.subject,
        content: newEmail.value.content,
        attachments: attachmentsMeta,
        priority: newEmail.value.priority,
        readReceipt: newEmail.value.readReceipt
      }

      formData.append('payload', JSON.stringify(payloadMeta))

      // Enviar FormData (no forzamos Content-Type para que el navegador ponga el boundary)
      const response = await $api('09c87545-e7b9-4358-9110-18865b02e5db/send/mail', {
        method: 'POST',
        body: formData,
        onResponseError({ response }) {
          console.error('Error al enviar el email (respuesta del servidor):', response)
          showAlert('Error al enviar el email (servidor)', 'error')
        }
      })

      // Pequeña espera para mantener la UX similar a la anterior
      await new Promise(resolve => setTimeout(resolve, 1500))

      const sentEmail = {
        id: Date.now(),
        ...payloadMeta
      }

      emit('email-sent', sentEmail)
      showAlert('Email enviado correctamente', 'success')
      closeComposeDialog()
    } else {
      // Ningún archivo binario: envío JSON como antes (solo metadata)
      const payload = {
        to: newEmail.value.to,
        cc: newEmail.value.cc,
        bcc: newEmail.value.bcc,
        subject: newEmail.value.subject,
        content: newEmail.value.content,
        attachments: newEmail.value.attachments.map(f => ({ name: f.name, size: f.size, fromLibrary: !!f.fromLibrary, libraryId: f.libraryId || null })),
        priority: newEmail.value.priority,
        readReceipt: newEmail.value.readReceipt
      }

      const response = await $api('09c87545-e7b9-4358-9110-18865b02e5db/send/mail', {
        method: 'POST',
        body: payload,
        onResponseError({ response }) {
          console.error('Error al enviar el email (respuesta del servidor):', response)
          showAlert('Error al enviar el email (servidor)', 'error')
        }
      })

      await new Promise(resolve => setTimeout(resolve, 1500))

      const sentEmail = {
        id: Date.now(),
        ...payload
      }

      emit('email-sent', sentEmail)
      showAlert('Email enviado correctamente', 'success')
      closeComposeDialog()
    }
  } catch (error) {
    console.error('Error en sendEmail:', error)
    showAlert('Error al enviar el email', 'error')
  } finally {
    sending.value = false
  }
}

const saveDraft = async () => {
  savingDraft.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    emit('draft-saved', { ...newEmail.value })
    showAlert('Borrador guardado', 'success')
  } finally {
    savingDraft.value = false
  }
}

const scheduleEmail = () => {
  showAlert('Programar envío - Próximamente', 'info')
}

const setEmailPriority = (priority) => {
  newEmail.value.priority = priority
  showAlert('Prioridad establecida', 'info')
}

const requestReadReceipt = () => {
  newEmail.value.readReceipt = !newEmail.value.readReceipt
  const msg = newEmail.value.readReceipt ? 'Confirmación activada' : 'Confirmación desactivada'
  showAlert(msg, 'info')
}

const insertSignature = () => {
  const signature = '\n\n---\nSaludos cordiales,\nTu nombre\nCargo\nEmpresa'
  newEmail.value.content += signature
  showAlert('Firma insertada', 'info')
}

const minimizeCompose = () => {
  showAlert('Minimizar - Próximamente', 'info')
}

const closeComposeDialog = () => {
  // Limpiar timeouts
  if (blurTimeout.value) {
    clearTimeout(blurTimeout.value)
    blurTimeout.value = null
  }
  
  if (newEmail.value.content || newEmail.value.subject || newEmail.value.to.length > 0) {
    if (confirm('¿Deseas guardar este borrador?')) {
      saveDraft()
    }
  }
  resetForm()
  localShowDialog.value = false
}

const resetForm = () => {
  // Limpiar timeouts
  if (blurTimeout.value) {
    clearTimeout(blurTimeout.value)
    blurTimeout.value = null
  }
  
  newEmail.value = {
    to: [],
    cc: [],
    bcc: [],
    subject: '',
    content: '',
    priority: 'normal',
    attachments: [],
    readReceipt: false
  }
  emailToInput.value = ''
  emailCcInput.value = ''
  emailBccInput.value = ''
  showCcBcc.value = false
  editingEmail.value = null
  showFormattedPreview.value = false
  isEditing.value = false
}

const attachFile = () => {
  fileInput.value?.click()
}

const handleFileSelect = (event) => {
  const files = Array.from(event.target.files)
  const maxSize = 25 * 1024 * 1024
  const currentSize = newEmail.value.attachments.reduce((sum, file) => sum + file.size, 0)
  const newSize = files.reduce((sum, file) => sum + file.size, 0)
  
  if (currentSize + newSize > maxSize) {
    showAlert('Tamaño máximo excedido (25MB)', 'error')
    return
  }
  
  newEmail.value.attachments.push(...files)
  showAlert(`${files.length} archivo(s) adjunto(s)`, 'success')
  event.target.value = ''
}

const removeAttachment = (index) => {
  newEmail.value.attachments.splice(index, 1)
}

// Watchers
watch(() => props.modelValue, (newVal) => {
  if (newVal && props.initialData) {
    Object.assign(newEmail.value, props.initialData)
  }
})
</script>

<style scoped>
/* Estilos mínimos usando utilidades de Vuetify */
.v-dialog .v-card {
  border-radius: 8px !important;
}

.v-textarea :deep(.v-field__input) {
  font-family: system-ui, -apple-system, sans-serif;
  line-height: 1.6;
}

/* Hover effects usando las variables de Vuetify */
.v-btn:hover {
  opacity: 0.9;
}

.v-chip {
  font-size: 0.875rem;
}

/* Responsive */
@media (max-width: 600px) {
  .v-dialog {
    margin: 0 !important;
  }
  
  .v-dialog .v-card {
    border-radius: 0 !important;
    height: 100vh;
  }
}

.format-buttons .v-btn-group .v-btn:not(:last-child) {
  border-right: none !important;
}

.format-buttons .v-btn-group .v-btn {
  border-radius: 4px !important;
  margin-right: 2px;
}

/* Remove logical/inline end border that Vuetify or global styles may add
   (fixes the dark vertical line to the right of the B/I/U toggle buttons) */
.no-border-inline-end .v-btn,
.format-buttons.no-border-inline-end .v-btn,
.format-buttons.no-border-inline-end .v-btn-group .v-btn {
  border-inline-end: none !important;
  border-inline-end-color: transparent !important;
  box-shadow: none !important;
}

/* Extra safety for physical right border in some browsers/themes */
.no-border-inline-end .v-btn:not(:last-child),
.format-buttons.no-border-inline-end .v-btn:not(:last-child) {
  border-right: none !important;
}

/* Editor de texto con preview */
.text-editor-container {
  position: relative;
}

.formatted-preview {
  min-height: 240px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 4px;
  background-color: rgb(var(--v-theme-surface));
  font-family: system-ui, -apple-system, sans-serif;
  line-height: 1.6;
  cursor: text;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.formatted-preview strong {
  font-weight: bold;
}

.formatted-preview em {
  font-style: italic;
}

.formatted-preview u {
  text-decoration: underline;
}

.textarea-hidden {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  z-index: -1;
}

.preview-toggle {
  position: absolute !important;
  top: 8px;
  right: 8px;
  z-index: 2;
  background-color: rgba(var(--v-theme-surface), 0.9) !important;
  backdrop-filter: blur(4px);
}
</style>
