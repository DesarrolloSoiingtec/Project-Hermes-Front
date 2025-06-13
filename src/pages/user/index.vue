<template>
    <div class="public-page">
      <div class="header">
        <div class="header-content">
          <img src="https://www.clinicamedyser.com.co/wp-content/uploads/2022/02/clinica-medyser.png" alt="Medyser Logo" class="logo" />
          <a href="https://clinicamedyser.com.co/" class="app-link">clinicamedyser.com.co</a>
        </div>
      </div>
  
      <div class="content-container">
        <h1 class="title">CAPACITACIÓN PEDAGOGICA</h1>
        <h2 class="subtitle" style="color: #0099af;">Pacientes</h2>
  
        <div class="description-text">
          <p>
            ¡Hola! Bienvenido al sistema de capacitación pedagógica para citas médicas de Medyser IPS SAS.<br>
            <br>
            Sabemos que no pudo asistir a la cita médica y que no nos avisaste con tiempo. En Medyser entendemos que pueden surgir imprevistos, pero también es muy importante que podamos contar con tu compromiso. Así ayudamos a que otros pacientes también reciban atención a tiempo.<br>
            <br>
            Para que puedas agendar una nueva cita, te invitamos a hacer un curso corto y un pequeño examen. Esto te ayudará a recordar por qué es tan importante asistir puntualmente o avisar con anticipación si no puedes venir.<br>
            <br>
            Gracias por tu comprensión y por seguir cuidando tu salud con nosotros. <br>
          </p>
        </div>
  
        <VCard class="login-card" flat>
          <VCardText>
            <VForm 
              ref="refForm"
              @submit.prevent="handleLogin"
            >
              <VRow>
                <VCol cols="12">
                  <div class="input-row">
                    <VSelect
                      v-model="documentType"
                      :items="documentTypes"
                      item-title="name"
                      item-value="id"
                      :loading="loading"
                      :disabled="loading"
                      label="Tipo de documento"
                      placeholder="Seleccione"
                      :rules="[v => !!v || 'Tipo de documento es requerido']"
                      class="document-type-select"
                      @update:model-value="clearError"
                    />
                    
                    <VTextField
                      v-model="documentNumber"
                      label="Número de documento"
                      placeholder="Ingrese su número"
                      :rules="[v => !!v || 'Número de documento es requerido']"
                      class="document-number-input"
                      @update:model-value="clearError"
                    />
                  </div>
                </VCol>
  
                <VCol cols="12">
                  <VAlert v-if="error" type="error" variant="tonal" class="alert-error">
                    {{ error }}
                  </VAlert>
                </VCol>
  
                <VCol cols="12" class="text-center">
                  <VBtn color="primary"
                    type="submit" 
                    :loading="loginLoading">
                    Aceptar
                  </VBtn>
                </VCol>
              </VRow>
            </VForm>
          </VCardText>
        </VCard>
        
        <div class="help-link">
          <RouterLink to="/ayuda">¿Necesitas ayuda?</RouterLink>
        </div>
      </div>
  
      <!-- Modal para mensaje de estado 201 -->
      <VDialog v-model="showModal" max-width="500">
        <VCard>
          <VCardTitle class="modal-title">
            <VIcon icon="ri-information-line" color="primary" class="modal-icon" />
            Información
          </VCardTitle>
          <VCardText class="modal-text">
            No se ha encontrado ninguna penalización activa
          </VCardText>
          <VCardActions class="modal-actions">
            <VSpacer></VSpacer>
            <VBtn color="primary" @click="showModal = false">
              Aceptar
            </VBtn>
          </VCardActions>
        </VCard>
      </VDialog>

      <!-- Modal de confirmación -->
      <VDialog v-model="showConfirmModal" max-width="500">
        <VCard class="confirmation-dialog">
          <VCardTitle class="modal-title">
            <VIcon icon="ri-question-line" color="primary" class="modal-icon" size="large" />
            Confirmación
          </VCardTitle>
          <VCardText class="modal-text confirmation-text">
            ¿Está seguro que desea continuar con el proceso de Capacitación pedagógica?
          </VCardText>
          <VCardActions class="modal-actions confirmation-actions">
            <div class="button-container">
              <VBtn color="error" variant="outlined" class="mr-3 cancel-btn" @click="showConfirmModal = false">
                Cerrar
              </VBtn>
              <VBtn color="primary" class="continue-btn" @click="confirmLogin">
                Continuar
              </VBtn>
            </div>
          </VCardActions>
        </VCard>
      </VDialog>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  
  defineOptions({
    layout: 'blank',
  })
  
  const router = useRouter()
  const documentType = ref('')
  const documentNumber = ref('')
  const documentTypes = ref([])
  const loading = ref(false)
  const loginLoading = ref(false)
  const error = ref(null)
  const showModal = ref(false)
  const showConfirmModal = ref(false)
  
  const fallbackDataNotAvailable = [{ name: 'DATA NOT AVAILABLE', id: 0, disabled: true }];
  
  // Clear error message when user starts typing
  const clearError = () => {
    if (error.value) {
      error.value = null
    }
  }
  
  const fetchDocumentTypes = async () => {
    loading.value = true
    error.value = null
    
    try {
      const response = await $api('/p1Q2r3-S4t5U6-V7w8X9-Y0z1A2-B3c4D5/users/documents', {
        method: 'GET',
        onResponseError({ response }) {
          console.error('Error fetching document types:', response)
        }
      })
      
      if (response && Array.isArray(response)) {
        documentTypes.value = response.map(doc => ({
          ...doc,
          name: doc.name.toUpperCase()
        }))
        console.log('Tipos de documento:', documentTypes.value)
        
        // Buscar y establecer cédula de ciudadanía como valor predeterminado
        const cedulaType = documentTypes.value.find(doc => 
          doc.name === 'CÉDULA DE CIUDADANÍA' || 
          doc.name === 'CEDULA DE CIUDADANIA' ||
          (doc.name.includes('CEDULA') && doc.name.includes('CIUDADANIA'))
        )
        
        if (cedulaType) {
          documentType.value = cedulaType.id
          console.log('Tipo de documento predeterminado establecido:', cedulaType.name)
        }
      } else {
        documentTypes.value = fallbackDataNotAvailable;
      }
    } catch (error) {
      error.value = 'No se pudieron cargar los tipos de documento'
      documentTypes.value = fallbackDataNotAvailable;
    } finally {
      loading.value = false
    }
  }
  
  const handleLogin = async () => {
    if (!documentType.value || !documentNumber.value) {
      error.value = 'Por favor, complete todos los campos'
      return
    }
    
    // Show confirmation modal instead of proceeding directly
    showConfirmModal.value = true
  }
  
  const confirmLogin = async () => {
    // Close confirmation modal
    showConfirmModal.value = false
    
    loginLoading.value = true
    error.value = null
    
    try {
      const url = `/f3G4h5-I6j7K8-L9m0N1-O2p3Q4-R5s6T7/login/trained?document_type=${documentType.value}&document_number=${documentNumber.value}`
      
      const response = await $api(url, {
        method: 'GET',
        onResponseError({ response }) {
          error.value = 'Error al validar sus credenciales. Por favor, intente nuevamente.'
        }
      })
      
      // Agregar console.log para ver la respuesta del backend
      console.log('Respuesta del backend:', response)
      
      if (response && response.message === 'Ingreso autorizado') {
        // Guardar todos los datos del paciente en localStorage
        const userData = {
          documentType: documentType.value,
          documentNumber: documentNumber.value,
          documentTypeName: documentTypes.value.find(doc => doc.id === documentType.value)?.name || 'Tipo de documento no encontrado',
          // Guardar todos los datos que vienen del backend
          ...response.data,
          // Mantener los datos específicos para compatibilidad con código existente
          person: response.data.person,
          patient: response.data.patient
        }
        
        // Guardar en localStorage y mostrar en consola para verificación
        localStorage.setItem('invitado', JSON.stringify(userData))
        console.log('Datos guardados en localStorage:', userData)
        
        router.push('/dashboard-usuarios') 
      } else if (response && response.status === 201) {
        showModal.value = true
      } else {
        error.value = 'Respuesta inesperada del servidor'
      }
    } catch (err) {
      console.log('Respuesta del backend:', err.response._data.message)
      error.value = err.response._data.message;
    } finally {
      loginLoading.value = false
    }
  }
  
  onMounted(() => {
    fetchDocumentTypes()
  })
  </script>
  
  <style scoped>
  /* Variables de color */
  :root {
    --primary-color: #0078d4;
    --secondary-color: #333;
    --background-color: #f4f6f9;
    --card-background: #ffffff;
    --border-color: #e0e0e0;
    --text-color: #555;
    --link-color: #0078d4;
  }
  
  /* Estilos globales */
  .public-page {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    background: var(--background-color);
    font-family: 'Roboto', sans-serif;
    color: var(--text-color);
  }
  
  /* Header */
  .header {
    background: #f7f7f9; /* Solid white background */
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    padding: 1rem 2rem;
    position: sticky;
    top: 0;
    z-index: 10;
  }
  
  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    max-width: 1200px;
    margin: 0 auto;
  }
  
  .logo {
    height: 45px;
    transition: transform 0.3s ease;
  }
  
  .logo:hover {
    transform: scale(1.05);
  }
  
  .app-link {
    color: var(--link-color);
    text-decoration: none;
    font-size: 1rem;
    font-weight: 500;
  }
  
  /* Contenedor principal */
  .content-container {
    background: var(--card-background);
    max-width: 800px;
    width: 100%;
    margin: 2rem auto;
    padding: 2rem;
    border-radius: 8px;
  }
  
  .title {
    font-size: 2rem;
    text-align: center;
    margin-bottom: 0.5rem;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--secondary-color);
  }
  
  .subtitle {
    font-size: 1.4rem;
    text-align: center;
    margin-bottom: 1.5rem;
    font-weight: 400;
    color: var(--secondary-color);
  }
  
  .description-text {
    font-size: 1rem;
    text-align: justify;
    margin-bottom: 2rem;
    line-height: 1.6;
    color: var(--text-color);
  }
  
  .description-text p {
    text-align-last: center;
  }
  /* Login card */
  .login-card {
    width: 100%;
    box-shadow: none;
    background: transparent;
    margin-bottom: 1rem;
  }
  
  .input-row {
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
  }
  
  .document-type-select {
    flex: 1;
    min-width: 180px;
    width: calc(50% - 0.5rem);
  }
  
  
  .document-number-input {
    flex: 1;
    min-width: 180px;
    width: calc(50% - 0.5rem);
  }
  
  /* Alerta de error */
  .alert-container {
    min-height: 60px;
    display: flex;
    align-items: center;
  }
  
  .alert-error {
    width: 100%;
    margin-bottom: 0;
  }
  
  /* Botón de envío */
  .submit-btn {
    padding: 0.8rem 2rem;
    font-size: 1rem;
    font-weight: 500;
    border-radius: 4px;
    min-width: 120px;
  }
  
  /* Enlace de ayuda */
  .help-link {
    margin-top: 1.5rem;
    text-align: center;
  }
  
  .help-link a {
    color: var(--link-color);
    text-decoration: none;
    font-weight: 500;
  }
  
  .help-link a:hover {
    text-decoration: underline;
  }
  
  /* Modal */
  .modal-title {
    display: flex;
    align-items: center;
    font-size: 1.25rem;
    font-weight: 600;
  }
  
  .modal-icon {
    margin-right: 0.5rem;
  }
  
  .modal-text {
    font-size: 1rem;
    color: var(--text-color);
  }
  
  .modal-actions {
    padding-top: 0;
  }
  
  /* Confirmation Dialog Styles */
  .confirmation-dialog {
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  }
  
  .confirmation-text {
    padding: 1rem 1.5rem;
    font-size: 1.1rem;
    text-align: center;
    color: var(--secondary-color);
  }
  
  .confirmation-actions {
    padding: 1rem 1.5rem 1.5rem;
  }
  
  .button-container {
    display: flex;
    justify-content: center;
    width: 100%;
  }
  
  .cancel-btn, .continue-btn {
    min-width: 120px;
    font-weight: 500;
    letter-spacing: 0.5px;
    border-radius: 6px;
  }
  
  /* Responsividad */
  @media (max-width: 600px) {
    .input-row {
      flex-direction: column;
    }
    
    .document-type-select,
    .document-number-input {
      width: 100%;
      min-width: 100%;
    }
    
    .content-container {
      padding: 1.5rem;
      margin: 1rem;
      width: auto;
    }
    
    .title {
      font-size: 1.8rem;
    }
    
    .subtitle {
      font-size: 1.2rem;
    }
    
    .description-text {
      font-size: 0.95rem;
    }
    
    .login-card {
      margin-bottom: 0.5rem;
    }
    
    .v-btn {
      min-width: 150px;
      padding: 0.8rem 1.5rem;
    }
  }
  </style>
  