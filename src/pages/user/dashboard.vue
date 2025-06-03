<template>
  <div v-if="isAuthenticated" class="dashboard-container">
    <!-- Importar la fuente Roboto -->
    <teleport to="head">
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap" rel="stylesheet">
    </teleport>
    <div class="header">
      <div class="header-content">
        <img src="https://www.clinicamedyser.com.co/wp-content/uploads/2022/02/clinica-medyser.png" alt="Medyser Logo" class="logo" />
        <div class="user-actions">
          <VBtn color="error" variant="text" @click="logout" class="logout-btn">
            <VIcon icon="ri-logout-box-line" class="mr-2" />
            Cerrar Sesión
          </VBtn>
        </div>
      </div>
    </div>

    <div class="content-container">
      <h1 class="title">CAPACITACIÓN PEDAGÓGICA</h1>
      
      <div class="user-info">
        <div class="document-info">
          <VIcon icon="ri-user-line" class="user-icon" />
          <span class="user-name">{{ userData.documentNumber }} {{ userData.name || 'USUARIO' }}</span>
        </div>
      </div>

      <!-- En la sección de información personal, añadir botón de lectura y referencias -->
      <VCard class="form-section mb-6" elevation="2">
        <div class="section-title-container">
          <h2 ref="personalInfoTitle" class="section-subtitle">Información Personal</h2>
          <VBtn 
            size="small" 
            color="primary" 
            variant="text" 
            class="read-aloud-btn" 
            @click="readAloud('personalInfo')"
            :disabled="isSpeaking"
          >
            <VIcon :icon="isSpeaking ? 'ri-volume-up-fill' : 'ri-volume-up-line'" class="mr-1" />
          </VBtn>
        </div>
        
        <VCardText>
          <div ref="personalInfoContent" class="form-row">
            <div class="form-group">
              <label>Correo Electrónico <span class="required">*</span></label>
              <input v-model="email" type="email" class="form-input" placeholder="Ingrese su correo electrónico" disabled/>
            </div>
            
            <div class="form-group">
              <label>Celular <span class="required">*</span></label>
              <input v-model="phone" type="tel" class="form-input" placeholder="Ingrese su número de celular" disabled/>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>EPS</label>
              <select v-model="formData.arp" class="form-select" disabled>
                <option value="SURA EPS">SURA EPS</option>
                <option value="NUEVA EPS">NUEVA EPS</option>
                <option value="SALUD TOTAL">SALUD TOTAL</option>
                <option v-if="formData.arp && !['SURA EPS', 'NUEVA EPS', 'SALUD TOTAL'].includes(formData.arp)" :value="formData.arp">{{ formData.arp }}</option>
              </select>
            </div>
            
            <div class="form-group">
              <label>Cita no asistida</label>
              <input v-model="formData.citaNoAsistida" type="text" class="form-input" disabled />
            </div>
          </div>

          <div class="form-row">
            <!-- Selector de cursos - solo visible si hay múltiples cursos -->
            <div v-if="userCourses.length > 1" class="form-group" style="width: 50%;">
              <label>Curso</label>
              <VCombobox
                v-model="selectedCourseName"
                :items="courseNames"
                label="Seleccionar Curso"
                placeholder="Seleccione un curso"
                @update:model-value="handleCourseChange"
                class="course-combobox"
                variant="outlined"
                clearable
              />
            </div>

            <div class="form-group" style="width: 50%;">
              <label>Convenio</label>
              <div class="convenios-container">
                <VChip
                  v-for="(convenio, index) in formData.convenios"
                  :key="index"
                  class="ma-1"
                  color="primary"
                  variant="outlined"
                  size="small"
                >
                  {{ convenio }}
                </VChip>
                <div v-if="!formData.convenios || formData.convenios.length === 0" class="convenio-item">
                  No hay convenios disponibles
                </div>
              </div>
            </div>          
          </div>
        </VCardText>
      </VCard>

      <VCard class="course-section" elevation="2">
        <div class="section-title-container">
          <h2 ref="sectionTitle" class="section-title">{{ currentCourse?.name || 'Curso de derechos y deberes' }}</h2>
          <VBtn 
            size="small" 
            color="primary" 
            variant="text" 
            class="read-aloud-btn" 
            @click="readAloud('course')"
            :disabled="isSpeaking"
          >
            <VIcon :icon="isSpeaking ? 'ri-volume-up-fill' : 'ri-volume-up-line'" class="mr-1" />
          </VBtn>
        </div>
        
        <VCardText>
          <div class="course-description-container">
            <p ref="courseDescription" class="course-description">
              {{ currentCourse?.description || 'Aquí irá la descripción y objetivo del curso.' }}
            </p>
          </div>

          <!-- En la sección de recursos, añadir botón de lectura y referencias -->
          <div class="resources-section mt-6">
            <div class="section-title-container">
              <h3 ref="resourcesTitle" class="resources-title">Archivos Relacionados</h3>
              <VBtn 
                size="small" 
                color="primary" 
                variant="text" 
                class="read-aloud-btn" 
                @click="readAloud('resources')"
                :disabled="isSpeaking"
              >
                <VIcon :icon="isSpeaking ? 'ri-volume-up-fill' : 'ri-volume-up-line'" class="mr-1" />
              </VBtn>
            </div>
            
            <div ref="resourcesContent" class="resources-container">
              <!-- Mostrar mensaje si no hay archivos -->
              <div v-if="courseFiles.length === 0" class="no-resources">
                <VIcon icon="ri-inbox-archive-line" size="x-large" class="mb-3" color="grey-lighten-1" />
                <span>No hay archivos disponibles para este curso</span>
              </div>
              
              <!-- Generar tarjetas dinámicamente según los archivos del curso -->
              <VRow>
                <VCol 
                  v-for="file in courseFiles" 
                  :key="file.id"
                  cols="12"
                  sm="6"
                  md="4"
                  lg="3"
                >
                  <VCard 
                    class="resource-card" 
                    @click="openFile(file)"
                    elevation="2"
                    variant="outlined"
                    rounded="lg"
                  >
                    <div class="resource-card-header" :class="getCardHeaderClass(file.name)">
                      <VIcon :icon="getFileIcon(file.name)" size="36" color="white" />
                    </div>
                    <VCardItem>
                      <VCardTitle class="resource-title text-truncate">{{ file.name }}</VCardTitle>
                    </VCardItem>
                    <VDivider></VDivider>
                    <VCardActions>
                      <VBtn 
                        variant="text" 
                        :prepend-icon="getActionIcon(file.name)" 
                        block
                        class="resource-action-btn mt-3"
                      >
                        {{ 
                          getFileIcon(file.name).includes('video') ? 'Ver video' : 
                          getFileIcon(file.name).includes('pdf') ? 'Ver documento' : 
                          getFileIcon(file.name).includes('image') ? 'Ver imagen' : 
                          'Descargar archivo' 
                        }}
                      </VBtn>
                    </VCardActions>
                  </VCard>
                </VCol>
              </VRow>
            </div>
          </div>

          <div class="test-section mt-6 text-center">
            <VBtn
              color="primary"
              size="large"
              class="iniciar-btn"
              @click="iniciarCurso"
              elevation="2"
            >
              Iniciar
              <VIcon
                end
                icon="ri-play-circle-line"
              />
            </VBtn>
          </div>
        </VCardText>
      </VCard>
    </div>
    
    <!-- Video Modal -->
    <VDialog v-model="showVideoModal" max-width="800" class="video-modal">
      <VCard>
        <VCardTitle class="modal-title d-flex justify-space-between align-center pa-4">
          <span>{{ currentVideoTitle }}</span>
          <VBtn icon @click="showVideoModal = false" class="close-btn">
            <VIcon>ri-close-line</VIcon>
          </VBtn>
        </VCardTitle>
        <VDivider></VDivider>
        <VCardText class="video-container pa-0">
          <iframe 
            v-if="showVideoModal" 
            :src="currentVideoSrc" 
            frameborder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowfullscreen
            class="video-iframe">
          </iframe>
        </VCardText>
      </VCard>
    </VDialog>
    
    <!-- PDF Modal -->
    <VDialog v-model="showPdfModal" max-width="900" class="pdf-modal">
      <VCard>
        <VCardTitle class="modal-title d-flex justify-space-between align-center pa-4">
          <span>{{ currentPdfTitle }}</span>
          <VBtn icon @click="showPdfModal = false" class="close-btn">
            <VIcon>ri-close-line</VIcon>
          </VBtn>
        </VCardTitle>
        <VDivider></VDivider>
        <VCardText class="pdf-container pa-0">
          <!-- Option 1: Use Google Docs PDF Viewer as a proxy -->
          <iframe 
            v-if="showPdfModal" 
            :src="'https://docs.google.com/viewer?url=' + encodeURIComponent(currentPdfSrc) + '&embedded=true'" 
            frameborder="0" 
            class="pdf-iframe">
          </iframe>
        </VCardText>
      </VCard>
    </VDialog>
    
    <!-- Image Modal -->
    <VDialog v-model="showImageModal" max-width="900" class="image-modal">
      <VCard>
        <VCardTitle class="modal-title d-flex justify-space-between align-center pa-4">
          <span>{{ currentImageTitle }}</span>
          <VBtn icon @click="showImageModal = false" class="close-btn">
            <VIcon>ri-close-line</VIcon>
          </VBtn>
        </VCardTitle>
        <VDivider></VDivider>
        <VCardText class="image-container pa-0">
          <img 
            v-if="showImageModal" 
            :src="currentImageSrc" 
            class="image-content" 
            alt="Imagen"
          />
        </VCardText>
      </VCard>
    </VDialog>

    <!-- Confirmación de inicio de curso -->
    <VDialog v-model="showStartCourseDialog" max-width="500">
      <VCard class="confirmation-dialog">
        <VCardTitle class="modal-title">
          <VIcon icon="ri-notification-line" color="primary" class="modal-icon" size="large" />
          Inicio de Curso
        </VCardTitle>
        <VCardText class="modal-text confirmation-text">
          <p class="mb-2 font-weight-medium">Información importante:</p>
          <p>Este curso cuenta con un tiempo limitado de realización. Al iniciar, el cronómetro comenzará a registrar su actividad. Si necesita salir momentáneamente, el tiempo se pausará, pero tenga en cuenta que no se reiniciará al retomar.</p>
          <p><strong>¿Desea iniciar ahora?</strong></p>
        </VCardText>
        <VCardActions class="modal-actions confirmation-actions">
          <div class="button-container">
            <VBtn color="error" variant="outlined" class="mr-3 cancel-btn" @click="showStartCourseDialog = false">
              Cancelar
            </VBtn>
            <VBtn color="primary" class="continue-btn" @click="confirmStartCourse">
              Iniciar Curso
            </VBtn>
          </div>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>

<script setup>
// ===============================================================================================================================================>
// Importaciones necesairas para trabajar con el estado reactivo y gestionar el ciclo de vida del componente,
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
// Importación del servicio de notificaciones
import useNotificationService from '@/services/notificationService'
// Inicializar el servicio de notificaciones
const { showSuccess, showError, showInfo, showWarning } = useNotificationService()

// ===============================================================================================================================================>

// Se importa el objeto router para realizar navegaciones en la aplicación
const router = useRouter()
// Estado para indicar si el usuario está autenticado
const isAuthenticated = ref(false)
// Objeto reactivo para almacenar la información del usuario.
// Se asigna un valor por defecto para documentType y se dejan vacíos los demás campos.
const userData = ref({
  documentType: '',
  documentNumber: '',
  name: ''
})

// Array para almacenar los cursos del usuario
const userCourses = ref([])
// ID del curso seleccionado actualmente
const selectedCourseId = ref(null)
// Añadir una nueva variable reactiva para almacenar los archivos del curso
const courseFiles = ref([])

// Curso actual seleccionado (computed property)
const currentCourse = computed(() => {
  if (!selectedCourseId.value || userCourses.value.length === 0) {
    return userData.value.training_course || null
  }
  return userCourses.value.find(course => course.id === selectedCourseId.value) || userData.value.training_course
})

// Variable para almacenar el nombre del curso seleccionado (para VCombobox)
const selectedCourseName = ref('')

// Computed property para obtener la lista de nombres de cursos
const courseNames = computed(() => {
  return userCourses.value.map(course => course.name)
})

// Función para manejar el cambio de curso en el VCombobox
const handleCourseChange = (newValue) => {
  if (!newValue) return
  
  // Buscar el curso por nombre
  const selectedCourse = userCourses.value.find(course => course.name === newValue)
  if (selectedCourse) {
    // Actualizar el ID del curso seleccionado
    selectedCourseId.value = selectedCourse.id
    // Actualizar el curso actual en userData para mantener compatibilidad
    userData.value.training_course = selectedCourse
    
    // Realizar petición GET para obtener archivos del usuario basado en el nuevo ID del curso seleccionado
    // URL para obtener los archivos del usuario
    const url = `/f3G4h5-I6j7K8-L9m0N1-O2p3Q4-R5s6T7/get/files/from/user?courseId=${selectedCourseId.value}`;
    
    console.log('Realizando petición GET para obtener archivos del usuario del nuevo curso seleccionado');
    
    // Realizar la petición GET
    $api(url, {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener archivos del usuario:', response);
        showError('No se pudieron cargar los archivos del usuario para el nuevo curso');
      }
    }).then(data => {
      console.log('Archivos del usuario para el nuevo curso:', data);
      // Actualizar los archivos del curso
      if (data && data.files && Array.isArray(data.files)) {
        courseFiles.value = data.files;
      } else {
        courseFiles.value = [];
      }
    });
    
    // Mostrar notificación de cambio de curso
    showSuccess(`Curso cambiado a: ${selectedCourse.name}`)
  }
}

// Función para iniciar el curso y enviar el ID del curso seleccionado
const iniciarCurso = () => {
  // Verificar si hay un curso seleccionado
  if (selectedCourseId.value) {
    // Mostrar el diálogo de confirmación
    showStartCourseDialog.value = true
  } else {
    // Si no hay curso seleccionado, mostrar advertencia
    showWarning('No hay curso seleccionado')
  }
}

// Función para confirmar el inicio del curso
const confirmStartCourse = () => {
  // Guardar el ID del curso en localStorage
  localStorage.setItem("CursoID", selectedCourseId.value)
  
  // Cerrar el diálogo
  showStartCourseDialog.value = false
  
  // Redirigir a la página de prueba
  router.push('/prueba-usuarios')
}

// campos del formulario
// Campos del formulario para capturar la información del formulario
const formData = ref({
  email: '',
  phone: '',
  arp: '',
  convenio: '',
  convenios: [], // Nuevo array para almacenar todos los convenios
  citaNoAsistida: ''
})

// Referencia directa a los campos de email y teléfono para facilitar su uso en el template
const email = ref('')
const phone = ref('')
// ===============================================================================================================================================>

// Estados de los modales
// Estados reactivos para controlar la visualización de los modales de video y PDF
const showVideoModal = ref(false)
const showPdfModal = ref(false)
// Variables reactivas para almacenar el video actual que se debe mostrar en el modal: fuente y título
const currentVideoSrc = ref('')
const currentVideoTitle = ref('')
// Nueva variable para modal de imagen
const showImageModal = ref(false)
const currentImageSrc = ref('')
const currentImageTitle = ref('')
// Añadir variables para el PDF actual
const currentPdfSrc = ref('https://s28.q4cdn.com/392171258/files/doc_downloads/test.pdf')
const currentPdfTitle = ref('Derechos y deberes')
// variables para almacenar las referencias a los elementos del DOM para la lectura en voz alta
const sectionTitle = ref(null)
const courseDescription = ref(null)
// Variable reactiva que indica si la síntesis de voz está activa
const isSpeaking = ref(false)
// Objeto con las fuentes de video, mapeando identificadores a URLs de YouTube (como constantes)
const videoSources = {
  video1: 'https://www.youtube.com/embed/gd30n0cB5rc',
  video2: 'https://www.youtube.com/embed/gd30n0cB5rc'
}
// Variables para almacenar instancias de síntesis (speechSynthesis no se usa en el código)
let speechUtterance = null

// ===============================================================================================================================================>

// Función para determinar el tipo de icono según la extensión del archivo
const getFileIcon = (fileName) => {
  const extension = fileName.split('.').pop().toLowerCase()
  
  // Mapeo de extensiones a iconos
  const iconMap = {
    'pdf': 'ri-file-pdf-line',
    'doc': 'ri-file-word-line',
    'docx': 'ri-file-word-line',
    'txt': 'ri-file-text-line',
    'jpg': 'ri-image-line',
    'jpeg': 'ri-image-line',
    'png': 'ri-image-line',
    'gif': 'ri-image-line',
    'mp4': 'ri-video-line',
    'avi': 'ri-video-line',
    'mov': 'ri-video-line',
    'xls': 'ri-file-excel-line',
    'xlsx': 'ri-file-excel-line',
    'ppt': 'ri-file-ppt-line',
    'pptx': 'ri-file-ppt-line'
  }
  
  // Retornar el icono correspondiente o un icono genérico si no se encuentra
  return iconMap[extension] || 'ri-file-line'
}

// Función para determinar la clase del encabezado de la tarjeta según el tipo de archivo
const getCardHeaderClass = (fileName) => {
  const extension = fileName.split('.').pop().toLowerCase()
  
  if (['mp4', 'avi', 'mov'].includes(extension)) {
    return 'video-header'
  } else if (extension === 'pdf') {
    return 'pdf-header'
  } else if (['jpg', 'jpeg', 'png', 'gif'].includes(extension)) {
    return 'image-header'
  } else if (['doc', 'docx'].includes(extension)) {
    return 'word-header'
  } else if (['xls', 'xlsx'].includes(extension)) {
    return 'excel-header'
  } else if (['ppt', 'pptx'].includes(extension)) {
    return 'powerpoint-header'
  } else {
    return 'file-header'
  }
}

// Función para determinar el icono de acción según el tipo de archivo
const getActionIcon = (fileName) => {
  const extension = fileName.split('.').pop().toLowerCase()
  
  if (['mp4', 'avi', 'mov'].includes(extension)) {
    return 'ri-play-circle-line'
  } else if (extension === 'pdf' || ['jpg', 'jpeg', 'png', 'gif'].includes(extension)) {
    return 'ri-eye-line'
  } else {
    return 'ri-download-line'
  }
}

// Función para abrir el archivo según su tipo
const openFile = (file) => {
  const extension = file.name.split('.').pop().toLowerCase()
  
  // Determinar qué modal abrir según la extensión
  if (['jpg', 'jpeg', 'png', 'gif'].includes(extension)) {
    // Para imágenes, abrir en un modal de imagen
    openImageModal(file)
  } else if (['mp4', 'avi', 'mov'].includes(extension)) {
    // Para videos, abrir en el modal de video
    openVideoModal('custom', file)
  } else if (extension === 'pdf') {
    // Para PDFs, abrir en el modal de PDF
    openPdfModal(file)
  } else {
    // Para otros tipos de archivo, intentar descargar
    downloadFile(file)
  }
}

// Función para descargar un archivo
const downloadFile = (file) => {
  // Crear un enlace para descargar el archivo
  const link = document.createElement('a')
  link.href = file.path // Asumiendo que path contiene la URL completa
  link.download = file.name
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Función para abrir el modal de video
const openVideoModal = (videoId, file = null) => {
  if (videoId === 'custom' && file) {
    // Para archivos de video personalizados
    // Obtener la URL base desde las variables de entorno
    const baseUrl = import.meta.env.VITE_API_DOCS_URL || 'https://frontend-medyser.space/storage/';
    // Combinar la URL base con la ruta del archivo
    currentVideoSrc.value = `${baseUrl}${file.path}`;
    currentVideoTitle.value = file.name;
  } else {
    // Para los videos predefinidos
    currentVideoSrc.value = videoSources[videoId]
    currentVideoTitle.value = videoId === 'video1' ? 'Video 1' : 'Video 2'
  }
  // Activa el estado para mostrar el modal de video
  showVideoModal.value = true
}

// Nueva función para abrir modal de imagen
const openImageModal = (file) => {
  // Obtener la URL base desde las variables de entorno
  const baseUrl = import.meta.env.VITE_API_DOCS_URL || 'https://frontend-medyser.space/storage/';
  // Combinar la URL base con la ruta del archivo
  currentImageSrc.value = `${baseUrl}${file.path}`;
  currentImageTitle.value = file.name;
  showImageModal.value = true;
}

// Función para abrir el modal del PDF
const openPdfModal = (file = null) => {
  if (file) {
    // Para archivos PDF personalizados
    // Obtener la URL base desde las variables de entorno
    const baseUrl = import.meta.env.VITE_API_DOCS_URL || 'https://frontend-medyser.space/storage/';
    // Combinar la URL base con la ruta del archivo
    currentPdfSrc.value = `${baseUrl}${file.path}`;
    currentPdfTitle.value = file.name;
  } else {
    // Para el PDF predefinido
    currentPdfSrc.value = 'https://s28.q4cdn.com/392171258/files/doc_downloads/test.pdf';
    currentPdfTitle.value = 'Derechos y deberes';
  }
  // Activa el estado para mostrar el modal del PDF
  showPdfModal.value = true;
}

// Función para abrir el PDF en una nueva pestaña (alternativa en caso de fallo
const openPdfInNewTab = () => {
  // Abre la URL del PDF en una nueva ventana o pestaña del navegador
  window.open('https://s28.q4cdn.com/392171258/files/doc_downloads/test.pdf', '_blank')
}

// Función para cerrar sesión del usuario
const logout = () => {
  // Elimina el ítem 'invitado' del localStorage, removiendo los datos de autenticación o sesión
  localStorage.removeItem('invitado')
  // Redirige al usuario a la ruta '/sancion-pedagogica', que puede funcionar como página de login o aviso
  router.push('/capacitacion-pedagogica')
}

// Añadir referencias para las nuevas secciones
const personalInfoTitle = ref(null)
const personalInfoContent = ref(null)
const resourcesTitle = ref(null)
const resourcesContent = ref(null)

// Función para leer en voz alta el contenido de diferentes secciones
const readAloud = (section = 'course') => {
  if ('speechSynthesis' in window) {
    if (isSpeaking.value) {
      window.speechSynthesis.cancel()
      isSpeaking.value = false
      return
    }
    
    let titleText = ''
    let contentText = ''
    
    // Determinar qué sección leer basado en el parámetro
    switch(section) {
      case 'course':
        titleText = sectionTitle.value?.textContent.trim() || ''
        contentText = courseDescription.value?.textContent.trim() || ''
        break
      case 'personalInfo':
        titleText = personalInfoTitle.value?.textContent.trim() || ''
        // Construir texto para los campos del formulario
        contentText = 'Información requerida: Correo Electrónico, Celular, EPS. También se incluye información sobre el convenio.'
        break
      case 'resources':
        titleText = resourcesTitle.value?.textContent.trim() || ''
        // Construir texto para los recursos
        contentText = 'Recursos disponibles: Video 1, Video 2, y documento de Derechos y deberes.'
        break
      default:
        titleText = sectionTitle.value?.textContent.trim() || ''
        contentText = courseDescription.value?.textContent.trim() || ''
    }
    
    if (!titleText && !contentText) {
      showWarning('No se encontró texto para leer.')
      return
    }
    
    const textToRead = `${titleText}. ${contentText}`
    try {
      speechUtterance = new SpeechSynthesisUtterance(textToRead)
      speechUtterance.lang = 'es-LA'
      speechUtterance.onend = () => {
        isSpeaking.value = false
      }
      speechUtterance.onerror = () => {
        isSpeaking.value = false
        showError('Error en la síntesis de voz')
      }
      isSpeaking.value = true
      window.speechSynthesis.speak(speechUtterance)
    } catch (error) {
      showError('Error al iniciar la síntesis de voz', error)
      isSpeaking.value = false
    }
  } else {
    showInfo('Lo sentimos, su navegador no soporta la función de lectura en voz alta.')
  }
}

// Se ejecuta cuando el componente se desmonta (por ejemplo, al navegar a otra vista)
onUnmounted(() => {
  // Verifica que el navegador soporte la API de síntesis de voz y que actualmente se esté hablando
  if ('speechSynthesis' in window && isSpeaking.value) {
    try {
      // Cancela cualquier síntesis de voz en ejecución para evitar procesos colgados
      window.speechSynthesis.cancel()
    } catch (error) {
      showError('Error al detener la síntesis de voz', error)
    }
  }
})

onMounted(() => {
  // Se verifica si existen datos de usuario almacenados bajo la clave "invitado" en el localStorage
  const invitadoData = localStorage.getItem('invitado')
  if (invitadoData) {
    // Si existen datos, se marca al usuario como autenticado
    isAuthenticated.value = true
    try {
      // Se parsea el string JSON obtenido para convertirlo en un objeto
      const parsedData = JSON.parse(invitadoData)
      // Se actualiza la información del usuario con valores provenientes del localStorage.
      // Se utilizan valores por defecto en caso de que algún dato esté ausente.
      userData.value = {
        ...userData.value,
        documentType: parsedData.documentType || '',
        documentNumber: parsedData.documentNumber || '',
        name: parsedData.person ? `${parsedData.person.name} ${parsedData.person.lastname}` : 'USUARIO',
        training_course: parsedData.training_course || null,
        patient_training_course: parsedData.patient_training_course || null
        
      }
      
      // Cargar los cursos del usuario si existen
      if (parsedData.training_courses && Array.isArray(parsedData.training_courses) && parsedData.training_courses.length > 0) {
        userCourses.value = parsedData.training_courses
        // Establecer el curso actual como el seleccionado por defecto
        if (userData.value.training_course && userData.value.training_course.id) {
          selectedCourseId.value = userData.value.training_course.id
          selectedCourseName.value = userData.value.training_course.name || ''
        } else if (userCourses.value.length > 0) {
          // Si no hay curso actual, seleccionar el primero de la lista
          selectedCourseId.value = userCourses.value[0].id
          userData.value.training_course = userCourses.value[0]
          selectedCourseName.value = userCourses.value[0].name || ''
        }
        
        // Realizar petición GET para obtener archivos del usuario basado en el ID del curso seleccionado
        if (selectedCourseId.value) {
          // URL para obtener los archivos del usuario
          const url = `/f3G4h5-I6j7K8-L9m0N1-O2p3Q4-R5s6T7/get/files/from/user?courseId=${selectedCourseId.value}`;
          
          console.log('Realizando petición GET para obtener archivos del usuario');
          
          // Realizar la petición GET
          $api(url, {
            method: 'GET',
            onResponseError({ response }) {
              console.error('Error al obtener archivos del usuario:', response);
              showError('No se pudieron cargar los archivos del usuario');
            }
          }).then(data => {
            console.log('Archivos del usuario:', data);
            // Actualizar los archivos del curso
            if (data && data.files && Array.isArray(data.files)) {
              courseFiles.value = data.files;
            } else {
              courseFiles.value = [];
            }
          });
        }
      }
      
      // Asignar datos del paciente a los campos del formulario
      if (parsedData.person) {
        email.value = parsedData.person.email_patient || ''
        phone.value = parsedData.person.phone || ''
        
        // También actualizamos los valores en formData para mantener consistencia
        formData.value = {
          ...formData.value,
          email: parsedData.person.email_patient || '',
          phone: parsedData.person.phone || '',
          // Extraemos los datos de EPS del objeto apb si existe (agreements->apb->name)
          arp: parsedData.agreements && parsedData.agreements.length > 0 && parsedData.agreements[0].apb ? 
               parsedData.agreements[0].apb.name || 'SURA EPS' : 'SURA EPS',
          // Extraemos la información del convenio (agreements->name)
          convenio: parsedData.agreements && parsedData.agreements.length > 0 ? 
                   parsedData.agreements[0].name || 'CONTRIBUTIVO' : 'CONTRIBUTIVO',
          // Extraemos todos los nombres de convenios disponibles
          convenios: parsedData.agreements && Array.isArray(parsedData.agreements) ? 
                  parsedData.agreements.map(agreement => agreement.name) : []
        }
      }
      
      // Actualizar la cita no asistida basada en el curso seleccionado
      updateAppointmentDate(parsedData)
      
    } catch (error) {
      // En caso de error al parsear, se notifica en la consola para facilitar la depuración
      showError('Error al procesar datos de usuario', error)
    }
  } else {
    // Si no existen datos de usuario, se redirige al usuario a la página de autenticación
    router.push('/capacitacion-pedagogica')
  }
})

// Función para actualizar la fecha de cita no asistida basada en el curso seleccionado
const updateAppointmentDate = (userData) => {
  if (!userData.patient_training_course || !Array.isArray(userData.patient_training_course) || userData.patient_training_course.length === 0) {
    return
  }
  
  // Buscar el registro de patient_training_course que corresponda al curso seleccionado
  const currentCourseId = selectedCourseId.value
  const appointmentRecord = userData.patient_training_course.find(record => 
    record.training_course_id === currentCourseId
  ) || userData.patient_training_course[0]
  
  // Actualizar el campo de cita no asistida con la fecha correspondiente
  
  if (appointmentRecord && appointmentRecord.date_appointment) {
    formData.value.citaNoAsistida = appointmentRecord.date_appointment
  }
}

// Modificar la función changeCourse para actualizar la fecha de cita cuando cambia el curso
const changeCourse = () => {
  const selected = userCourses.value.find(course => course.id === selectedCourseId.value)
  if (selected) {
    // Actualizar el curso actual en userData para mantener compatibilidad con el resto del código
    userData.value.training_course = selected
    // Mostrar notificación de cambio de curso
    showSuccess(`Curso cambiado a: ${selected.name}`)
    
    // Actualizar la fecha de cita no asistida basada en el nuevo curso seleccionado
    const invitadoData = localStorage.getItem('invitado')
    if (invitadoData) {
      try {
        const parsedData = JSON.parse(invitadoData)
        updateAppointmentDate(parsedData)
      } catch (error) {
        showError('Error al actualizar la fecha de cita', error)
      }
    }
  }
}

// Variable para el diálogo de confirmación de inicio de curso
const showStartCourseDialog = ref(false)
</script>

<style scoped>
.dashboard-container {
  background-color: #f5f7fa;
  min-height: 100vh;
  font-family: 'Roboto', sans-serif;
}

.header {
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 0.5rem 0;
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.logo {
  height: 50px;
  object-fit: contain;
}

.content-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.title {
  color: #2c3e50;
  text-align: center;
  margin-bottom: 2rem;
  font-weight: 700;
  font-size: 2rem;
  letter-spacing: 1px;
  font-family: 'Roboto', sans-serif;
}

.user-info {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 1.5rem;
}

.document-info {
  display: flex;
  align-items: center;
  background-color: #e8f4fd;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.user-icon {
  color: #1976d2;
  margin-right: 0.5rem;
}

.user-name {
  font-weight: 500;
  color: #2c3e50;
}

.form-section, .course-section {
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.section-title-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background-color: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.section-subtitle, .section-title, .resources-title {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
  font-family: 'Roboto', sans-serif;
}

.form-row {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1rem;
}

.form-group {
  flex: 1;
  min-width: 250px;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #495057;
}

.required {
  color: #dc3545;
}

.form-input, .form-select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #f8f9fa;
  border-radius: 4px;
  background-color: #f8f9fa;
  color: #495057;
  transition: border-color 0.15s ease-in-out;
}

.form-input:disabled, .form-select:disabled {
  background-color: #f5f5f5;
  color: #666666;
  border-color: #e0e0e0;
  cursor: not-allowed;
  opacity: 1; /* Importante: evita que los navegadores apliquen su propia opacidad */
  font-family: 'Roboto', sans-serif;
}

/* Asegurarse de que el texto sea legible */
.form-input:disabled::placeholder {
  color: #999999;
}

/* Estilo específico para el select para asegurar consistencia en todos los navegadores */
.form-select:disabled {
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 8 8'%3E%3Cpath fill='%23999' d='M0 0l4 4 4-4z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 8px 8px;
  padding-right: 2rem;
}

.convenios-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.5rem;
  background-color: #f8f9fa;
  border: 1px solid #f8f9fa;
  border-radius: 4px;
  min-height: 42px;
}

.course-description-container {
  padding: 1rem 0;
}

.course-description {
  line-height: 1.6;
  color: #495057;
}

.resources-section {
  margin-top: 2rem;
}

/* Estilos mejorados para las tarjetas de recursos */
.resources-container {
  margin-top: 1.5rem;
}

.no-resources {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  background-color: hsl(210, 17%, 98%);
  border-radius: 12px;
  color: #6c757d;
  text-align: center;
  border: 1px dashed #ced4da;
}

.resource-card {
  height: 100%;
  transition: transform 0.2s, box-shadow 0.2s;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  cursor: pointer;
}

.resource-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1) !important;
}

.resource-card-header {
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.video-header {
  background: linear-gradient(135deg, #ff416c, #ff4b2b);
}

.pdf-header {
  background: linear-gradient(135deg, #43cea2, #185a9d);
}

.image-header {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.word-header {
  background: linear-gradient(135deg, #2980b9, #2c3e50);
}

.excel-header {
  background: linear-gradient(135deg, #11998e, #38ef7d);
}

.powerpoint-header {
  background: linear-gradient(135deg, #f46b45, #eea849);
}

.file-header {
  background: linear-gradient(135deg, #8e9eab, #eef2f3);
}

.resource-title {
  font-size: 0.95rem;
  font-weight: 500;
  color: #2c3e50;
  line-height: 1.3;
  max-height: 2.6rem;
  overflow: hidden;
}

.resource-action-btn {
  font-weight: 500;
  text-transform: none;
  letter-spacing: 0;
}

.resource-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 1rem;
}

.video-icon {
  background-color: #ffebee;
  color: #f44336;
}

.pdf-icon {
  background-color: #e8f5e9;
  color: #4caf50;
}

.file-icon {
  background-color: #e3f2fd;
  color: #2196f3;
}

.resource-action {
  color: #6c757d;
  font-size: 0.875rem;
  text-align: right;
}

.test-section {
  margin-top: 2rem;
  display: flex;
  justify-content: center;
}

.iniciar-btn {
  min-width: 200px;
  font-weight: 500;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

/* Estilos para los modales */
.modal-title {
  background-color: #f8f9fa;
}

.video-container, .pdf-container, .image-container {
  height: 70vh;
  overflow: hidden;
}

.video-iframe, .pdf-iframe {
  width: 100%;
  height: 100%;
  border: none;
}

.image-content {
  max-width: 100%;
  max-height: 70vh;
  display: block;
  margin: 0 auto;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .form-row {
    flex-direction: column;
  }
  
  .form-group {
    width: 100% !important;
  }
  
  .title {
    font-size: 1.5rem;
  }
  
  .video-container, .pdf-container, .image-container {
    height: 50vh;
  }
}

@media (max-width: 600px) {
  .resource-card-header {
    height: 80px;
  }
  
  .resource-title {
    font-size: 0.85rem;
  }
}

/* Aplicar la fuente a elementos específicos para asegurar consistencia */
h1, h2, h3, h4, h5, h6, p, span, div, button, input, select, textarea {
  font-family: 'Roboto', sans-serif;
}

.confirmation-dialog {
  border-radius: 8px;
  overflow: hidden;
}

.modal-title {
  display: flex;
  align-items: center;
  padding: 16px 24px;
  background-color: #f5f5f5;
}

.modal-icon {
  margin-right: 12px;
}

.confirmation-text {
  padding: 20px 24px;
  font-size: 16px;
  line-height: 1.5;
}

.modal-actions {
  padding: 5px 24px 24px;
}

.button-container {
  margin-left: auto;
  display: flex;
}
</style>

