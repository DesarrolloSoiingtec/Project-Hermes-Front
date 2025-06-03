<template>
  <VDialog v-model="dialogModel" max-width="1200">
    <VCard>
      <VCardTitle class="text-h5 pa-4">
        Archivos del Curso
      </VCardTitle>
      <DialogCloseBtn
        variant="text"
        size="default"
        @click="closeDialog"
      />
      
      <VCardText>
        <div class="d-flex justify-space-between align-center mb-4">
          <h3 class="text-h6">{{ showUploader ? 'Gestión de archivos' : 'Archivos registrados' }}</h3>
          <div class="d-flex gap-2">
            <VBtn
              v-if="!showUploader"
              color="primary"
              prepend-icon="ri-add-line"
              @click="showFileUploader(currentItem)"
            >
              Añadir
            </VBtn>
          </div>
        </div>
        
        <!-- Tabla de cursos (visible cuando showUploader es false) -->
        <VDataTable
          v-if="!showUploader"
          :headers="courseHeaders"
          :items="courses"
          :items-per-page="5"
          :loading="isLoading"
          class="text-no-wrap"
          expand-on-click
          @update:expanded="handleExpandedRows"
        >
          <!-- Expanded Row Data -->
          <template #expanded-row="slotProps">
            <tr class="v-data-table__tr">
              <td :colspan="courseHeaders.length">
                <div class="pa-4">
                  <!-- Sección de archivos asociados -->
                  <div>
                    <div class="d-flex justify-space-between align-center mb-4">
                      <h4 class="text-subtitle-1 mb-0">Archivos del curso</h4>
                      <div class="d-flex gap-2">
                        <VBtn
                          v-if="courseFiles[slotProps.item.id]?.length > 0"
                          color="error"
                          variant="text"
                          prepend-icon="ri-delete-bin-line"
                          @click="iniciarSeleccionArchivos(slotProps.item)"
                          v-show="!isSelectionMode || currentItem?.id !== slotProps.item.id"
                        >
                          Eliminar archivos
                        </VBtn>
                        <template v-if="isSelectionMode && currentItem?.id === slotProps.item.id">
                          <VBtn
                            color="error"
                            variant="tonal"
                            :disabled="!archivosSeleccionados.length"
                            @click="confirmarEliminacion"
                          >
                            Eliminar seleccionados ({{ archivosSeleccionados.length }})
                          </VBtn>
                          <VBtn
                            color="default"
                            variant="text"
                            @click="cancelarSeleccion"
                          >
                            Cancelar
                          </VBtn>
                        </template>
                      </div>
                    </div>
                    
                    <div v-if="loadingFiles" class="d-flex justify-center my-4">
                      <VProgressCircular indeterminate color="primary"></VProgressCircular>
                    </div>
                    
                    <div v-else-if="courseFiles[slotProps.item.id] && courseFiles[slotProps.item.id].length > 0" class="d-flex flex-wrap gap-2">
                      <VChip
                        v-for="file in courseFiles[slotProps.item.id]"
                        :key="file.id"
                        :color="isSelectionMode && currentItem?.id === slotProps.item.id ? (isArchivoSeleccionado(file.id) ? 'primary' : 'default') : 'primary'"
                        :variant="isSelectionMode && currentItem?.id === slotProps.item.id ? (isArchivoSeleccionado(file.id) ? 'flat' : 'outlined') : 'outlined'"
                        :class="{ 
                          'selectable': isSelectionMode && currentItem?.id === slotProps.item.id,
                          'selected': isSelectionMode && currentItem?.id === slotProps.item.id && isArchivoSeleccionado(file.id)
                        }"
                        class="ma-1"
                        @click="isSelectionMode && currentItem?.id === slotProps.item.id ? manejarSeleccionArchivo(file) : previewServerFile(file)"
                      >
                        <template v-if="isSelectionMode && currentItem?.id === slotProps.item.id" #prepend>
                          <VIcon
                            :icon="isArchivoSeleccionado(file.id) ? 'ri-checkbox-circle-fill' : 'ri-checkbox-blank-circle-line'"
                            size="18"
                            class="me-1"
                          />
                        </template>
                        <VIcon :icon="getFileIcon(file.name)" size="18" class="me-1" />
                        {{ file.name }}
                      </VChip>
                    </div>
                    
                    <div v-else class="text-center pa-4 border rounded-lg">
                      <VIcon icon="ri-file-list-3-line" size="48" color="primary" class="mb-2"></VIcon>
                      <p class="text-body-2 text-medium-emphasis mb-0">No hay archivos asociados a este curso</p>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </template>

          <!-- Nombre del curso - Modificado para incluir la imagen -->
          <template #item.name="{ item }">
            <div class="d-flex align-center">
              <!-- Imagen/Avatar -->
              <div class="me-3">
                <img 
                  v-if="item.help_video"
                  :src="getFullVideoUrl(item.help_video)"
                  class="rounded"
                  style="height: 40px; width: 40px; object-fit: cover;"
                  alt="Vista previa GIF"
                />
                <VAvatar
                  v-else
                  size="40"
                  color="primary"
                  class="v-avatar-light-bg primary--text"
                  variant="tonal"
                >
                  <span class="text-sm">{{ avatarText(item.name) }}</span>
                </VAvatar>
              </div>
              
              <!-- Nombre -->
              <div class="d-flex flex-column">
                <span class="d-block font-weight-medium text-high-emphasis">{{ item.name }}</span>
              </div>
            </div>
          </template>

          <!-- Estado del curso -->
          <template #item.is_active="{ item }">
            <VChip
              :color="resolveActiveStatus(item.is_active).color"
              class="font-weight-medium"
              size="small"
            >
              {{ resolveActiveStatus(item.is_active).text }}
            </VChip>
          </template>
          
          <!-- Acciones -->
          <template #item.actions="{ item }">
            <div class="d-flex gap-3 justify-left">
              <!-- Nuevo botón para gestionar archivos -->
              <VBtn
                size="default"
                variant="text"
                color="info"
                class="action-btn"
                @click="showFileUploader(item)"
              >
                <VIcon icon="ri-folder-upload-line" class="me-1" />
              </VBtn>
            </div>
          </template>
        </VDataTable>
        
        <!-- Google Drive-like File Uploader Interface (visible cuando showUploader es true) -->
        <div v-if="showUploader" class="file-uploader-container">
          <VCard class="mb-4">
            <VCardText>
              <div class="d-flex align-center mb-4">
                <VAvatar size="48" color="primary" variant="tonal" class="me-3">
                  <VIcon icon="ri-folder-line" size="24"></VIcon>
                </VAvatar>
                <div>
                  <h4 class="text-h6 mb-1">{{ selectedCourse?.name }}</h4>
                  <p class="text-body-2 text-medium-emphasis mb-0">Gestión de archivos del curso</p>
                </div>
              </div>
              
              <!-- Área de arrastrar y soltar -->
              <div 
                class="border border-dashed rounded-lg pa-8 d-flex flex-column align-center justify-center position-relative"
                style="min-height: 200px; cursor: pointer;"
                @click="() => { if ($refs.fileInput) $refs.fileInput.click() }"
                @dragover.prevent="dragOver = true"
                @dragleave.prevent="dragOver = false"
                @drop.prevent="handleFileDrop"
                :class="{ 'bg-primary-lighten-5': dragOver }"
              >
                <input
                  ref="fileInput"
                  type="file"
                  multiple
                  class="d-none"
                  @change="handleFileChange"
                />
                
                <VIcon icon="ri-upload-cloud-2-line" size="64" color="primary" class="mb-4"></VIcon>
                <div class="text-h6 font-weight-medium mb-2">Arrastra y suelta archivos aquí</div>
                <div class="text-body-2 text-medium-emphasis mb-4 text-center">
                  o haz clic para seleccionar archivos<br>
                  <span class="text-caption">Puedes subir múltiples archivos a la vez</span>
                  <span class="text-caption d-block mt-1">Tamaño máximo por archivo: 50MB</span>
                </div>
                
                <VBtn color="primary" prepend-icon="ri-folder-add-line">
                  Seleccionar archivos
                </VBtn>
              </div>
            </VCardText>
          </VCard>
          
          <!-- Lista de archivos seleccionados -->
          <VCard v-if="selectedFiles.length > 0">
            <VCardTitle class="d-flex justify-space-between align-center pa-4">
              <span>Archivos seleccionados ({{ selectedFiles.length }})</span>
              <!-- Botón eliminado de aquí -->
            </VCardTitle>
            
            <VDivider></VDivider>
            
            <VList lines="two" class="file-list">
              <VListItem
                v-for="(file, index) in selectedFiles"
                :key="index"
                class="file-item"
                @click="showFilePreview(file)"
                style="cursor: pointer;"
              >
                <template v-slot:prepend>
                  <VAvatar size="42" color="primary" variant="tonal" class="me-3">
                    <VIcon :icon="getFileIcon(file.name)" size="20"></VIcon>
                  </VAvatar>
                </template>
                
                <VListItemTitle class="font-weight-medium">
                  {{ file.name }}
                </VListItemTitle>
                
                <VListItemSubtitle class="text-caption">
                  {{ formatFileSize(file.size) }}
                </VListItemSubtitle>
                
                <template v-slot:append>
                  <VBtn
                    icon
                    variant="text"
                    color="error"
                    size="small"
                    @click.stop="removeFile(index)"
                  >
                    <VIcon icon="ri-delete-bin-line"></VIcon>
                  </VBtn>
                </template>
              </VListItem>
            </VList>
            
            <VCardActions class="pa-4 d-flex justify-end">
              <VBtn 
                color="primary" 
                :loading="uploading" 
                :disabled="uploading" 
                @click="uploadFiles"
              >
                <VIcon icon="ri-upload-2-line" class="me-2"></VIcon>
                Guardar
              </VBtn>
            </VCardActions>
          </VCard>
        </div>
        
        <!-- warning api alert -->
        <VAlert v-if="warning"
            density="compact"
            color="warning"
            variant="tonal"
            class="mt-6"
        >
            Error: <strong>{{ warning }}</strong>
        </VAlert>
        
        <!-- error warning -->
        <VAlert v-if="error_exists"
            density="compact"
            color="error"
            variant="tonal"
            class="mt-6"
        >
            Advertencia: <strong>{{ error_exists }}</strong>
            <VExpansionPanels v-if="error_details" variant="accordion" class="mt-2">
              <VExpansionPanel title="Ver detalles del error">
                <VExpansionPanelText>
                  <pre class="error-details">{{ error_details }}</pre>
                </VExpansionPanelText>
              </VExpansionPanel>
            </VExpansionPanels>
        </VAlert>
        
        <!-- success alert -->
        <VAlert v-if="success"
            density="compact"
            color="success"
            variant="tonal"
            class="mt-6"
        >
            Hecho: <strong>{{ success }}</strong>
        </VAlert>
        
        <!-- File Preview Dialog -->
        <VDialog v-model="filePreviewDialog" max-width="900">
          <VCard>
            <VCardTitle class="d-flex justify-space-between align-center pa-4">
              <span>{{ previewFile?.name }}</span>
              <VBtn icon variant="text" @click="filePreviewDialog = false">
                <VIcon icon="ri-close-line"></VIcon>
              </VBtn>
            </VCardTitle>
            <VDivider></VDivider>
            
            <VCardText class="pa-4">
              <!-- PDF Preview -->
              <div v-if="isFileType(previewFile?.name, 'pdf')" class="text-center">
                <iframe 
                  :src="previewFile?.serverPath ? getFullVideoUrl(previewFile.serverPath) : getFileObjectUrl(previewFile)" 
                  width="100%" 
                  height="600" 
                  class="rounded"
                ></iframe>
              </div>
              
              <!-- Image Preview -->
              <div v-else-if="isFileType(previewFile?.name, ['jpg', 'jpeg', 'png', 'gif'])" class="text-center">
                <img 
                  :src="previewFile?.serverPath ? getFullVideoUrl(previewFile.serverPath) : getFileObjectUrl(previewFile)" 
                  class="rounded max-height-500 max-width-100"
                  alt="Vista previa de imagen"
                />
              </div>
              
              <!-- Video Preview -->
              <div v-else-if="isFileType(previewFile?.name, ['mp4', 'webm'])" class="text-center">
                <video 
                  :src="previewFile?.serverPath ? getFullVideoUrl(previewFile.serverPath) : getFileObjectUrl(previewFile)" 
                  controls 
                  class="rounded max-width-100"
                  style="max-height: 500px;"
                ></video>
              </div>
              
              <!-- Audio Preview -->
              <div v-else-if="isFileType(previewFile?.name, ['mp3', 'wav', 'ogg'])" class="text-center">
                <audio 
                  :src="previewFile?.serverPath ? getFullVideoUrl(previewFile.serverPath) : getFileObjectUrl(previewFile)" 
                  controls 
                  class="w-100 mt-4"
                ></audio>
                <div class="audio-placeholder d-flex align-center justify-center mt-4">
                  <VIcon icon="ri-music-2-line" size="64" color="primary"></VIcon>
                </div>
              </div>
              
              <!-- Text Preview -->
              <div v-else-if="isFileType(previewFile?.name, ['txt', 'csv'])" class="text-preview-container">
                <pre v-if="textPreview" class="text-preview">{{ textPreview }}</pre>
                <div v-else class="d-flex justify-center align-center pa-4">
                  <VProgressCircular indeterminate color="primary"></VProgressCircular>
                </div>
              </div>
              
              <!-- No Preview Available -->
              <div v-else class="text-center pa-8">
                <VIcon icon="ri-file-line" size="64" color="primary" class="mb-4"></VIcon>
                <h3 class="text-h6 mb-2">Vista previa no disponible</h3>
                <p class="text-body-2 text-medium-emphasis">
                  Este tipo de archivo no puede ser visualizado directamente.
                </p>
                <VBtn 
                  color="primary" 
                  prepend-icon="ri-download-line" 
                  class="mt-4"
                  @click="downloadFile(previewFile)"
                >
                  Descargar archivo
                </VBtn>
              </div>
            </VCardText>
            
            <VCardActions class="pa-4 d-flex justify-end">
              <VBtn 
                color="primary" 
                variant="outlined" 
                prepend-icon="ri-download-line" 
                @click="previewFile?.serverPath ? downloadServerFile(previewFile) : downloadFile(previewFile)"
              >
                Descargar
              </VBtn>
              <VBtn 
                color="secondary" 
                @click="filePreviewDialog = false"
              >
                Cerrar
              </VBtn>
            </VCardActions>
          </VCard>
        </VDialog>
      </VCardText>
    </VCard>

    <!-- Diálogo de confirmación de eliminación de archivos -->
    <VDialog v-model="isDeleteFilesDialogVisible" max-width="400">
      <VCard>
        <VCardTitle class="text-h6">Confirmar eliminación</VCardTitle>
        <VCardText>
          ¿Está seguro que desea eliminar los archivos seleccionados? Esta acción no se puede deshacer.
        </VCardText>
        <VCardActions>
          <VSpacer />
          <VBtn color="default" variant="text" @click="isDeleteFilesDialogVisible = false">
            Cancelar
          </VBtn>
          <VBtn 
            color="error" 
            variant="flat" 
            :loading="isLoading"
            @click="eliminarArchivosSeleccionados"
          >
            Eliminar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </VDialog>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])

const dialogModel = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// Variables para mensajes de alerta
const warning = ref(null)
const success = ref(null)
const error_exists = ref(null)
const error_details = ref(null)
const loading = ref(false)
const uploading = ref(false)

// Variables para la gestión de archivos
const showUploader = ref(false)
const selectedCourse = ref(null)
const selectedFiles = ref([])
const fileInput = ref(null)
const dragOver = ref(false)
const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB en bytes

// Variables para la vista previa de archivos
const filePreviewDialog = ref(false)
const previewFile = ref(null)
const textPreview = ref(null)
const fileObjectUrl = ref(null)

// Datos de la tabla
const courses = ref([])
const isLoading = ref(false)
const courseFiles = ref({}) // Objeto para almacenar los archivos por ID de curso
const loadingFiles = ref(false)

// Variables para la selección de archivos
const isSelectionMode = ref(false)
const archivosSeleccionados = ref([])
const isDeleteFilesDialogVisible = ref(false)
const currentItem = ref(null)

// Define table headers for courses
const courseHeaders = [
  { title: '', key: 'data-table-expand' },
  { title: 'NOMBRE', key: 'name' },
  { title: 'TIEMPO (MIN)', key: 'stopwatch' },
  { title: 'ESTADO', key: 'is_active' },
  { title: 'ACCIONES', key: 'actions', sortable: false },
]

// Función para mostrar el cargador de archivos
const showFileUploader = (course) => {
  selectedCourse.value = course
  showUploader.value = true
  selectedFiles.value = []
}

// Función para manejar el cambio de archivo mediante el input
const handleFileChange = (event) => {
  const files = event.target.files
  if (files && files.length > 0) {
    for (let i = 0; i < files.length; i++) {
      // Verificar tamaño del archivo (50MB = 50 * 1024 * 1024 bytes)
      if (files[i].size > 50 * 1024 * 1024) {
        warning.value = `El archivo "${files[i].name}" excede el límite de 50MB`
        // Auto-ocultar el mensaje de advertencia después de 3 segundos
        setTimeout(() => {
          warning.value = null
        }, 3000)
        continue
      }
      selectedFiles.value.push(files[i])
    }
  }
}

// Función para manejar el arrastrar y soltar
const handleFileDrop = (event) => {
  dragOver.value = false
  const files = event.dataTransfer.files
  if (files && files.length > 0) {
    let oversizedFiles = 0
    for (let i = 0; i < files.length; i++) {
      // Verificar tamaño del archivo (50MB = 50 * 1024 * 1024 bytes)
      if (files[i].size > 50 * 1024 * 1024) {
        oversizedFiles++
        continue
      }
      selectedFiles.value.push(files[i])
    }
    
    if (oversizedFiles > 0) {
      warning.value = `${oversizedFiles} ${oversizedFiles === 1 ? 'archivo excede' : 'archivos exceden'} el límite de 50MB y no ${oversizedFiles === 1 ? 'será subido' : 'serán subidos'}`
      // Auto-ocultar el mensaje de advertencia después de 3 segundos
      setTimeout(() => {
        warning.value = null
      }, 3000)
    }
  }
}

// Función para verificar el tipo de archivo
const isFileType = (fileName, extensions) => {
  if (!fileName) return false
  const extension = fileName.split('.').pop().toLowerCase()
  return Array.isArray(extensions) 
    ? extensions.includes(extension) 
    : extension === extensions
}

// Función para obtener la URL del objeto de archivo
const getFileObjectUrl = (file) => {
  if (!file) return ''
  
  // Si ya existe una URL para este archivo, devolverla
  if (fileObjectUrl.value) return fileObjectUrl.value
  
  // Crear una nueva URL de objeto
  fileObjectUrl.value = URL.createObjectURL(file)
  return fileObjectUrl.value
}

// Función para descargar el archivo
const downloadFile = (file) => {
  if (!file) return
  
  const url = getFileObjectUrl(file)
  const a = document.createElement('a')
  a.href = url
  a.download = file.name
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

// Función para mostrar la vista previa del archivo
const showFilePreview = (file) => {
  // Limpiar vista previa anterior
  textPreview.value = null
  fileObjectUrl.value = null
  
  // Establecer el archivo actual
  previewFile.value = file
  
  // Abrir el diálogo
  filePreviewDialog.value = true
  
  // Si es un archivo de texto, cargar su contenido
  if (isFileType(file.name, ['txt', 'csv'])) {
    const reader = new FileReader()
    reader.onload = (e) => {
      textPreview.value = e.target.result
    }
    reader.readAsText(file)
  }
}

// Limpiar la URL del objeto cuando se cierra el diálogo
watch(filePreviewDialog, (newVal) => {
  if (!newVal && fileObjectUrl.value) {
    URL.revokeObjectURL(fileObjectUrl.value)
    fileObjectUrl.value = null
  }
})

// Función para eliminar un archivo de la lista
const removeFile = (index) => {
  selectedFiles.value.splice(index, 1)
}

// Función para formatear el tamaño del archivo
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Función para obtener el icono según el tipo de archivo
const getFileIcon = (fileName) => {
  const extension = fileName.split('.').pop().toLowerCase()
  
  const iconMap = {
    pdf: 'ri-file-pdf-line',
    doc: 'ri-file-word-line',
    docx: 'ri-file-word-line',
    xls: 'ri-file-excel-line',
    xlsx: 'ri-file-excel-line',
    ppt: 'ri-file-ppt-line',
    pptx: 'ri-file-ppt-line',
    jpg: 'ri-image-line',
    jpeg: 'ri-image-line',
    png: 'ri-image-line',
    gif: 'ri-image-line',
    mp4: 'ri-video-line',
    mp3: 'ri-music-line',
    zip: 'ri-file-zip-line',
    rar: 'ri-file-zip-line',
    txt: 'ri-file-text-line',
  }
  
  return iconMap[extension] || 'ri-file-line'
}

// Función para subir los archivos
const uploadFiles = async () => {
  if (selectedFiles.value.length === 0 || !selectedCourse.value) {
    warning.value = "No hay archivos seleccionados o curso seleccionado"
    return
  }
  
  uploading.value = true
  warning.value = null
  error_exists.value = null
  success.value = null
  
  try {
    const formData = new FormData()
    formData.append('course_id', selectedCourse.value.id)
    
    // Agregar cada archivo al FormData con metadatos adicionales
    selectedFiles.value.forEach((file, index) => {
      formData.append(`files[${index}]`, file)
      formData.append(`file_names[${index}]`, file.name)
      formData.append(`file_types[${index}]`, file.type)
      formData.append(`file_sizes[${index}]`, file.size)
    })
    
    // Realizar la petición API con la ruta para almacenar en base de datos
    const response = await $api('/x1Y2z3-A4B5C6-D7E8F9-G0H1I2-J3K4L5/siau/create/file', {
      method: 'POST',
      body: formData,
      onResponseError({response}) {
        console.log(response)
        error_exists.value = "Error en el servidor al subir los archivos"
        
        if (response && response._data) {
          if (typeof response._data === 'object') {
            error_details.value = JSON.stringify(response._data, null, 2)
          } else if (typeof response._data === 'string') {
            const errorMatch = response._data.match(/<div class="exception">([^<]+)<\/div>/)
            if (errorMatch && errorMatch[1]) {
              error_details.value = errorMatch[1].trim()
            } else {
              error_details.value = response._data.substring(0, 500) + '...'
            }
          }
        }
      },
    })
    
    if (response.message == 403) {
      warning.value = response.message_text
    } else {
      success.value = `${selectedFiles.value.length} archivos subidos correctamente a la base de datos`
      
      // Guardar el ID del curso antes de limpiar
      const courseId = selectedCourse.value.id
      
      // Volver a la tabla después de un tiempo
      setTimeout(async () => {
        showUploader.value = false
        selectedFiles.value = []
        success.value = null
        
        // Recargar todos los archivos
        await fetchAllCourseFiles()
        
        // También recargar los archivos específicos del curso
        await fetchCourseFiles(courseId)
        
      }, 1500)
    }
  } catch (error) {
    console.error('Error al subir archivos:', error)
    error_exists.value = 'Error al subir los archivos a la base de datos'
    
    if (error.response && error.response._data) {
      error_details.value = typeof error.response._data === 'object' 
        ? JSON.stringify(error.response._data, null, 2)
        : error.response._data
    }
  } finally {
    uploading.value = false
  }
}

// Función para cargar los cursos
const fetchCourses = async () => {
  isLoading.value = true
  try {
    // Llamada a la API para obtener los cursos
    const response = await $api('/d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/table/courses')
    console.log('Response from API:', response)
    
    // Extraer los cursos directamente de la respuesta
    if (response && response.courses && Array.isArray(response.courses)) {
      courses.value = response.courses
      console.log('Cursos procesados:', courses.value)
    } else {
      courses.value = []
      console.warn('No se encontraron cursos en la respuesta')
    }
  } catch (error) {
    console.error('Error al cargar los cursos:', error)
    error_exists.value = 'Error al cargar los cursos'
    
    if (error.response && error.response._data) {
      error_details.value = typeof error.response._data === 'object' 
        ? JSON.stringify(error.response._data, null, 2)
        : error.response._data
    }
    
    courses.value = [] // Asegurar que sea un array vacío en caso de error
  } finally {
    isLoading.value = false
  }
}

// Cargar cursos al montar el componente
onMounted(() => {
  fetchCourses()
})

// Función para determinar el estado del curso
const resolveActiveStatus = (isActive) => {
  if (isActive) {
    return { color: 'success', text: 'Activo' }
  } else {
    return { color: 'error', text: 'Inactivo' }
  }
}

// Helper function for avatar text
const avatarText = (name) => {
  if (!name)
    return ''
  
  const nameSplit = name.split(' ')
  
  return nameSplit.map(n => n.charAt(0).toUpperCase()).join('')
}

// Función para obtener la URL completa del video
const getFullVideoUrl = (videoPath) => {
  if (!videoPath) return null
  
  // Si la ruta ya comienza con http, asegurarnos de que use https
  if (videoPath.startsWith('http')) {
    return videoPath.replace('http://', 'https://')
  }
  
  // URL base fija con https
  const storageUrl = 'https://frontend-medyser.space/storage/'
  
  // Limpiar la ruta de cualquier slash inicial
  const cleanPath = videoPath.startsWith('/') ? videoPath.substring(1) : videoPath
  
  // Construir y retornar la URL completa
  const fullUrl = storageUrl + cleanPath
  
  // Log para depuración
  console.log('URL construida:', fullUrl)
  
  return fullUrl
}

const closeDialog = () => {
  dialogModel.value = false
}

// Función para cargar los archivos de un curso específico
const fetchCourseFiles = async (courseId) => {
  // Si ya tenemos los archivos de este curso, no los volvemos a cargar
  if (courseFiles.value[courseId]) return
  
  loadingFiles.value = true
  try {
    // Llamada a la API para obtener los archivos del curso
    const response = await $api(`/x1Y2z3-A4B5C6-D7E8F9-G0H1I2-J3K4L5/siau/table/files?course_id=${courseId}`)
    
    // Guardar los archivos en el objeto courseFiles
    if (response && response.files && Array.isArray(response.files)) {
      courseFiles.value[courseId] = response.files
    } else {
      courseFiles.value[courseId] = []
    }
  } catch (error) {
    console.error(`Error al cargar los archivos del curso ${courseId}:`, error)
    courseFiles.value[courseId] = []
    
    // Mostrar error solo si es crítico
    if (error.response && error.response.status >= 500) {
      error_exists.value = 'Error al cargar los archivos del curso'
      
      if (error.response && error.response._data) {
        error_details.value = typeof error.response._data === 'object' 
          ? JSON.stringify(error.response._data, null, 2)
          : error.response._data
      }
    }
  } finally {
    loadingFiles.value = false
  }
}

// Función para descargar un archivo del servidor
const downloadServerFile = (file) => {
  if (!file || !file.path) return
  
  // Construir la URL completa del archivo
  const fileUrl = getFullVideoUrl(file.path)
  
  // Abrir el archivo en una nueva pestaña o descargarlo
  window.open(fileUrl, '_blank')
}

// Función para previsualizar un archivo del servidor
const previewServerFile = (file) => {
  if (!file || !file.path) return
  
  // Limpiar vista previa anterior
  textPreview.value = null
  fileObjectUrl.value = null
  
  // Establecer el archivo para previsualización
  previewFile.value = {
    name: file.name,
    type: file.mime_type || 'application/octet-stream',
    size: file.size || 0,
    serverPath: file.path
  }
  
  // Abrir el diálogo de previsualización
  filePreviewDialog.value = true
}

// Función para manejar la expansión de filas
const handleExpandedRows = (expandedItems) => {
  if (!expandedItems || expandedItems.length === 0) return
  
  // Obtener el último elemento expandido (el que acaba de expandirse)
  const lastExpandedItem = expandedItems[expandedItems.length - 1]
  
  // Cargar los archivos para este curso
  fetchCourseFiles(lastExpandedItem.id)
}

// Función para cargar todos los archivos de todos los cursos
const fetchAllCourseFiles = async () => {
  loadingFiles.value = true
  try {
    // Llamada a la API para obtener todos los archivos
    const response = await $api(`/x1Y2z3-A4B5C6-D7E8F9-G0H1I2-J3K4L5/siau/table/files`)
    
    // Inicializar el objeto courseFiles
    courseFiles.value = {}
    
    // Organizar los archivos por training_course_id
    if (response && response.files && Array.isArray(response.files)) {
      response.files.forEach(file => {
        const courseId = file.training_course_id
        
        if (!courseFiles.value[courseId]) {
          courseFiles.value[courseId] = []
        }
        
        courseFiles.value[courseId].push(file)
      })
      
      console.log('Archivos organizados por curso:', courseFiles.value)
    }
  } catch (error) {
    console.error('Error al cargar los archivos de los cursos:', error)
    
    // Mostrar error
    error_exists.value = 'Error al cargar los archivos de los cursos'
    
    if (error.response && error.response._data) {
      error_details.value = typeof error.response._data === 'object' 
        ? JSON.stringify(error.response._data, null, 2)
        : error.response._data
    }
  } finally {
    loadingFiles.value = false
  }
}

// Modificar la función onMounted para cargar todos los archivos al inicio
onMounted(() => {
  fetchCourses()
  fetchAllCourseFiles() // Cargar todos los archivos al montar el componente
})

// Función para iniciar la selección de archivos
const iniciarSeleccionArchivos = (item) => {
  currentItem.value = item
  isSelectionMode.value = true
  archivosSeleccionados.value = []
}

// Función para manejar la selección de archivos
const manejarSeleccionArchivo = (archivo) => {
  if (!isSelectionMode.value) return
  
  const index = archivosSeleccionados.value.indexOf(archivo.id)
  if (index === -1) {
    archivosSeleccionados.value.push(archivo.id)
  } else {
    archivosSeleccionados.value.splice(index, 1)
  }
}

// Función para verificar si un archivo está seleccionado
const isArchivoSeleccionado = (id) => {
  return archivosSeleccionados.value.includes(id)
}

// Función para cancelar la selección
const cancelarSeleccion = () => {
  isSelectionMode.value = false
  archivosSeleccionados.value = []
  currentItem.value = null
}

// Función para confirmar eliminación
const confirmarEliminacion = () => {
  if (archivosSeleccionados.value.length === 0) return
  isDeleteFilesDialogVisible.value = true
}

// Función para eliminar archivos seleccionados
const eliminarArchivosSeleccionados = async () => {
  try {
    isLoading.value = true
    
    // Guardar el ID del curso antes de cualquier operación
    const courseId = currentItem.value.id
    
    const response = await $api('x1Y2z3-A4B5C6-D7E8F9-G0H1I2-J3K4L5/siau/delete/file', {
      method: 'POST',
      body: {
        course_id: courseId,
        file_ids: archivosSeleccionados.value
      }
    })

    if (response) {
      // Cerrar el diálogo y limpiar la selección
      isDeleteFilesDialogVisible.value = false
      cancelarSeleccion()
      
      // Recargar todos los archivos
      await fetchAllCourseFiles()
      
      // También recargar los archivos específicos del curso usando el ID guardado
      await fetchCourseFiles(courseId)
      
      // Mostrar mensaje de éxito
      success.value = 'Archivos eliminados correctamente'
      setTimeout(() => {
        success.value = null
      }, 3000)
    }
  } catch (error) {
    console.error('Error al eliminar archivos:', error)
    error_exists.value = 'Error al eliminar los archivos'
    if (error.response?._data) {
      error_details.value = typeof error.response._data === 'object' 
        ? JSON.stringify(error.response._data, null, 2)
        : error.response._data
    }
  } finally {
    isLoading.value = false
  }
}

</script>

<style lang="scss" scoped>

.description-text {
  white-space: pre-wrap;
  word-wrap: break-word;
  max-width: 100%;
  overflow-wrap: break-word;
}

.action-btn {
  padding: 8px !important;
  min-width: 42px !important;
  height: 42px !important;
  
  .v-icon {
    font-size: 20px;
  }
}

.border-dashed {
  border-style: dashed !important;
  border-width: 2px !important;
  border-color: rgba(var(--v-theme-on-surface), 0.15) !important;
  transition: border-color 0.2s ease;
  
  &:hover {
    border-color: rgba(var(--v-theme-primary), 0.5) !important;
  }
}

.file-list {
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  border-radius: 8px;
  overflow: hidden;
}

.file-item {
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: rgba(var(--v-theme-on-surface), 0.04);
  }
}

.file-uploader-container {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.max-width-100 {
  max-width: 100%;
}

.max-height-500 {
  max-height: 500px;
}

.audio-placeholder {
  height: 200px;
  background-color: rgba(var(--v-theme-primary), 0.05);
  border-radius: 8px;
}

.text-preview-container {
  max-height: 500px;
  overflow-y: auto;
  background-color: rgba(var(--v-theme-on-surface), 0.04);
  border-radius: 8px;
}

.text-preview {
  padding: 16px;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: monospace;
  font-size: 14px;
  line-height: 1.5;
}

.selectable {
  cursor: pointer !important;
  transition: all 0.2s ease;
}

.selectable:hover {
  background-color: rgba(var(--v-theme-primary), 0.1);
}

.selected {
  background-color: rgb(var(--v-theme-primary)) !important;
  color: rgb(var(--v-theme-on-primary)) !important;
}

.selected:hover {
  background-color: rgb(var(--v-theme-primary)) !important;
  opacity: 0.9;
}
</style>
