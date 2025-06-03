<template>
  <VDialog v-model="dialogModel" max-width="1200">
    <VCard>
      <VCardTitle class="text-h5 pa-4">
        Curso Pedagógico
      </VCardTitle>
        <DialogCloseBtn
            variant="text"
            size="default"
            @click="closeDialog"
        />
      <VCardText>
        <div class="d-flex justify-space-between align-center mb-4">
          <h3 class="text-h6">Cursos registrados</h3>
          <VBtn
            color="primary"
            prepend-icon="ri-add-line"
            v-if="!showForm"
            @click="toggleForm"
          >
            Nuevo Curso
          </VBtn>
          <VBtn
            color="secondary"
            prepend-icon="ri-eye-off-line"
            v-else
            @click="toggleForm"
          >
            Ocultar Formulario
          </VBtn>
        </div>
        
        <VDataTable
          :headers="courseHeaders"
          :items="courses"
          :items-per-page="5"
          :loading="isLoading"
          class="text-no-wrap"
          expand-on-click
        >
          <!-- Expanded Row Data -->
          <template #expanded-row="slotProps">
            <tr class="v-data-table__tr">
              <td :colspan="courseHeaders.length">
                <div class="pa-4">
                  <h4 class="text-subtitle-1 mb-2">Descripción del curso</h4>
                  <p class="text-body-2 description-text">{{ slotProps.item.description }}</p>
                </div>
              </td>
            </tr>
          </template>

          <!-- Vista previa del video -->
          <!-- Eliminar este bloque ya que ahora la imagen se muestra junto con el nombre -->
          <template #item.help_video="{ item }">
            <div class="d-flex align-center justify-center">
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

          <!-- Usuarios asignados -->
          <template #item.user_count="{ item }">
            <div class="d-flex align-center">
              <template v-if="item.user_count === 0">
                <VChip
                  color="secondary"
                  class="font-weight-medium"
                  size="small"
                >
                  Sin usuarios
                </VChip>
              </template>
              <template v-else>
                <span>{{ item.user_count }}</span>
              </template>
            </div>
          </template>

          <!-- Acciones -->
          <template #item.actions="{ item }">
            <div class="d-flex gap-3 justify-left">
              <VBtn
                size="default"
                variant="text"
                color="secondary"
                class="action-btn"
                @click="editCourse(item)"
              >
                <VIcon icon="ri-edit-line" class="me-1" />
              </VBtn>

              <!-- Botón de activar (cuando el curso está inactivo) -->
              <VBtn
                v-if="!item.is_active"
                size="default"
                variant="text"
                color="success"
                class="action-btn"
                @click="activateCourse(item)"
              >
                <VIcon icon="ri-checkbox-circle-line" class="me-1" />
              </VBtn>

              <!-- Botón de desactivar (solo visible si el curso tiene 0 usuarios y está activo) -->
              <VBtn
                v-else-if="item.user_count === 0"
                size="default"
                variant="text"
                color="error"
                class="action-btn"
                @click="deleteCourse(item)"
              >
                <VIcon icon="ri-delete-bin-line" class="me-1" />
              </VBtn>
            </div>
          </template>
        </VDataTable>
        
        <!-- Formulario de creación/edición de curso (mostrar/ocultar) -->
        <div v-if="showForm">
          <VDivider class="my-6"></VDivider>
          
          <!-- Actualizar el título según sea creación o edición -->
          <h3 class="text-h6 mb-4">{{ courseForm.id ? 'Editar curso' : 'Registrar nuevo curso' }}</h3>
          
          <!-- warning api alert -->
          <VAlert v-if="warning"
              density="compact"
              color="warning"
              variant="tonal"
              class="mb-6"
          >
              Error: <strong>{{ warning }}</strong>
          </VAlert>
          
          <!-- error warning -->
          <VAlert v-if="error_exists"
              density="compact"
              color="error"
              variant="tonal"
              class="mb-6"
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
              class="mb-6"
          >
              Hecho: <strong>{{ success }}</strong>
          </VAlert>
          
          <VForm @submit.prevent="saveCourse">
            <VRow>
              <!-- Primera columna -->
              <VCol cols="12" md="6">
                <!-- Primera fila: Nombre y Tiempo límite -->
                <VRow>
                  <VCol cols="6">
                    <VTextField
                      v-model="courseForm.name"
                      label="Nombre del curso"
                      placeholder="Ingrese el nombre del curso"
                      variant="outlined"
                      density="comfortable"
                      prepend-inner-icon="ri-book-line"
                      :rules="[v => !!v || 'El nombre es requerido']"
                    ></VTextField>
                  </VCol>
                  
                  <VCol cols="6">
                    <VTextField
                      v-model="courseForm.timeLimit"
                      label="Tiempo límite (minutos)"
                      placeholder="Ingrese el tiempo límite"
                      type="number"
                      variant="outlined"
                      density="comfortable"
                      prepend-inner-icon="ri-time-line"
                      :rules="[v => !!v || 'El tiempo límite es requerido']"
                    ></VTextField>
                  </VCol>
                </VRow>
                
                <!-- Segunda fila: Descripción con más espacio -->
                <VRow>
                  <VCol cols="12">
                    <VTextarea
                      v-model="courseForm.description"
                      label="Descripción"
                      placeholder="Ingrese la descripción del curso"
                      variant="outlined"
                      rows="7"
                      density="comfortable"
                      prepend-inner-icon="ri-file-text-line"
                      :rules="[v => !!v || 'La descripción es requerida']"
                      class="description-textarea"
                    ></VTextarea>
                  </VCol>
                </VRow>
              </VCol>
              
              <!-- Segunda columna: Video de ayuda (ocupa ambas filas) -->
              <VCol cols="12" md="6">
                <div class="h-100 d-flex flex-column">
                  <label class="text-subtitle-1 mb-1 d-block">Video de ayuda</label>
                  
                  <!-- Área de arrastrar y soltar cuando no hay video seleccionado -->
                  <div 
                    v-if="!videoPreview"
                    class="border border-dashed rounded pa-6 d-flex flex-column align-center justify-center position-relative flex-grow-1"
                    style="cursor: pointer; min-height: 200px;"
                    @click="() => { if ($refs.videoInput) $refs.videoInput.click() }"
                    @dragover.prevent
                    @drop.prevent="handleFileDrop"
                  >
                    <input
                      ref="videoInput"
                      type="file"
                      accept=".gif,.mp4"
                      class="d-none"
                      @change="handleFileChange"
                    />
                    
                    <VIcon icon="ri-video-add-line" size="x-large" color="grey" class="mb-2" />
                    <div class="text-body-2 text-medium-emphasis">
                      Haga clic o arrastre y suelte un archivo
                    </div>
                    <div class="text-caption text-grey mt-2">
                      Formatos permitidos: GIF, MP4
                    </div>
                  </div>
                  
                  <!-- Vista previa cuando hay un video seleccionado -->
                  <div v-else class="d-flex flex-column flex-grow-1">
                    <div class="border rounded pa-2 mb-2 flex-grow-1 d-flex align-center justify-center">
                      <!-- Vista previa para URL existente (cuando se edita) -->
                      <img 
                        v-if="!courseForm.videoHelp && videoPreview"
                        :src="videoPreview"
                        class="rounded"
                        style="max-height: 160px; max-width: 80%; object-fit: contain;"
                        alt="Vista previa GIF"
                      />
                      <!-- Vista previa para GIF nuevo -->
                      <img 
                        v-else-if="courseForm.videoHelp && courseForm.videoHelp.type === 'image/gif'"
                        :src="videoPreview"
                        class="rounded"
                        style="max-height: 160px; max-width: 80%; object-fit: contain;"
                        alt="Vista previa GIF"
                      />
                      
                      <!-- Vista previa para MP4 -->
                      <video 
                        v-else-if="courseForm.videoHelp && courseForm.videoHelp.type === 'video/mp4'"
                        :src="videoPreview"
                        controls
                        class="rounded"
                        style="max-height: 200px; max-width: 80%;"
                      ></video>
                    </div>
                    
                    <div class="d-flex align-center justify-space-between mt-1">
                      <div class="text-start">
                        <div class="text-body-2 font-weight-medium text-truncate" style="max-width: 200px;">
                          {{ courseForm.videoHelp ? courseForm.videoHelp.name : (videoPreview ? 'Imagen actual' : '') }}
                        </div>
                        <div class="text-caption text-grey">
                          {{ courseForm.videoHelp ? formatFileSize(courseForm.videoHelp.size) : '' }}
                        </div>
                      </div>
                      
                      <VBtn
                        size="small"
                        variant="text"
                        color="error"
                        @click="removeFile"
                      >
                        <VIcon size="small" icon="ri-delete-bin-line" class="me-1" />
                        Eliminar
                      </VBtn>
                    </div>
                  </div>
                </div>
              </VCol>
              
              <VCol cols="12" class="d-flex justify-end">
                <VBtn
                  color="primary"
                  type="submit"
                  class="me-2"
                  prepend-icon="ri-save-line"
                >
                  {{ courseForm.id ? 'Actualizar curso' : 'Guardar curso' }}
                </VBtn>
              </VCol>
            </VRow>
          </VForm>
        </div>
      </VCardText>
    </VCard>
  </VDialog>

  <VDialog v-model="showDeleteModal" max-width="500px">
  <VCard>
    <VCardTitle class="text-h6 pa-4">
      Confirmar deshabilitación
    </VCardTitle>
    <VCardText>
      ¿Está seguro que desea deshabilitar este curso? No será visible a la hora de asociarlo a un nuevo usuario.
    </VCardText>
    <VCardActions>
      <VSpacer></VSpacer>
      <VBtn
        color="secondary"
        variant="text"
        @click="cancelDeleteCourse"
      >
        Cancelar
      </VBtn>
      <VBtn
        color="error"
        variant="text"
        @click="confirmDeleteCourse"
        :loading="loading"
      >
        Aceptar
      </VBtn>
    </VCardActions>
  </VCard>
</VDialog>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import data from '@/views/js/datatable'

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

// Estado para controlar la visibilidad del formulario
const showForm = ref(false)

// Variables para el modal de confirmación de eliminación
const showDeleteModal = ref(false)
const courseToDelete = ref(null)

// Variables para mensajes de alerta
const warning = ref(null)
const success = ref(null)
const error_exists = ref(null)
const error_details = ref(null)
const loading = ref(false)

// Datos de la tabla
const courses = ref([])
const isLoading = ref(false)

// Define table headers for courses
const courseHeaders = [
  { title: '', key: 'data-table-expand' },
  { title: 'NOMBRE', key: 'name' },
  { title: 'TIEMPO (MIN)', key: 'stopwatch' },
  { title: 'ESTADO', key: 'is_active' },
  { title: 'USUARIOS ACTIVOS', key: 'user_count' },
  { title: 'ACCIONES', key: 'actions', sortable: false },
]

// Función para cargar los cursos
const fetchCourses = async () => {
  isLoading.value = true
  try {
    const response = await $api('/d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/table/courses')
    console.log('Response from API:', response)
    
    // Extraer los cursos directamente de la respuesta
    if (response && response.courses && Array.isArray(response.courses)) {
      // La respuesta ya tiene el formato correcto, asignar directamente
      courses.value = response.courses
      console.log('Cursos procesados:', courses.value)
    } else {
      courses.value = []
      console.warn('No se encontraron cursos en la respuesta')
    }
  } catch (error) {
    console.error('Error al cargar los cursos:', error)
    error_exists.value = 'Error al cargar los cursos'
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

// Función para mostrar/ocultar el formulario
const toggleForm = () => {
  showForm.value = !showForm.value
}

// Función para el curso
const courseForm = ref({
  name: '',
  description: '',
  videoHelp: null,
  timeLimit: null
})

// Referencia al input de archivo
const videoInput = ref(null)
const videoPreview = ref(null)

// Función para manejar el cambio de archivo mediante el input
const handleFileChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    if (file.type === 'image/gif' || file.type === 'video/mp4') {
      courseForm.value.videoHelp = file
      createVideoPreview(file)
    } else {
      // Mostrar error - formato no válido
      warning.value = "Solo se permiten archivos GIF o MP4"
      event.target.value = null
    }
  }
}

// Función para manejar el arrastrar y soltar
const handleFileDrop = (event) => {
  const file = event.dataTransfer.files[0]
  if (file) {
    if (file.type === 'image/gif' || file.type === 'video/mp4') {
      courseForm.value.videoHelp = file
      createVideoPreview(file)
    } else {
      // Mostrar error - formato no válido
      warning.value = "Solo se permiten archivos GIF o MP4"
    }
  }
}

// Función para crear la vista previa del video
const createVideoPreview = (file) => {
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onloadend = () => {
    videoPreview.value = reader.result
  }
}

// Función para eliminar el archivo
const removeFile = () => {
  courseForm.value.videoHelp = null
  videoPreview.value = null
  if (videoInput.value) {
    videoInput.value.value = null
  }
}

// Función para formatear el tamaño del archivo
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Función para guardar el curso
const saveCourse = async () => {
  // Validaciones
  warning.value = null
  error_exists.value = null
  success.value = null
  
  if (!courseForm.value.name) {
    warning.value = "Debe ingresar un nombre para el curso"
    return
  }
  
  if (!courseForm.value.description) {
    warning.value = "Debe ingresar una descripción para el curso"
    return
  }
  
  if (!courseForm.value.timeLimit) {
    warning.value = "Debe ingresar un tiempo límite para el curso"
    return
  }
  
  // Preparar los datos para enviar
  const formData = new FormData()
  
  // Si es edición, incluir el ID del curso
  if (courseForm.value.id) {
    formData.append('course_id', courseForm.value.id)
  }
  
  formData.append('name', courseForm.value.name)
  formData.append('description', courseForm.value.description)
  formData.append('timeLimit', courseForm.value.timeLimit)
  
  // Agregar el video si existe
  if (courseForm.value.videoHelp) {
    formData.append('videoHelp', courseForm.value.videoHelp)
  }
  
  try {
    loading.value = true
    
    // Determinar la URL según sea creación o edición
    const url = courseForm.value.id
      ? '/d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/update/course'
      : '/d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/create/course'
    
    const resp = await $api(url, {
      method: 'POST',
      body: formData,
      onResponseError({response}) {
        console.log(response)
        error_exists.value = "Error en el servidor al procesar la solicitud"
        
        // Extraer información detallada del error como en EditCredentialsDialog
        if (response && response._data) {
          if (typeof response._data === 'object') {
            error_details.value = JSON.stringify(response._data, null, 2)
          } else if (typeof response._data === 'string') {
            // Intentar extraer mensaje de error de la respuesta HTML
            const errorMatch = response._data.match(/<div class="exception">([^<]+)<\/div>/)
            if (errorMatch && errorMatch[1]) {
              error_details.value = errorMatch[1].trim()
            } else {
              // Almacenar una porción del HTML para inspección
              error_details.value = response._data.substring(0, 500) + '...'
            }
          }
        }
      },
    })
    
    if (resp.message == 403) {
      warning.value = resp.message_text
    } else {
      success.value = courseForm.value.id
        ? "Curso actualizado con éxito"
        : "Curso creado con éxito"
      
      // Recargar los cursos después de guardar
      await fetchCourses()
      
      // Resetear el formulario después de un tiempo
      setTimeout(() => {
        success.value = null
        warning.value = null
        resetForm()
        showForm.value = false
      }, 1500)
    }
  } catch (error) {
    console.log(error)
    error_exists.value = "Error al procesar la solicitud"
    
    // Extraer información detallada del error capturado
    if (error.response && error.response._data) {
      error_details.value = typeof error.response._data === 'object' 
        ? JSON.stringify(error.response._data, null, 2)
        : error.response._data
    } else {
      error_details.value = error.message || "Error desconocido"
    }
  } finally {
    loading.value = false
  }
}

// Función para resetear el formulario
const resetForm = () => {
  courseForm.value = {
    id: null,
    name: '',
    description: '',
    videoHelp: null,
    timeLimit: null
  }
  videoPreview.value = null
}

// Función para obtener la URL completa del video
const getFullVideoUrl = (videoPath) => {
  if (!videoPath) return null
  
  // Usar la URL específica proporcionada
  const storageUrl = 'http://frontend-medyser.space/storage/'
  
  // Si la ruta ya comienza con http, devolverla tal cual
  if (videoPath.startsWith('http')) return videoPath
  
  return storageUrl + videoPath
}

const closeDialog = () => {
  dialogModel.value = false
  // Aseguramos que al cerrar el diálogo, el formulario esté oculto
  showForm.value = false
}
// Añadir después de la función resetForm

// Función para editar un curso
const editCourse = (course) => {
  // Llenar el formulario con los datos del curso
  courseForm.value = {
    id: course.id,
    name: course.name,
    description: course.description,
    timeLimit: course.stopwatch,
    videoHelp: null // No podemos asignar directamente el video existente
  }
  
  // Si hay un video, mostrar la URL en la vista previa
  if (course.help_video) {
    videoPreview.value = getFullVideoUrl(course.help_video)
  }
  
  // Mostrar el formulario
  showForm.value = true
  
  // Desplazar hacia el formulario
  setTimeout(() => {
    document.querySelector('.my-6')?.scrollIntoView({ behavior: 'smooth' })
  }, 100)
}

// Función para activar/desactivar un curso
const toggleCourseStatus = async (course) => {
  try {
    loading.value = true
    const newStatus = !course.is_active
    
    const formData = new FormData()
    formData.append('course_id', course.id)
    formData.append('is_active', newStatus ? 1 : 0)
    
    const resp = await $api('/d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/update/course-status', {
      method: 'POST',
      body: formData,
      onResponseError({response}) {
        console.log(response)
        error_exists.value = "Error en el servidor al cambiar el estado del curso"
        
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
    
    if (resp.message == 403) {
      warning.value = resp.message_text
    } else {
      success.value = newStatus 
        ? "Curso activado con éxito" 
        : "Curso desactivado con éxito"
      
      // Recargar los cursos después de cambiar el estado
      await fetchCourses()
      
      // Limpiar el mensaje después de un tiempo
      setTimeout(() => {
        success.value = null
        warning.value = null
      }, 1500)
    }
  } catch (error) {
    console.log(error)
    error_exists.value = "Error al cambiar el estado del curso"
    
    if (error.response && error.response._data) {
      error_details.value = typeof error.response._data === 'object' 
        ? JSON.stringify(error.response._data, null, 2)
        : error.response._data
    } else {
      error_details.value = error.message || "Error desconocido"
    }
  } finally {
    loading.value = false
  }
}
// Función para eliminar un curso
const deleteCourse = (course) => {
  courseToDelete.value = course
  showDeleteModal.value = true
}

// Función para confirmar la eliminación/deshabilitación del curso
const confirmDeleteCourse = async () => {
  try {
    loading.value = true
    
    const formData = new FormData()
    formData.append('course_id', courseToDelete.value.id)
    
    const resp = await $api('/d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/disable/enable/course', {
      method: 'POST',
      body: formData,
      onResponseError({response}) {
        console.log(response)
        error_exists.value = "Error en el servidor al deshabilitar el curso"
        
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
    
    if (resp.message == 403) {
      warning.value = resp.message_text
    } else {
      success.value = "Curso deshabilitado con éxito"
      
      // Recargar los cursos después de deshabilitar
      await fetchCourses()
      
      // Limpiar el mensaje después de un tiempo
      setTimeout(() => {
        success.value = null
        warning.value = null
      }, 1500)
    }
  } catch (error) {
    console.log(error)
    error_exists.value = "Error al deshabilitar el curso"
    
    if (error.response && error.response._data) {
      error_details.value = typeof error.response._data === 'object' 
        ? JSON.stringify(error.response._data, null, 2)
        : error.response._data
    } else {
      error_details.value = error.message || "Error desconocido"
    }
  } finally {
    loading.value = false
    showDeleteModal.value = false
    courseToDelete.value = null
  }
}

// Función para cancelar la eliminación
const cancelDeleteCourse = () => {
  showDeleteModal.value = false
  courseToDelete.value = null
}

// Función para activar un curso directamente (sin confirmación)
const activateCourse = async (course) => {
  try {
    loading.value = true
    
    const formData = new FormData()
    formData.append('course_id', course.id)
    
    const resp = await $api('/d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/disable/enable/course', {
      method: 'POST',
      body: formData,
      onResponseError({response}) {
        console.log(response)
        error_exists.value = "Error en el servidor al activar el curso"
        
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
    
    if (resp.message == 403) {
      warning.value = resp.message_text
    } else {
      success.value = "Curso activado con éxito"
      
      // Recargar los cursos después de activar
      await fetchCourses()
      
      // Limpiar el mensaje después de un tiempo
      setTimeout(() => {
        success.value = null
        warning.value = null
      }, 1500)
    }
  } catch (error) {
    console.log(error)
    error_exists.value = "Error al activar el curso"
    
    if (error.response && error.response._data) {
      error_details.value = typeof error.response._data === 'object' 
        ? JSON.stringify(error.response._data, null, 2)
        : error.response._data
    } else {
      error_details.value = error.message || "Error desconocido"
    }
  } finally {
    loading.value = false
  }
}

</script>

<style lang="scss" scoped>
.v-text-field, .v-select, .v-file-input, .v-textarea {
  .v-field__prepend-inner {
    padding-inline-end: 8px;
    opacity: 0.7;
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

.border {
  border-color: rgba(var(--v-theme-on-surface), 0.15) !important;
}

.description-textarea {
  height: 100%;
  
  :deep(.v-field__field) {
    height: 100%;
  }
}

.h-100 {
  height: 100%;
}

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
</style>
