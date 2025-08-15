<template>
  <div class="pa-4">
    <v-card class="mb-6" elevation="2">
      <v-card-item>
        <div class="d-flex align-center">
          <v-avatar
            size="40"
            color="primary"
            variant="tonal"
            class="mr-3"
          >
            <v-icon>ri-home-smile-2-line</v-icon>
          </v-avatar>
          <div class="flex-grow-1">
            <v-card-title class="text-h5 pa-0">Empresa</v-card-title>
            <v-card-subtitle class="pa-0">
              Administra la información de tu empresa
            </v-card-subtitle>
          </div>
          <div class="d-flex align-center ga-3">
            <VBtn
              variant="outlined"
              color="primary"
              prepend-icon="ri-upload-cloud-2-line"
              size="small"
            >
              Cargar Logo
            </VBtn>
          </div>
        </div>
      </v-card-item>
    </v-card>

    <VCard>
      <VCardText>
        <div class="d-flex align-center justify-space-between mb-4 px-2">
          <VForm ref="companyForm" class="w-100">
            <VRow>
              <VCol cols="12" md="6">
                <VTextField
                  v-model="form.nombre"
                  label="Nombre de empresa"
                  outlined
                  required
                />
              </VCol>

              <VCol cols="12" md="6">
                <VTextField
                  v-model="form.razonSocial"
                  label="Razón social"
                  outlined
                />
              </VCol>

              <VCol cols="12" md="3">
                <VTextField
                  v-model="form.nit"
                  label="NIT / RUT"
                  outlined
                  required
                />
              </VCol>
              
              <VCol cols="12" md="1">
                <VTextField
                  v-model="form.dv"
                  label="DV"
                  outlined
                  required
                />
              </VCol>

              <VCol cols="12" md="4">
                <VTextField
                  v-model="form.direccion"
                  label="Dirección"
                  outlined
                />
              </VCol>

              <VCol cols="12" md="4">
                <VTextField
                  v-model="form.telefono"
                  label="Teléfono"
                  type="tel"
                  outlined
                />
              </VCol>

              <VCol cols="12">
                <VTextarea
                  v-model="form.resumen"
                  label="Breve resumen de la actividad"
                  rows="4"
                  outlined
                />
              </VCol>

              <VCol cols="12" class="d-flex justify-end gap-3">
                <VBtn variant="outlined" color="secondary" @click="resetForm">
                  Cancelar
                </VBtn>
                <VBtn color="primary" @click="submitForm">
                  Guardar
                </VBtn>
              </VCol>
            </VRow>
          </VForm>
        </div>
      </VCardText>
    </VCard>
  </div>

</template>

<script setup>
import { ref, reactive } from 'vue'

const companyForm = ref(null)

const form = reactive({
  nombre: '',
  nit: '',
  razonSocial: '',
  direccion: '',
  telefono: '',
  resumen: ''
})

function resetForm() {
  // Si el componente de formulario tiene método reset, úsalo
  if (companyForm.value && typeof companyForm.value.reset === 'function') {
    companyForm.value.reset()
  }
  // Asegurar que los campos reactivos quedan vacíos
  form.nombre = ''
  form.nit = ''
  form.razonSocial = ''
  form.direccion = ''
  form.telefono = ''
  form.resumen = ''
}

async function submitForm() {
  // Validación mínima
  if (!form.nombre || !form.nit) {
    // Mensaje simple para desarrollo; reemplazar por snackbar/alert en producción
    console.warn('Nombre y NIT son requeridos')
    return
  }

  try {
    // Simular guardado / llamada API
    console.log('Guardando empresa:', { ...form })
    // Aquí iría la llamada a la API
  } catch (err) {
    console.error('Error guardando empresa:', err)
  }
}
</script>
