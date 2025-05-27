<script setup>
import { ref, watch, onMounted } from 'vue'

// methods section add
const props = defineProps({
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits(['update:isDialogVisible', 'addSanctioned'])

// Obtener el ID del usuario del localStorage
const user = JSON.parse(localStorage.getItem("user") || "{}");
const userId = user.id || null;

const dialogVisibleUpdate = val => {
  emit('update:isDialogVisible', val)
}

// Add state for form steps
const currentStep = ref(1)
const totalSteps = 2

// Añadiendo referencia para tipos de documentos
const type_documents = ref([])

// Añadiendo referencia para cursos de capacitación
const trainingCourses = ref([])

// Estado para controlar la visibilidad del formulario
const showForm = ref(false)
// Estado para mensajes de búsqueda
const searchMessage = ref('')
// Estado para indicar si el paciente existe
const patientExists = ref(false)
// Estado para controlar el estado de envío del formulario
const isSubmitting = ref(false)
const servicesConcepts = ref([])
const services = ref([])
const apbAgreements = ref([])

// Añadiendo referencia para APBs
const apbs = ref([])

const doctors = ref([])

// Form data
// Form data
const formData = ref({
// Patient identification
documentType: '',
documentNumber: '',

// Basic information (Step 1)
firstName: '',
secondName: '',
firstLastName: '',
secondLastName: '',
email: '',
phone: '',
birthDate: '',
gender: '', // Nuevo campo para género
healthProvider: '',
agreement: '',

// Service information (Step 2)
specialty: '',
service: '',
doctor: '',
serviceConceptValue: '', // Nuevo campo para concepto de servicio
appointmentDate: '',
appointmentTime: '',
observation: '',
sanctionCourse: '' // Ahora almacenará el ID del curso en lugar del nombre
})

// Helper function to convert document type to appropriate code
const getDocumentCode = (documentType) => {
  switch(documentType) {
    case 'REGISTRO CIVIL':
    case 'R.C.':
      return 'R.C.';
    case 'TARJETA DE IDENTIDAD':
    case 'T.I.':
      return 'T.I.';
    case 'CÉDULA DE CIUDADANÍA':
    case 'C.C.':
      return 'C.C.';
    case 'CÉDULA DE EXTRANJERÍA':
    case 'C.E.':
      return 'C.E.';
    case 'PASAPORTE':
    case 'P.':
      return 'P.';
    case 'PERMISO POR PROTECCIÓN TEMPORAL':
    case 'P.P.T.':
      return 'P.P.T.';
    default:
      return documentType; // Return original if no match
  }
};

// Función para obtener los tipos de documentos
const fetchDocumentTypes = async () => {
  try {
    const response = await $api('/zX7yW-V8uT6-SrQ9P-LmNo3-KjHg1/documents', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching document types:', response);
      }
    });
    
    console.log('Document types response:', response);
    
    if (response && Array.isArray(response)) {
      // The response is directly an array of document types
      type_documents.value = response;
    } else {
      console.warn('Unexpected response format for document types:', response);
      // Fallback to default values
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
    // Fallback to default values on error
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


// Función para obtener las APBs
const fetchAPBs = async () => {
  try {
    const response = await $api('/a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/get/apb', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener APBs:', response);
      }
    });
    
    console.log('Respuesta de APBs:', response);
    
    if (response && response.success && Array.isArray(response.data)) {
      // La respuesta tiene las APBs en la propiedad data
      apbs.value = response.data;
    } else if (response && Array.isArray(response)) {
      // La respuesta es directamente un array de APBs
      apbs.value = response;
    } else {
      console.warn('Formato de respuesta inesperado para APBs:', response);
      // Valores predeterminados en caso de error
      apbs.value = [
        { id: 1, name: 'SURA EPS' },
        { id: 2, name: 'NUEVA EPS' },
        { id: 3, name: 'SALUD TOTAL' },
        { id: 4, name: 'SANITAS' }
      ];
    }
  } catch (error) {
    console.error('Error al obtener APBs:', error);
    // Valores predeterminados en caso de error
    apbs.value = [
      { id: 1, name: 'SURA EPS' },
      { id: 2, name: 'NUEVA EPS' },
      { id: 3, name: 'SALUD TOTAL' },
      { id: 4, name: 'SANITAS' }
    ];
  }
};

// Función para actualizar los convenios cuando se selecciona una APB
const updateAgreements = () => {
  // Limpiar los convenios actuales
  apbAgreements.value = [];
  
  // Si no hay APB seleccionada, salir
  if (!formData.value.healthProvider) return;
  
  // Buscar la APB seleccionada
  const selectedAPB = apbs.value.find(apb => apb.id === formData.value.healthProvider);
  
  if (selectedAPB && selectedAPB.agreements && Array.isArray(selectedAPB.agreements)) {
    // Si la APB tiene convenios, asignarlos
    apbAgreements.value = selectedAPB.agreements;
  } else {
    console.warn('No se encontraron convenios para la APB seleccionada:', selectedAPB);
  }
  
  // Limpiar el convenio seleccionado
  formData.value.agreement = '';
};
// Función para obtener las especialidades
const specialties = ref([])

// Function to move to next step
const nextStep = () => {
  if (currentStep.value < totalSteps) {
    currentStep.value++
  }
}

// Function to move to previous step
const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

// Function to submit the form
const submitForm = async () => {
  // Validar que todos los campos obligatorios estén llenos
  const requiredFields = [
    'firstName', 'firstLastName', 'email', 'phone', 'birthDate', 
    'healthProvider', 'agreement', 'specialty', 'service', 'doctor', 
    'appointmentDate', 'appointmentTime', 'sanctionCourse', 'serviceConceptValue'
  ];
  
  const missingFields = requiredFields.filter(field => !formData.value[field]);
  
  if (missingFields.length > 0) {
    searchMessage.value = 'Por favor complete todos los campos obligatorios';
    return;
  }
  
  try {
    isSubmitting.value = true;
    // Enviar los datos a la API
    const response = await $api('/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/create/users', {
      method: 'POST',
      body: {
        document_type_id: formData.value.documentType,
        document_number: formData.value.documentNumber,
        first_name: formData.value.firstName,
        second_name: formData.value.secondName,
        first_lastname: formData.value.firstLastName,
        second_lastname: formData.value.secondLastName,
        email_patient: formData.value.email,
        phone: formData.value.phone,
        birth_date: formData.value.birthDate,
        gender: formData.value.gender,
        health_provider: formData.value.healthProvider,
        agreement: formData.value.agreement,
        specialty: formData.value.specialty,
        service: formData.value.service,
        doctor: formData.value.doctor,
        service_concept: formData.value.serviceConceptValue, // Añadido el nuevo campo
        appointment_date: formData.value.appointmentDate,
        appointment_time: formData.value.appointmentTime,
        observation: formData.value.observation,
        sanction_course: formData.value.sanctionCourse // Ahora enviamos el ID del curso
      },
      onResponseError({ response }) {
        console.error('Error creating user:', response);
        searchMessage.value = 'Error al crear el usuario. Por favor intente nuevamente.';
      }
    });
    
    console.log('Create user response:', response);
    
    // Check for successful response
    if (response && (response.success || response.message === 'Usuario creado correctamente')) {
      // Reset form data
      resetForm();
      
      // Notify parent component
      emit('addSanctioned');
      
      // Close dialog
      emit('update:isDialogVisible', false);
    } else {
      searchMessage.value = response?.message || 'Error al crear el usuario. Por favor intente nuevamente.';
    }
  } catch (error) {
    console.error('Failed to create user:', error);
    searchMessage.value = 'Error al crear el usuario. Por favor intente nuevamente.';
  } finally {
    isSubmitting.value = false;
  }
};

// Function to reset all form data
const resetForm = () => {
  // Reset all form fields to their initial state
  formData.value = {
    documentType: '',
    documentNumber: '',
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
    specialty: '',
    service: '',
    doctor: '',
    serviceConceptValue: '', // Añadido el nuevo campo
    appointmentDate: '',
    appointmentTime: '',
    observation: '',
    sanctionCourse: ''
  };
  
  // Reset other state variables
  currentStep.value = 1;
  searchMessage.value = '';
  patientExists.value = false;
  showForm.value = false;
}

// Function to search patient by document
const searchPatient = async () => {
  // Validar que se haya ingresado tipo y número de documento
  if (!formData.value.documentType || !formData.value.documentNumber) {
    searchMessage.value = 'Por favor ingrese tipo y número de documento'
    return
  }

  // Resetear mensajes y estados
  searchMessage.value = 'Buscando paciente...'
  patientExists.value = false
  showForm.value = false

  try {
    // Realizar la petición para buscar el paciente
    const response = await $api('/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/trained', {
      method: 'POST',
      body: {
        document_type_id: formData.value.documentType,
        document_number: formData.value.documentNumber
      },
      onResponseError({ response }) {
        console.error('Error searching patient:', response);
      }
    });
    
    console.log('Patient search response:', response);
    
    // Verificar si la respuesta contiene un mensaje de que el usuario ya existe
    if (response && response.message === 'El usuario ya existe.' && response.person) {
      // El paciente existe
      patientExists.value = true
      showForm.value = false
      searchMessage.value = 'El usuario ya existe.'
      
      // Llenamos los datos del paciente encontrado con la información de person
      formData.value = {
        ...formData.value,
        firstName: response.person.name || '',
        secondName: response.person.second_name || '',
        firstLastName: response.person.lastname || '',
        secondLastName: response.person.second_lastname || '',
        email: '', // No viene en la respuesta
        phone: response.person.phone || '',
        birthDate: response.person.birthday || '',
        gender: response.person.gender || '', // Añadido campo de género
        healthProvider: '', // No viene en la respuesta
        agreement: '', // No viene en la respuesta
        // Guardamos el ID de la persona para usarlo en las acciones
        personId: response.person.id
      }
    } else if (response && response.success) {
      // El paciente existe y tenemos sus datos en otro formato
      patientExists.value = true
      showForm.value = false
      searchMessage.value = 'Paciente encontrado'
      
      // Llenamos los datos del paciente encontrado
      formData.value = {
        ...formData.value,
        firstName: response.data.first_name || '',
        secondName: response.data.second_name || '',
        firstLastName: response.data.first_lastname || '',
        secondLastName: response.data.second_lastname || '',
        email: response.data.email || '',
        phone: response.data.phone || '',
        birthDate: response.data.birth_date || '',
        gender: response.data.gender || '', // Añadido campo de género
        healthProvider: response.data.health_provider || '',
        agreement: response.data.agreement || ''
      }
    } else {
      // El paciente no existe
      patientExists.value = false
      showForm.value = true
      searchMessage.value = 'Paciente no encontrado. Por favor complete los datos.'
      
      // Limpiamos los campos del formulario excepto los de búsqueda
      const docType = formData.value.documentType
      const docNumber = formData.value.documentNumber
      
      formData.value = {
        documentType: docType,
        documentNumber: docNumber,
        firstName: '',
        secondName: '',
        firstLastName: '',
        secondLastName: '',
        email: '',
        phone: '',
        birthDate: '',
        gender: '', // Añadido campo de género
        healthProvider: '',
        agreement: '',
        specialty: '',
        service: '',
        doctor: '',
        appointmentDate: '',
        appointmentTime: '',
        observation: '',
        sanctionCourse: ''
      }
    }
  } catch (error) {
    console.error('Error during patient search:', error);
    patientExists.value = false
    showForm.value = true
    searchMessage.value = 'Error al buscar el paciente. Por favor intente nuevamente.'
  }
}

// Función para activar la penalización
const activatePenalty = async () => {
  try {
    const response = await $api('/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/trained/activate', {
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

// Función para desactivar la penalización
const deactivatePenalty = async () => {
  try {
    const response = await $api('/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/trained/deactivate', {
      method: 'POST',
      body: {
        person_id: formData.value.personId,
        observation: formData.value.observation || 'Desactivación de penalización'
      }
    });
    
    console.log('Deactivate penalty response:', response);
    
    if (response && response.success) {
      searchMessage.value = 'Penalización desactivada correctamente';
      // Cerrar el diálogo después de un tiempo
      setTimeout(() => {
        emit('update:isDialogVisible', false);
        emit('addSanctioned');
      }, 2000);
    } else {
      searchMessage.value = 'Error al desactivar la penalización';
    }
  } catch (error) {
    console.error('Error deactivating penalty:', error);
    searchMessage.value = 'Error al desactivar la penalización';
  }
}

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
        { id: 1, name: 'Derechos y deberes' },
        { id: 2, name: 'Uso adecuado de servicios' },
        { id: 3, name: 'Prevención' }
      ];
    }
  } catch (error) {
    console.error('Error al obtener cursos de capacitación:', error);
    // Valores predeterminados en caso de error
    trainingCourses.value = [
      { id: 1, name: 'Derechos y deberes' },
      { id: 2, name: 'Uso adecuado de servicios' },
      { id: 3, name: 'Prevención' }
    ];
  }
};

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
        { id: 1, name: 'Medicina General' },
        { id: 2, name: 'Pediatría' },
        { id: 3, name: 'Ginecología' },
        { id: 4, name: 'Cardiología' }
      ];
    }
  } catch (error) {
    console.error('Error al obtener especialidades:', error);
    // Valores predeterminados en caso de error
    specialties.value = [
      { id: 1, name: 'Medicina General' },
      { id: 2, name: 'Pediatría' },
      { id: 3, name: 'Ginecología' },
      { id: 4, name: 'Cardiología' }
    ];
  }
};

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
      servicesConcepts.value = response;
    } else if (response && response.concepts && Array.isArray(response.concepts)) {
      // La respuesta tiene los conceptos en la propiedad concepts
      servicesConcepts.value = response.concepts;
    } else if (response && response.data && Array.isArray(response.data)) {
      // La respuesta tiene los conceptos en la propiedad data
      servicesConcepts.value = response.data;
    } else {
      console.warn('Formato de respuesta inesperado para conceptos de servicio:', response);
      // Valores predeterminados en caso de error
      servicesConcepts.value = [
        { id: 1, name: 'Consulta médica' },
        { id: 2, name: 'Procedimiento' },
        { id: 3, name: 'Examen diagnóstico' }
      ];
    }
  } catch (error) {
    console.error('Error al obtener conceptos de servicio:', error);
    // Valores predeterminados en caso de error
    servicesConcepts.value = [
      { id: 1, name: 'Consulta médica' },
      { id: 2, name: 'Procedimiento' },
      { id: 3, name: 'Examen diagnóstico' }
    ];
  }
};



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

// Función para obtener los médicos por especialidad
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



// Cargar los tipos de documentos al montar el componente
onMounted(() => {
  fetchDocumentTypes();
  fetchTrainingCourses(); // Añadir llamada para obtener los cursos
  fetchSpecialties(); // Añadir llamada para obtener las especialidades
  fetchServiceConcepts(); // Añadir llamada para obtener los conceptos de servicio
  fetchAPBs();
})

watch(() => formData.value.serviceConceptValue, (newValue) => {
  // Cuando cambia el concepto, limpiamos el servicio seleccionado
  formData.value.service = '';
  // Y cargamos los servicios correspondientes al concepto
  fetchServices(newValue);
});

// Observar cambios en la especialidad seleccionada
watch(() => formData.value.specialty, (newSpecialtyId) => {
  // Limpiar el médico seleccionado cuando cambia la especialidad
  formData.value.doctor = '';
  
  // Cargar los médicos para la nueva especialidad seleccionada
  if (newSpecialtyId) {
    fetchDoctorsBySpecialty(newSpecialtyId);
  } else {
    doctors.value = [];
  }
});

watch(() => formData.value.healthProvider, (newValue) => {
  if (newValue) {
    updateAgreements();
  } else {
    // Si se deselecciona la APB, limpiar los convenios
    apbAgreements.value = [];
    formData.value.agreement = '';
  }
});

</script>

<template>
  <VDialog
    :model-value="props.isDialogVisible"
    max-width="750"
    @update:model-value="dialogVisibleUpdate"
  >
  <VCard class="refer-and-earn-dialog pa-sm-6">
    <!-- Botón para cerrar el diálogo -->
    <DialogCloseBtn
      variant="text"
      size="default"
      @click="emit('update:isDialogVisible', false)"
    />

    <VCardText class="pa-5">
      <!-- Título -->
      <div class="mb-6">
        <h4 class="text-h4 text-center mb-2">
          Crear Capacitación por Paciente
        </h4>
      </div>

      <!-- Search section (common to both steps) -->
      <div class="mb-6">
        <p class="mb-2">Digite Documento del paciente</p>
        <div class="d-flex align-center gap-2">
          <VSelect
            v-model="formData.documentType"
            :items="type_documents"
            item-title="name"
            item-value="id"
            density="compact"
            style="width: 100px"
            placeholder="Tipo"
            prepend-inner-icon="ri-file-list-line"
          ></VSelect>
          <VTextField
            v-model="formData.documentNumber"
            placeholder="Número de documento"
            density="compact"
            prepend-inner-icon="ri-file-text-line"
          ></VTextField>
          <VBtn color="primary" @click="searchPatient">
            Buscar
          </VBtn>
        </div>
        
        <!-- Mensaje de búsqueda -->
        <VAlert
          v-if="searchMessage"
          :type="patientExists ? 'success' : 'info'"
          variant="tonal"
          class="mt-3"
          density="compact"
        >
          {{ searchMessage }}
        </VAlert>
      </div>

      <!-- Formulario que se muestra solo cuando showForm es true -->
      <div v-if="showForm">
        <!-- Step 1: Basic Information -->
        <div v-if="currentStep === 1">
          <VCard flat border title="Datos Básicos" class="mb-5">
            <VCardText>
              <VRow>
                <VCol cols="6">
                  <VTextField
                    v-model="formData.firstName"
                    label="Primer Nombre"
                    required
                  ></VTextField>
                </VCol>
                <VCol cols="6">
                  <VTextField
                    v-model="formData.secondName"
                    label="Segundo Nombre"
                  ></VTextField>
                </VCol>
              </VRow>
              <VRow>
                <VCol cols="6">
                  <VTextField
                    v-model="formData.firstLastName"
                    label="Primer Apellido"
                    required
                  ></VTextField>
                </VCol>
                <VCol cols="6">
                  <VTextField
                    v-model="formData.secondLastName"
                    label="Segundo Apellido"
                  ></VTextField>
                </VCol>
              </VRow>
              <VRow>
                <VCol cols="6">
                  <VTextField
                    v-model="formData.email"
                    label="Correo Electrónico"
                    required
                  ></VTextField>
                </VCol>
                <VCol cols="6">
                  <VTextField
                    v-model="formData.phone"
                    label="Celular"
                    required
                  ></VTextField>
                </VCol>
              </VRow>
              <VRow>
                <VCol cols="6">
                  <VTextField
                    v-model="formData.birthDate"
                    label="Fecha Nacimiento"
                    type="date"
                    required
                  ></VTextField>
                </VCol>
                <VCol cols="6">
                  <VSelect
                    v-model="formData.gender"
                    label="Género"
                    :items="[
                      { title: 'Masculino', value: 'M' },
                      { title: 'Femenino', value: 'F' }
                    ]"
                    item-title="title"
                    item-value="value"
                    required
                  ></VSelect>
                </VCol>
              </VRow>
              <VRow>
                <VCol cols="6">
                  <VSelect
                    v-model="formData.healthProvider"
                    label="APB"
                    :items="apbs"
                    item-title="name"
                    item-value="id"
                    required
                  ></VSelect>
                </VCol>
                <VCol cols="6">
                  <VSelect
                    v-model="formData.agreement"
                    label="Convenio"
                    :items="apbAgreements"
                    item-title="name"
                    item-value="id"
                    :disabled="!formData.healthProvider"
                    required
                  ></VSelect>
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </div>

        <!-- Step 2: Service Information -->
        <div v-if="currentStep === 2">
          <VCard flat border title="Información del Servicio" class="mb-5">
            <VCardText>
              <VRow>
                <VCol cols="6">
                  <VSelect
                    v-model="formData.specialty"
                    label="Especialidad"
                    :items="specialties"
                    item-title="name"
                    item-value="id"
                    required
                  ></VSelect>
                </VCol>
                <VCol cols="6">
                  <VSelect
                    v-model="formData.doctor"
                    label="Médico"
                    :items="doctors"
                    item-title="name"
                    item-value="id"
                    :disabled="!formData.specialty"
                    :hint="!formData.specialty ? 'Seleccione primero una especialidad' : ''"
                    persistent-hint
                    required
                  ></VSelect>
                </VCol>
              </VRow>
              <VRow>
                <VCol cols="6">
                  <VSelect
                    v-model="formData.serviceConceptValue"
                    :items="servicesConcepts"
                    item-title="name"
                    item-value="id"
                    label="Concepto de Servicio"
                    required
                  ></VSelect>
                </VCol>
                <VCol cols="6">
                  <VSelect
                    v-model="formData.service"
                    :items="services"
                    item-title="name"
                    item-value="id"
                    label="Servicio"
                    required
                    :disabled="!formData.serviceConceptValue"
                  ></VSelect>
                </VCol>
              </VRow>
              <VRow>
                <VCol cols="6">
                  <VTextField
                    v-model="formData.appointmentDate"
                    label="Fecha de Cita"
                    type="date"
                    required
                  ></VTextField>
                </VCol>
                <VCol cols="6">
                  <VTextField
                    v-model="formData.appointmentTime"
                    label="Hora de Cita"
                    type="time"
                    required
                  ></VTextField>
                </VCol>
              </VRow>
              <VRow>
                <VCol cols="12">
                  <VTextarea
                    v-model="formData.observation"
                    label="Observación"
                    rows="3"
                  ></VTextarea>
                </VCol>
              </VRow>
              <VRow>
                <VCol cols="12">
                  <VSelect
                    v-model="formData.sanctionCourse"
                    label="Curso de Capacitación"
                    :items="trainingCourses"
                    item-title="name"
                    item-value="id"
                    required
                  ></VSelect>
                </VCol>
              </VRow>
            </VCardText>
          </VCard>
        </div>

        <!-- Navigation buttons -->
        <div class="d-flex justify-end gap-2 mt-5">
          <VBtn v-if="currentStep > 1" variant="outlined" @click="prevStep">
            Atrás
          </VBtn>
          <VBtn 
            v-if="currentStep < totalSteps" 
            color="primary" 
            @click="nextStep"
          >
            Siguiente
          </VBtn>
          <VBtn 
            v-if="currentStep === totalSteps" 
            color="primary" 
            @click="submitForm"
          >
            Finalizar
          </VBtn>
        </div>
      </div>
      
      <!-- Botón para continuar cuando el paciente existe -->
      <div v-if="patientExists">
        <!-- Mostrar información del paciente -->
        <VCard flat border class="mb-5">
          <VCardTitle class="d-flex align-center">
            <VIcon icon="ri-user-line" class="me-2" />
            Información del Paciente
          </VCardTitle>
          <VDivider class="mb-3"></VDivider>
          <VCardText>
            <VRow>
              <VCol cols="12" md="6">
                <div class="d-flex mb-3">
                  <div class="me-3">
                    <VIcon size="24" color="primaryW" icon="ri-profile-line"></VIcon>
                  </div>
                  <div>
                    <div class="text-subtitle-2 font-weight-medium">Nombre completo:</div>
                    <div>{{ formData.firstName }} {{ formData.secondName }} {{ formData.firstLastName }} {{ formData.secondLastName }}</div>
                  </div>
                </div>
                
                <div class="d-flex">
                  <div class="me-3">
                    <VIcon size="24" color="primary" icon="ri-file-list-line"></VIcon>
                  </div>
                  <div>
                    <div class="text-subtitle-2 font-weight-medium">Documento:</div>
                    <div>{{
                      type_documents.find(t => t.id === formData.documentType)?.code || 
                      getDocumentCode(type_documents.find(t => t.id === formData.documentType)?.name) || 
                      '' 
                    }} {{ formData.documentNumber }}</div>
                  </div>
                </div>
              </VCol>
              
              <VCol cols="12" md="6">
                <div class="d-flex mb-3">
                  <div class="me-3">
                    <VIcon size="24" color="primary" icon="ri-phone-line"></VIcon>
                  </div>
                  <div>
                    <div class="text-subtitle-2 font-weight-medium">Teléfono:</div>
                    <div>{{ formData.phone || 'No registrado' }}</div>
                  </div>
                </div>
                

                <div class="d-flex">
                  <div class="me-3">
                    <VIcon size="24" color="primary" icon="ri-calendar-line"></VIcon>
                  </div>
                  <div>
                    <div class="text-subtitle-2 font-weight-medium">Fecha de Nacimiento:</div>
                    <div>{{ formData.birthDate || 'No registrada' }}</div>
                  </div>
                </div>
              </VCol>
            </VRow>
            
            <VDivider class="my-4"></VDivider>
            
            <!-- Campo de observación -->
            <VTextarea
              v-model="formData.observation"
              label="Observación (Opcional)"
              rows="2"
              hide-details
              class="mb-4"
              placeholder="Ingrese una observación sobre la penalización"
              variant="outlined"
              density="comfortable"
            ></VTextarea>
            
            <!-- Campo de curso de sanción -->
            <VSelect
              v-model="formData.sanctionCourse"
              label="Curso de capacitación"
              :items="trainingCourses"
              item-title="name"
              item-value="id"
              required
              variant="outlined"
              density="comfortable"
              hide-details
              placeholder="Seleccione un curso"
              prepend-inner-icon="ri-book-open-line"
            ></VSelect>
          </VCardText>
        </VCard>
        
        <!-- Botones de acción -->
        <div class="d-flex justify-end gap-3 mt-5">
          <VBtn 
            color="primary" 
            prepend-icon="ri-check-line"
            @click="activatePenalty"
          >
            Guardar
          </VBtn>
        </div>
      </div>
    </VCardText>
  </VCard>
  </VDialog>
</template>

<style lang="scss">
.refer-link-input {
  .v-field--appended {
    padding-inline-end: 0;
  }

  .v-field__append-inner {
    padding-block-start: 0.125rem;
  }
}

.no-bullets {
  list-style: none;
  margin: 0;
  padding: 0;
}

.fixed-select .v-select__selections {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

</style>
