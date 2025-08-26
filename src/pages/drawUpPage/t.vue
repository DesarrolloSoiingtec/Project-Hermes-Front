<template>
  <VCard class="ai-modal-card">
    <!-- Header del Modal -->
    <VCardItem class="ai-header">
      <VCardTitle class="d-flex align-center justify-space-between bt-4">
        <div class="d-flex align-center">
          <VIcon 
            icon="ri-robot-line" 
            color="primary" 
            size="28" 
            class="mr-3"
          />
          <div>
            <h2 class="text-h5 font-weight-bold mb-1">Asistente IA</h2>
            <p class="text-body-2 text-medium-emphasis mb-4">
              Redacta, traduce y corrige textos con inteligencia artificial
            </p>
          </div>
        </div>
        <VBtn
          icon
          variant="text"
          color="error"
          size="small"
          @click="closeModal"
          aria-label="Cerrar modal"
        >
          <VIcon icon="ri-close-line" size="20" />
        </VBtn>
      </VCardTitle>
    </VCardItem>

    <VDivider />

    <!-- Contenido Principal -->
    <VCardText class="pa-0">
      <!-- Navegación de pestañas -->
      <VTabs
        v-model="activeTab"
        color="primary"
        class="ai-tabs"
        grow
      >
        <VTab value="write">
          <VIcon icon="ri-edit-line" start size="18" />
          Redactar
        </VTab>
        <VTab value="translate">
          <VIcon icon="ri-translate-2" start size="18" />
          Traducir
        </VTab>
        <VTab value="correct">
          <VIcon icon="ri-spell-check-line" start size="18" />
          Corregir
        </VTab>
        <VTab value="improve">
          <VIcon icon="ri-magic-line" start size="18" />
          Mejorar
        </VTab>
      </VTabs>

      <VDivider />

      <!-- Contenido de las pestañas -->
      <VWindow v-model="activeTab" class="ai-content">
        <!-- Pestaña de Redacción -->
        <VWindowItem value="write" class="ai-tab-content">
          <div class="pa-6">
            <h3 class="text-h6 font-weight-bold mb-4">✍️ Redactar Texto</h3>
            
            <!-- Tipo de texto -->
            <VSelect
              v-model="writeConfig.type"
              :items="textTypes"
              label="Tipo de texto"
              variant="outlined"
              class="mb-4"
              prepend-inner-icon="ri-file-text-line"
            />

            <!-- Tono -->
            <VSelect
              v-model="writeConfig.tone"
              :items="tones"
              label="Tono del texto"
              variant="outlined"
              class="mb-4"
              prepend-inner-icon="ri-emotion-line"
            />

            <!-- Descripción del contenido -->
            <VTextarea
              v-model="writeConfig.description"
              label="Describe qué quieres escribir"
              placeholder="Ejemplo: Un email profesional para solicitar una reunión con el cliente..."
              variant="outlined"
              rows="4"
              class="mb-4"
              prepend-inner-icon="ri-lightbulb-line"
            />

            <!-- Longitud -->
            <VSlider
              v-model="writeConfig.length"
              :min="1"
              :max="5"
              :ticks="lengthLabels"
              show-ticks="always"
              tick-size="4"
              class="mb-4"
              color="primary"
            >
              <template #prepend>
                <VIcon icon="ri-text" />
              </template>
              <template #append>
                <VIcon icon="ri-file-text-line" />
              </template>
            </VSlider>
            <p class="text-caption text-center text-medium-emphasis mb-4">
              {{ lengthLabels[writeConfig.length] }}
            </p>

            <!-- Botón generar -->
            <VBtn
              @click="generateText"
              color="primary"
              variant="flat"
              size="large"
              :loading="isLoading"
              :disabled="!writeConfig.description"
              block
              prepend-icon="ri-magic-line"
            >
              Generar Texto
            </VBtn>
          </div>
        </VWindowItem>

        <!-- Pestaña de Traducción -->
        <VWindowItem value="translate" class="ai-tab-content">
          <div class="pa-6">
            <h3 class="text-h6 font-weight-bold mb-4">🌐 Traducir Texto</h3>
            
            <!-- Selector de idiomas -->
            <div class="d-flex align-center gap-4 mb-4">
              <VSelect
                v-model="translateConfig.fromLang"
                :items="languages"
                label="Desde"
                variant="outlined"
                class="flex-grow-1"
                prepend-inner-icon="ri-translate-line"
              />
              
              <VBtn
                icon
                variant="text"
                color="primary"
                @click="swapLanguages"
                size="small"
              >
                <VIcon icon="ri-arrow-left-right-line" />
              </VBtn>
              
              <VSelect
                v-model="translateConfig.toLang"
                :items="languages"
                label="Hacia"
                variant="outlined"
                class="flex-grow-1"
                prepend-inner-icon="ri-global-line"
              />
            </div>

            <!-- Texto a traducir -->
            <VTextarea
              v-model="translateConfig.text"
              label="Texto a traducir"
              placeholder="Escribe o pega el texto que deseas traducir..."
              variant="outlined"
              rows="6"
              class="mb-4"
              prepend-inner-icon="ri-file-text-line"
            />

            <!-- Opciones adicionales -->
            <VCheckbox
              v-model="translateConfig.preserveFormat"
              label="Preservar formato original"
              class="mb-4"
            />

            <!-- Botón traducir -->
            <VBtn
              @click="translateText"
              color="primary"
              variant="flat"
              size="large"
              :loading="isLoading"
              :disabled="!translateConfig.text"
              block
              prepend-icon="ri-translate-2"
            >
              Traducir
            </VBtn>
          </div>
        </VWindowItem>

        <!-- Pestaña de Corrección -->
        <VWindowItem value="correct" class="ai-tab-content">
          <div class="pa-6">
            <h3 class="text-h6 font-weight-bold mb-4">✅ Corrección Ortográfica</h3>
            
            <!-- Idioma del texto -->
            <VSelect
              v-model="correctConfig.language"
              :items="languages"
              label="Idioma del texto"
              variant="outlined"
              class="mb-4"
              prepend-inner-icon="ri-global-line"
            />

            <!-- Texto a corregir -->
            <VTextarea
              v-model="correctConfig.text"
              label="Texto a corregir"
              placeholder="Pega aquí el texto que necesitas revisar..."
              variant="outlined"
              rows="8"
              class="mb-4"
              prepend-inner-icon="ri-file-text-line"
            />

            <!-- Opciones de corrección -->
            <div class="mb-4">
              <h4 class="text-subtitle-1 mb-2">Opciones de corrección:</h4>
              <VCheckbox
                v-model="correctConfig.grammar"
                label="Gramática"
                class="mb-1"
              />
              <VCheckbox
                v-model="correctConfig.spelling"
                label="Ortografía"
                class="mb-1"
              />
              <VCheckbox
                v-model="correctConfig.punctuation"
                label="Puntuación"
                class="mb-1"
              />
              <VCheckbox
                v-model="correctConfig.style"
                label="Estilo y coherencia"
                class="mb-1"
              />
            </div>

            <!-- Botón corregir -->
            <VBtn
              @click="correctText"
              color="primary"
              variant="flat"
              size="large"
              :loading="isLoading"
              :disabled="!correctConfig.text"
              block
              prepend-icon="ri-spell-check-line"
            >
              Corregir Texto
            </VBtn>
          </div>
        </VWindowItem>

        <!-- Pestaña de Mejora -->
        <VWindowItem value="improve" class="ai-tab-content">
          <div class="pa-6">
            <h3 class="text-h6 font-weight-bold mb-4">✨ Mejorar Texto</h3>
            
            <!-- Tipo de mejora -->
            <VSelect
              v-model="improveConfig.type"
              :items="improvementTypes"
              label="Tipo de mejora"
              variant="outlined"
              class="mb-4"
              prepend-inner-icon="ri-magic-line"
            />

            <!-- Texto a mejorar -->
            <VTextarea
              v-model="improveConfig.text"
              label="Texto a mejorar"
              placeholder="Introduce el texto que quieres optimizar..."
              variant="outlined"
              rows="6"
              class="mb-4"
              prepend-inner-icon="ri-file-text-line"
            />

            <!-- Objetivo -->
            <VTextarea
              v-model="improveConfig.objective"
              label="Objetivo (opcional)"
              placeholder="Explica qué quieres lograr con el texto mejorado..."
              variant="outlined"
              rows="3"
              class="mb-4"
              prepend-inner-icon="ri-target-line"
            />

            <!-- Botón mejorar -->
            <VBtn
              @click="improveText"
              color="primary"
              variant="flat"
              size="large"
              :loading="isLoading"
              :disabled="!improveConfig.text"
              block
              prepend-icon="ri-magic-line"
            >
              Mejorar Texto
            </VBtn>
          </div>
        </VWindowItem>
      </VWindow>

      <!-- Área de resultados -->
      <div v-if="result" class="result-section">
        <VDivider />
        <div class="pa-6">
          <div class="d-flex align-center justify-space-between mb-4">
            <h3 class="text-h6 font-weight-bold">
              <VIcon icon="ri-check-line" color="success" class="mr-2" />
              Resultado
            </h3>
            <div class="d-flex gap-2">
              <VBtn
                @click="copyResult"
                variant="outlined"
                size="small"
                prepend-icon="ri-clipboard-line"
              >
                Copiar
              </VBtn>
              <VBtn
                @click="clearResult"
                variant="text"
                size="small"
                color="error"
                icon="ri-close-line"
              />
            </div>
          </div>
          
          <VCard variant="tonal" color="success" class="result-card">
            <VCardText>
              <pre class="result-text">{{ result }}</pre>
            </VCardText>
          </VCard>

          <!-- Estadísticas del resultado -->
          <div class="d-flex justify-space-between mt-4 text-caption text-medium-emphasis">
            <span>{{ getWordCount(result) }} palabras</span>
            <span>{{ getCharCount(result) }} caracteres</span>
          </div>
        </div>
      </div>
    </VCardText>

    <VDivider />

    <!-- Footer -->
    <VCardActions class="ai-footer">
      <div class="w-100 d-flex justify-space-between align-center">
        <div class="d-flex align-center">
          <VIcon icon="ri-information-line" size="16" color="grey" class="mr-2" />
          <span class="text-caption text-medium-emphasis">
            Powered by Hermes-IA
          </span>
        </div>
        
        <div class="d-flex align-center ga-2">
          <VBtn
            variant="text"
            size="small"
            prepend-icon="ri-refresh-line"
            @click="resetForm"
            :disabled="isLoading"
          >
            Limpiar
          </VBtn>
          <VBtn
            variant="outlined"
            color="primary"
            size="small"
            prepend-icon="ri-close-line"
            @click="closeModal"
          >
            Cerrar
          </VBtn>
        </div>
      </div>
    </VCardActions>
  </VCard>
</template>

<script setup>
import { ref, computed } from 'vue'

// Definir emisores
const emit = defineEmits(['close'])

// Estado reactivo
const activeTab = ref('write')
const isLoading = ref(false)
const result = ref('')

// Configuraciones para cada pestaña
const writeConfig = ref({
  type: 'email',
  tone: 'professional',
  description: '',
  length: 3
})

const translateConfig = ref({
  fromLang: 'es',
  toLang: 'en',
  text: '',
  preserveFormat: true
})

const correctConfig = ref({
  language: 'es',
  text: '',
  grammar: true,
  spelling: true,
  punctuation: true,
  style: false
})

const improveConfig = ref({
  type: 'clarity',
  text: '',
  objective: ''
})

// Datos estáticos
const textTypes = [
  { title: 'Email profesional', value: 'email' },
  { title: 'Carta formal', value: 'letter' },
  { title: 'Artículo de blog', value: 'blog' },
  { title: 'Descripción de producto', value: 'product' },
  { title: 'Publicación en redes sociales', value: 'social' },
  { title: 'Propuesta comercial', value: 'proposal' },
  { title: 'Comunicado de prensa', value: 'press' },
  { title: 'Contenido creativo', value: 'creative' }
]

const tones = [
  { title: 'Profesional', value: 'professional' },
  { title: 'Amigable', value: 'friendly' },
  { title: 'Formal', value: 'formal' },
  { title: 'Casual', value: 'casual' },
  { title: 'Persuasivo', value: 'persuasive' },
  { title: 'Entusiasta', value: 'enthusiastic' },
  { title: 'Informativo', value: 'informative' },
  { title: 'Empático', value: 'empathetic' }
]

const languages = [
  { title: 'Español', value: 'es' },
  { title: 'Inglés', value: 'en' },
  { title: 'Francés', value: 'fr' },
  { title: 'Alemán', value: 'de' },
  { title: 'Italiano', value: 'it' },
  { title: 'Portugués', value: 'pt' },
  { title: 'Japonés', value: 'ja' },
  { title: 'Chino', value: 'zh' },
  { title: 'Ruso', value: 'ru' },
  { title: 'Árabe', value: 'ar' }
]

const improvementTypes = [
  { title: 'Claridad y coherencia', value: 'clarity' },
  { title: 'Tono y estilo', value: 'tone' },
  { title: 'Estructura y organización', value: 'structure' },
  { title: 'Vocabulario y expresión', value: 'vocabulary' },
  { title: 'Persuasión y impacto', value: 'persuasion' },
  { title: 'Concisión', value: 'concision' },
  { title: 'Fluidez', value: 'fluency' }
]

const lengthLabels = {
  1: 'Muy corto',
  2: 'Corto',
  3: 'Medio',
  4: 'Largo',
  5: 'Muy largo'
}

// Métodos principales
const closeModal = () => {
  emit('close')
}
const generateText = async () => {
  isLoading.value = true
  try {
    // Construir parámetros de query para GET
    const queryParams = new URLSearchParams({
      type: writeConfig.value.type,
      tone: writeConfig.value.tone,
      description: writeConfig.value.description,
      length: writeConfig.value.length,
      lengthLabel: lengthLabels[writeConfig.value.length]
    })

    const response = await $api(`0fdd97fa-8296-4324-913e-31bc2d21e4b4/IA/write?${queryParams}`, {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al generar texto:', response)
      }
    })

    // Manejar la respuesta
    if (typeof response === 'string') {
      result.value = response
    } else if (response && typeof response === 'object') {
      result.value = response.message ?? response.generatedText ?? response.result ?? JSON.stringify(response)
    } else {
      result.value = 'Texto generado exitosamente'
    }

  } catch (error) {
    console.error('Error al generar texto:', error)
    result.value = 'Error: No se pudo generar el texto. Verifique la conexión con el servidor.'
  } finally {
    isLoading.value = false
  }
}

const translateText = async () => {
  isLoading.value = true
  try {
    // Construir parámetros de query para GET
    const queryParams = new URLSearchParams({
      fromLang: translateConfig.value.fromLang,
      toLang: translateConfig.value.toLang,
      text: translateConfig.value.text,
      preserveFormat: translateConfig.value.preserveFormat
    })

    const response = await $api(`0fdd97fa-8296-4324-913e-31bc2d21e4b4/IA/translate?${queryParams}`, {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al traducir:', response)
      }
    })

    // Manejar la respuesta
    if (typeof response === 'string') {
      result.value = response
    } else if (response && typeof response === 'object') {
      result.value = response.translatedText ?? response.result ?? JSON.stringify(response)
    } else {
      result.value = 'Texto traducido exitosamente'
    }
    
  } catch (error) {
    console.error('Error al traducir:', error)
    result.value = 'Error: No se pudo traducir el texto. Verifique la conexión con el servidor.'
  } finally {
    isLoading.value = false
  }
}


const correctText = async () => {
 isLoading.value = true
 try {
   const requestData = {
     language: correctConfig.value.language,
     text: correctConfig.value.text,
     options: {
       grammar: correctConfig.value.grammar,
       spelling: correctConfig.value.spelling,
       punctuation: correctConfig.value.punctuation,
       style: correctConfig.value.style
     }
   }

   const response = await $api('0fdd97fa-8296-4324-913e-31bc2d21e4b4/IA/correct', {
     method: 'POST',
     body: requestData,
     onResponseError({ response }) {
       console.error('Error al corregir:', response)
     }
   })

   // Manejar la respuesta (igual que translateText)
   if (typeof response === 'string') {
     result.value = response
   } else if (response && typeof response === 'object') {
     result.value = response.correctedText ?? response.result ?? JSON.stringify(response)
   } else {
     result.value = 'Texto corregido exitosamente'
   }
   
 } catch (error) {
   console.error('Error al corregir:', error)
   result.value = 'Error: No se pudo corregir el texto. Verifique la conexión con el servidor.'
 } finally {
   isLoading.value = false
 }
}

const improveText = async () => {
  isLoading.value = true
  try {
    const requestData = {
      type: improveConfig.value.type,
      text: improveConfig.value.text,
      objective: improveConfig.value.objective
    }

    const response = await $api('0fdd97fa-8296-4324-913e-31bc2d21e4b4/IA/improve', {
      method: 'POST',
      body: requestData,
      onResponseError({ response }) {
        console.error('Error al mejorar texto:', response)
      }
    })

    // Manejar la respuesta
    if (typeof response === 'string') {
      result.value = response
    } else if (response && typeof response === 'object') {
      result.value = response.improvedText ?? response.result ?? JSON.stringify(response)
    } else {
      result.value = 'Texto mejorado exitosamente'
    }
    
  } catch (error) {
    console.error('Error al mejorar texto:', error)
    result.value = 'Error: No se pudo mejorar el texto. Verifique la conexión con el servidor.'
  } finally {
    isLoading.value = false
  }
}


// Métodos auxiliares
const swapLanguages = () => {
  const temp = translateConfig.value.fromLang
  translateConfig.value.fromLang = translateConfig.value.toLang
  translateConfig.value.toLang = temp
}

const copyResult = async () => {
  try {
    await navigator.clipboard.writeText(result.value)
    // Aquí podrías mostrar un snackbar de confirmación
    console.log('Resultado copiado al portapapeles')
  } catch (error) {
    console.error('Error al copiar:', error)
  }
}

const clearResult = () => {
  result.value = ''
}

const resetForm = () => {
  // Resetear todas las configuraciones
  writeConfig.value = {
    type: 'email',
    tone: 'professional',
    description: '',
    length: 3
  }
  
  translateConfig.value = {
    fromLang: 'es',
    toLang: 'en',
    text: '',
    preserveFormat: true
  }
  
  correctConfig.value = {
    language: 'es',
    text: '',
    grammar: true,
    spelling: true,
    punctuation: true,
    style: false
  }
  
  improveConfig.value = {
    type: 'clarity',
    text: '',
    objective: ''
  }
  
  result.value = ''
  activeTab.value = 'write'
}

const getWordCount = (text) => {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length
}

const getCharCount = (text) => {
  return text.length
}
</script>

<style scoped>
.ai-modal-card {
  max-width: 1000px;
  margin: 0 auto;
  border-radius: 16px !important;
  overflow: hidden;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}

.ai-header {
  background-color: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  padding: 24px 32px;
  flex-shrink: 0;
}

.ai-tabs {
  background-color: rgba(var(--v-theme-on-surface), 0.02);
  flex-shrink: 0;
}

.ai-content {
  flex: 1;
  overflow-y: auto;
}

.ai-tab-content {
  min-height: 400px;
}

.result-section {
  background-color: rgba(var(--v-theme-success), 0.05);
}

.result-card {
  border: 1px solid rgba(var(--v-theme-success), 0.2);
}

.result-text {
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: inherit;
  line-height: 1.6;
  margin: 0;
}

.ai-footer {
  background-color: rgba(var(--v-theme-on-surface), 0.02);
  padding: 20px 32px;
  flex-shrink: 0;
}

/* Scrollbar personalizado para el contenido */
.ai-content::-webkit-scrollbar {
  width: 6px;
}

.ai-content::-webkit-scrollbar-track {
  background: rgba(var(--v-theme-on-surface), 0.05);
}

.ai-content::-webkit-scrollbar-thumb {
  background: rgba(var(--v-theme-on-surface), 0.2);
  border-radius: 3px;
}

.ai-content::-webkit-scrollbar-thumb:hover {
  background: rgba(var(--v-theme-on-surface), 0.3);
}

/* Responsive */
@media (max-width: 768px) {
  .ai-modal-card {
    margin: 8px;
    max-width: calc(100vw - 16px);
    max-height: calc(100vh - 16px);
  }
  
  .ai-header {
    padding: 20px 24px;
  }
  
  .ai-tab-content {
    min-height: 300px;
  }
  
  .ai-tab-content .pa-6 {
    padding: 20px 24px !important;
  }
  
  .ai-footer {
    padding: 16px 24px;
  }
  
  .ai-footer .d-flex {
    flex-direction: column;
    gap: 12px;
    align-items: stretch !important;
  }
  
  .result-section .pa-6 {
    padding: 20px 24px !important;
  }
}

/* Animaciones */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.ai-tab-content {
  animation: fadeIn 0.3s ease-out;
}

.result-section {
  animation: fadeIn 0.4s ease-out;
}

/* Mejoras para modo oscuro */
.v-theme--dark .ai-header {
  background-color: rgb(var(--v-theme-surface));
}

.v-theme--dark .result-section {
  background-color: rgba(var(--v-theme-success), 0.08);
}

.v-theme--dark .result-card {
  border-color: rgba(var(--v-theme-success), 0.3);
}
</style>
