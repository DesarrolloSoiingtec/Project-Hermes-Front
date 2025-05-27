<template>
    <VDialog v-model="dialogModel" max-width="600px" persistent>
        <VCard>
            <VCardTitle class="d-flex justify-space-between align-center">
                <span>Crear APB</span>
                <VBtn icon variant="text" @click="closeDialog">
                    <VIcon icon="ri-close-line" />
                </VBtn>
            </VCardTitle>

            <VDivider />

            <VCardText class="pt-5">
                <VForm ref="form" @submit.prevent="saveActivity">
                    <VRow>
                        <VCol cols="12">
                            <VTextField
                                v-model="formData.nombre"
                                label="Nombre"
                                variant="outlined"
                                :rules="[v => !!v || 'El nombre es requerido']"
                            />
                        </VCol>
                        
                        <VCol cols="6">
                            <VSelect
                                v-model="formData.tipoDocumento"
                                label="Tipo de Documento"
                                :items="tiposDocumento"
                                item-title="title"
                                item-value="value"
                                variant="outlined"
                                :rules="[v => !!v || 'El tipo de documento es requerido']"
                                :loading="loadingDocumentTypes"
                                :disabled="loadingDocumentTypes"
                                :return-object="false"
                            />
                        </VCol>
                        
                        <VCol cols="4">
                            <VTextField
                                v-model="formData.numeroDocumento"
                                label="Número de Documento"
                                variant="outlined"
                                :rules="[v => !!v || 'El número de documento es requerido']"
                            />
                        </VCol>
                        
                        <VCol cols="2">
                            <VTextField
                                v-model="formData.digitoVerificacion"
                                label="DV"
                                variant="outlined"
                                maxlength="1"
                            />
                        </VCol>
                        
                        <VCol cols="12">
                            <VTextField
                                v-model="formData.direccion"
                                label="Dirección"
                                variant="outlined"
                            />
                        </VCol>
                        
                        <VCol cols="6">
                            <VTextField
                                v-model="formData.telefono"
                                label="Teléfono"
                                variant="outlined"
                            />
                        </VCol>
                        
                        <VCol cols="6">
                            <VTextField
                                v-model="formData.paginaWeb"
                                label="Página Web"
                                variant="outlined"
                            />
                        </VCol>
                        
                        <VCol cols="6">
                            <VTextField
                                v-model="formData.correoFacturacion"
                                label="Correo de Facturación"
                                variant="outlined"
                                :rules="[
                                    v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Correo electrónico inválido'
                                ]"
                            />
                        </VCol>
                        
                        <VCol cols="6">
                            <VTextField
                                v-model="formData.nombreGerente"
                                label="Nombre del Gerente"
                                variant="outlined"
                            />
                        </VCol>
                    </VRow>
                </VForm>
            </VCardText>

            <VCardActions class="pt-0 pb-4 px-6">
                <VSpacer />
                <VBtn variant="text" color="default" @click="closeDialog">
                    Cancelar
                </VBtn>
                <VBtn color="primary" @click="saveActivity" :loading="isLoading">
                    Guardar
                </VBtn>
            </VCardActions>
        </VCard>
    </VDialog>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';

// Props
const props = defineProps({
    isDialogVisible: {
        type: Boolean,
        default: false
    }
});

// Emits
const emit = defineEmits(['update:isDialogVisible', 'activityCreated']);

// Estado local
const isLoading = ref(false);
const form = ref(null);
const loadingDocumentTypes = ref(false);

// Datos del formulario
const formData = ref({
    nombre: '',
    tipoDocumento: '',
    numeroDocumento: '',
    digitoVerificacion: '',
    direccion: '',
    telefono: '',
    paginaWeb: '',
    correoFacturacion: '',
    nombreGerente: ''
});

// Opciones para el select de tipo de documento
const tiposDocumento = ref([]);

// Computed property para manejar v-model del diálogo
const dialogModel = computed({
    get: () => props.isDialogVisible,
    set: (value) => emit('update:isDialogVisible', value)
});

// Cargar tipos de documento desde la API
const fetchDocumentTypes = async () => {
  loadingDocumentTypes.value = true;
  try {
    const response = await $api('zX7yW-V8uT6-SrQ9P-LmNo3-KjHg1/documents/company', {
      method: 'GET'
    });

    console.log('Respuesta de tipos de documento:', response);

    // Transformar la respuesta al formato esperado por el componente VSelect
    if (response && Array.isArray(response)) {
      // Si la respuesta ya es un array, mapear directamente
      tiposDocumento.value = response.map((item, index) => {
        // Verificar si el item ya tiene el formato correcto
        if (typeof item === 'object' && item.title && item.value) {
          return item;
        }
        // Si es un string simple
        if (typeof item === 'string') {
          return { title: item, value: item };
        }
        // Si es un objeto con otras propiedades, adaptar según la estructura
        // Asegurarse de que cada elemento tenga un valor único
        return { 
          title: item.nombre || item.descripcion || item.name || item.description || item.toString(), 
          value: item.id || item.codigo || item.code || item.value || `tipo-${index}`
        };
      });
    } else if (response && response.data && Array.isArray(response.data)) {
      // Si la respuesta está dentro de una propiedad data
      tiposDocumento.value = response.data.map((item, index) => {
        // Mismo mapeo que arriba
        if (typeof item === 'object' && item.title && item.value) {
          return item;
        }
        if (typeof item === 'string') {
          return { title: item, value: item };
        }
        return { 
          title: item.nombre || item.descripcion || item.name || item.description || item.toString(), 
          value: item.id || item.codigo || item.code || item.value || `tipo-${index}`
        };
      });
    } else {
      console.warn('Formato de respuesta inesperado para tipos de documento:', response);
      usarValoresPorDefecto();
    }
    
    // Verificar que todos los elementos tienen valores únicos
    const valuesSet = new Set();
    const hasDuplicates = tiposDocumento.value.some(item => {
      if (valuesSet.has(item.value)) return true;
      valuesSet.add(item.value);
      return false;
    });
    
    if (hasDuplicates) {
      console.warn('Se detectaron valores duplicados en los tipos de documento, asignando valores únicos');
      tiposDocumento.value = tiposDocumento.value.map((item, index) => ({
        ...item,
        value: `${item.value}-${index}`
      }));
    }
    
    console.log('Tipos de documento procesados:', tiposDocumento.value);
  } catch (error) {
    console.error('Error al obtener tipos de documento:', error);
    usarValoresPorDefecto();
  } finally {
    loadingDocumentTypes.value = false;
  }
};

const usarValoresPorDefecto = () => {
    tiposDocumento.value = [
        { title: 'NIT', value: 'NIT' },
        { title: 'Cédula de Ciudadanía', value: 'CC' },
        { title: 'Cédula de Extranjería', value: 'CE' }
    ];
};

// Métodos
const closeDialog = () => {
    dialogModel.value = false;
};

const saveActivity = async () => {
    const { valid } = await form.value?.validate() || { valid: true };
    
    if (!valid) return;
    
    try {
        isLoading.value = true;
        
        // Verificar que todos los campos requeridos estén completos
        if (!formData.value.nombre || !formData.value.tipoDocumento || !formData.value.numeroDocumento) {
            console.error('Faltan campos requeridos');
            return;
        }
        
        // Enviar datos a la API
        const response = await $api('a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/create/apb', {
            method: 'POST',
            body: {
                nombre: formData.value.nombre,
                tipo_documento: formData.value.tipoDocumento,
                numero_documento: formData.value.numeroDocumento,
                digito_verificacion: formData.value.digitoVerificacion,
                direccion: formData.value.direccion,
                telefono: formData.value.telefono,
                pagina_web: formData.value.paginaWeb,
                correo_facturacion: formData.value.correoFacturacion,
                nombre_gerente: formData.value.nombreGerente
            }
        });
        
        console.log('Respuesta de creación de APB:', response);
        
        if (response && response.success) {
            // Emitir evento con los datos del formulario
            emit('activityCreated', { ...formData.value, id: response.id || Date.now() });
            
            // Limpiar formulario y cerrar diálogo
            resetForm();
            closeDialog();
        } else {
            console.error('Error al crear APB:', response);
            // Aquí podrías mostrar un mensaje de error al usuario
        }
        
    } catch (error) {
        console.error('Error al guardar la actividad económica:', error);
        // Aquí podrías mostrar un mensaje de error al usuario
    } finally {
        isLoading.value = false;
    }
};

const resetForm = () => {
    formData.value = {
        nombre: '',
        tipoDocumento: '',
        numeroDocumento: '',
        digitoVerificacion: '',
        direccion: '',
        telefono: '',
        paginaWeb: '',
        correoFacturacion: '',
        nombreGerente: ''
    };
    form.value?.reset();
};

// Cargar tipos de documento cuando el componente se monta
onMounted(() => {
    fetchDocumentTypes();
});
</script>

<style scoped>
.v-card-title {
    font-size: 1.25rem;
    font-weight: 600;
}
</style>