<template>
  <VDialog
    :model-value="isDialogVisible"
    @update:model-value="dialogVisibleUpdate"
    max-width="900px"
    persistent
  >
    <VCard class="edit-dialog">
      <VCardTitle class="d-flex justify-space-between align-center pa-4">
        <span class="text-h5 font-weight-medium">Editar Usuario</span>
        <VBtn
          icon
          variant="text"
          color="default"
          @click="dialogVisibleUpdate(false)"
        >
          <VIcon icon="ri-close-line" />
        </VBtn>
      </VCardTitle>

      <VDivider />

      <VCardText class="pa-4 pt-5">
        <VAlert
          v-if="errorMessage"
          type="error"
          variant="tonal"
          closable
          class="mb-5"
          @click:close="errorMessage = ''"
        >
          {{ errorMessage }}
        </VAlert>

        <VAlert
          v-if="successMessage"
          type="success"
          variant="tonal"
          closable
          class="mb-5"
          @click:close="successMessage = ''"
        >
          {{ successMessage }}
        </VAlert>

        <!-- Formulario de edición -->
        <VForm @submit.prevent="submitForm">
          <VRow>
            <!-- Paso 1: Información Personal -->
            <VCol v-if="currentStep === 1" cols="12">
              <VCard variant="outlined" class="mb-4">
                <VCardTitle class="text-subtitle-1 font-weight-medium pa-4">
                  Información Personal
                </VCardTitle>
                <VDivider />
                <VCardText class="pa-4">
                  <VRow>
                    <!-- Tipo de documento -->
                    <VCol cols="12" md="6">
                      <VSelect
                        v-model="formData.documentType"
                        label="Tipo de Documento"
                        :items="type_documents"
                        item-title="name"
                        item-value="id"
                        placeholder="Seleccione tipo de documento"
                        :disabled="true"
                        density="comfortable"
                        variant="outlined"
                      />
                    </VCol>

                    <!-- Número de documento -->
                    <VCol cols="12" md="6">
                      <VTextField
                        v-model="formData.documentNumber"
                        label="Número de Documento"
                        placeholder="Ingrese número de documento"
                        :disabled="true"
                        density="comfortable"
                        variant="outlined"
                      />
                    </VCol>

                    <!-- Primer nombre -->
                    <VCol cols="12" md="6">
                      <VTextField
                        v-model="formData.firstName"
                        label="Primer Nombre"
                        placeholder="Ingrese primer nombre"
                        density="comfortable"
                        variant="outlined"
                      />
                    </VCol>

                     <!-- Segundo nombre -->
                     <VCol cols="12" md="6">
                      <VTextField
                        v-model="formData.secondName"
                        label="Segundo Nombre"
                        placeholder="Ingrese segundo nombre (opcional)"
                        density="comfortable"
                        variant="outlined"
                      />
                    </VCol>

                    <!-- Primer apellido -->
                    <VCol cols="12" md="6">
                      <VTextField
                        v-model="formData.firstLastName"
                        label="Primer Apellido"
                        placeholder="Ingrese primer apellido"
                        density="comfortable"
                        variant="outlined"
                      />
                    </VCol>
                   
                    <!-- Segundo apellido -->
                    <VCol cols="12" md="6">
                      <VTextField
                        v-model="formData.secondLastName"
                        label="Segundo Apellido"
                        placeholder="Ingrese segundo apellido (opcional)"
                        density="comfortable"
                        variant="outlined"
                      />
                    </VCol>

                    <!-- Correo electrónico -->
                    <VCol cols="12" md="6">
                      <VTextField
                        v-model="formData.email"
                        label="Correo Electrónico"
                        placeholder="Ingrese correo electrónico"
                        type="email"
                        density="comfortable"
                        variant="outlined"
                        required
                      />
                    </VCol>

                    <!-- Teléfono -->
                    <VCol cols="12" md="6">
                      <VTextField
                        v-model="formData.phone"
                        label="Teléfono"
                        placeholder="Ingrese número de teléfono"
                        density="comfortable"
                        variant="outlined"
                        required
                      />
                    </VCol>

                    <!-- Fecha de nacimiento -->
                    <VCol cols="12" md="6">
                      <VTextField
                        v-model="formData.birthDate"
                        label="Fecha de Nacimiento"
                        placeholder="YYYY-MM-DD"
                        type="date"
                        density="comfortable"
                        variant="outlined"
                        required
                      />
                    </VCol>

                    <!-- Género -->
                    <VCol cols="12" md="6">
                      <VSelect
                        v-model="formData.gender"
                        label="Género"
                        :items="[
                          { title: 'Masculino', value: 'M' },
                          { title: 'Femenino', value: 'F' },
                          { title: 'Otro', value: 'O' },
                        ]"
                        item-title="title"
                        item-value="value"
                        placeholder="Seleccione género"
                        density="comfortable"
                        variant="outlined"
                        required
                      />
                    </VCol>

                    <!-- EPS -->
                    <VCol cols="12" md="6">
                      <VTextField
                        v-model="formData.healthProvider"
                        label="EPS"
                        placeholder="Ingrese EPS"
                        density="comfortable"
                        variant="outlined"
                        required
                      />
                    </VCol>

                    <!-- Convenio -->
                    <VCol cols="12" md="6">
                      <VTextField
                        v-model="formData.agreement"
                        label="Convenio"
                        placeholder="Ingrese convenio"
                        density="comfortable"
                        variant="outlined"
                        required
                      />
                    </VCol>
                  </VRow>
                </VCardText>
              </VCard>
            </VCol>

            <!-- Paso 2: Información de Servicio -->
            <VCol v-if="currentStep === 2" cols="12">
              <VCard variant="outlined" class="mb-4">
                <VCardTitle class="text-subtitle-1 font-weight-medium pa-4">
                  Información de Servicio
                </VCardTitle>
                <VDivider />
                <VCardText class="pa-4">
                  <VRow>
                    <!-- Especialidad -->
                    <VCol cols="12" md="6">
                      <VTextField
                        v-model="formData.specialty"
                        label="Especialidad"
                        placeholder="Ingrese especialidad"
                        density="comfortable"
                        variant="outlined"
                        required
                      />
                    </VCol>

                    <!-- Servicio -->
                    <VCol cols="12" md="6">
                      <VTextField
                        v-model="formData.service"
                        label="Servicio"
                        placeholder="Ingrese servicio"
                        density="comfortable"
                        variant="outlined"
                        required
                      />
                    </VCol>

                    <!-- Doctor -->
                    <VCol cols="12" md="6">
                      <VTextField
                        v-model="formData.doctor"
                        label="Doctor"
                        placeholder="Ingrese nombre del doctor"
                        density="comfortable"
                        variant="outlined"
                        required
                      />
                    </VCol>

                    <!-- Fecha de cita -->
                    <VCol cols="12" md="6">
                      <VTextField
                        v-model="formData.appointmentDate"
                        label="Fecha de Cita"
                        placeholder="YYYY-MM-DD"
                        type="date"
                        density="comfortable"
                        variant="outlined"
                        required
                      />
                    </VCol>

                    <!-- Hora de cita -->
                    <VCol cols="12" md="6">
                      <VTextField
                        v-model="formData.appointmentTime"
                        label="Hora de Cita"
                        placeholder="HH:MM"
                        type="time"
                        density="comfortable"
                        variant="outlined"
                        required
                      />
                    </VCol>

                    <!-- Estado de sanción -->
                    <VCol cols="12" md="6">
                      <VSelect
                        v-model="formData.sanctionCourse"
                        label="Estado"
                        :items="[
                          { title: 'Culminado', value: '3' },
                          { title: 'En Proceso', value: '2' },
                          { title: 'Pendiente', value: '1' },
                        ]"
                        item-title="title"
                        item-value="value"
                        placeholder="Seleccione estado"
                        density="comfortable"
                        variant="outlined"
                        required
                      />
                    </VCol>

                    <!-- Curso asignado -->
                    <VCol cols="12" md="6">
                      <VSelect
                        v-model="formData.courseId"
                        label="Curso Asignado"
                        :items="courses"
                        item-title="name"
                        item-value="id"
                        placeholder="Seleccione un curso"
                        density="comfortable"
                        variant="outlined"
                        required
                      />
                    </VCol>

                    <!-- Observación -->
                    <VCol cols="12">
                      <VTextarea
                        v-model="formData.observation"
                        label="Observación"
                        placeholder="Ingrese observación (opcional)"
                        rows="3"
                        density="comfortable"
                        variant="outlined"
                      />
                    </VCol>
                  </VRow>
                </VCardText>
              </VCard>
            </VCol>
          </VRow>
        </VForm>
      </VCardText>

      <VDivider />

      <VCardActions class="pa-4">
        <VBtn
          v-if="currentStep > 1"
          variant="outlined"
          color="default"
          prepend-icon="ri-arrow-left-line"
          @click="prevStep"
        >
          Anterior
        </VBtn>
        
        <VSpacer />
        
        <VBtn
          v-if="currentStep < totalSteps"
          color="primary"
          variant="elevated"
          append-icon="ri-arrow-right-line"
          @click="nextStep"
        >
          Siguiente
        </VBtn>
        
        <VBtn
          v-if="currentStep === totalSteps"
          color="primary"
          variant="elevated"
          prepend-icon="ri-save-line"
          @click="submitForm"
          :loading="isSubmitting"
        >
          Guardar Cambios
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';

const props = defineProps({
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
  userData: {
    type: Object,
    required: true,
  }
});

const emit = defineEmits(['update:isDialogVisible', 'userUpdated']);

const dialogVisibleUpdate = val => {
  emit('update:isDialogVisible', val);
};

// Add state for form steps
const currentStep = ref(1);
const totalSteps = 2;

// Function to move to next step
const nextStep = () => {
  if (currentStep.value < totalSteps) {
    currentStep.value++;
  }
};

// Function to move to previous step
const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--;
  }
};

// Añadiendo referencia para tipos de documentos
const type_documents = ref([]);
const courses = ref([]);

// Estado para mensajes
const errorMessage = ref('');
const successMessage = ref('');

// Estado para controlar el estado de envío del formulario
const isSubmitting = ref(false);

// Form data
const formData = ref({
  // Patient identification
  documentType: '',
  documentNumber: '',

  // Basic information
  firstName: '',
  secondName: '',
  firstLastName: '',
  secondLastName: '',
  email: '',
  phone: '',
  birthDate: '',
  gender: '',
  healthProvider: '',
  agreement: '',

  // Service information
  specialty: '',
  service: '',
  doctor: '',
  appointmentDate: '',
  appointmentTime: '',
  observation: '',
  sanctionCourse: '',
  courseId: ''
});

// Función para obtener los tipos de documentos
const fetchDocumentTypes = async () => {
  try {
    const response = await $api('/zX7yW-V8uT6-SrQ9P-LmNo3-KjHg1/documents', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching document types:', response);
      }
    });
    
    if (response && Array.isArray(response)) {
      type_documents.value = response;
    } else {
      console.warn('Unexpected response format for document types:', response);
      type_documents.value = [
        { id: 11, name: 'Registro Civil' },
        { id: 12, name: 'Tarjeta de Identidad' },
        { id: 13, name: 'Cédula de Ciudadanía' },
        { id: 14, name: 'Cédula de Extranjería' },
        { id: 15, name: 'Pasaporte' },
        { id: 16, name: 'Permiso por Protección Temporal' }
      ];
    }
  } catch (error) {
    console.error('Failed to fetch document types:', error);
    type_documents.value = [
      { id: 11, name: 'Registro Civil' },
      { id: 12, name: 'Tarjeta de Identidad' },
      { id: 13, name: 'Cédula de Ciudadanía' },
      { id: 14, name: 'Cédula de Extranjería' },
      { id: 15, name: 'Pasaporte' },
      { id: 16, name: 'Permiso por Protección Temporal' }
    ];
  }
};

// Función para obtener los cursos disponibles
const fetchCourses = async () => {
  try {
    const response = await $api('/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/courses', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching courses:', response);
      }
    });
    
    if (response && Array.isArray(response)) {
      courses.value = response;
    } else {
      console.warn('Unexpected response format for courses:', response);
      courses.value = [
        { id: 1, name: 'Curso de Inducción' },
        { id: 2, name: 'Curso de Actualización' },
        { id: 3, name: 'Curso de Especialización' }
      ];
    }
  } catch (error) {
    console.error('Failed to fetch courses:', error);
    courses.value = [
      { id: 1, name: 'Curso de Inducción' },
      { id: 2, name: 'Curso de Actualización' },
      { id: 3, name: 'Curso de Especialización' }
    ];
  }
};

// Function to submit the form
const submitForm = async () => {
  // Verificar si se ha modificado algún campo
  const originalData = {
    documentType: props.userData.originalData.legal_document_type_id || '',
    documentNumber: props.userData.documentNumber || '',
    firstName: props.userData.originalData.name || '',
    secondName: props.userData.originalData.second_name || '',
    firstLastName: props.userData.originalData.lastname || '',
    secondLastName: props.userData.originalData.second_lastname || '',
    email: props.userData.email !== 'No registrado' ? props.userData.email : '',
    phone: props.userData.phone !== 'No registrado' ? props.userData.phone : '',
    birthDate: props.userData.startDate !== 'No registrado' ? props.userData.startDate : '',
    gender: props.userData.gender !== 'No registrado' ? props.userData.gender : '',
    healthProvider: props.userData.originalData.health_provider || '',
    agreement: props.userData.originalData.agreement || '',
    specialty: props.userData.originalData.specialty || '',
    service: props.userData.originalData.service || '',
    doctor: props.userData.originalData.doctor || '',
    appointmentDate: props.userData.originalData.appointment_date || '',
    appointmentTime: props.userData.originalData.appointment_time || '',
    observation: props.userData.originalData.observation || '',
    sanctionCourse: props.userData.originalData.completed || '',
    courseId: props.userData.originalData.course_id || ''
  };
  
  // Comparar los datos originales con los actuales de manera más precisa
  let hasChanges = false;
  const changedFields = [];
  
  Object.keys(formData.value).forEach(key => {
    // Convertir a string para comparación consistente
    const originalValue = String(originalData[key] || '');
    const currentValue = String(formData.value[key] || '');
    
    if (originalValue !== currentValue) {
      hasChanges = true;
      changedFields.push(key);
    }
  });
  
  if (!hasChanges) {
    errorMessage.value = 'Debe modificar al menos un campo para guardar cambios';
    return;
  }
  
  console.log('Campos modificados:', changedFields);
  
  try {
    isSubmitting.value = true;
    // Enviar los datos a la API (solo si hay cambios)
    const response = await $api('/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/edit/users', {
      method: 'POST',
      body: {
        id: props.userData.id,
        legal_document_type_id: formData.value.documentType,
        document_number: formData.value.documentNumber,
        name: formData.value.firstName,
        second_name: formData.value.secondName,
        lastname: formData.value.firstLastName,
        second_lastname: formData.value.secondLastName,
        email_patient: formData.value.email,
        phone: formData.value.phone,
        birthday: formData.value.birthDate,
        gender: formData.value.gender,
        // Campos adicionales para la información de servicio
        health_provider: formData.value.healthProvider,
        agreement: formData.value.agreement,
        specialty: formData.value.specialty,
        service: formData.value.service,
        doctor: formData.value.doctor,
        appointment_date: formData.value.appointmentDate,
        appointment_time: formData.value.appointmentTime,
        observation: formData.value.observation,
        sanction_course: formData.value.sanctionCourse,
        course_id: formData.value.courseId
      },
      onResponseError({ response }) {
        console.error('Error updating user:', response);
        errorMessage.value = 'Error al actualizar el usuario. Por favor intente nuevamente.';
      }
    });
    
    // Check for successful response
    if (response && (response.success || response.message === 'Usuario actualizado correctamente')) {
      successMessage.value = 'Usuario actualizado correctamente';
      
      // Notify parent component
      emit('userUpdated');
      
      // Close dialog after a short delay
      setTimeout(() => {
        emit('update:isDialogVisible', false);
      }, 1500);
    } else {
      errorMessage.value = response?.message || 'Error al actualizar el usuario. Por favor intente nuevamente.';
    }
  } catch (error) {
    console.error('Failed to update user:', error);
    errorMessage.value = 'Error al actualizar el usuario. Por favor intente nuevamente.';
  } finally {
    isSubmitting.value = false;
  }
};

// Cargar datos del usuario cuando el diálogo se abre
watch(() => props.isDialogVisible, (newVal) => {
  if (newVal && props.userData) {
    // Resetear el paso actual al abrir el diálogo
    currentStep.value = 1;
    
    // Cargar datos del usuario en el formulario
    formData.value = {
      documentType: props.userData.originalData.legal_document_type_id || '',
      documentNumber: props.userData.documentNumber || '',
      firstName: props.userData.originalData.name || '',
      secondName: props.userData.originalData.second_name || '',
      firstLastName: props.userData.originalData.lastname || '',
      secondLastName: props.userData.originalData.second_lastname || '',
      email: props.userData.email !== 'No registrado' ? props.userData.email : '',
      phone: props.userData.phone !== 'No registrado' ? props.userData.phone : '',
      birthDate: props.userData.startDate !== 'No registrado' ? props.userData.startDate : '',
      gender: props.userData.gender !== 'No registrado' ? props.userData.gender : '',
      healthProvider: props.userData.originalData.health_provider || '',
      agreement: props.userData.originalData.agreement || '',
      specialty: props.userData.originalData.specialty || '',
      service: props.userData.originalData.service || '',
      doctor: props.userData.originalData.doctor || '',
      appointmentDate: props.userData.originalData.appointment_date || '',
      appointmentTime: props.userData.originalData.appointment_time || '',
      observation: props.userData.originalData.observation || '',
      sanctionCourse: props.userData.originalData.completed || '',
      courseId: props.userData.originalData.course_id || ''
    };
    
    // Resetear mensajes
    errorMessage.value = '';
    successMessage.value = '';
  }
}, { immediate: true });

// Cargar tipos de documentos y cursos al montar el componente
onMounted(() => {
  fetchDocumentTypes();
  fetchCourses();
});
</script>

<style scoped>
.edit-dialog :deep(.v-field) {
  border-radius: 8px;
}

.edit-dialog :deep(.v-card-title) {
  font-size: 1.25rem;
  font-weight: 500;
}

.edit-dialog :deep(.v-btn) {
  border-radius: 8px;
  font-weight: 500;
}
</style>
