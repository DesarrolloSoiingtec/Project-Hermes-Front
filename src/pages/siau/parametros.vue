<template>
  <div>
    <VCard class="bg-transparent">
      <VCardTitle class="text-center text-h4 font-weight-bold pt-6 pb-2">CAPACITACIÓN PEDAGÓGICA</VCardTitle>
      <VCardSubtitle class="text-center text-subtitle-1 text-medium-emphasis mb-8">Parametros</VCardSubtitle>

      <VCardText>
        <VRow>
          <!-- Primera fila de opciones -->
          <VCol cols="12" md="4" v-for="(option, index) in options" :key="index">
            <VCard
              variant="outlined"
              class="option-card rounded-lg"
              @click="handleOptionClick(option)"
            >
              <VCardItem>
                <template v-slot:prepend>
                  <VAvatar
                    size="56"
                    :color="option.color + '-lighten-5'"
                    class="me-4"
                  >
                    <VIcon
                      :icon="option.icon"
                      size="28"
                      :color="option.color"
                    ></VIcon>
                  </VAvatar>
                </template>
                <VCardTitle>{{ option.title }}</VCardTitle>
                <VCardSubtitle class="text-body-2 mt-1">
                  {{ option.description }}
                </VCardSubtitle>
              </VCardItem>
            </VCard>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Modal de "Próximamente" -->
    <VDialog v-model="isModalVisible" max-width="400">
      <VCard>
        <VCardTitle class="text-h5 pa-4">
          {{ selectedOption }}
        </VCardTitle>
        <VCardText class="text-center pa-6">
          <VIcon icon="ri-time-line" size="64" color="primary" class="mb-4"></VIcon>
          <div class="text-h5 font-weight-medium mb-2">Próximamente</div>
          <div class="text-body-1 text-medium-emphasis">
            Esta funcionalidad estará disponible en futuras actualizaciones.
          </div>
        </VCardText>
        <VCardActions>
          <VSpacer></VSpacer>
          <VBtn color="primary" variant="text" @click="isModalVisible = false">
            Cerrar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Modal de Curso Pedagógico -->
    <AddCourseDialog v-model="isAddCourseDialogVisible" />
    
    <!-- Modal de Motivos de Inasistencia -->
    <AddReasonDialog v-model="isAddReasonDialogVisible" />

    <!-- Modal de Archivos del Curso -->
    <AddCourseFileDialog 
      v-if="isAddCourseFileDialogVisible" 
      v-model="isAddCourseFileDialogVisible" 
      @update:model-value="isAddCourseFileDialogVisible = $event"
    />

    <!-- Modal de Cuestionario -->
    <AddQuestionsDialog v-model="isAddQuestionsDialogVisible" />
    </div>
    </template>
    
    <script setup>
    // Definir el permiso necesario para visualizar la página
    definePage({
      meta: {
        permission: 'view_siau_parameter'
      }
    });
    
    import { ref } from 'vue';
    import AddCourseDialog from '@/components/dialogs/settings/siau/parametros/AddCourseDialog.vue';
    import AddReasonDialog from '@/components/dialogs/settings/siau/parametros/AddReasonDialog.vue';
    // Ensure this import is correct
    import AddCourseFileDialog from '@/components/dialogs/settings/siau/parametros/AddCourseFileDialog.vue';
    import AddQuestionsDialog from '@/components/dialogs/settings/siau/parametros/AddQuestionsDialog.vue';
    
    
    const isModalVisible = ref(false);
    const isAddCourseDialogVisible = ref(false);
    const isAddReasonDialogVisible = ref(false);
    const isAddCourseFileDialogVisible = ref(false);
    const isAddQuestionsDialogVisible = ref(false);
    const selectedOption = ref('');
    
    const showComingSoonModal = (optionTitle) => {
      selectedOption.value = optionTitle;
      isModalVisible.value = true;
    };
    
    const showAddCourseDialog = () => {
      isAddCourseDialogVisible.value = true;
    };
    
    const showAddReasonDialog = () => {
      isAddReasonDialogVisible.value = true;
    };
    
    const showAddCourseFileDialog = () => {
      console.log('Opening course file dialog'); // Add this for debugging
      isAddCourseFileDialogVisible.value = true;
    };
    
    const showAddQuestionsDialog = () => {
      isAddQuestionsDialogVisible.value = true;
    };
    
    
    const handleOptionClick = (option) => {
      if (option.title === 'Curso Pedagógico') {
        showAddCourseDialog();
      } else if (option.title === 'Motivos de Inasistencia') {
        showAddReasonDialog();
      } else if (option.title === 'Archivos del Curso') {
        showAddCourseFileDialog();
      } else if (option.title === 'Cuestionario') {
        showAddQuestionsDialog();
      } else {
        showComingSoonModal(option.title);
      }
    };
    
    const options = [
      {
        title: 'Curso Pedagógico',
        description: 'Gestión de cursos formativos',
        icon: 'ri-graduation-cap-line',
        color: 'primary',
        route: 'curso-pedagogico'
      },
      {
        title: 'Archivos del Curso',
        description: 'Materiales y documentos',
        icon: 'ri-file-list-3-line',
        color: 'info',
        route: 'archivos-curso'
      },
      {
        title: 'Motivos de Inasistencia',
        description: 'Registro de justificaciones',
        icon: 'ri-emotion-unhappy-line',
        color: 'error',
        route: 'motivos-inasistencia'
      },
      {
        title: 'Cuestionario',
        description: 'Evaluaciones y formularios',
        icon: 'ri-questionnaire-line',
        color: 'warning',
        route: 'cuestionario'
      },
      {
        title: 'Sin contenido',
        description: 'Sección sin funcionalidad',
        icon: 'ri-folder-lock-line',
        color: 'secondary',
        route: 'sin-contenido'
      },
      {
        title: 'Sin contenido',
        description: 'Sección sin funcionalidad',
        icon: 'ri-folder-lock-line',
        color: 'secondary',
        route: 'sin-contenido-2'
      }
    ];
    </script>
    
    <style scoped>
    .option-card {
      cursor: pointer;
      transition: all 0.2s ease;
      border: 1px solid rgba(0, 0, 0, 0.08);
    }
    
    .option-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    }
    </style>