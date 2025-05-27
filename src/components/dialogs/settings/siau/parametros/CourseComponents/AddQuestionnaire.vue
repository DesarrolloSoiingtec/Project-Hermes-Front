<template>
    <!-- Modal: Crear Nuevo Cuestionario -->
    <v-dialog
      v-model="isOpen"
      max-width="500px"
      transition="dialog-bottom-transition"
      aria-label="Crear Cuestionario"
    >
      <v-card class="modal-card">
        <v-card-title class="modal-header pa-4">
          <span class="header-title">Crear Nuevo Cuestionario</span>
          <v-spacer></v-spacer>
          <v-btn
            icon
            variant="text"
            color="secondary"
            @click="closeDialog"
            aria-label="Cerrar modal"
            class="close-btn"
          >
            <v-icon>ri-close-line</v-icon>
          </v-btn>
        </v-card-title>
  
        <v-card-text class="modal-body pa-4 pt-2">
          <p v-if="props.course" class="subheader mb-3 mt-2">
            Curso: {{ props.course.name }}
          </p>
          
          <!-- Mensajes de estado -->
          <v-alert v-if="success" type="success" variant="tonal" density="compact" class="mb-3">
            {{ success }}
          </v-alert>
          <v-alert v-if="warning" type="warning" variant="tonal" density="compact" class="mb-3">
            {{ warning }}
          </v-alert>
          <v-alert v-if="error_exists" type="error" variant="tonal" density="compact" class="mb-3">
            {{ error_exists }}
            <div v-if="error_details" class="mt-2 text-caption">
              <pre class="error-details">{{ error_details }}</pre>
            </div>
          </v-alert>
          
          <v-form ref="questionnaireForm" @submit.prevent="saveQuestionnaire">
            <v-text-field
              v-model="questionnaire.name"
              label="Nombre del Cuestionario"
              variant="outlined"
              :rules="[v => !!v || 'El nombre es obligatorio']"
              required
              class="mb-3"
            ></v-text-field>
            <v-textarea
              v-model="questionnaire.description"
              label="Descripción"
              variant="outlined"
              rows="3"
              class="mb-3"
            ></v-textarea>
          </v-form>
        </v-card-text>
  
        <v-card-actions class="modal-footer pa-4">
          <v-spacer></v-spacer>
          <v-btn color="error" variant="text" @click="closeDialog" :disabled="loading">
            Cancelar
          </v-btn>
          <v-btn 
            color="primary" 
            @click="saveQuestionnaire" 
            :disabled="!questionnaire.name || loading"
            :loading="loading"
          >
            Guardar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </template>
  
  <script setup>
  import { ref, defineProps, defineEmits, watch } from 'vue'
  
  // Recibimos el valor para abrir/cerrar (v-model) y opcionalmente un curso al que se añadirá el cuestionario
  const props = defineProps({
    modelValue: {
      type: Boolean,
      required: true,
    },
    course: {
      type: Object,
      default: null
    }
  })
  
  // Emitimos el update del modelValue y un evento cuando se crea el cuestionario
  const emit = defineEmits(['update:modelValue', 'questionnaireCreated'])
  
  // Variable interna que controla la visibilidad
  const isOpen = ref(props.modelValue)
  
  // Mantenemos la sincronización con la propiedad v-model
  watch(() => props.modelValue, (newVal) => {
    isOpen.value = newVal
  })
  watch(isOpen, (newVal) => {
    emit('update:modelValue', newVal)
  })
  
  // Objeto reactivo con los datos del cuestionario
  const questionnaire = ref({
    name: '',
    description: ''
  })
  
  // Variables para manejar estados y errores
  const loading = ref(false)
  const success = ref(null)
  const warning = ref(null)
  const error_exists = ref(null)
  const error_details = ref(null)
  
  // Función para cerrar y resetear el diálogo
  const closeDialog = () => {
    isOpen.value = false
    questionnaire.value = { name: '', description: '' }
    // Resetear mensajes de estado
    success.value = null
    warning.value = null
    error_exists.value = null
    error_details.value = null
  }
  
  // Función para guardar el cuestionario
  const saveQuestionnaire = async () => {
    if (!questionnaire.value.name) return
    
    try {
      loading.value = true
      
      // Preparar los datos para enviar
      const formData = new FormData()
      formData.append('name', questionnaire.value.name)
      formData.append('description', questionnaire.value.description || '')
      if (props.course && props.course.id) {
        formData.append('course_id', props.course.id)
      }
      
      const resp = await $api('h1I2j3-K4l5M6-N7o8P9-Q0r1S2-T3u4V5/siau/create/questionnaire', {
        method: 'POST',
        body: formData,
        onResponseError({response}) {
          console.log(response)
          error_exists.value = "Error en el servidor al procesar la solicitud"
          
          // Extraer información detallada del error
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
        success.value = "Cuestionario creado con éxito"
        
        // Emitir el evento para informar que se creó un nuevo cuestionario
        emit('questionnaireCreated', { 
          ...questionnaire.value, 
          courseId: props.course?.id,
          ...resp.data // Incluir datos adicionales de la respuesta
        })
        
        // Cerrar el diálogo después de un tiempo
        setTimeout(() => {
          success.value = null
          warning.value = null
          closeDialog()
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
  </script>
  
  <style scoped>
  .modal-card {
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
  
  .modal-header {
    display: flex;
    align-items: center;
    border-bottom: 1px solid rgba(0, 0, 0, 0.12);
  }
  
  .header-title {
    font-size: 1.25rem;
    font-weight: 600;
  }
  
  .close-btn {
    opacity: 0.7;
    transition: opacity 0.2s ease;
  }
  .close-btn:hover {
    opacity: 1;
  }
  
  .modal-footer {
    padding: 16px;
    border-top: 1px solid rgba(0, 0, 0, 0.12);
  }
  
  .error-details {
    background-color: rgba(0, 0, 0, 0.05);
    padding: 8px;
    border-radius: 4px;
    font-size: 0.75rem;
    overflow-x: auto;
    max-height: 100px;
  }
  
  .subheader {
    font-size: 0.9rem;
    font-weight: 500;
    color: rgba(0, 0, 0, 0.7);
  }
</style>
  