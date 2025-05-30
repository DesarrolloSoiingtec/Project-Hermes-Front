<template>
  <!-- Modal Principal: Gestión de Cuestionarios -->
  <VDialog v-model="dialogModel" persistent max-width="1200px" transition="dialog-bottom-transition"
    aria-label="Gestión de Cuestionarios">
    <VCard class="modal-card">
      <VCardTitle class="modal-header pa-4 mb-4">
        <span class="header-title">Gestión de Cuestionarios</span>
        <VSpacer></VSpacer>
        <VBtn icon variant="text" @click="closeDialog" aria-label="Cerrar modal" class="close-btn">
          <VIcon>ri-close-line</VIcon>
        </VBtn>
      </VCardTitle>

      <VCardText class="modal-body pt-0 pb-4">
        <VDataTable :headers="questionHeaders" :items="questions" :items-per-page="5" :loading="isLoading"
          class="data-table" expand-on-click>
          <!-- Plantilla para fila expandida (por curso) -->
          <template #expanded-row="slotProps">
            <tr class="v-data-table__tr">
              <td :colspan="questionHeaders.length">
                <div class="pa-4 details-container">
                  <h4 class="subheader mb-2">Cuestionarios del Curso</h4>

                  <!-- Alerta cuando no hay cuestionarios -->
                  <v-alert v-if="getCourseQuestionnaires(slotProps.item.id).length === 0" type="info" variant="tonal"
                    density="compact" class="mb-3">
                    Aún no hay cuestionarios
                  </v-alert>

                  <!-- Lista de cuestionarios -->
                  <v-expansion-panels v-else variant="accordion" class="mb-4">
                    <v-expansion-panel v-for="(questionnaire, qIndex) in getCourseQuestionnaires(slotProps.item.id)"
                      :key="qIndex" class="questionnaire-panel mb-2">
                      <v-expansion-panel-title class="py-2">
                        <div class="d-flex align-center justify-space-between w-100">
                          <div class="d-flex align-center">
                            <v-icon size="small" color="primary" class="me-2">ri-file-list-3-line</v-icon>
                            <span class="text-subtitle-2">{{ questionnaire.name }}</span>
                          </div>
                          <div class="d-flex align-center">
                            <VBtn
                              icon
                              variant="text"
                              color="primary"
                              size="x-small"
                              @click.stop="showQuestionnaireDetails(questionnaire)"
                            >
                              <VIcon size="18">ri-pencil-line</VIcon>
                            </VBtn>
                            <v-chip :color="resolveActiveStatus(questionnaire.is_active).color" size="x-small"
                              class="me-2">
                              {{ resolveActiveStatus(questionnaire.is_active).text }}
                            </v-chip>
                          </div>
                        </div>
                      </v-expansion-panel-title>

                      <v-expansion-panel-text>
                        <!-- Sección de Preguntas del Cuestionario -->
                        <h5 class="text-caption font-weight-medium mb-2 mt-1">Preguntas del Cuestionario</h5>

                        <!-- Alerta cuando no hay preguntas -->
                        <v-alert v-if="getQuestionnaireQuestions(questionnaire.id).length === 0" type="info"
                          variant="tonal" density="compact" class="mb-3">
                          Aún no hay preguntas
                        </v-alert>

                        <v-list v-else density="compact" class="bg-transparent question-list">
                          <v-list-item v-for="(question, index) in getQuestionnaireQuestions(questionnaire.id)"
                            :key="index" class="question-item d-flex align-center" :class="{ 'question-hover': true }">
                            <template #prepend>
                              <v-icon size="small" color="primary" class="me-2">mdi-help-circle-outline</v-icon>
                            </template>

                            <div class="d-flex flex-grow-1 justify-space-between">
                              <div class="d-flex align-center flex-grow-1">
                                <div v-if="question.media_url" class="mx-2">
                                  <v-avatar size="30" class="rounded" style="background: #fff;">
                                    <img
                                      :src="getFullVideoUrl(question.media_url)"
                                      alt="Vista previa de media"
                                      class="rounded"
                                      style="max-width: 30px; max-height: 30px; object-fit: contain; background: #fff;"
                                    />
                                  </v-avatar>
                                </div>
                                <v-list-item-title class="text-body-2" v-if="!question.isEditing">
                                  {{ question.text }}
                                </v-list-item-title>
                                <v-text-field
                                  v-else
                                  v-model="question.editText"
                                  density="compact"
                                  variant="outlined"
                                  hide-details
                                  class="mt-1 mb-1 question-edit-field"
                                  @keyup.enter="saveQuestionEdit(question)"
                                  @keyup.esc="cancelQuestionEdit(question)"
                                  bg-color="white"
                                  style="min-width: 300px; flex-grow: 1;"
                                ></v-text-field>
                              </div>
                              <div class="d-flex align-center action-row">
                                <v-btn size="x-small" icon variant="tonal" color="secondary" class="me-2 action-icon"
                                  @click.stop="openMediaDialog(question)" aria-label="Cargar medio">
                                  <v-icon size="medium">ri-folder-image-line</v-icon>
                                </v-btn>
                                <v-btn size="x-small" icon variant="tonal" color="error" class="me-2 action-icon"
                                  @click.stop="openDeleteConfirmation(question)" aria-label="Eliminar pregunta">
                                  <v-icon size="medium">ri-delete-bin-line</v-icon>
                                </v-btn>
                                <v-btn 
                                  size="x-small" 
                                  icon 
                                  variant="tonal" 
                                  :color="question.isEditing ? 'success' : 'warning'" 
                                  class="me-2 action-icon"
                                  @click.stop="question.isEditing ? saveQuestionEdit(question) : startQuestionEdit(question)"
                                  :title="question.isEditing ? 'Guardar' : 'Editar'"
                                >
                                  <v-icon size="medium">{{ question.isEditing ? 'ri-check-line' : 'ri-pencil-line' }}</v-icon>
                                </v-btn>
                                <!-- Mostrar el botón de añadir respuestas solo si isMultipleChoice es true -->
                                <v-btn 
                                  v-if="checkIfMultipleChoice(question)" 
                                  size="x-small" 
                                  icon 
                                  variant="tonal" 
                                  color="primary" 
                                  class="action-icon"
                                  @click.stop="openAnswersModal(question)" 
                                  aria-label="Gestionar respuestas"
                                >
                                  <v-icon size="medium">ri-add-line</v-icon>
                                </v-btn>
                              </div>
                            </div>
                          </v-list-item>
                        </v-list>

                        <!-- Botón para añadir nueva pregunta al cuestionario -->
                        <div class="d-flex justify-start mt-3 mb-1">
                          <v-btn color="primary" variant="tonal" size="small" prepend-icon="ri-add-line"
                            @click="openAddQuestionModal(slotProps.item, questionnaire)">
                            Añadir pregunta
                          </v-btn>
                          <v-btn 
                            v-if="!questionnaire.is_active" 
                            color="success" 
                            variant="tonal" 
                            size="small" 
                            prepend-icon="ri-check-line" 
                            class="ms-2"
                            @click="activateQuestionnaire(questionnaire)">
                            Activar
                          </v-btn>
                        </div>
                      </v-expansion-panel-text>
                    </v-expansion-panel>
                  </v-expansion-panels>

                  <!-- Botón para crear un nuevo cuestionario -->
                  <div class="d-flex justify-start mt-3 mb-1">
                    <v-btn color="primary" variant="tonal" size="small" prepend-icon="ri-add-line"
                      @click="openCreateQuestionnaireDialog(slotProps.item)">
                      Crear cuestionario
                    </v-btn>
                  </div>
                </div>
              </td>
            </tr>
          </template>

          <!-- Renderizado del nombre con imagen/avatar para el curso -->
          <template #item.name="{ item }">
            <div class="d-flex align-center">
              <div class="me-3">
                <img v-if="item.help_video" :src="getFullVideoUrl(item.help_video)" class="rounded"
                  style="height: 40px; width: 40px; object-fit: cover;" alt="Vista previa GIF" />
                <VAvatar v-else size="40" color="primary" class="v-avatar-light-bg primary--text" variant="tonal">
                  <span class="text-sm">{{ avatarText(item.name) }}</span>
                </VAvatar>
              </div>
              <div class="d-flex flex-column">
                <span class="d-block font-weight-medium text-high-emphasis">{{ item.name }}</span>
              </div>
            </div>
          </template>

          <!-- Renderizado del estado del curso -->
          <template #item.is_active="{ item }">
            <VChip :color="resolveActiveStatus(item.is_active).color" class="font-weight-medium" size="small">
              {{ resolveActiveStatus(item.is_active).text }}
            </VChip>
          </template>
        </VDataTable>
      </VCardText>

      <VCardActions class="modal-footer">
        <VSpacer></VSpacer>
        <VBtn color="primary" variant="text" @click="closeDialog">
          Cerrar
        </VBtn>
        <VBtn color="primary" @click="saveChanges">
          Guardar
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>

  <!-- Importado: Modal para Gestión de Respuestas -->
  <AddAnswer
    v-model="answersDialogOpen"
    :question="selectedQuestion"
    :answers="selectedQuestion ? getQuestionAnswers(selectedQuestion.id) : []"
    :questionnaireId="selectedQuestion ? selectedQuestion.questionnaire_id : null"
    @addAnswerEvent="handleAddAnswer"
    @removeAnswerEvent="handleRemoveAnswer"
  />

  <AddQuestion
    v-model="addQuestionDialogOpen"
    :questionnaireId="selectedQuestionnaire ? selectedQuestionnaire.id : null"
    @save-question="handleSavedQuestion"
  />

  <!-- Modal: Cargar Archivo Multimedia -->
  <v-dialog v-model="mediaDialogOpen" max-width="500px" transition="dialog-bottom-transition"
    aria-label="Cargar Archivo Multimedia">
    <v-card class="modal-card">
      <v-card-title class="modal-header pa-4">
        <span class="header-title">Cargar Archivo Multimedia</span>
        <v-spacer></v-spacer>
        <v-btn icon variant="text" color="secondary" @click="closeMediaDialog" aria-label="Cerrar modal"
          class="close-btn">
          <v-icon>ri-close-line</v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text v-if="selectedMediaQuestion" class="modal-body pa-4 pt-2">
        <p class="subheader mb-3 mt-2">Pregunta: {{ selectedMediaQuestion.text }}</p>
        <!-- Área de arrastrar y soltar -->
        <div v-if="!mediaPreview && !selectedMediaQuestion.media_url"
          class="border border-dashed rounded pa-6 d-flex flex-column align-center justify-center position-relative upload-area"
          style="cursor: pointer; min-height: 180px;" @click="() => { if ($refs.mediaInput) $refs.mediaInput.click() }"
          @dragover.prevent="isDragging = true" @dragleave.prevent="isDragging = false" @drop.prevent="handleMediaDrop"
          :class="{ 'border-primary': isDragging }">
          <input ref="mediaInput" type="file" accept=".gif,.mp4,.webm" class="d-none" @change="handleFileChange" />
          <v-icon icon="ri-folder-video-line" size="x-large" color="grey" class="mb-2" />
          <div class="text-body-2 text-medium-emphasis">
            Haga clic o arrastre y suelte un archivo de video
          </div>
          <div class="text-caption text-grey mt-2">
            Formatos permitidos: GIF, MP4, WEBM
          </div>
        </div>
        <!-- Vista previa del archivo actual -->
        <div v-else-if="selectedMediaQuestion.media_url && !mediaPreview" class="mb-4 text-center">
          <div class="d-flex flex-column border rounded pa-3">
            <p class="caption mb-2 font-weight-medium">Archivo actual:</p>
            <div class="d-flex justify-center">
              <img :src="getFullVideoUrl(selectedMediaQuestion.media_url)" alt="Vista previa actual"
                class="rounded media-preview" style="max-height: 150px; max-width: 100%;" />
            </div>
            <div class="d-flex justify-end mt-3">
              <v-btn color="error" variant="text" size="small" @click="removeMedia" class="me-2">
                <v-icon size="small" class="me-1">ri-delete-bin-line</v-icon>
                Eliminar
              </v-btn>
              <v-btn color="primary" variant="text" size="small"
                @click="() => { if ($refs.mediaInput) $refs.mediaInput.click() }">
                <v-icon size="small" class="me-1">ri-upload-2-line</v-icon>
                Cambiar
              </v-btn>
            </div>
          </div>
        </div>
        <!-- Vista previa del archivo seleccionado -->
        <div v-else-if="mediaPreview" class="mb-4">
          <div class="d-flex flex-column border rounded pa-3">
            <p class="caption mb-2 font-weight-medium">Vista previa:</p>
            <div class="d-flex justify-center">
              <img :src="mediaPreview" alt="Vista previa del archivo" class="rounded media-preview"
                style="max-height: 150px; max-width: 100%;" />
            </div>
            <div class="d-flex align-center justify-space-between mt-3">
              <div class="text-start" v-if="mediaFile">
                <div class="text-body-2 font-weight-medium text-truncate" style="max-width: 200px;">
                  {{ mediaFile.name }}
                </div>
                <div class="text-caption text-grey">
                  {{ formatFileSize(mediaFile.size) }}
                </div>
              </div>
              <div class="d-flex">
                <v-btn color="error" variant="text" size="small" @click="cancelMediaUpload" class="me-2">
                  <v-icon size="small" class="me-1">ri-close-line</v-icon>
                  Cancelar
                </v-btn>
                <v-btn color="primary" size="small" @click="uploadMedia">
                  <v-icon size="small" class="me-1">ri-check-line</v-icon>
                  Guardar
                </v-btn>
              </div>
            </div>
          </div>
        </div>
        <v-alert v-if="mediaError" type="error" variant="tonal" density="compact" class="mt-3">
          {{ mediaError }}
        </v-alert>
      </v-card-text>

      <v-card-actions v-if="!mediaPreview && !selectedMediaQuestion?.media_url" class="modal-footer pa-4">
        <v-btn color="primary" variant="text" @click="closeMediaDialog">
          Cerrar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- Modal: Crear Nuevo Cuestionario -->
  <AddQuestionnaire v-model="createQuestionnaireDialog" :course="selectedCourseForQuestionnaire"
    @questionnaireCreated="handleQuestionnaireCreated" />

  <!-- Modal: Confirmación de Eliminación (Importado) -->
  <DeleteQuestion
    v-model="deleteConfirmationDialogOpen"
    :question="questionToDelete"
    @deleted="onQuestionDeleted"
    @confirm="confirmDelete"
    @cancel="closeDeleteConfirmation"
  />

  <!-- Diálogo de detalles del cuestionario -->
  <VDialog v-model="isQuestionnaireDetailsVisible" max-width="500">
    <VCard>
      <VCardTitle class="d-flex justify-space-between align-center pa-4">
        <span class="text-h6">Editar Cuestionario</span>
        <VBtn icon variant="text" @click="closeQuestionnaireDetails">
          <VIcon>ri-close-line</VIcon>
        </VBtn>
      </VCardTitle>
      
      <VDivider />
      
      <VCardText class="pa-4" v-if="selectedQuestionnaireDetails">
        <VForm ref="questionnaireForm" @submit.prevent="saveQuestionnaireChanges">
          <div class="mb-4">
            <p class="text-caption text-medium-emphasis mb-1">NOMBRE</p>
            <VTextField
              v-model="editedQuestionnaire.name"
              variant="outlined"
              density="compact"
              :rules="[v => !!v || 'El nombre es requerido']"
              hide-details="auto"
            />
          </div>
          
          <div>
            <p class="text-caption text-medium-emphasis mb-1">DESCRIPCIÓN</p>
            <VTextarea
              v-model="editedQuestionnaire.description"
              variant="outlined"
              rows="3"
              hide-details="auto"
            />
          </div>

          <!-- Alerta de error -->
          <VAlert
            v-if="updateError"
            type="error"
            variant="tonal"
            density="compact"
            class="mt-4"
            closable
            @click:close="updateError = ''"
          >
            {{ updateError }}
          </VAlert>
        </VForm>
      </VCardText>
      
      <VDivider />
      
      <VCardActions class="pa-4">
        <VSpacer />
        <VBtn
          color="error"
          variant="text"
          @click="closeQuestionnaireDetails"
          :disabled="isUpdating"
        >
          Cancelar
        </VBtn>
        <VBtn
          color="primary"
          @click="saveQuestionnaireChanges"
          :loading="isUpdating"
          :disabled="!editedQuestionnaire.name"
        >
          Guardar
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { defineProps } from 'vue'
import AddQuestion from '@/components/dialogs/settings/siau/parametros/CourseComponents/AddQuestion.vue'
import AddQuestionnaire from '@/components/dialogs/settings/siau/parametros/CourseComponents/AddQuestionnaire.vue'
import AddAnswer from '@/components/dialogs/settings/siau/parametros/CourseComponents/AddAnswer.vue'
import DeleteQuestion from '@/components/dialogs/settings/siau/parametros/CourseComponents/DeleteQuestion.vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  }
})

// Emits
const emit = defineEmits(['update:modelValue'])

// Control de visibilidad del diálogo principal
const dialogModel = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value)
})

// Variables para la tabla y carga de datos
const questions = ref([])
const isLoading = ref(false)


// Datos simulados (reemplazar con datos reales del API)
const tempCourseQuestionnaires = ref({})  // Cuestionarios por curso
const tempQuestionnaireQuestions = ref({})  // Preguntas por cuestionario
const tempQuestionAnswers = ref({})         // Respuestas por pregunta
const addQuestionDialogOpen = ref(false)

// Variables para gestionar la creación del cuestionario
const selectedCourseForQuestionnaire = ref(null)
const createQuestionnaireDialog = ref(false)
const openCreateQuestionnaireDialog = (course) => {
  selectedCourseForQuestionnaire.value = course
  createQuestionnaireDialog.value = true
}

const openAddQuestionModal = (course, questionnaire) => {
  selectedCourse.value = course
  selectedQuestionnaire.value = questionnaire
  // Inicializar el objeto pregunta con valores por defecto
  selectedQuestion.value = {
    text: '',
    isMultipleChoice: false,
    course_id: course.id,
    questionnaire_id: questionnaire.id
  }
  addQuestionDialogOpen.value = true  // Abre el modal para crear la pregunta
}

const handleQuestionnaireCreated = async (newData) => {
  console.log('Nuevo cuestionario creado:', newData)

  try {
    isLoading.value = true
    // No es necesario hacer otra petición POST aquí, ya que el componente hijo ya la hizo
    // Solo necesitamos actualizar los datos
    await fetchQuestionnaires()
    await fetchQuestions()
  } catch (error) {
    console.error('Error al actualizar los cuestionarios:', error)
  } finally {
    isLoading.value = false
  }
}

// Variables para el diálogo de gestión de respuestas
const answersDialogOpen = ref(false)
const selectedQuestion = ref(null)
const newAnswerText = ref('')
const newAnswerIsCorrect = ref(false)
const openAnswersModal = (question) => {
  selectedQuestion.value = question
  answersDialogOpen.value = true
  newAnswerText.value = ''
  newAnswerIsCorrect.value = false
}
const closeAnswersModal = () => {
  answersDialogOpen.value = false
  selectedQuestion.value = null
}
const handleAddAnswer = async (newAnswer) => {
  if (!selectedQuestion.value) return

  if (newAnswer.questionUpdated) {
    try {
      isLoading.value = true
      const formData = new FormData()
      formData.append('course_id', selectedQuestion.value.course_id)
      formData.append('questionnaire_id', selectedQuestion.value.questionnaire_id)
      formData.append('newAnswerText', newAnswer.question.newAnswerText)
      formData.append('is_multiple_choice', newAnswer.question.isMultipleChoice)

      const resp = await $api('h1I2j3-K4l5M6-N7o8P9-Q0r1S2-T3u4V5/siau/create/question', {
        method: 'POST',
        body: formData
      })

      if (resp.message == 403) {
        console.warn('Error al crear la pregunta:', resp.message_text)
        return
      } else if (resp.status === 200 || resp.code === 200) {
        if (resp.question && resp.question.id) {
          selectedQuestion.value.id = resp.question.id
        }
        await fetchQuestions()
      }
    } catch (error) {
      console.error('Error al crear la pregunta:', error)
      return
    } finally {
      isLoading.value = false
    }
    return
  }

  if (!selectedQuestion.value.id) {
    try {
      isLoading.value = true
      const formData = new FormData()
      formData.append('course_id', selectedQuestion.value.course_id)
      formData.append('questionnaire_id', selectedQuestion.value.questionnaire_id)
      formData.append('text', selectedQuestion.value.text.trim())
      formData.append('is_multiple_choice', selectedQuestion.value.isMultipleChoice ? true : false)

      const resp = await $api('h1I2j3-K4l5M6-N7o8P9-Q0r1S2-T3u4V5/siau/create/question', {
        method: 'POST',
        body: formData
      })

      if (resp.message == 403) {
        console.warn('Error al crear la pregunta:', resp.message_text)
        return
      } else if (resp.status === 200 || resp.code === 200) {
        if (resp.question && resp.question.id) {
          selectedQuestion.value.id = resp.question.id
        }
        await fetchQuestions()
      }
    } catch (error) {
      console.error('Error al crear la pregunta:', error)
      return
    } finally {
      isLoading.value = false
    }
  }

  if (!tempQuestionAnswers.value[selectedQuestion.value.id]) {
    tempQuestionAnswers.value[selectedQuestion.value.id] = []
  }
  const newId = Math.max(0, ...Object.values(tempQuestionAnswers.value).flat().map(a => a.id || 0)) + 1
  tempQuestionAnswers.value[selectedQuestion.value.id].push({
    id: newId,
    ...newAnswer
  })
}
const handleRemoveAnswer = (index) => {
  if (selectedQuestion.value && tempQuestionAnswers.value[selectedQuestion.value.id]) {
    tempQuestionAnswers.value[selectedQuestion.value.id].splice(index, 1)
  }
}

// Añadir estas funciones para manejar el localStorage
const saveQuestionsToLocalStorage = (questionnaireId, questions) => {
  try {
    // Guardar las preguntas en localStorage con una clave única por cuestionario
    localStorage.setItem(`temp_questions_${questionnaireId}`, JSON.stringify(questions));
    console.log('Preguntas guardadas en localStorage para el cuestionario:', questionnaireId);
  } catch (error) {
    console.error('Error al guardar preguntas en localStorage:', error);
  }
}

    const checkIfMultipleChoice = (question) => {
  // Verificar todas las posibles propiedades que indican opción múltiple
  return Boolean(question.isMultipleChoice) || 
         Boolean(question.is_multiple_choice) || 
         Boolean(question.multiple_answer) ||
         Boolean(question.multipleAnswers) ||  // Añadimos esta propiedad
         Boolean(question.multipleAnswers);  // Añadimos esta propiedad
}

const getQuestionsFromLocalStorage = (questionnaireId) => {
  try {
    // Obtener las preguntas del localStorage
    const storedQuestions = localStorage.getItem(`temp_questions_${questionnaireId}`);
    if (storedQuestions) {
      const parsedQuestions = JSON.parse(storedQuestions);
      
      // Asegurarse de que cada pregunta tenga la propiedad isMultipleChoice
      return parsedQuestions.map(question => {
        // Si la pregunta ya tiene la propiedad isMultipleChoice, la mantenemos
        if (question.hasOwnProperty('isMultipleChoice')) {
          return question;
        }
        
        // Si no tiene la propiedad, la añadimos basándonos en multipleAnswers del formulario
        // Por defecto, asumimos false si no hay información
        return {
          ...question,
          isMultipleChoice: question.multiple_answer || false
        };
      });
    }
  } catch (error) {
    console.error('Error al obtener preguntas desde localStorage:', error);
  }
  return null;
}

const clearQuestionsFromLocalStorage = () => {
  try {
    // Eliminar todas las claves que comienzan con 'temp_questions_'
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('temp_questions_')) {
        localStorage.removeItem(key);
      }
    });
    console.log('Preguntas temporales eliminadas del localStorage');
  } catch (error) {
    console.error('Error al limpiar preguntas del localStorage:', error);
  }
}

const handleSavedQuestion = async (newQuestion) => {
  console.log('Nueva pregunta guardada:', newQuestion)
  
  try {
    isLoading.value = true
    
    // Limpiar las variables que contienen las preguntas
    questions.value = []
    tempQuestionnaireQuestions.value = {}
    
    // Volver a lanzar la petición para obtener las preguntas actualizadas
    await fetchQuestions()
    await fetchAllQuestions()
    
    // Cerrar el diálogo de añadir pregunta
    addQuestionDialogOpen.value = false
    
    // Si la pregunta es de opción múltiple, abrir automáticamente el diálogo de respuestas
    if (newQuestion.multipleAnswers) {
      nextTick(() => {
        // Buscar la pregunta recién creada en la lista actualizada
        let createdQuestion = null
        
        // Buscar en todas las preguntas de todos los cuestionarios
        for (const questionnaireId in tempQuestionnaireQuestions.value) {
          const questionsArray = tempQuestionnaireQuestions.value[questionnaireId]
          for (const q of questionsArray) {
            if ((q.text && q.text === newQuestion.text) || 
                (q.question && q.question === newQuestion.text)) {
              createdQuestion = q
              break
            }
          }
          if (createdQuestion) break
        }
        
        if (createdQuestion) {
          selectedQuestion.value = {
            ...createdQuestion,
            id: createdQuestion.id || createdQuestion.question_id,
            text: createdQuestion.text || createdQuestion.question,
            isMultipleChoice: true,
            questionnaire_id: newQuestion.questionnaire_id
          }
          openAnswersModal(selectedQuestion.value)
        }
      })
    }
  } catch (error) {
    console.error('Error al procesar la pregunta guardada:', error)
  } finally {
    isLoading.value = false
  }
}

// Modificar la función closeDialog para limpiar el localStorage
const closeDialog = () => {
  // Limpiar el localStorage al cerrar el diálogo principal
  clearQuestionsFromLocalStorage();
  dialogModel.value = false;
}

const getQuestionAnswers = (questionId) => {
  return tempQuestionAnswers.value[questionId] || []
}

// Variables para el diálogo de carga de archivos
const mediaDialogOpen = ref(false)
const selectedMediaQuestion = ref(null)
const mediaFile = ref(null)
const mediaPreview = ref(null)
const mediaError = ref(null)
const isDragging = ref(false)
const openMediaDialog = (question) => {
  selectedMediaQuestion.value = question
  mediaDialogOpen.value = true
  mediaFile.value = null
  mediaPreview.value = null
  mediaError.value = null
}
const closeMediaDialog = () => {
  mediaDialogOpen.value = false
  selectedMediaQuestion.value = null
  mediaFile.value = null
  mediaPreview.value = null
  mediaError.value = null
}
const handleFileChange = (event) => {
  const file = event.target.files[0];
  if (!file) return;

  if (!validateFileType(file)) {
    mediaError.value = 'Tipo de archivo no permitido. Use GIF, MP4 o WEBM.';
    return;
  }

  mediaFile.value = file;
  mediaError.value = '';

  // Crear una URL para la vista previa
  const reader = new FileReader();
  reader.onload = (e) => {
    mediaPreview.value = e.target.result;
  };
  reader.readAsDataURL(file);
}
const uploadMedia = async () => {
  try {
    if (!mediaFile.value) {
      mediaError.value = 'Por favor seleccione un archivo';
      return;
    }

    const formData = new FormData();
    formData.append('file', mediaFile.value);
    formData.append('question_id', selectedMediaQuestion.value.id);
    const questionnaireId = selectedMediaQuestion.value.questionnaire_id;
    if (questionnaireId) {
      formData.append('questionnaire_id', questionnaireId);
    }

    const response = await $api('/h1I2j3-K4l5M6-N7o8P9-Q0r1S2-T3u4V5/siau/add/visualHelp', {
      method: 'POST',
      body: formData,
      headers: {},
      onResponseError({ response }) {
        console.error('Error al subir el archivo multimedia:', response);
        mediaError.value = 'Error al subir el archivo. Por favor intente nuevamente.';
      }
    });

    // Si la respuesta tiene 'message' y 'path', consideramos éxito
    if (response && response.message && response.path) {
      closeMediaDialog();
      await fetchQuestions();
      await fetchAllQuestions();
      showSuccess('Archivo multimedia subido exitosamente');
    } else {
      mediaError.value = 'No se pudo subir el archivo. Intente nuevamente.';
    }
  } catch (error) {
    console.error('Error en la subida del archivo:', error);
    mediaError.value = 'Error al subir el archivo. Por favor intente nuevamente.';
  }
}
const removeMedia = () => {
  if (selectedMediaQuestion.value) {
    selectedMediaQuestion.value.media_url = ''
    closeMediaDialog()
  }
}
const handleMediaDrop = (event) => {
  isDragging.value = false;
  const file = event.dataTransfer.files[0];
  if (!file) return;

  if (!validateFileType(file)) {
    mediaError.value = 'Tipo de archivo no permitido. Use GIF, MP4 o WEBM.';
    return;
  }

  mediaFile.value = file;
  mediaError.value = '';

  // Crear una URL para la vista previa
  const reader = new FileReader();
  reader.onload = (e) => {
    mediaPreview.value = e.target.result;
  };
  reader.readAsDataURL(file);
}
const cancelMediaUpload = () => {
  mediaFile.value = null
  mediaPreview.value = null
  mediaError.value = null
}
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Variables para el diálogo de confirmación de eliminación
const deleteConfirmationDialogOpen = ref(false)
const questionToDelete = ref(null)
const openDeleteConfirmation = (question) => {
  questionToDelete.value = question
  deleteConfirmationDialogOpen.value = true
}
const closeDeleteConfirmation = () => {
  deleteConfirmationDialogOpen.value = false
  questionToDelete.value = null
}
const confirmDelete = () => {
  console.log('Eliminando pregunta:', questionToDelete.value)
  closeDeleteConfirmation()
}

// Variables para el diálogo de añadir pregunta
const selectedCourse = ref(null)
const selectedQuestionnaire = ref(null)
const newQuestion = ref({
  text: '',
  isMultipleChoice: false
})
const openAddQuestionDialog = (course, questionnaire) => {
  selectedCourse.value = course
  selectedQuestionnaire.value = questionnaire
  selectedQuestion.value = {
    text: '',
    isMultipleChoice: false,
    course_id: course.id,
    questionnaire_id: questionnaire.id
  }
  answersDialogOpen.value = true
}

// Headers para la tabla de cursos
const questionHeaders = [
  { title: '', key: 'data-table-expand' },
  { title: 'NOMBRE', key: 'name' },
  { title: 'TIEMPO (MIN)', key: 'stopwatch' },
  { title: 'ESTADO', key: 'is_active' }
]

// Función para cargar datos del API (cursos, cuestionarios, preguntas, respuestas)
const fetchQuestions = async () => {
  isLoading.value = true
  try {
    const response = await $api('/d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/table/courses')
    if (response && response.courses && Array.isArray(response.courses)) {
      questions.value = response.courses
      if (response.questionnaires && typeof response.questionnaires === 'object') {
        tempCourseQuestionnaires.value = response.questionnaires
      }
      if (response.questions && typeof response.questions === 'object') {
        tempQuestionnaireQuestions.value = response.questions
      }
      if (response.answers && typeof response.answers === 'object') {
        tempQuestionAnswers.value = response.answers
      }
    } else {
      questions.value = []
      console.warn('No se encontraron cursos en la respuesta')
    }
  } catch (error) {
    console.error('Error al cargar los cursos:', error)
    questions.value = []
  } finally {
    isLoading.value = false
  }
}

// Función para cargar cuestionarios directamente desde el API
const fetchQuestionnaires = async () => {
  try {
    const response = await $api('h1I2j3-K4l5M6-N7o8P9-Q0r1S2-T3u4V5/siau/table/questionnaire')
    if (response) {
      const questionnairesByCourse = {}
      if (Array.isArray(response)) {
        response.forEach(item => {
          const modelKey = Object.keys(item)[0]
          if (modelKey && item[modelKey]) {
            const questionnaire = item[modelKey]
            const courseId = questionnaire.training_course_id || questionnaire.course_id
            if (courseId) {
              if (!questionnairesByCourse[courseId]) {
                questionnairesByCourse[courseId] = []
              }
              questionnairesByCourse[courseId].push(questionnaire)
            }
          }
        })
      } else if (response.questionnaires) {
        response.questionnaires.forEach(questionnaire => {
          const courseId = questionnaire.training_course_id || questionnaire.course_id
          if (courseId) {
            if (!questionnairesByCourse[courseId]) {
              questionnairesByCourse[courseId] = []
            }
            questionnairesByCourse[courseId].push(questionnaire)
          }
        })
      }
      console.log('Cuestionarios procesados:', questionnairesByCourse)
      tempCourseQuestionnaires.value = questionnairesByCourse
      if (response.questions && typeof response.questions === 'object') {
        tempQuestionnaireQuestions.value = response.questions
      }
      if (response.answers && typeof response.answers === 'object') {
        tempQuestionAnswers.value = response.answers
      }
      console.log('Cuestionarios cargados correctamente')
    } else {
      console.warn('No se encontraron cuestionarios en la respuesta')
    }
  } catch (error) {
    console.error('Error al cargar los cuestionarios:', error)
  }
}

// Función para cargar todas las preguntas de todos los cuestionarios
const fetchAllQuestions = async () => {
  try {
    const response = await $api('h1I2j3-K4l5M6-N7o8P9-Q0r1S2-T3u4V5/siau/table/questions')
    if (response) {
      const questionsByQuestionnaire = {}
      if (Array.isArray(response)) {
        response.forEach(item => {
          const modelKey = Object.keys(item)[0]
          if (modelKey && item[modelKey]) {
            const question = item[modelKey]
            const questionnaireId = question.course_exams_id
            if (questionnaireId) {
              if (!questionsByQuestionnaire[questionnaireId]) {
                questionsByQuestionnaire[questionnaireId] = []
              }
              questionsByQuestionnaire[questionnaireId].push({
                id: question.id,
                text: question.question,
                media_url: question.video_ayuda,
                isMultipleChoice: question.multiple_answer,
                questionnaire_id: questionnaireId,
                is_active: question.is_active
              })
            }
          }
        })
      } else if (response.questions) {
        response.questions.forEach(question => {
          const questionnaireId = question.course_exams_id
          if (questionnaireId) {
            if (!questionsByQuestionnaire[questionnaireId]) {
              questionsByQuestionnaire[questionnaireId] = []
            }
            questionsByQuestionnaire[questionnaireId].push({
              id: question.id,
              text: question.question,
              media_url: question.video_ayuda,
              isMultipleChoice: question.multiple_answer,
              questionnaire_id: questionnaireId,
              is_active: question.is_active
            })
          }
        })
      }
      
      console.log('Preguntas procesadas:', questionsByQuestionnaire)
      tempQuestionnaireQuestions.value = questionsByQuestionnaire
      if (response.answers && typeof response.answers === 'object') {
        tempQuestionAnswers.value = response.answers
      }
      console.log('Preguntas cargadas correctamente')
    } else {
      console.warn('No se encontraron preguntas en la respuesta')
    }
  } catch (error) {
    console.error('Error al cargar las preguntas:', error)
  }
}

onMounted(() => {
  fetchQuestions()
  fetchQuestionnaires()
  fetchAllQuestions()

  window.addEventListener('beforeunload', clearQuestionsFromLocalStorage);
  
  // Limpiar localStorage al montar el componente (por si quedaron datos de una sesión anterior)
  clearQuestionsFromLocalStorage();
})

// Función para determinar el estado (activo/inactivo)
const resolveActiveStatus = (isActive) => {
  return isActive
    ? { color: 'success', text: 'Activo' }
    : { color: 'error', text: 'Inactivo' }
}

// Helper para generar texto del avatar
const avatarText = (value) => {
  if (!value) return ''
  return value.split(' ').map(word => word.charAt(0).toUpperCase()).join('')
}

// Función para otener la URL completa del video o GIF
const getFullVideoUrl = (videoPath) => {
  if (!videoPath) return null
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:2500/api'
  const storageUrl = baseUrl.replace(/\/api$/, '') + '/storage/'
  return videoPath.startsWith('http') ? videoPath : storageUrl + videoPath
}

// Función para obtener cuestionarios de un curso
const getCourseQuestionnaires = (courseId) => {
  if (!tempCourseQuestionnaires.value[courseId]) return []
  
  // Ordenar los cuestionarios para que el activo aparezca primero
  return [...tempCourseQuestionnaires.value[courseId]].sort((a, b) => {
    // Si a está activo y b no, a va primero
    if (a.is_active && !b.is_active) return -1
    // Si b está activo y a no, b va primero
    if (!a.is_active && b.is_active) return 1
    // Si ambos tienen el mismo estado, mantener el orden original
    return 0
  })
}

// Modificar la función getQuestionnaireQuestions para incluir las preguntas del localStorage
const getQuestionnaireQuestions = (questionnaireId) => {
  // Obtener las preguntas del estado actual
  const stateQuestions = tempQuestionnaireQuestions.value[questionnaireId] || [];
  
  // Obtener las preguntas temporales del localStorage
  const localQuestions = getQuestionsFromLocalStorage(questionnaireId) || [];
  
  // Combinar ambas fuentes, evitando duplicados por ID
  const allQuestions = [...stateQuestions];
  
  // Añadir preguntas del localStorage que no estén ya en el estado
  localQuestions.forEach(localQuestion => {
    const exists = allQuestions.some(q => q.id === localQuestion.id);
    if (!exists) {
      allQuestions.push(localQuestion);
    }
  });
  
  return allQuestions;
}

const activateQuestionnaire = async (questionnaire) => {
  try {
    isLoading.value = true
    
    // Obtener el ID del curso al que pertenece el cuestionario
    const courseId = questionnaire.training_course_id
    
    const formData = new FormData()
    formData.append('questionnaire_id', questionnaire.id)
    formData.append('course_id', courseId)

    console.log('Enviando solicitud para activar cuestionario:', {
      questionnaire_id: questionnaire.id,
      course_id: courseId
    })

    const resp = await $api('h1I2j3-K4l5M6-N7o8P9-Q0r1S2-T3u4V5/siau/activate/questionnaire', {
      method: 'POST',
      body: formData
    })

    // Mostrar la respuesta completa de la API
    console.log('Respuesta completa de la API:', resp)

    if (resp && (resp.status === 200 || resp.code === 200 || resp.message)) {
      // Actualizar directamente con los cuestionarios recibidos de la API
      if (resp.questionnaires && Array.isArray(resp.questionnaires)) {
        // Agrupar los cuestionarios por curso
        const courseQuestionnaires = {}
        
        resp.questionnaires.forEach(q => {
          if (!courseQuestionnaires[q.training_course_id]) {
            courseQuestionnaires[q.training_course_id] = []
          }
          courseQuestionnaires[q.training_course_id].push(q)
        })
        
        // Actualizar la variable de cuestionarios por curso
        tempCourseQuestionnaires.value = courseQuestionnaires
        
        // Mostrar mensaje de éxito
        console.log('Cuestionarios actualizados correctamente:', courseQuestionnaires)
      } else {
        // Si no hay cuestionarios en la respuesta, actualizar solo mediante fetchQuestionnaires
        await fetchQuestionnaires()
      }
      
      // Cerrar el panel de expansión del cuestionario actual
      // Esto se puede lograr forzando un refresco de la vista
      nextTick(() => {
        // Forzar el cierre del panel de expansión
        const panels = document.querySelectorAll('.v-expansion-panel--active')
        if (panels.length > 0) {
          // Simular un clic en el título del panel para cerrarlo
          const panelHeaders = document.querySelectorAll('.v-expansion-panel-title')
          panelHeaders.forEach(header => {
            if (header.closest('.v-expansion-panel--active')) {
              header.click()
            }
          })
        }
      })
    } else {
      // Manejar respuesta de error
      console.warn('Error al activar el cuestionario:', resp ? resp.message_text || 'Error desconocido' : 'Respuesta vacía')
    }
  } catch (error) {
    console.error('Error al activar el cuestionario:', error)
  } finally {
    isLoading.value = false
  }
}

const saveChanges = () => {
  console.log('Saving changes...')
  closeDialog()
}
const editQuestion = (item) => {
  console.log('Editar cuestionario:', item)
}
const toggleQuestionStatus = (item) => {
  console.log('Cambiar estado del cuestionario:', item)
}

// Función auxiliar para mostrar mensajes de éxito
const showSuccess = (message) => {
  // Si estás usando un sistema de notificaciones, puedes usarlo aquí
  // Por ejemplo, si usas Vuetify Snackbar:
  if (typeof $snackbar !== 'undefined') {
    $snackbar.show({
      text: message,
      color: 'success',
      timeout: 3000
    });
  }
}

// Función para validar el tipo de archivo
const validateFileType = (file) => {
  const allowedTypes = ['image/gif', 'video/mp4', 'video/webm'];
  return allowedTypes.includes(file.type);
}

const onQuestionDeleted = async () => {
  deleteConfirmationDialogOpen.value = false;
  questionToDelete.value = null;
  await fetchQuestions();
  await fetchAllQuestions();
  showSuccess('Pregunta eliminada correctamente');
};

// Variables para el diálogo de detalles del cuestionario
const isQuestionnaireDetailsVisible = ref(false)
const selectedQuestionnaireDetails = ref(null)

// Variables para la edición del cuestionario
const isUpdating = ref(false)
const editedQuestionnaire = ref({
  name: '',
  description: ''
})
const updateError = ref('')
const questionnaireForm = ref(null)

// Función para mostrar los detalles del cuestionario
const showQuestionnaireDetails = (questionnaire) => {
  selectedQuestionnaireDetails.value = questionnaire
  editedQuestionnaire.value = {
    name: questionnaire.name,
    description: questionnaire.description || ''
  }
  updateError.value = ''
  isQuestionnaireDetailsVisible.value = true
}

// Función para cerrar el diálogo
const closeQuestionnaireDetails = () => {
  isQuestionnaireDetailsVisible.value = false
  selectedQuestionnaireDetails.value = null
  editedQuestionnaire.value = {
    name: '',
    description: ''
  }
  updateError.value = ''
}

// Función para guardar los cambios
const saveQuestionnaireChanges = async () => {
  if (!editedQuestionnaire.value.name) return

  try {
    isUpdating.value = true
    updateError.value = ''

    const formData = new FormData()
    formData.append('questionnaire_id', selectedQuestionnaireDetails.value.id)
    formData.append('name', editedQuestionnaire.value.name)
    formData.append('description', editedQuestionnaire.value.description || '')

    const response = await $api('h1I2j3-K4l5M6-N7o8P9-Q0r1S2-T3u4V5/siau/update/questionnaire', {
      method: 'POST',
      body: formData
    })

    console.log('Respuesta del servidor:', response)

    // Verificar si la respuesta indica éxito (más flexible)
    if (response && (
      response.status === 200 || 
      response.code === 200 || 
      response.message === 200 ||
      response.message === "success" ||
      response.success === true ||
      (typeof response === 'object' && !response.error)
    )) {
      // Actualizar los datos locales
      selectedQuestionnaireDetails.value = {
        ...selectedQuestionnaireDetails.value,
        name: editedQuestionnaire.value.name,
        description: editedQuestionnaire.value.description
      }

      // Recargar todos los datos
      await fetchQuestions()
      await fetchQuestionnaires()
      await fetchAllQuestions()
      
      // Cerrar el diálogo y mostrar mensaje de éxito
      closeQuestionnaireDetails()
      showSuccess('Cuestionario actualizado correctamente')
    } else {
      console.error('Respuesta inesperada del servidor:', response)
      updateError.value = response?.message_text || 'Error al actualizar el cuestionario'
    }
  } catch (error) {
    console.error('Error al actualizar el cuestionario:', error)
    updateError.value = 'Error al actualizar el cuestionario'
  } finally {
    isUpdating.value = false
  }
}

// Añadir estas nuevas funciones en la sección de script
const startQuestionEdit = (question) => {
  // Si hay otra pregunta en edición, cancelar su edición
  const questions = getQuestionnaireQuestions(question.questionnaire_id)
  questions.forEach(q => {
    if (q.isEditing && q.id !== question.id) {
      cancelQuestionEdit(q)
    }
  })
  
  // Iniciar edición de la pregunta actual
  question.isEditing = true
  question.editText = question.text
}

const cancelQuestionEdit = (question) => {
  question.isEditing = false
  question.editText = question.text
}

const saveQuestionEdit = async (question) => {
  if (!question.editText?.trim()) {
    return
  }

  try {
    const formData = new FormData()
    formData.append('question_id', question.id)
    formData.append('questionnaire_id', question.questionnaire_id)
    formData.append('text', question.editText.trim())

    const response = await $api('h1I2j3-K4l5M6-N7o8P9-Q0r1S2-T3u4V5/siau/update/question', {
      method: 'POST',
      body: formData
    })

    if (response && (
      response.status === 200 || 
      response.code === 200 || 
      response.message === 200 ||
      response.message === "success" ||
      response.success === true ||
      (typeof response === 'object' && !response.error)
    )) {
      // Actualizar el texto de la pregunta
      question.text = question.editText.trim()
      question.isEditing = false
      
      // Recargar los datos
      await fetchQuestions()
      await fetchAllQuestions()
      
      showSuccess('Pregunta actualizada correctamente')
    } else {
      console.error('Error al actualizar la pregunta:', response)
      question.editText = question.text // Revertir cambios
    }
  } catch (error) {
    console.error('Error al actualizar la pregunta:', error)
    question.editText = question.text // Revertir cambios
  } finally {
    question.isEditing = false
  }
}
</script>

<style lang="scss" scoped>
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

  &:hover {
    opacity: 1;
  }
}

.modal-body {
  font-size: 0.95rem;
}

.modal-footer {
  padding: 16px;
  border-top: 1px solid rgba(0, 0, 0, 0.12);
}

.data-table {
  border-radius: 8px;
  overflow: hidden;
}

.details-container {
  border-radius: 4px;
}

.subheader {
  font-size: 0.9rem;
  font-weight: 400;
}

.caption {
  font-size: 0.85rem;
  color: #757575;
}

.question-list {
  :deep(.v-list-item) {
    min-height: 32px !important;
    padding: 2px 0 !important;
    transition: background-color 0.2s ease;
  }

  :deep(.v-list-item__content) {
    padding: 2px 0 !important;
  }

  .question-hover {
    border-radius: 4px;

    &:hover {
      background-color: #f3f3f3c2;

      .action-icon {
        opacity: 1;
      }
    }
  }

  .action-icon {
    opacity: 0.7;
    transition: opacity 0.2s ease;
  }

  .action-row {
    min-width: 80px;
    justify-content: flex-end;
    margin-left: 16px;
  }
}

.integrated-action {
  opacity: 0.7;
  transition: opacity 0.2s ease, transform 0.2s ease;

  &:hover {
    opacity: 1;
    transform: scale(1.1);
  }
}

.answer-text {
  white-space: normal !important;
  overflow-wrap: break-word !important;
  word-break: break-word !important;
  line-height: 1.4 !important;
  padding: 4px 0 !important;
}

.media-preview {
  border: 1px solid rgba(0, 0, 0, 0.12);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border-radius: 4px;
  padding: 4px;
}

.confirmation-card {
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  overflow: hidden;

  .v-card-text {
    padding-top: 24px;
    padding-bottom: 16px;
  }

  .v-card-actions {
    padding: 16px 24px 24px;
    border-top: none;
  }
}

.upload-area {
  transition: all 0.3s ease;
  border-width: 2px !important;

  &:hover {
    border-color: rgb(var(--v-theme-primary)) !important;
    background-color: rgba(var(--v-theme-primary), 0.05);
  }

  &.border-primary {
    border-color: rgb(var(--v-theme-primary)) !important;
    background-color: rgba(var(--v-theme-primary), 0.05);
  }
}

.question-edit-field {
  :deep(.v-field__outline__start) {
    border-radius: 6px 0 0 6px;
  }
  
  :deep(.v-field__outline__end) {
    border-radius: 0 6px 6px 0;
  }
  
  :deep(.v-field__outline) {
    --v-field-border-width: 1.5px;
  }
  
  :deep(.v-field) {
    border-radius: 6px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  }
  
  :deep(.v-field__input) {
    min-height: 36px;
    padding-top: 4px;
    padding-bottom: 4px;
    font-size: 0.875rem;
  }
}

.action-row {
  margin-left: 16px;
  display: flex;
  align-items: center;
  gap: 4px;
}
</style>
