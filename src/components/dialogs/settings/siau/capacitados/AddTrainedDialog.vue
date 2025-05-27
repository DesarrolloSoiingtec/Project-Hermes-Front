<template>
    <VDialog
      :model-value="props.isDialogVisible"
      max-width="750"
      @update:model-value="dialogVisibleUpdate"
    >
      <VCard class="refer-and-earn-dialog pa-sm-6">
        <!-- Close dialog button -->
        <DialogCloseBtn
          variant="text"
          size="default"
          @click="emit('update:isDialogVisible', false)"
        />
  
        <VCardText class="pa-5">
          <!-- Title -->
          <div class="mb-6">
            <h4 class="text-h4 text-center mb-2">
              Crear Capacitación por Paciente
            </h4>
          </div>
  
          <!-- Buscador de paciente -->
          <div class="mb-6">
            <h5 class="text-h6 mb-4">Buscar Paciente</h5>
            <VRow>
              <VCol cols="12" md="5" lg="5">
                <VSelect
                  v-model="formData.documentType"
                  :items="type_documents"
                  item-title="name"
                  item-value="id"
                  label="Tipo de Documento"
                  variant="outlined"
                  density="compact"
                  :loading="isLoadingDocTypes"
                  @keydown.enter="handleEnterKey"
                />
              </VCol>
              <VCol cols="12" md="5" lg="5">
                <VTextField
                  v-model="formData.documentNumber"
                  label="Número de Documento"
                  variant="outlined"
                  density="compact"
                  @keydown.enter="handleEnterKey"
                />
              </VCol>
              <VCol cols="12" md="2" lg="2" class="d-flex align-center">
                <VBtn 
                  color="primary" 
                  :loading="isSearching" 
                  :disabled="!formData.documentType || !formData.documentNumber"
                  @click="searchPatient"
                  class="px-4"
                >
                  Buscar
                </VBtn>
              </VCol>
            </VRow>
            
            <!-- Mensaje de búsqueda -->
            <div v-if="searchMessage" class="mt-2">
              <VAlert 
                :color="isSearchError ? 'error' : 'primary'" 
                :icon="isSearchError ? 'ri-error-warning-line' : 'ri-information-2-line'" 
                variant="tonal"
                class="mb-0"
              >
                {{ searchMessage }}
              </VAlert>
            </div>
          </div>
          
          <!-- Formulario de capacitación cuando el usuario es encontrado -->
          <FormTrainedDialog 
            v-if="patientData && !showSecondForm" 
            :patient-data="patientData"
            :existing-patient="existingPatientData"
            @submit-success="handleFormSubmitSuccess"
            @reset-form="resetAll"
          />
          
          <!-- Segundo formulario después de completar el primero -->
          <FormP2TrainedDialog 
            v-if="showSecondForm" 
            @submit-success="handleFinalSubmit"
            :reset-trigger="!props.isDialogVisible"
          />
        </VCardText>
      </VCard>
    </VDialog>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue'
  import FormTrainedDialog from '@/components/dialogs/settings/siau/capacitados/FormTrainedDialog.vue'
  import FormP2TrainedDialog from '@/components/dialogs/settings/siau/capacitados/FormP2TrainedDialog.vue'
  
  const props = defineProps({
    isDialogVisible: {
      type: Boolean,
      required: true,
    },
  })
  
  const emit = defineEmits(['update:isDialogVisible', 'addSanctioned'])
  
  const resetAll = () => {
    // Limpiar datos del buscador
    formData.value.documentType = ''
    formData.value.documentNumber = ''
    searchMessage.value = ''
    isSearchError.value = false
    patientData.value = null
    existingPatientData.value = null
    showSecondForm.value = false
    // Si tienes más estados que limpiar, agrégalos aquí
  }
  
  // Modifica el método que maneja el cierre del modal
  const dialogVisibleUpdate = (value) => {
    emit('update:isDialogVisible', value)
    if (!value) {
      resetAll()
    }
  }
  
  // Referencia para tipos de documentos
  const type_documents = ref([])
  const isLoadingDocTypes = ref(false)
  
  // Estado para la búsqueda
  const isSearching = ref(false)
  const searchMessage = ref('')
  const isSearchError = ref(false)
  const patientData = ref(null)
  const existingPatientData = ref(null)  // Nueva referencia para almacenar la respuesta completa
  
  // Estado para controlar qué formulario mostrar
  const showSecondForm = ref(false)
  
  // Datos del formulario
  const formData = ref({
    documentType: '',
    documentNumber: '',
  })
  
  // Función para manejar la tecla Enter
  const handleEnterKey = () => {
    if (formData.value.documentType && formData.value.documentNumber && !isSearching.value) {
      searchPatient()
    }
  }
  
  // Función para obtener los tipos de documentos
  const fetchDocumentTypes = async () => {
    isLoadingDocTypes.value = true
    try {
      const response = await $api('/zX7yW-V8uT6-SrQ9P-LmNo3-KjHg1/documents', {
        method: 'GET',
        onResponseError({ response }) {
          console.error('Error al obtener tipos de documentos:', response)
        }
      })
      
      console.log('Respuesta de tipos de documentos:', response)
      
      if (response && Array.isArray(response)) {
        // La respuesta es directamente un array de tipos de documentos
        type_documents.value = response
      } else {
        console.warn('Formato de respuesta inesperado para tipos de documentos:', response)
        // Valores predeterminados en caso de error
        type_documents.value = [
          { id: 11, name: 'Not available' }
        ]
      }
    } catch (error) {
      console.error('Error al obtener tipos de documentos:', error)
      // Valores predeterminados en caso de error
      type_documents.value = [
        { id: 11, name: 'Not available' }
      ]
    } finally {
      isLoadingDocTypes.value = false
    }
  }
  
  // Función para buscar paciente
  const searchPatient = async () => {
    // Validar que se hayan ingresado los datos necesarios
    if (!formData.value.documentType || !formData.value.documentNumber) {
      searchMessage.value = 'Por favor ingrese tipo y número de documento'
      isSearchError.value = true
      return
    }
    
    isSearching.value = true
    searchMessage.value = ''
    patientData.value = null
    
    try {
      const response = await $api('/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/trained', {
        method: 'GET',
        params: {
          document_type_id: formData.value.documentType,
          document_number: formData.value.documentNumber
        },
        onResponseError({ response }) {
          console.error('Error al buscar paciente:', response)
          
          // Manejar error específico de tipo de documento diferente
          if (response && response.status === 422) {
            searchMessage.value = response.data?.message || 'El número de documento ya existe pero con un tipo de documento diferente.'
            isSearchError.value = true
          } else {
            searchMessage.value = 'Error al buscar paciente. Por favor intente nuevamente.'
            isSearchError.value = true
          }
        }
      })
      
      console.log('Respuesta de búsqueda de paciente:', response)
      
      // Si la respuesta es exitosa, el usuario existe
      if (response && response.person) {
        patientData.value = response.person
        existingPatientData.value = response  // Guardar la respuesta completa
        searchMessage.value = 'Usuario registrado.'
        isSearchError.value = false
      } else {
        // Si no hay datos de persona, el usuario no existe
        patientData.value = {
          document_type_id: formData.value.documentType,
          document_number: formData.value.documentNumber
        }
        existingPatientData.value = null  // No hay paciente existente
        searchMessage.value = 'Usuario no registrado. Complete el formulario para registrarlo.'
        isSearchError.value = false
      }
      
    } catch (error) {
      console.error('Error al buscar paciente:', error)
      searchMessage.value = 'El número de documento ya existe pero con un tipo de documento diferente.'
      isSearchError.value = true
    } finally {
      isSearching.value = false
    }
  }
  
  // Manejar el éxito del envío del primer formulario
  const handleFormSubmitSuccess = (data) => {
    console.log('Datos del primer formulario recibidos:', data)
    
    // Cambiar al segundo formulario en lugar de cerrar el diálogo
    showSecondForm.value = true
  }
  
  // Manejar el éxito del envío del segundo formulario
  const handleFinalSubmit = (data) => {
    console.log('Datos del segundo formulario recibidos:', data)
    
    // Notificar al componente padre
    emit('addSanctioned')
    
    // Ahora sí cerrar el diálogo
    emit('update:isDialogVisible', false)
  
    // Limpiar los campos del buscador y estados
    resetAll()
  }
  
  // Cargar datos al montar el componente
  onMounted(() => {
    fetchDocumentTypes()
  })
  </script>
  
  <style lang="scss" scoped>
  .refer-and-earn-dialog {
    position: relative;
  }
  </style>
  