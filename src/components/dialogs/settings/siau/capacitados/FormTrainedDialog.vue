<template>
  <div class="form-trained-container">
    <!-- Alerta para mensajes de éxito o error -->
    <VAlert
      v-if="showAlert"
      :color="alertType"
      :icon="alertIcon"
      variant="tonal"
      class="mb-4"
      closable
      @click:close="showAlert = false"
    >
      {{ alertMessage }}
    </VAlert>
    
    <h5 class="text-h6 mb-4">Datos del Paciente</h5>
    
    <VForm ref="form" @submit.prevent="nextStep">
      <!-- Nombres -->
      <VRow>
        <VCol cols="12" md="6">
          <VTextField
            v-model="formData.first_name"
            label="Primer Nombre"
            variant="outlined"
            density="compact"
            :rules="[v => !!v || 'El primer nombre es requerido']"
            required
          />
        </VCol>
        <VCol cols="12" md="6">
          <VTextField
            v-model="formData.second_name"
            label="Segundo Nombre"
            variant="outlined"
            density="compact"
          />
        </VCol>
      </VRow>
      
      <!-- Apellidos -->
      <VRow>
        <VCol cols="12" md="6">
          <VTextField
            v-model="formData.first_lastname"
            label="Primer Apellido"
            variant="outlined"
            density="compact"
            :rules="[v => !!v || 'El primer apellido es requerido']"
            required
          />
        </VCol>
        <VCol cols="12" md="6">
          <VTextField
            v-model="formData.second_lastname"
            label="Segundo Apellido"
            variant="outlined"
            density="compact"
          />
        </VCol>
      </VRow>
      
      <!-- Correo y Teléfono -->
      <VRow>
        <VCol cols="12" md="6">
          <VTextField
            v-model="formData.email_patient"
            label="Correo Electrónico"
            variant="outlined"
            density="compact"
            :rules="[
              v => !!v || 'El correo electrónico es requerido',
              v => /.+@.+\..+/.test(v) || 'El correo electrónico debe ser válido'
            ]"
            required
          />
        </VCol>
        <VCol cols="12" md="6">
          <VTextField
            v-model="formData.phone"
            label="Teléfono"
            variant="outlined"
            density="compact"
            :rules="[v => !!v || 'El teléfono es requerido']"
            required
          />
        </VCol>
      </VRow>
      
      <!-- Fecha de Nacimiento y Género -->
      <VRow>
        <VCol cols="12" md="6">
          <VTextField
            v-model="formData.birth_date"
            type="date"
            label="Fecha de Nacimiento"
            placeholder="YYYY-MM-DD"
            prepend-inner-icon="ri-calendar-line"
            density="comfortable"
            variant="outlined"
            :rules="[v => !!v || 'La fecha de nacimiento es requerida']"
            required
          />
        </VCol>
        <VCol cols="12" md="6">
          <VSelect
            v-model="formData.gender"
            :items="genderOptions"
            item-title="text"
            item-value="value"
            label="Género"
            variant="outlined"
            density="compact"
            :rules="[v => !!v || 'El género es requerido']"
            required
          />
        </VCol>
      </VRow>
      
      <!-- Convenios del Paciente (Píldoras) -->
      <div class="mt-4 mb-2">
        <h6 class="text-subtitle-1 mb-2">Convenios del Paciente</h6>
        
        <div class="d-flex flex-wrap gap-1 mb-3">
          <!-- Píldoras de convenios existentes -->
          <template v-if="patientAgreements.length > 0">
            <VChip
              v-for="agreement in patientAgreements"
              :key="agreement.id"
              color="secondary"
              variant="outlined"
              class="ma-1"
            >
            {{ agreement.apbName }} - {{ agreement.name }}
            </VChip>
          </template>
          <VChip v-if="apbs.length === 0" color="grey" variant="outlined" class="ma-1">
            No hay APBs disponibles
          </VChip>
          
          <!-- Píldora para añadir convenio (siempre al final) -->
          <VChip
            v-if="!showAgreementForm"
            color="primary"
            variant="elevated"
            class="ma-1 cursor-pointer"
            @click="showAgreementForm = true"
            prepend-icon="ri-add-line"
          >
            Añadir convenio
          </VChip>
          <VChip
            v-else
            color="error"
            variant="elevated"
            class="ma-1 cursor-pointer"
            @click="showAgreementForm = false"
            prepend-icon="ri-close-line"
          >
            Cancelar
          </VChip>
        </div>
      </div>
      
      <!-- Formulario para añadir convenio (condicional) -->
      <div v-if="showAgreementForm" class="mt-3 pa-3 bg-grey-lighten-4 rounded">
        <VRow>
          <VCol cols="12" md="6">
            <VSelect
              v-model="newAgreement.health_provider"
              :items="apbs"
              item-title="name"
              item-value="id"
              label="APB"
              variant="outlined"
              density="compact"
              :loading="isLoadingAPBs"
              @update:model-value="updateAgreements"
            />
          </VCol>
          <VCol cols="12" md="6">
            <VSelect
              v-model="newAgreement.agreement"
              :items="agreements"
              item-title="name"
              item-value="id"
              label="Convenio"
              variant="outlined"
              density="compact"
              :disabled="!newAgreement.health_provider || agreements.length === 0"
            />
          </VCol>
        </VRow>
      </div>
      
      <!-- Botones de acción -->
      <div class="d-flex justify-end mt-4">
        <VBtn
          v-if="!showAgreementForm"
          color="secondary"
          class="mr-2"
          @click="saveForm"
          :loading="isSaving"
          :disabled="!isFormValid"
        >
          Guardar
        </VBtn>
        <VBtn
          color="primary"
          type="submit"
          :loading="isSubmitting"
          :disabled="!isFormValid || (showAgreementForm && (!newAgreement.health_provider || !newAgreement.agreement))"
        >
          Siguiente
        </VBtn>
      </div>
    </VForm>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'

const props = defineProps({
  patientData: {
    type: Object,
    default: () => null
  },
  existingPatient: {
    type: Object,
    default: () => null
  }
})

const emit = defineEmits(['submit-success'])

// Estado del formulario
const form = ref(null)
const isSubmitting = ref(false)
const isSaving = ref(false)
const isLoadingAPBs = ref(false)
const showAgreementForm = ref(false)

// Variables para la alerta
const showAlert = ref(false)
const alertMessage = ref('')
const alertType = ref('success')
const alertIcon = ref('ri-check-line')

// Función para mostrar la alerta
const showAlertMessage = (message, type = 'success', icon = 'ri-check-line') => {
  alertMessage.value = message
  alertType.value = type
  alertIcon.value = icon
  showAlert.value = true
  
  // Cerrar automáticamente después de 3 segundos
  setTimeout(() => {
    showAlert.value = false
  }, 3000)
}

// Opciones para el género
const genderOptions = [
  { text: 'Masculino', value: 'M' },
  { text: 'Femenino', value: 'F' }
]

// Datos para APBs y convenios
const apbs = ref([])
const agreements = ref([])
const patientAgreements = ref([])

// Nuevo acuerdo a añadir
const newAgreement = ref({
  health_provider: '',
  agreement: ''
})

// Datos del formulario
const formData = ref({
  document_type_id: '',
  document_number: '',
  first_name: '',
  second_name: '',
  first_lastname: '',
  second_lastname: '',
  email_patient: '',
  phone: '',
  birth_date: '',
  gender: '',
  health_provider: '',
  agreement: '',
  specialty: '',
  service: '',
  doctor: '',
  service_concept: '',
  appointment_date: '',
  appointment_time: '',
  observation: '',
  sanction_course: ''
})

// Cargar datos del paciente existente o del patientData proporcionado
const loadPatientData = () => {
  console.log('Props recibidos:', props)
  
  // Si hay un paciente existente, cargar sus datos
  if (props.existingPatient?.person) {
    const person = props.existingPatient.person
    
    console.log('Datos recibidos del paciente existente:', person)
    
    // Mapear los datos del paciente existente al formato del formulario
    formData.value = {
      ...formData.value,
      document_type_id: person.legal_document_type_id || '',
      document_number: person.document_number || '',
      first_name: person.name || '',  // Nombre viene en el campo 'name'
      second_name: person.second_name || '',
      first_lastname: person.lastname || '',  // Apellido viene en el campo 'lastname'
      second_lastname: person.second_lastname || '',
      email_patient: person.email_patient || '',
      phone: person.phone || '',
      birth_date: person.birthday || '',  // Fecha de nacimiento viene en 'birthday'
      gender: person.gender || '',
      // Mantener los demás campos como están
    }
    
    console.log('Datos del paciente existente cargados:', formData.value)
  } 
  // Si no hay paciente existente pero hay patientData, usar esos datos
  else if (props.patientData) {
    console.log('Datos recibidos de patientData:', props.patientData)
    
    formData.value = {
      ...formData.value,
      document_type_id: props.patientData.document_type_id || '',
      document_number: props.patientData.document_number || '',
      first_name: props.patientData.first_name || '',
      second_name: props.patientData.second_name || '',
      first_lastname: props.patientData.first_lastname || '',
      second_lastname: props.patientData.second_lastname || '',
      email_patient: props.patientData.email_patient || '',
      phone: props.patientData.phone || '',
      birth_date: props.patientData.birth_date || '',
      gender: props.patientData.gender || '',
      health_provider: props.patientData.health_provider || '',
      agreement: props.patientData.agreement || '',
      // Mantener los demás campos como están
    }
    
    console.log('Datos del patientData cargados:', formData.value)
  }
}

// Verificar si el formulario es válido para habilitar el botón de siguiente
const isFormValid = computed(() => {
  const requiredFields = ['first_name', 'first_lastname', 'email_patient', 'phone', 'birth_date', 'gender']
  
  // Verificar campos básicos
  const basicFieldsValid = requiredFields.every(field => !!formData.value[field])
  
  // Verificar si hay convenios existentes o si hay un nuevo convenio completo
  const agreementsValid = patientAgreements.value.length > 0 || 
                         (showAgreementForm.value && newAgreement.value.health_provider && newAgreement.value.agreement)
  
  return basicFieldsValid && agreementsValid
})

// Función para obtener las APBs
const fetchAPBs = async () => {
  isLoadingAPBs.value = true
  try {
    const response = await $api('/a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/get/apb', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener APBs:', response)
      }
    })
    
    console.log('Respuesta de APBs:', response)
    
    if (response && response.success && Array.isArray(response.data)) {
      // La respuesta tiene las APBs en la propiedad data
      apbs.value = response.data
    } else if (response && Array.isArray(response)) {
      // La respuesta es directamente un array de APBs
      apbs.value = response
    } else {
      console.warn('Formato de respuesta inesperado para APBs:', response)
      // Valores predeterminados en caso de error
      apbs.value = [
        { id: 1, name: 'SURA EPS' },
        { id: 2, name: 'NUEVA EPS' },
        { id: 3, name: 'SALUD TOTAL' },
        { id: 4, name: 'SANITAS' }
      ]
    }
    
    // Después de cargar las APBs, verificar si hay convenios para cargar
    loadPatientAgreements()
  } catch (error) {
    console.error('Error al obtener APBs:', error)
    // Valores predeterminados en caso de error
    apbs.value = [
      { id: 1, name: 'SURA EPS' },
      { id: 2, name: 'NUEVA EPS' },
      { id: 3, name: 'SALUD TOTAL' },
      { id: 4, name: 'SANITAS' }
    ]
  } finally {
    isLoadingAPBs.value = false
  }
}

// Función para cargar los convenios del paciente
const loadPatientAgreements = () => {
  // Limpiar los convenios actuales
  patientAgreements.value = []
  
  // Si el paciente ya tiene un convenio (desde patientData), añadirlo a la lista
  if (formData.value.health_provider && formData.value.agreement) {
    // Buscar la APB y el convenio en las listas
    const selectedAPB = apbs.value.find(apb => apb.id === formData.value.health_provider)
    const apbName = selectedAPB?.name || 'APB Desconocida'
    
    // Buscar el convenio si la APB tiene convenios
    let agreementName = 'Convenio Existente'
    if (selectedAPB && selectedAPB.agreements && Array.isArray(selectedAPB.agreements)) {
      const selectedAgreement = selectedAPB.agreements.find(agr => agr.id === formData.value.agreement)
      if (selectedAgreement) {
        agreementName = selectedAgreement.name
      }
    }
    
    patientAgreements.value.push({
      id: formData.value.agreement,
      name: agreementName,
      apbId: formData.value.health_provider,
      apbName: apbName
    })
  }
  
  // Si hay convenios existentes del paciente (desde fetchPatientAgreements), 
  // ya estarán en patientAgreements.value
}

// Función para actualizar los convenios cuando se selecciona una APB
const updateAgreements = () => {
  // Limpiar los convenios actuales
  agreements.value = []
  
  // Si no hay APB seleccionada, salir
  if (!newAgreement.value.health_provider) return
  
  // Buscar la APB seleccionada
  const selectedAPB = apbs.value.find(apb => apb.id === newAgreement.value.health_provider)
  
  if (selectedAPB && selectedAPB.agreements && Array.isArray(selectedAPB.agreements)) {
    // Si la APB tiene convenios, asignarlos
    agreements.value = selectedAPB.agreements
  } else {
    console.warn('No se encontraron convenios para la APB seleccionada:', selectedAPB)
    // Valores predeterminados en caso de no encontrar convenios
    agreements.value = [
      { id: 1, name: 'Convenio 1' },
      { id: 2, name: 'Convenio 2' }
    ]
  }
  
  // Limpiar el convenio seleccionado
  newAgreement.value.agreement = ''
}

// Función para guardar el formulario sin pasar al siguiente paso
const saveForm = async () => {
  const { valid } = await form.value.validate()
  
  if (!valid) return
  
  isSaving.value = true
  
  try {
    // Preparar los datos para enviar al servidor
    const dataToSend = {
      document_type_id: formData.value.document_type_id,
      document_number: formData.value.document_number,
      first_name: formData.value.first_name,
      second_name: formData.value.second_name,
      first_lastname: formData.value.first_lastname,
      second_lastname: formData.value.second_lastname,
      email_patient: formData.value.email_patient,
      phone: formData.value.phone,
      birth_date: formData.value.birth_date,
      gender: formData.value.gender,
      user_id: props.existingPatient?.person?.id || null
    }
    
    console.log('Datos a enviar al servidor:', dataToSend)
    
    // Realizar la petición POST al servidor
    const response = await $api('c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/edit/users', {
      method: 'POST',
      body: dataToSend,
      onResponseError({ response }) {
        console.error('Error al guardar los datos del paciente:', response)
        showAlertMessage('Error al guardar los datos. Por favor, inténtelo de nuevo.', 'error', 'ri-error-warning-line')
      }
    })
    
    console.log('Respuesta del servidor:', response)
    
    // Guardar también en localStorage como respaldo
    const dataToSave = {
      formData: formData.value,
      agreements: patientAgreements.value,
      newAgreement: newAgreement.value,
      user_id: props.existingPatient?.person?.id || null
    }
    
    localStorage.setItem('FormAddTrained', JSON.stringify(dataToSave))
    
    // Mostrar alerta de éxito usando el componente VAlert
    showAlertMessage('Datos guardados correctamente', 'success', 'ri-check-line')
    
  } catch (error) {
    console.error('Error al guardar el formulario:', error)
    // Mostrar alerta de error usando el componente VAlert
    showAlertMessage('Error al guardar los datos. Por favor, inténtelo de nuevo.', 'error', 'ri-error-warning-line')
  } finally {
    isSaving.value = false
  }
}

// Función para pasar al siguiente paso
const nextStep = async () => {
  const { valid } = await form.value.validate()
  
  if (!valid) return
  
  // Verificar que haya al menos un convenio o que se esté añadiendo uno nuevo
  if (patientAgreements.value.length === 0 && 
      (!showAgreementForm.value || !newAgreement.value.health_provider || !newAgreement.value.agreement)) {
    showAlertMessage('Debe añadir al menos un convenio', 'warning', 'ri-information-line')
    return
  }
  
  isSubmitting.value = true
  
  try {
    // Si hay un nuevo convenio pendiente de añadir, añadirlo a la lista
    if (showAgreementForm.value && newAgreement.value.health_provider && newAgreement.value.agreement) {
      const selectedAPB = apbs.value.find(apb => apb.id === newAgreement.value.health_provider)
      const selectedAgreement = agreements.value.find(agr => agr.id === newAgreement.value.agreement)
      
      if (selectedAPB && selectedAgreement) {
        // Añadir el convenio a la lista de convenios del paciente
        patientAgreements.value.push({
          id: selectedAgreement.id,
          name: selectedAgreement.name,
          apbId: selectedAPB.id,
          apbName: selectedAPB.name
        })
        
        // Actualizar los datos del formulario con el último convenio añadido
        formData.value.health_provider = selectedAPB.id
        formData.value.agreement = selectedAgreement.id
      }
    }
    
    // Guardar los datos en localStorage antes de continuar
    const dataToSave = {
      formData: formData.value,
      agreements: patientAgreements.value,
      newAgreement: newAgreement.value,
      user_id: props.existingPatient?.person?.id || null
    }
    
    // Convertir a JSON y guardar en localStorage
    localStorage.setItem('FormAddTrained', JSON.stringify(dataToSave))
    console.log('Datos guardados en localStorage:', dataToSave)
    
    // Aquí iría la lógica para enviar los datos al servidor
    console.log('Datos del formulario a enviar:', formData.value)
    console.log('Convenios del paciente:', patientAgreements.value)
    
    // Notificar al componente padre que el envío fue exitoso
    emit('submit-success', {
      formData: formData.value,
      agreements: patientAgreements.value
    })
    
  } catch (error) {
    console.error('Error al procesar el formulario:', error)
  } finally {
    isSubmitting.value = false
  }
}

// Función para obtener los convenios del paciente
const fetchPatientAgreements = async () => {
  try {
    // Verificar si tenemos un ID de usuario para buscar
    const userId = props.existingPatient?.person?.id || null
    
    if (!userId) {
      console.warn('No hay ID de usuario para buscar convenios del paciente')
      return
    }
    
    console.log('Buscando convenios para el paciente con ID:', userId)
    
    const response = await $api('/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/get/agreements/patient', {
      method: 'GET',
      params: {
        user_id: userId  // Corregido: usar userId en lugar de user_id
      },
      onResponseError({ response }) {
        console.error('Error al obtener convenios del paciente:', response)
      }
    })
    
    console.log('Respuesta de convenios del paciente:', response)
    
    // Limpiar los convenios actuales
    patientAgreements.value = []
    
    // Verificar si la respuesta tiene la estructura esperada con 'agreements'
    if (response && response.agreements && Array.isArray(response.agreements)) {
      // Mapear los convenios recibidos al formato esperado
      response.agreements.forEach(agreement => {
        patientAgreements.value.push({
          id: agreement.id,
          name: `${agreement.name} - ${agreement.number}`,
          apbId: agreement.apb_id,
          apbName: getAPBName(agreement.apb_id)
        })
      })
      
      console.log('Convenios del paciente cargados:', patientAgreements.value)
      
      // Si hay al menos un convenio, actualizar los datos del formulario con el primero
      if (patientAgreements.value.length > 0) {
        const firstAgreement = patientAgreements.value[0]
        formData.value.health_provider = firstAgreement.apbId
        formData.value.agreement = firstAgreement.id
      }
    } else if (response && Array.isArray(response)) {
      // Formato alternativo: la respuesta es directamente un array de convenios
      response.forEach(agreement => {
        patientAgreements.value.push({
          id: agreement.id,
          name: `${agreement.name} - ${agreement.number}`,
          apbId: agreement.apb_id,
          apbName: getAPBName(agreement.apb_id)
        })
      })
      
      console.log('Convenios del paciente cargados (formato alternativo):', patientAgreements.value)
      
      // Si hay al menos un convenio, actualizar los datos del formulario con el primero
      if (patientAgreements.value.length > 0) {
        const firstAgreement = patientAgreements.value[0]
        formData.value.health_provider = firstAgreement.apbId
        formData.value.agreement = firstAgreement.id
      }
    } else {
      console.warn('No se encontraron convenios para el paciente o formato inesperado:', response)
    }
  } catch (error) {
    console.error('Error al obtener convenios del paciente:', error)
  }
}

// Función auxiliar para obtener el nombre de la APB por su ID
const getAPBName = (apbId) => {
  const apb = apbs.value.find(a => a.id === apbId)
  return apb ? apb.name : 'APB Desconocida'
}

// Observar cambios en las props para actualizar el formulario
watch(() => props.existingPatient, (newValue) => {
  if (newValue) {
    loadPatientData()
    // Cargar los convenios del paciente después de cargar sus datos
    if (newValue.person?.id) {
      fetchPatientAgreements()
    }
  }
}, { immediate: true })

watch(() => props.patientData, (newValue) => {
  if (newValue && !props.existingPatient) {
    loadPatientData()
  }
}, { immediate: true })

// Cargar datos al montar el componente
onMounted(() => {
  fetchAPBs()
  loadPatientData()
  
  // Verificar si tenemos un ID de usuario para buscar convenios
  if (props.existingPatient?.person?.id) {
    fetchPatientAgreements()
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

.gap-2 {
  gap: 8px;
}

.cursor-pointer {
  cursor: pointer;
}
</style>
