<template>
  <VDialog
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
    max-width="600"
    persistent
  >
    <VCard>
      <VCardTitle class="d-flex align-center justify-space-between">
        <span class="text-h5">Cargar Logo de la Empresa</span>
        <VBtn
          icon="ri-close-line"
          variant="text"
          size="small"
          @click="close"
        />
      </VCardTitle>

      <VCardText class="pa-6">
        <!-- Área de arrastrar y soltar -->
        <div
          ref="dropZone"
          :class="[
            'drop-zone',
            { 'drag-over': isDragOver, 'has-image': previewUrl }
          ]"
          @dragenter.prevent="onDragEnter"
          @dragover.prevent="onDragOver"
          @dragleave.prevent="onDragLeave"
          @drop.prevent="onDrop"
          @click="openFileDialog"
        >
          <!-- Vista previa de la imagen -->
          <div v-if="previewUrl" class="preview-container">
            <img
              :src="previewUrl"
              alt="Vista previa del logo"
              class="preview-image"
            />
            <VBtn
              icon="ri-delete-bin-line"
              variant="text"
              color="error"
              size="small"
              class="remove-btn"
              @click.stop="removeImage"
            />
          </div>

          <!-- Estado inicial - sin imagen -->
          <div v-else class="upload-prompt">
            <VIcon
              icon="ri-upload-cloud-2-line"
              size="64"
              color="primary"
              class="mb-4"
            />
            <h3 class="text-h6 mb-2">Arrastra tu logo aquí</h3>
            <p class="text-body-2 text-medium-emphasis mb-4">
              o haz clic para seleccionar un archivo
            </p>
            <VChip
              variant="outlined"
              color="primary"
              size="small"
            >
              PNG, JPG, SVG hasta 5MB
            </VChip>
          </div>
        </div>

        <!-- Input oculto para selección de archivos -->
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          style="display: none"
          @change="onFileSelected"
        />
      </VCardText>

      <VCardActions class="pa-6 pt-0">
        <VBtn
          v-if="selectedFile"
          variant="outlined"
          color="info"
          prepend-icon="ri-eye-line"
          @click="showPreview"
        >
          Previsualizar
        </VBtn>
        <VSpacer />
        <VBtn
          variant="outlined"
          @click="close"
        >
          Cancelar
        </VBtn>
        <VBtn
          color="primary"
          :disabled="!selectedFile"
          @click="uploadLogo"
        >
          Guardar Logo
        </VBtn>
      </VCardActions>
    </VCard>

    <!-- Modal de Vista Previa del Email -->
    <VDialog
      v-model="showEmailPreview"
      max-width="900"
      scrollable
    >
      <VCard>
        <VCardTitle class="d-flex align-center justify-space-between">
          <span class="text-h5">Vista Previa del Email</span>
          <VBtn
            icon="ri-close-line"
            variant="text"
            size="small"
            @click="showEmailPreview = false"
          />
        </VCardTitle>
        
        <VCardText class="pa-0">
          <div class="email-preview">
            <!-- Header del email con el logo -->
            <div class="email-header">
              <img 
                :src="previewUrl" 
                alt="Logo" 
                class="email-logo"
              />
            </div>
            
            <!-- Contenido del email -->
            <div class="email-content">
              <div class="email-subject">
                <strong>Correo de Previsualización de Logo</strong>
                <div class="email-date">Enviado: 22/08/2025 17:35</div>
              </div>
              
              <div class="email-body">
                <div class="message-content">
                Este es el contenido del correo generado a modo de prueba de visualización de contenido.
                </div>
              </div>
            </div>
            
            <!-- Footer del email - ahora fuera del contenido -->
            <div class="email-footer">
              <p class="confidentiality-notice">
                <strong>Aviso de confidencialidad:</strong> Este mensaje y sus anexos son confidenciales y están dirigidos exclusivamente a su(s) 
                destinatario(s). Si usted ha recibido este correo por error, por favor notifíquelo inmediatamente al remitente y elimínelo 
                de su sistema. Queda prohibida cualquier revisión, uso, divulgación o distribución no autorizada de su contenido.
              </p>
              
              <p class="copyright">
                © 2025 Hermes Mail™ – Todos los derechos reservados.
              </p>
            </div>
          </div>
        </VCardText>
        
        <VCardActions class="pa-4">
          <VSpacer />
          <VBtn
            color="primary"
            @click="showEmailPreview = false"
          >
            Cerrar Vista Previa
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </VDialog>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  companyId: {
    type: Number,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'logo-uploaded'])

// Referencias reactivas
const dropZone = ref(null)
const fileInput = ref(null)
const isDragOver = ref(false)
const selectedFile = ref(null)
const previewUrl = ref(null)
const showEmailPreview = ref(false)

function close() {
  emit('update:modelValue', false)
  // Limpiar estado al cerrar
  resetState()
}

function resetState() {
  selectedFile.value = null
  previewUrl.value = null
  isDragOver.value = false
  showEmailPreview.value = false
}

function openFileDialog() {
  if (!previewUrl.value) {
    fileInput.value?.click()
  }
}

function onFileSelected(event) {
  const file = event.target.files[0]
  if (file) {
    processFile(file)
  }
}

function processFile(file) {
  // Validar tipo de archivo
  if (!file.type.startsWith('image/')) {
    console.warn('Solo se permiten archivos de imagen')
    return
  }

  // Validar tamaño (5MB máximo)
  if (file.size > 5 * 1024 * 1024) {
    console.warn('El archivo no puede ser mayor a 5MB')
    return
  }

  selectedFile.value = file
  
  // Crear vista previa
  const reader = new FileReader()
  reader.onload = (e) => {
    previewUrl.value = e.target.result
  }
  reader.readAsDataURL(file)
}

function removeImage() {
  resetState()
  // Limpiar input file
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

// Eventos de drag and drop
function onDragEnter(e) {
  e.preventDefault()
  isDragOver.value = true
}

function onDragOver(e) {
  e.preventDefault()
  isDragOver.value = true
}

function onDragLeave(e) {
  e.preventDefault()
  // Solo cambiar estado si realmente salimos del drop zone
  if (!dropZone.value?.contains(e.relatedTarget)) {
    isDragOver.value = false
  }
}

function onDrop(e) {
  e.preventDefault()
  isDragOver.value = false
  
  const files = e.dataTransfer.files
  if (files.length > 0) {
    processFile(files[0])
  }
}

async function uploadLogo() {
  if (!selectedFile.value) return

  console.log('=== INICIO uploadLogo ===')
  console.log('Company ID:', props.companyId)
  console.log('Selected file:', selectedFile.value?.name)

  try {
    // Crear FormData con la imagen y el ID de la empresa
    const formData = new FormData()
    formData.append('logo', selectedFile.value)
    if (props.companyId) {
      formData.append('company_id', props.companyId)
    }

    console.log('FormData creado, realizando petición a: send/logo/company')

    // Realizar petición POST al endpoint correcto
    const response = await $api('b50bebb7-b539-4538-856a-80b58f5aa593/send/logo/company', {
      method: 'POST',
      body: formData,
      onResponseError({ response }) {
        console.error('Error al subir el logo:', response)
      }
    })

    console.log('Respuesta recibida:', response)
    console.log('=== FIN uploadLogo EXITOSO ===')

    // Emitir evento con los datos del logo si la petición fue exitosa
    emit('logo-uploaded', {
      file: selectedFile.value,
      preview: previewUrl.value,
      name: selectedFile.value.name,
      size: selectedFile.value.size,
      response: response
    })

    close()
  } catch (error) {
    console.error('=== ERROR en uploadLogo ===')
    console.error('Error al procesar la subida del logo:', error)
  }
}

function showPreview() {
  showEmailPreview.value = true
}
</script>

<style scoped>
.drop-zone {
  border: 2px dashed rgb(var(--v-theme-primary));
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  min-height: 250px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background-color: rgba(var(--v-theme-primary), 0.04);
}

.drop-zone:hover {
  border-color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.08);
}

.drop-zone.drag-over {
  border-color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.12);
  transform: scale(1.02);
}

.drop-zone.has-image {
  border-style: solid;
  cursor: default;
}

.drop-zone.has-image:hover {
  transform: none;
}

.upload-prompt {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.preview-container {
  position: relative;
  max-width: 100%;
  max-height: 200px;
}

.preview-image {
  max-width: 100%;
  max-height: 200px;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.remove-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

/* Estilos para la vista previa del email */
.email-preview {
  margin: 0 auto;
  font-family: -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  background-color: #f5f5f5;
  padding: 20px;
}

.email-header {
  background-color: #23253a;
  padding: 14px 28px;
  text-align: center;
  max-width: 600px;
  margin: 0 auto;
  border-radius: 12px 12px 0 0;
}

.email-logo {
  width: 180px;
  height: 75px;
  object-fit: contain;
}

.company-name {
  color: #7f8c8d;
  font-size: 24px;
  font-weight: 600;
  letter-spacing: 2px;
}

.email-content {
  background-color: white;
  padding: 0;
  border-radius: 0 0 12px 12px;
  box-shadow: 0 4px 12px rgba(16, 24, 40, 0.12);
  max-width: 600px;
  margin: 0 auto;
}

.email-subject {
  padding: 24px 32px 12px;
  border-bottom: none;
}

.email-subject strong {
  font-size: 16px;
  color: #101828;
  font-weight: 600;
}

.email-date {
  color: #475467;
  font-size: 14px;
  margin-top: 5px;
  line-height: 1.4;
}

.email-body {
  padding: 0 32px 12px;
}

.message-content {
  background-color: #fbfcfd;
  padding: 20px;
  border-radius: 8px;
  border: 1px solid #e4e7ec;
  color: #3f3f3f;
  margin-bottom: 24px;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.email-footer {
  padding: 20px 0;
  background-color: transparent;
  border-top: none;
  font-size: 12px;
  color: #667085;
  line-height: 1.4;
}

.confidentiality-notice {
  text-align: justify;
  max-width: 70%;
  margin: 8px auto 12px;
  padding: 0;
}

.copyright {
  text-align: center;
  margin: 12px 0 0 0;
  font-weight: 500;
}
</style>
