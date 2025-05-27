<template>
    <v-dialog
      v-model="internalDialog"
      max-width="400px"
      transition="dialog-bottom-transition"
      aria-label="Confirmación de Eliminación"
    >
      <v-card class="modal-card confirmation-card">
        <v-card-text class="text-center pt-6 pb-4">
          <v-icon color="primary" size="64" class="mb-4">ri-question-line</v-icon>
          <h3 class="text-h5 font-weight-medium mb-3">Confirmación</h3>
          <p class="text-body-1">
            ¿Está seguro? Se eliminará la pregunta:
            <strong>{{ question?.text }}</strong>
          </p>
        </v-card-text>
        <v-card-actions class="pa-4 pt-0 d-flex justify-center gap-4">
          <v-btn color="error" variant="text" @click="onCancel">
            Cancelar
          </v-btn>
          <v-btn color="primary" @click="deleteQuestion">
            Continuar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </template>
  
  <script setup>
  import { computed } from 'vue'
  
  const props = defineProps({
    modelValue: {
      type: Boolean,
      required: true
    },
    question: {
      type: Object,
      default: null
    }
  })
  
  const emit = defineEmits(['update:modelValue', 'confirm', 'cancel', 'deleted'])
  
  const internalDialog = computed({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value)
  })
  
  const onConfirm = () => {
    deleteQuestion()
    internalDialog.value = false
  }
  
  const onCancel = () => {
    emit('cancel')
    internalDialog.value = false
  }
  
  const deleteQuestion = async () => {
    try {
      // Asegúrate de tener la pregunta seleccionada y su cuestionario
      if (!props.question || !props.question.id || !props.question.questionnaire_id) {
        // Puedes mostrar un error si lo deseas
        return;
      }

      const formData = new FormData();
      formData.append('question_id', props.question.id);
      formData.append('questionnaire_id', props.question.questionnaire_id);

      const response = await $api('h1I2j3-K4l5M6-N7o8P9-Q0r1S2-T3u4V5/siau/delete/question', {
        method: 'POST',
        body: formData,
        headers: {},
        onResponseError({ response }) {
          // Maneja el error si lo deseas
          console.error('Error al eliminar la pregunta:', response);
        }
      });

      // Puedes emitir un evento o cerrar el modal aquí si la eliminación fue exitosa
      if (response && response.message) {
        // Por ejemplo, emitir un evento para que el padre recargue la tabla
        emit('deleted');
      }
    } catch (error) {
      console.error('Error en la petición de eliminación:', error);
    }
  };

  const onQuestionDeleted = async () => {
    deleteConfirmationDialogOpen.value = false;
    questionToDelete.value = null;
    await fetchQuestions();
    await fetchAllQuestions();
    showSuccess('Pregunta eliminada correctamente');
  };
  </script>
  
  <style scoped lang="scss">
  .modal-card {
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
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
  </style>
  