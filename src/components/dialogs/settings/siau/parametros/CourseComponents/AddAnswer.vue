<template>
  <v-dialog
    v-model="isOpen"
    max-width="700px"
    transition="dialog-bottom-transition"
    aria-label="Gestión de Respuestas"
    persistent
  >
    <v-card class="modal-card">
      <v-card-title class="modal-header pa-4">
        <span class="header-title">Gestión de Respuestas</span>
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

      <v-card-text v-if="question" class="modal-body pa-4 pt-2">
        <p class="subheader mb-3 mt-2">Pregunta: {{ question.text }}</p>
        
        <!-- Añadimos indicador de carga -->
        <v-progress-linear
          v-if="loadingAnswers"
          indeterminate
          color="primary"
          class="mb-4"
        ></v-progress-linear>
        
        <v-list v-else class="bg-transparent pa-0">
          <v-alert
            v-if="localAnswers.length === 0"
            type="info"
            variant="tonal"
            density="compact"
            class="mb-3"
          >
            No hay respuestas disponibles para esta pregunta
          </v-alert>
          <v-list-item
            v-for="(answer, index) in localAnswers"
            :key="answer.id"
            class="px-2 py-0 mb-1 answer-item rounded-lg"
            density="compact"
          >
            <template #prepend>
              <v-checkbox
                v-model="answer.is_correct"
                color="primary"
                hide-details
                @click.stop
                @change="updateAnswerCorrectness(answer)"
                class="me-2"
              ></v-checkbox>
            </template>
            <v-list-item-title class="text-body-2 answer-text">
              {{ answer.text }}
            </v-list-item-title>
            <template #append>
              <v-btn
                size="small"
                icon
                variant="text"
                color="error"
                @click.stop="removeAnswer(index)"
                aria-label="Eliminar respuesta"
              >
                <v-icon size="small">ri-delete-bin-line</v-icon>
              </v-btn>
            </template>
          </v-list-item>
        </v-list>

        <v-divider class="my-3"></v-divider>

        <v-form @submit.prevent="addAnswer" class="mt-3">
          <div class="d-flex align-center gap-3">
            <v-text-field
              v-model="newAnswerText"
              label="Nueva respuesta"
              variant="outlined"
              density="compact"
              hide-details
              class="flex-grow-1 mt-3"
            ></v-text-field>
            <v-btn
              color="primary"
              class="mt-3"
              :disabled="!newAnswerText"
              @click="addAnswer"
              min-width="100"
              :loading="loading"
            >
              <v-icon class="me-2">ri-add-line</v-icon>
              Añadir
            </v-btn>
          </div>
          
          <!-- Add error messages -->
          <v-alert
            v-if="error_exists"
            type="error"
            variant="tonal"
            density="compact"
            class="mt-3"
          >
            {{ error_exists }}
            <pre v-if="error_details" class="error-details mt-2">{{ error_details }}</pre>
          </v-alert>
          <div class="d-flex align-center mt-2">
            <v-checkbox
              v-model="newAnswerIsCorrect"
              label="Es respuesta correcta"
              color="primary"
              hide-details
            ></v-checkbox>
          </div>
        </v-form>
      </v-card-text>

      <v-card-actions class="modal-footer pa-4">
        <v-spacer></v-spacer>
        <v-btn color="primary" variant="text" @click="closeDialog">
          Cerrar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, watch, defineProps, defineEmits, onMounted } from 'vue'

// Recibimos v-model y los datos de la pregunta junto con sus respuestas
const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  },
  question: {
    type: Object,
    default: null
  },
  answers: {
    type: Array,
    default: () => []
  }
})

// Emitimos el update del modelValue y eventos para agregar/quitar respuestas
const emit = defineEmits(['update:modelValue', 'addAnswerEvent', 'removeAnswerEvent'])

const isOpen = ref(props.modelValue)
watch(() => props.modelValue, (newVal) => {
  isOpen.value = newVal
})
watch(isOpen, (newVal) => {
  emit('update:modelValue', newVal)
})

const newAnswerText = ref('')
const newAnswerIsCorrect = ref(false)

// Función para cerrar el diálogo
const closeDialog = () => {
  isOpen.value = false
}

// Función para agregar respuesta (emitimos el objeto)
const error_exists = ref('')
const error_details = ref('')
const loading = ref(false)
const localAnswers = ref([])
const loadingAnswers = ref(false) // Nuevo ref para controlar la carga de respuestas

// Add watch for question changes
watch(() => props.question, async (newQuestion) => {
  if (newQuestion) {
    await fetchAnswers(newQuestion.id)
  }
})

// New function to fetch answers
const fetchAnswers = async (questionId) => {
  loadingAnswers.value = true // Activamos el indicador de carga
  try {
    console.log('Fetching answers for question ID:', questionId);
    const response = await $api('/h1I2j3-K4l5M6-N7o8P9-Q0r1S2-T3u4V5/siau/table/answers', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })
    
    console.log('API Response:', response);
    
    if (response && response.message === 200 && Array.isArray(response.answers)) {
      // Filtramos las respuestas que coinciden con la pregunta actual
      const qId = Number(questionId);
      
      const matchingAnswers = response.answers
        .filter(answer => Number(answer.exam_question_id) === qId)
        .map(answer => ({
          id: answer.id,
          text: answer.answer,
          is_correct: answer.is_correct,
          is_active: answer.is_active
        }));

      // Mantenemos el orden original de las respuestas
      if (localAnswers.value.length > 0) {
        const orderedAnswers = [];
        const existingIds = new Set(localAnswers.value.map(a => a.id));
        
        // Primero agregamos las respuestas existentes en su orden original
        localAnswers.value.forEach(existingAnswer => {
          const updatedAnswer = matchingAnswers.find(a => a.id === existingAnswer.id);
          if (updatedAnswer) {
            orderedAnswers.push(updatedAnswer);
          }
        });
        
        // Luego agregamos las nuevas respuestas que no estaban en el orden original
        matchingAnswers.forEach(answer => {
          if (!existingIds.has(answer.id)) {
            orderedAnswers.push(answer);
          }
        });
        
        localAnswers.value = orderedAnswers;
      } else {
        localAnswers.value = matchingAnswers;
      }
      
      console.log('Filtered answers:', localAnswers.value);
    }
  } catch (error) {
    console.error('Error fetching answers:', error)
    error_exists.value = "Error al cargar las respuestas"
    error_details.value = error.message
  } finally {
    loadingAnswers.value = false // Desactivamos el indicador de carga
  }
}

// Update addAnswer function
const addAnswer = async () => {
  if (!newAnswerText.value || !props.question) return
  loading.value = true
  
  try {
    console.log('Adding answer for question ID:', props.question.id);
    
    // Verificar que tenemos un ID válido
    if (!props.question.id) {
      throw new Error('La pregunta no tiene un ID válido. Por favor, actualice la página o vuelva a crear la pregunta.')
    }
    
    const resp = await $api('/h1I2j3-K4l5M6-N7o8P9-Q0r1S2-T3u4V5/siau/create/answers', {
      method: 'POST',
      body: JSON.stringify({
        question_id: props.question.id,
        text: newAnswerText.value,
        is_correct: newAnswerIsCorrect.value
      }),
      headers: {
        'Content-Type': 'application/json'
      }
    })

    console.log('Create answer response:', resp);

    // Update local answers with the complete list from API
    if (resp && resp.answers && Array.isArray(resp.answers)) {
      // Filter answers for the current question
      const questionId = Number(props.question.id);
      const currentQuestionAnswers = resp.answers
        .filter(answer => Number(answer.exam_question_id) === questionId)
        .map(answer => ({
          id: answer.id,
          text: answer.answer,
          is_correct: answer.is_correct,
          is_active: answer.is_active
        }));
      
      // Update local answers
      localAnswers.value = currentQuestionAnswers;
      
      // Emit event with all updated answers for this question
      emit('updateAnswers', {
        questionId: props.question.id,
        answers: currentQuestionAnswers,
        allAnswers: resp.answers // Send all answers to parent for global state update
      });
    }
    
    newAnswerText.value = ''
    newAnswerIsCorrect.value = false
    error_exists.value = ''
    error_details.value = ''
  } catch (error) {
    console.error('Error al crear la respuesta:', error)
    error_exists.value = "Error al crear la respuesta"
    error_details.value = error.message
  } finally {
    loading.value = false
  }
}

// Load answers when component is mounted
onMounted(async () => {
  if (props.question) {
    await fetchAnswers(props.question.id)
  }
})

// Función para quitar respuesta (emitimos el índice)
const removeAnswer = async (index) => {
  try {
    // Obtenemos el ID de la respuesta a eliminar
    const answerId = localAnswers.value[index].id
    
    const response = await $api('/h1I2j3-K4l5M6-N7o8P9-Q0r1S2-T3u4V5/siau/delete/answers', {
      method: 'POST',
      body: JSON.stringify({
        question_id: props.question.id,
        answer_id: answerId
      }),
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (response && (
      response.message === "Respuesta eliminada exitosamente" ||
      response.message === "Respuesta desactivada exitosamente"
    )) {
      // Limpiar variables de error
      error_exists.value = '';
      error_details.value = '';
      
      // Actualizar la lista de respuestas
      await fetchAnswers(props.question.id);
    } else {
      throw new Error('Error al eliminar la respuesta');
    }
  } catch (error) {
    console.error('Error al eliminar la respuesta:', error);
    error_exists.value = "Error al eliminar la respuesta";
    error_details.value = error.message;
  }
}

// Nueva función para actualizar la corrección de una respuesta
const updateAnswerCorrectness = async (answer) => {
  try {
    // Guardamos el estado anterior para poder revertirlo si hay error
    const previousState = answer.is_correct;
    
    const response = await $api('/h1I2j3-K4l5M6-N7o8P9-Q0r1S2-T3u4V5/siau/select/answers', {
      method: 'POST',
      body: JSON.stringify({
        course_id: props.question.course_id,
        question_id: props.question.id,
        answer_id: answer.id
      }),
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (response && (
      response.message === "Respuesta marcada como correcta exitosamente" ||
      response.message === "Respuesta marcada como incorrecta exitosamente"
    )) {
      // Limpiar variables de error
      error_exists.value = '';
      error_details.value = '';
      
      // Actualizar la lista de respuestas
      await fetchAnswers(props.question.id);
    } else {
      throw new Error('Error al actualizar la respuesta');
    }
  } catch (error) {
    console.error('Error al actualizar la respuesta:', error);
    // Revertir el cambio en el checkbox si hay error
    answer.is_correct = !answer.is_correct;
    error_exists.value = "Error al actualizar la respuesta";
    error_details.value = error.message;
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
</style>
