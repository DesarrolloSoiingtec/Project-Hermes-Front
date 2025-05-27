<template>
  <v-dialog v-model="dialog" max-width="600px">
    <v-card>
      <v-card-title class="headline primary white--text">
        Agregar Pregunta
      </v-card-title>
      
      <v-card-text class="pt-4">
        <v-row>
          <v-col cols="9">
            <v-text-field
              v-model="question"
              label="Ingrese la pregunta"
              outlined
              dense
              :rules="[v => !!v || 'La pregunta es requerida']"
            ></v-text-field>
          </v-col>
          
          <v-col cols="3" class="d-flex align-center">
            <v-btn
              color="primary"
              @click="saveQuestion"
              :disabled="!question"
              :loading="loading"
            >
              Guardar
            </v-btn>
          </v-col>
        </v-row>
        
        <v-row>
          <v-col cols="12">
            <v-checkbox
              v-model="multipleAnswers"
              label="Esta pregunta tiene respuestas múltiples"
              color="primary"
            ></v-checkbox>
          </v-col>
        </v-row>
      </v-card-text>
      
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="grey darken-1" text @click="closeDialog">
          Cancelar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: 'AddQuestion',
  
  props: {
    value: {
      type: Boolean,
      default: false
    },
    questionnaireId: {
      type: [Number, String],
      default: null
    }
  },
  
  data() {
    return {
      question: '',
      multipleAnswers: false,
      loading: false,
      error_exists: null,
      error_details: null,
      success: null,
      warning: null
    }
  },
  
  computed: {
    dialog: {
      get() {
        return this.value
      },
      set(value) {
        this.$emit('input', value)
      }
    }
  },
  
  methods: {
    async saveQuestion() {
      if (!this.question) return
      
      // Create question object
      const questionData = {
        text: this.question,
        multipleAnswers: this.multipleAnswers,
        questionnaire_id: this.questionnaireId // Añadimos el ID del cuestionario
      }
      
      try {
        this.loading = true
        const resp = await $api('h1I2j3-K4l5M6-N7o8P9-Q0r1S2-T3u4V5/siau/create/question', {
          method: 'POST',
          body: questionData,
          onResponseError({response}) {
            console.log(response)
            this.error_exists = "Error en el servidor al procesar la solicitud"
            
            // Extraer información detallada del error
            if (response && response._data) {
              if (typeof response._data === 'object') {
                this.error_details = JSON.stringify(response._data, null, 2)
              } else if (typeof response._data === 'string') {
                // Intentar extraer mensaje de error de la respuesta HTML
                const errorMatch = response._data.match(/<div class="exception">([^<]+)<\/div>/)
                if (errorMatch && errorMatch[1]) {
                  this.error_details = errorMatch[1].trim()
                } else {
                  // Almacenar una porción del HTML para inspección
                  this.error_details = response._data.substring(0, 500) + '...'
                }
              }
            }
          },
        })
        
        if (resp.message == 403) {
          this.warning = resp.message_text
        } else {
          this.success = "Pregunta creada con éxito"
          
          // Emit event with question data and response
          this.$emit('save-question', questionData, resp)
          
          // Reset form and close dialog after a short delay
          setTimeout(() => {
            this.success = null
            this.warning = null
            this.resetForm()
            this.closeDialog()
          }, 1500)
        }
      } catch (error) {
        console.log(error)
        this.error_exists = "Error al procesar la solicitud"
        
        if (error.response && error.response._data) {
          this.error_details = typeof error.response._data === 'object' 
            ? JSON.stringify(error.response._data, null, 2)
            : error.response._data
        } else {
          this.error_details = error.message || "Error desconocido"
        }
      } finally {
        this.loading = false
      }
    },
    
    closeDialog() {
      this.resetForm()
      this.dialog = false
    },
    
    resetForm() {
      this.question = ''
      this.multipleAnswers = false
      this.error_exists = null
      this.error_details = null
      this.success = null
      this.warning = null
    }
  }
}
</script>

<style scoped>
.v-card__title {
  padding: 16px 24px;
}
</style>