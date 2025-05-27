<template>
    <VDialog v-model="dialogModel" max-width="600px" persistent>
        <VCard>
            <VCardTitle class="d-flex justify-space-between align-center">
                <span>Añadir Convenio a: {{ apb?.name || '' }}</span>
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
                            <VTextField
                                v-model="formData.numeroContrato"
                                label="Número de Contrato"
                                variant="outlined"
                                :rules="[v => !!v || 'El número de contrato es requerido']"
                            />
                        </VCol>
                        
                        <VCol cols="6">
                            <VSelect
                                v-model="formData.tipo"
                                label="Tipo"
                                :items="tiposConvenio"
                                item-title="title"
                                item-value="value"
                                variant="outlined"
                                :rules="[v => !!v || 'El tipo de convenio es requerido']"
                            />
                        </VCol>
                        
                        <VCol cols="12">
                            <VTextField
                                v-model="formData.apbNombre"
                                :label="apb?.name || 'APB'"
                                variant="outlined"
                                disabled
                            />
                        </VCol>
                        
                        <VCol cols="12">
                            <VTextField
                                v-model="formData.codigoResp"
                                label="Código Resp"
                                variant="outlined"
                            />
                        </VCol>
                        
                        <VCol cols="6">
                            <AppDateTimePicker
                                v-model="formData.fechaInicio"
                                label="Fecha Inicio"
                                placeholder="Seleccionar fecha"
                                @mousedown.stop
                                @keydown.stop
                                @focus.stop
                            />
                        </VCol>
                        
                        <VCol cols="6">
                            <AppDateTimePicker
                            v-model="formData.fechaFin"
                            label="Fecha Fin"
                            placeholder="Seleccionar fecha"
                            @mousedown.stop
                            @keydown.stop
                            @focus.stop
                        />
                        </VCol>
                        
                        <VCol cols="12">
                            <VTextField
                                v-model="formData.valorConvenio"
                                label="Valor del Convenio"
                                variant="outlined"
                                type="number"
                            />
                        </VCol>
                        
                        <VCol cols="12">
                            <VTextarea
                                v-model="formData.descripcion"
                                label="Descripción"
                                variant="outlined"
                                rows="3"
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
import { ref, computed, onMounted, watch } from 'vue';
import axios from 'axios';

// Props
const props = defineProps({
    isDialogVisible: {
        type: Boolean,
        default: false
    },
    apb: {
        type: Object,
        default: null
    }
});

// Emits
const emit = defineEmits(['update:isDialogVisible', 'activityCreated']);

// Estado local
const isLoading = ref(false);
const form = ref(null);

// Datos del formulario
const formData = ref({
    nombre: '',
    numeroContrato: '',
    tipo: '',
    apbNombre: '',
    codigoResp: '',
    fechaInicio: null,
    fechaFin: null,
    valorConvenio: null,
    descripcion: ''
});

// Opciones para el select de tipo de convenio
const tiposConvenio = ref([
    { title: 'Contributivo cotizante', value: 'Contributivo_cotizante' },
    { title: 'Contributivo beneficiario', value: 'Contributivo_beneficiario' },
    { title: 'Contributivo adicional', value: 'Contributivo_adicional' },
    { title: 'Subsidiado', value: 'Subsidiado' },
    { title: 'No afiliado', value: 'No_afiliado' },
    { title: 'Especial o Excepcion cotizante', value: 'Especial_o_Excepcion_cotizante' },
    { title: 'Especial o Excepcion beneficiario', value: 'Especial_o_Excepcion_beneficiario' },
    { title: 'Personas privadas de la libertad a cargo del Fondo Nacional de Salud', value: 'Personas_privadas_de_la_libertad_a_cargo_del_Fondo_Nacional_de_Salud' },
    { title: 'Tomador / Amparado ARL', value: 'Tomador_/_Amparado_ARL' },
    { title: 'Tomador / Amparado SOAT', value: 'Tomador_/_Amparado_SOAT' },
    { title: 'Tomador / Amparado Planes voluntarios de salud', value: 'Tomador_/_Amparado_Planes_voluntarios_de_salud' },
    { title: 'Particular', value: 'Particular' },
    { title: 'Especial o Exepcion no cotizante Ley 352 de 1997', value: 'Especial_o_Exepcion_no_cotizante_Ley_352_de_1997' }
]);

// Computed property para manejar v-model del diálogo
const dialogModel = computed({
    get: () => props.isDialogVisible,
    set: (value) => emit('update:isDialogVisible', value)
});

// Métodos
const closeDialog = () => {
    dialogModel.value = false;
};

// Prevenir la propagación de eventos desde el selector de fechas
const preventPropagation = (event) => {
    event.stopPropagation();
};

const saveActivity = async () => {
    const { valid } = await form.value?.validate() || { valid: true };
    
    if (!valid) return;
    
    try {
        isLoading.value = true;
        
        // Verificar que todos los campos requeridos estén completos
        if (!formData.value.nombre || !formData.value.numeroContrato || !formData.value.tipo) {
            console.error('Faltan campos requeridos');
            return;
        }
        
        // Enviar datos a la API
        const response = await $api('a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/create/agreement', {
            method: 'POST',
            body: {
                nombre: formData.value.nombre,
                numero_contrato: formData.value.numeroContrato,
                tipo: formData.value.tipo,
                apb_id: props.apb?.id || null,
                codigo_resp: formData.value.codigoResp,
                fecha_inicio: formData.value.fechaInicio,
                fecha_fin: formData.value.fechaFin,
                valor_convenio: formData.value.valorConvenio,
                descripcion: formData.value.descripcion
            }
        });
        
        console.log('Respuesta de creación de Convenio:', response);
        
        // Verificar si la respuesta fue exitosa (mensaje de éxito o datos)
        if (response && (response.message === "Convenio creado exitosamente" || response.data)) {
            // Emitir evento con los datos del formulario
            emit('refresh');
            
            // Limpiar formulario y cerrar diálogo
            resetForm();
            closeDialog();
        } else {
            console.error('Error al crear Convenio:', response);
            // Aquí podrías mostrar un mensaje de error al usuario
        }
        
    } catch (error) {
        console.error('Error al guardar el convenio:', error);
        // Aquí podrías mostrar un mensaje de error al usuario
    } finally {
        isLoading.value = false;
    }
};

const resetForm = () => {
    formData.value = {
        nombre: '',
        numeroContrato: '',
        tipo: '',
        apbNombre: '',
        codigoResp: '',
        fechaInicio: null,
        fechaFin: null,
        valorConvenio: null,
        descripcion: ''
    };
    
    if (form.value) form.value.reset();
};

// Asumiendo que tienes una función que maneja el envío del formulario, como:
const saveAgreement = async () => {
  try {
    isLoading.value = true;
    
    // Llamada a la API para crear el convenio
    const response = await $api('ruta/a/tu/api/convenios', {
      method: 'POST',
      body: formData.value,
    });
    
    console.log('Respuesta de creación de Convenio:', response);
    
    // Verificar si la respuesta fue exitosa
    if (response && (response.message === "Convenio creado exitosamente" || response.data)) {
      // 1. Limpiar las variables del formulario
      resetForm();
      
      // 2. Cerrar el modal
      emit('update:isDialogVisible', false);
      
      // 3. Actualizar la tabla padre
      emit('refresh');
      
      // Opcional: Mostrar mensaje de éxito
      useSnackbar({
        text: 'Convenio creado exitosamente',
        color: 'success',
      });
    }
  } catch (error) {
    console.error('Error al crear el convenio:', error);
    
    // Opcional: Mostrar mensaje de error
    useSnackbar({
      text: 'Error al crear el convenio',
      color: 'error',
    });
  } finally {
    isLoading.value = false;
  }
};


// Actualizar el nombre del APB cuando cambia el prop
watch(() => props.apb, (newValue) => {
    if (newValue) {
        formData.value.apbNombre = newValue.name || '';
    }
}, { immediate: true });

</script>

<style scoped>
.v-card-title {
    font-size: 1.25rem;
    font-weight: 600;
}

/* Asegurar que el selector de fechas tenga un z-index mayor que otros elementos */
:deep(.v-date-picker) {
    z-index: 1000 !important;
}

/* Evitar que los clics en el selector de fechas se propaguen */
:deep(.v-date-picker__years) {
    pointer-events: auto !important;
}

:deep(.v-date-picker-month) {
    pointer-events: auto !important;
}

:deep(.v-date-picker-controls) {
    pointer-events: auto !important;
}
</style>