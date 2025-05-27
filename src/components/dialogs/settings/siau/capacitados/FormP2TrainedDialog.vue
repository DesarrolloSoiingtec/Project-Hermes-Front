<template>
  <div class="form-trained-container">
    <h5 class="text-h6 mb-4">Datos de la Capacitación</h5>
    
    <VForm ref="form" @submit.prevent="submitForm">
      <!-- Especialidad y Médico -->
      <VRow>
        <VCol cols="12" md="6">
          <VSelect
            v-model="formData.specialty"
            :items="specialties"
            item-title="name"
            item-value="id"
            label="Especialidad"
            variant="outlined"
            density="compact"
            :loading="isLoadingSpecialties"
            :rules="[v => !!v || 'La especialidad es requerida']"
            @update:model-value="fetchDoctorsBySpecialty"
            required
          />
        </VCol>
        <VCol cols="12" md="6">
          <VSelect
            v-model="formData.doctor"
            :items="doctors"
            item-title="name"
            item-value="id"
            label="Médico"
            variant="outlined"
            density="compact"
            :loading="isLoadingDoctors"
            :disabled="!formData.specialty || doctors.length === 0"
            :rules="[v => !!v || 'El médico es requerido']"
            required
          />
        </VCol>
      </VRow>
      
      <!-- Concepto de Servicio y Servicio -->
      <VRow>
        <VCol cols="12" md="6">
          <VSelect
            v-model="formData.service_concept"
            :items="serviceConcepts"
            item-title="name"
            item-value="id"
            label="Concepto de Servicio"
            variant="outlined"
            density="compact"
            :loading="isLoadingServiceConcepts"
            :rules="[v => !!v || 'El concepto de servicio es requerido']"
            @update:model-value="fetchServices"
            required
          />
        </VCol>
        <VCol cols="12" md="6">
          <VSelect
            v-model="formData.service"
            :items="services"
            item-title="name"
            item-value="id"
            label="Servicio"
            variant="outlined"
            density="compact"
            :loading="isLoadingServices"
            :disabled="!formData.service_concept || services.length === 0"
            :rules="[v => !!v || 'El servicio es requerido']"
            required
          />
        </VCol>
      </VRow>
      
      <!-- Sucursal -->
      <VRow>
        <VCol cols="12">
          <VSelect
            v-model="formData.branch"
            :items="branches"
            item-title="name"
            item-value="id"
            label="Sucursal"
            variant="outlined"
            density="compact"
            :loading="isLoadingBranches"
            :rules="[v => !!v || 'La sucursal es requerida']"
            required
          />
        </VCol>
      </VRow>
      
      <!-- Fecha y Hora de Cita -->
      <VRow>
        <VCol cols="12" md="6">
          <VTextField
            v-model="formData.appointment_date"
            label="Fecha de Cita"
            type="date"
            variant="outlined"
            density="compact"
            :rules="[v => !!v || 'La fecha de cita es requerida']"
            required
          />
        </VCol>
        <VCol cols="12" md="6">
          <VTextField
            v-model="formData.appointment_time"
            label="Hora de Cita"
            type="time"
            variant="outlined"
            density="compact"
            :rules="[v => !!v || 'La hora de cita es requerida']"
            required
          />
        </VCol>
      </VRow>
      
      <!-- Observación -->
      <VRow>
        <VCol cols="12">
          <VTextarea
            v-model="formData.observation"
            label="Observación"
            variant="outlined"
            density="compact"
            rows="3"
          />
        </VCol>
      </VRow>
      
      <!-- Curso de Capacitación -->
      <VRow>
        <VCol cols="12">
          <VSelect
            v-model="formData.sanction_course"
            :items="trainingCourses"
            item-title="name"
            item-value="id"
            label="Curso de Capacitación"
            variant="outlined"
            density="compact"
            :loading="isLoadingTrainingCourses"
            :rules="[v => !!v || 'El curso de capacitación es requerido']"
            required
          />
        </VCol>
      </VRow>
      
      <!-- Botones de acción -->
      <div class="d-flex justify-end mt-4">
        <VBtn
          color="primary"
          type="submit"
          :loading="isSubmitting"
          :disabled="!isFormValid"
        >
          Guardar
        </VBtn>
      </div>
    </VForm>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'

const emit = defineEmits(['submit-success'])

const props = defineProps({
  resetTrigger: {
    type: Boolean,
    default: false
  }
})

// Estado del formulario
const form = ref(null)
const isSubmitting = ref(false)
const isLoadingSpecialties = ref(false)
const isLoadingDoctors = ref(false)
const isLoadingServiceConcepts = ref(false)
const isLoadingServices = ref(false)
const isLoadingTrainingCourses = ref(false)
const isLoadingBranches = ref(false)

// Datos para los desplegables
const specialties = ref([])
const doctors = ref([])
const serviceConcepts = ref([])
const services = ref([])
const trainingCourses = ref([])
const branches = ref([])

// Datos del formulario
const formData = ref({
  specialty: '',
  doctor: '',
  service_concept: '',
  service: '',
  branch: '',
  appointment_date: '',
  appointment_time: '',
  observation: '',
  sanction_course: ''
})

// Datos del formulario anterior (desde localStorage)
const previousFormData = ref(null)

// Verificar si el formulario es válido para habilitar el botón de guardar
const isFormValid = computed(() => {
  const requiredFields = ['specialty', 'doctor', 'service_concept', 'service', 'appointment_date', 'appointment_time', 'sanction_course']
  return requiredFields.every(field => !!formData.value[field])
})

// Función para obtener las especialidades
const fetchSpecialties = async () => {
  try {
    const response = await $api('/f9G8h7-I6j5K4-L3m2N1-O0p9Q8-R7s6T5/specialties', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener especialidades:', response);
      }
    });
    
    console.log('Respuesta de especialidades:', response);
    
    if (response && Array.isArray(response)) {
      // La respuesta es directamente un array de especialidades
      specialties.value = response;
    } else if (response && response.specialties && Array.isArray(response.specialties)) {
      // La respuesta tiene las especialidades en la propiedad specialties
      specialties.value = response.specialties;
    } else if (response && response.data && Array.isArray(response.data)) {
      // La respuesta tiene las especialidades en la propiedad data
      specialties.value = response.data;
    } else {
      console.warn('Formato de respuesta inesperado para especialidades:', response);
      // Valores predeterminados en caso de error
      specialties.value = [
        { id: 1, name: 'Data not available' }
      ];
    }
  } catch (error) {
    console.error('Error al obtener especialidades:', error);
    // Valores predeterminados en caso de error
    specialties.value = [
      { id: 1, name: 'Data not available' }
    ];
  }
};

// Función para obtener los médicos según la especialidad
const fetchDoctorsBySpecialty = async (specialtyId) => {
  if (!specialtyId) {
    doctors.value = []; // Si no hay especialidad seleccionada, limpiamos los médicos
    return;
  }
  
  try {
    const response = await $api(`/e8F7g6-H5i4J3-K2l1M0-N9o8P7-Q6r5S4/get/medical/from-specialties?specialty_id=${specialtyId}`, {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener médicos:', response);
      }
    });
    
    console.log('Respuesta de médicos para especialidad ID:', specialtyId, response);
    
    if (response && response.doctors && Array.isArray(response.doctors)) {
      // La respuesta tiene los médicos en la propiedad doctors
      // Modificamos la propiedad name para concatenar nombre y apellido
      doctors.value = response.doctors.map(doctor => ({
        ...doctor,
        name: `${doctor.name} ${doctor.lastname}`
      }));
    } else if (response && Array.isArray(response)) {
      // La respuesta es directamente un array de médicos
      doctors.value = response.map(doctor => ({
        ...doctor,
        name: `${doctor.name} ${doctor.lastname}`
      }));
    } else {
      console.warn('Formato de respuesta inesperado para médicos:', response);
      // En caso de error, limpiamos los médicos
      doctors.value = [];
    }
  } catch (error) {
    console.error('Error al obtener médicos para especialidad ID:', specialtyId, error);
    // En caso de error, limpiamos los médicos
    doctors.value = [];
  }
};

// Función para obtener los conceptos de servicio
const fetchServiceConcepts = async () => {
  try {
    const response = await $api('/y2Z3x4-A5B6C7-D8E9F0-G1H2I3-J4K5L6/get/concept/services', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener conceptos de servicio:', response);
      }
    });
    
    console.log('Respuesta de conceptos de servicio:', response);
    
    if (response && Array.isArray(response)) {
      // La respuesta es directamente un array de conceptos
      serviceConcepts.value = response;
    } else if (response && response.concepts && Array.isArray(response.concepts)) {
      // La respuesta tiene los conceptos en la propiedad concepts
      serviceConcepts.value = response.concepts;
    } else if (response && response.data && Array.isArray(response.data)) {
      // La respuesta tiene los conceptos en la propiedad data
      serviceConcepts.value = response.data;
    } else {
      console.warn('Formato de respuesta inesperado para conceptos de servicio:', response);
      // Valores predeterminados en caso de error
      serviceConcepts.value = [
        { id: 1, name: 'Data not available' }
      ];
    }
  } catch (error) {
    console.error('Error al obtener conceptos de servicio:', error);
    // Valores predeterminados en caso de error
    serviceConcepts.value = [
      { id: 1, name: 'Data not available' }
    ];
  }
};

// Función para obtener los servicios según el concepto
const fetchServices = async (conceptId) => {
  if (!conceptId) {
    services.value = []; // Si no hay concepto seleccionado, limpiamos los servicios
    return;
  }
  
  try {
    const response = await $api(`/y2Z3x4-A5B6C7-D8E9F0-G1H2I3-J4K5L6/get/services/from-concept?concept_id=${conceptId}`, {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener servicios:', response);
      }
    });
    
    console.log('Respuesta de servicios para concepto ID:', conceptId, response);
    
    if (response && Array.isArray(response)) {
      // La respuesta es directamente un array de servicios
      services.value = response;
    } else if (response && response.services && Array.isArray(response.services)) {
      // La respuesta tiene los servicios en la propiedad services
      services.value = response.services;
    } else if (response && response.data && Array.isArray(response.data)) {
      // La respuesta tiene los servicios en la propiedad data
      services.value = response.data;
    } else {
      console.warn('Formato de respuesta inesperado para servicios:', response);
      // Valores predeterminados en caso de error
      services.value = [];
    }
  } catch (error) {
    console.error('Error al obtener servicios para concepto ID:', conceptId, error);
    // En caso de error, limpiamos los servicios
    services.value = [];
  }
};


// Función para obtener los cursos de capacitación
const fetchTrainingCourses = async () => {
  try {
    const response = await $api('/d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/table/courses', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener cursos de capacitación:', response);
      }
    });
    
    console.log('Respuesta de cursos de capacitación:', response);
    
    if (response && response.courses && Array.isArray(response.courses)) {
      // La respuesta tiene los cursos en la propiedad courses
      trainingCourses.value = response.courses;
    } else if (response && Array.isArray(response)) {
      // La respuesta es directamente un array de cursos
      trainingCourses.value = response;
    } else {
      console.warn('Formato de respuesta inesperado para cursos de capacitación:', response);
      // Valores predeterminados en caso de error
      trainingCourses.value = [
        { id: 1, name: 'Data not available' }
      ];
    }
  } catch (error) {
    console.error('Error al obtener cursos de capacitación:', error);
    // Valores predeterminados en caso de error
    trainingCourses.value = [
      { id: 1, name: 'Data not available' }
    ];
  }
};


// Función para cargar los datos del formulario anterior desde localStorage
const loadPreviousFormData = () => {
  try {
    const savedData = localStorage.getItem('FormAddTrained')
    if (savedData) {
      previousFormData.value = JSON.parse(savedData)
      console.log('Datos cargados desde localStorage:', previousFormData.value)
      
      // Si hay datos previos, cargar los campos que correspondan
      if (previousFormData.value && previousFormData.value.formData) {
        const prevData = previousFormData.value.formData
        
        // Cargar los campos que existan en el formulario anterior
        if (prevData.specialty) formData.value.specialty = prevData.specialty
        if (prevData.doctor) formData.value.doctor = prevData.doctor
        if (prevData.service_concept) formData.value.service_concept = prevData.service_concept
        if (prevData.service) formData.value.service = prevData.service
        if (prevData.branch) formData.value.branch = prevData.branch
        if (prevData.appointment_date) formData.value.appointment_date = prevData.appointment_date
        if (prevData.appointment_time) formData.value.appointment_time = prevData.appointment_time
        if (prevData.observation) formData.value.observation = prevData.observation
        if (prevData.sanction_course) formData.value.sanction_course = prevData.sanction_course
        
        // Si hay especialidad, cargar los médicos
        if (formData.value.specialty) {
            fetchDoctorsBySpecialty()
        }
        
        // Si hay concepto de servicio, cargar los servicios
        if (formData.value.service_concept) {
          fetchServices()
        }
      }
    } else {
      console.warn('No se encontraron datos guardados en localStorage')
    }
  } catch (error) {
    console.error('Error al cargar datos desde localStorage:', error)
  }
}

// Función para enviar el formulario
const submitForm = async () => {
  const { valid } = await form.value.validate()
  
  if (!valid) return
  
  isSubmitting.value = true
  
  try {
    // Obtener los datos del localStorage
    const savedData = localStorage.getItem('FormAddTrained')
    let previousData = {}
    let agreements = []
    
    if (savedData) {
      const parsedData = JSON.parse(savedData)
      previousData = parsedData.formData || {}
      agreements = parsedData.agreements || []
    }
    
    // Verificar si hay un nuevo convenio para añadir
    const newAgreement = localStorage.getItem('newAgreement')
    if (newAgreement) {
      const parsedNewAgreement = JSON.parse(newAgreement)
      
      // Verificar si el convenio ya existe en el array de convenios
      const existingAgreementIndex = agreements.findIndex(a => a.id === parsedNewAgreement.agreement)
      
      if (existingAgreementIndex === -1) {
        // Si no existe, añadirlo al array
        // Aquí deberías obtener los datos completos del convenio (nombre, etc.)
        // Este es un ejemplo, ajusta según tu estructura de datos
        agreements.push({
          id: parsedNewAgreement.agreement,
          apbId: parsedNewAgreement.health_provider,
          // Estos campos deberían ser obtenidos de alguna fuente de datos
          name: "Nuevo convenio", // Reemplazar con el nombre real
          apbName: "Proveedor" // Reemplazar con el nombre real
        })
      }
      
      // Opcional: limpiar el localStorage después de procesar
      localStorage.removeItem('newAgreement')
    }
    
    // Eliminar duplicados basados en el ID
    const uniqueAgreements = []
    const agreementIds = new Set()
    
    for (const agreement of agreements) {
      if (!agreementIds.has(agreement.id)) {
        agreementIds.add(agreement.id)
        uniqueAgreements.push(agreement)
      }
    }
    
    // Combinar los datos del formulario anterior con los actuales
    const completeFormData = {
      ...previousData,
      specialty: formData.value.specialty,
      doctor: formData.value.doctor,
      service_concept: formData.value.service_concept,
      service: formData.value.service,
      branch: formData.value.branch,
      appointment_date: formData.value.appointment_date,
      appointment_time: formData.value.appointment_time,
      observation: formData.value.observation,
      sanction_course: formData.value.sanction_course
    }
    
    try {
      // Enviar los datos al servidor
      const response = await $api('/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/create/users', {
        method: 'POST',
        body: {
          // Datos del paciente (del formulario anterior)
          person_id: previousData.person_id,
          document_type_id: previousData.document_type_id,
          document_number: previousData.document_number,
          first_name: previousData.first_name,
          second_name: previousData.second_name || '',
          first_lastname: previousData.first_lastname,
          second_lastname: previousData.second_lastname || '',
          email: previousData.email_patient,
          phone: previousData.phone,
          birth_date: previousData.birth_date,
          gender: previousData.gender,
          health_provider: previousData.health_provider,
          user_id: JSON.parse(localStorage.getItem('user')).id,

          // Datos de la capacitación (del formulario actual)
          specialty_id: formData.value.specialty,
          doctor_id: formData.value.doctor,
          service_concept_id: formData.value.service_concept,
          service_id: formData.value.service,
          branch_id: formData.value.branch,
          appointment_date: formData.value.appointment_date,
          appointment_time: formData.value.appointment_time,
          observation: formData.value.observation || 'Capacitación programada',
          course_id: formData.value.sanction_course,
          
          // Convenios del paciente (sin duplicados)
          agreements: uniqueAgreements
        }
      });
      
      console.log('Respuesta de activación de capacitación:', response);
    } catch (apiError) {
      console.error('Error en la petición API:', apiError);
    }
    
    // Estas acciones se ejecutarán independientemente del resultado de la API
    localStorage.removeItem('FormAddTrained');
    
    // Notificar al componente padre que el envío fue exitoso
    emit('submit-success', {
      formData: completeFormData,
      agreements: uniqueAgreements
    });
    
    // Cerrar el diálogo y actualizar la tabla
    emit('update:isDialogVisible', false);
    emit('addSanctioned');
    
  } catch (error) {
    console.error('Error al procesar el formulario:', error);
    
    // Incluso en caso de error general, intentamos limpiar
    localStorage.removeItem('FormAddTrained');
    emit('submit-success', null);
    emit('update:isDialogVisible', false);
    emit('addSanctioned');
  } finally {
    isSubmitting.value = false;
  }
}

const activatePenalty = async () => {
  try {
    const response = await $api('/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/create/users', {
      method: 'POST',
      body: {
        person_id: formData.value.personId,
        observation: formData.value.observation || 'Activación de penalización',
        course_id: formData.value.sanctionCourse, // Añadimos el ID del curso seleccionado
        // Datos adicionales del paciente
        document_type_id: formData.value.documentType,
        document_number: formData.value.documentNumber,
        first_name: formData.value.firstName,
        second_name: formData.value.secondName,
        first_lastname: formData.value.firstLastName,
        second_lastname: formData.value.secondLastName,
        email: formData.value.email,
        phone: formData.value.phone,
        birth_date: formData.value.birthDate,
        gender: formData.value.gender,
        health_provider: formData.value.healthProvider,
        agreement: formData.value.agreement
      }
    });
    
    console.log('Activate penalty response:', response);
    
    if (response && response.success) {
      searchMessage.value = 'Penalización activada correctamente';
      // Cerrar el diálogo después de un tiempo
      setTimeout(() => {
        emit('update:isDialogVisible', false);
        emit('addSanctioned');
      }, 2000);
    } else {
      searchMessage.value = 'Error al activar la penalización';
    }
  } catch (error) {
    console.error('Error activating penalty:', error);
    searchMessage.value = 'Error al activar la penalización';
  }
}

// Función para obtener las sucursales activas
const fetchActiveBranches = async () => {
  isLoadingBranches.value = true;
  try {
    const response = await $api('/u3V4w5-X6y7Z8-A9b0C1-D2e3F4-G5h6I7/siau/get/active/branch', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener sucursales activas:', response);
      }
    });
    
    console.log('Respuesta de sucursales activas:', response);
    
    if (response && Array.isArray(response)) {
      // La respuesta es directamente un array de sucursales
      branches.value = response;
    } else if (response && response.branches && Array.isArray(response.branches)) {
      // La respuesta tiene las sucursales en la propiedad branches
      branches.value = response.branches;
    } else if (response && response.data && Array.isArray(response.data)) {
      // La respuesta tiene las sucursales en la propiedad data
      branches.value = response.data;
    } else {
      console.warn('Formato de respuesta inesperado para sucursales:', response);
      // Valores predeterminados en caso de error
      branches.value = [
        { id: 1, name: 'Sucursal no disponible' }
      ];
    }
  } catch (error) {
    console.error('Error al obtener sucursales activas:', error);
    // Valores predeterminados en caso de error
    branches.value = [
      { id: 1, name: 'Sucursal no disponible' }
    ];
  } finally {
    isLoadingBranches.value = false;
  }
};


// Cargar datos al montar el componente
onMounted(() => {
  fetchSpecialties();
  fetchServiceConcepts();
  fetchTrainingCourses();
  fetchActiveBranches();
  loadPreviousFormData();
});

// Función para limpiar el formulario
const resetForm = () => {
  formData.value = {
    specialty: '',
    doctor: '',
    service_concept: '',
    service: '',
    branch: '',
    appointment_date: '',
    appointment_time: '',
    observation: '',
    sanction_course: ''
  }
  // Limpia también los arrays si es necesario
  doctors.value = []
  services.value = []
}

// Observa el trigger de reseteo
watch(() => props.resetTrigger, (newVal) => {
  if (newVal) {
    resetForm()
  }
})
</script>

<style lang="scss" scoped>
.form-trained-container {
  margin-top: 20px;
  padding: 16px;
  border-radius: 8px;
  background-color: #f9f9f9;
}
</style>
