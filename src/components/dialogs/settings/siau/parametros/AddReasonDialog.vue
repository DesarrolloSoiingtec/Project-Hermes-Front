<template>
    <VDialog v-model="dialogModel" max-width="650">
        <VCard>
            <VCardTitle class="text-h5 pa-4">
                Motivos de Inasistencia
            </VCardTitle>
            <DialogCloseBtn variant="text" size="default" @click="closeDialog" />
            <VCardText>
                <div class="d-flex justify-space-between align-center mb-4">
                    <div class="d-flex align-center w-100" v-if="!showForm">
                        <VTextField v-model="reasonForm.name" placeholder="Nuevo motivo" variant="outlined"
                            density="compact" hide-details class="me-2" style="flex: 0 0 80%" />
                        <VBtn color="primary" prepend-icon="ri-add-line" @click="saveReason" :loading="loading"
                            style="flex: 0 0 calc(20% - 8px)">
                            Añadir
                        </VBtn>
                    </div>
                </div>

                <!-- Alertas -->
                <VAlert v-if="warning" density="compact" color="warning" variant="tonal" class="mb-6">
                    Error: <strong>{{ warning }}</strong>
                </VAlert>

                <VAlert v-if="error_exists" density="compact" color="error" variant="tonal" class="mb-6">
                    Advertencia: <strong>{{ error_exists }}</strong>
                    <VExpansionPanels v-if="error_details" variant="accordion" class="mt-2">
                        <VExpansionPanel title="Ver detalles del error">
                            <VExpansionPanelText>
                                <pre class="error-details">{{ error_details }}</pre>
                            </VExpansionPanelText>
                        </VExpansionPanel>
                    </VExpansionPanels>
                </VAlert>

                <VAlert v-if="success" density="compact" color="success" variant="tonal" class="mb-6">
                    Hecho: <strong>{{ success }}</strong>
                </VAlert>

                <!-- Lista de motivos -->
                <VCard variant="flat" class="mb-6">
                    <VTable class="rounded border">
                        <thead>
                            <tr>
                                <th class="text-left ps-6">MOTIVOS</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="reason in reasons" :key="reason.id" class="border-b">
                                <td class="text-left ps-6 py-4 d-flex align-center">
                                    <VCheckbox v-model="reason.is_active" :label="''" 
                                        color="primary" hide-details density="compact"
                                        @change="toggleReasonStatus(reason)" />
                                    <div v-if="reason.editing" class="ms-2 d-flex align-center" style="flex: 1">
                                        <VTextField v-model="reason.editName" variant="outlined" density="compact"
                                            hide-details autofocus @keyup.enter="saveReasonEdit(reason)"
                                            @keyup.esc="cancelEdit(reason)" class="me-2" />
                                        <VBtn size="small" icon color="secondary" variant="text"
                                            @click="confirmDelete(reason)" class="me-1">
                                            <VIcon>ri-delete-bin-line</VIcon>
                                        </VBtn>
                                        <VBtn size="small" icon color="error" variant="text"
                                            @click="cancelEdit(reason)" class="me-1">
                                            <VIcon>ri-close-line</VIcon>
                                        </VBtn>
                                        <VBtn size="small" icon color="success" variant="text"
                                            @click="saveReasonEdit(reason)">
                                            <VIcon>ri-check-line</VIcon>
                                        </VBtn>
                                    </div>
                                    <div v-else class="ms-2 d-flex align-center justify-space-between"
                                        style="flex: 1; cursor: pointer">
                                        <span @click="startEdit(reason)">{{ reason.name }}</span>
                                        <VBtn size="small" icon color="Secondary" variant="text"
                                            @click="startEdit(reason)" class="edit-btn">
                                            <VIcon size="small">ri-edit-line</VIcon>
                                        </VBtn>
                                    </div>
                                </td>
                            </tr>
                            <tr v-if="reasons.length === 0 && !isLoading">
                                <td class="text-center py-4 text-medium-emphasis">
                                    No hay motivos registrados
                                </td>
                            </tr>
                            <tr v-if="isLoading">
                                <td class="text-center py-4">
                                    <VProgressCircular indeterminate color="primary" />
                                </td>
                            </tr>
                        </tbody>
                    </VTable>
                </VCard>
            </VCardText>
        </VCard>
    </VDialog>
    
    <!-- Confirmation Dialog for Delete -->
    <VDialog v-model="showDeleteConfirm" max-width="400">
        <VCard>
            <VCardTitle class="text-h6 pa-4">
                Confirmar eliminación
            </VCardTitle>
            <VCardText>
                ¿Está seguro que desea eliminar el motivo <strong>{{ reasonToDelete?.name }}</strong>?
                Esta acción no se puede deshacer.
            </VCardText>
            <VCardActions>
                <VSpacer></VSpacer>
                <VBtn color="secondary" variant="text" @click="cancelDelete">
                    Cancelar
                </VBtn>
                <VBtn color="error" @click="deleteReason" :loading="loading">
                    Eliminar
                </VBtn>
            </VCardActions>
        </VCard>
    </VDialog>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const props = defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue'])

const dialogModel = computed({
    get: () => props.modelValue,
    set: value => emit('update:modelValue', value)
})

const warning = ref(null)
const success = ref(null)
const error_exists = ref(null)
const error_details = ref(null)
const loading = ref(false)
const reasons = ref([])
const isLoading = ref(false)
const showDeleteConfirm = ref(false)
const reasonToDelete = ref(null)

const reasonForm = ref({ name: '', is_active: true })

const clearMessages = () => {
    warning.value = null
    success.value = null
    error_exists.value = null
    error_details.value = null
}

const fetchReasons = async () => {
    isLoading.value = true
    try {
        const response = await $api('/d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/reasons', { method: 'GET' })
        reasons.value = Array.isArray(response?.reasons) ? response.reasons : (Array.isArray(response) ? response : [])
    } catch (error) {
        error_exists.value = 'Error al cargar los motivos'
        error_details.value = JSON.stringify(error?.response?._data || error.message, null, 2)
        reasons.value = []
    } finally {
        isLoading.value = false
    }
}

onMounted(fetchReasons)

const toggleReasonStatus = async (reason) => {
    try {
        loading.value = true
        const formData = new FormData()
        formData.append('reason_id', reason.id)
        formData.append('is_active', reason.is_active ? true : false)

        const resp = await $api('/d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/update/reasons', { method: 'POST', body: formData })

        if (resp.message == 403) {
            warning.value = resp.message_text
            reason.is_active = !reason.is_active
        } else {
            success.value = reason.is_active ? 'Motivo activado con éxito' : 'Motivo desactivado con éxito'
            setTimeout(clearMessages, 1500)
        }
    } catch (error) {
        error_exists.value = 'Error al cambiar el estado del motivo'
        reason.is_active = !reason.is_active
        error_details.value = JSON.stringify(error?.response?._data || error.message, null, 2)
    } finally {
        loading.value = false
    }
}

const saveReason = async () => {
    clearMessages()
    if (!reasonForm.value.name) {
        warning.value = 'Debe ingresar un nombre para el motivo'
        return
    }
    try {
        loading.value = true
        const formData = new FormData()
        formData.append('name', reasonForm.value.name)
        formData.append('is_active', reasonForm.value.is_active)

        const resp = await $api('/d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/store/reasons', { method: 'POST', body: formData })

        if (resp.message == 403) {
            warning.value = resp.message_text
        } else {
            success.value = 'Motivo creado con éxito'
            await fetchReasons()
            reasonForm.value.name = ''
            setTimeout(clearMessages, 1500)
        }
    } catch (error) {
        error_exists.value = 'Error al procesar la solicitud'
        error_details.value = JSON.stringify(error?.response?._data || error.message, null, 2)
    } finally {
        loading.value = false
    }
}

const closeDialog = () => {
    dialogModel.value = false
    reasonForm.value.name = ''
    clearMessages()
}

const startEdit = (reason) => {
    reasons.value.forEach(r => {
        r.editing = false
        delete r.editName
    })
    reason.editing = true
    reason.editName = reason.name
}

const cancelEdit = (reason) => {
    reason.editing = false
    delete reason.editName
}

const saveReasonEdit = async (reason) => {
    clearMessages()
    if (!reason.editName || reason.editName.trim() === '') {
        warning.value = 'El nombre del motivo no puede estar vacío'
        return
    }
    if (reason.editName === reason.name) {
        cancelEdit(reason)
        return
    }
    try {
        loading.value = true
        const formData = new FormData()
        formData.append('reason_id', reason.id)
        formData.append('name', reason.editName)

        const resp = await $api('/d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/update/name/reasons', { 
            method: 'POST', 
            body: formData 
        })

        if (resp.message == 403) {
            warning.value = resp.message_text
        } else {
            reason.name = reason.editName
            success.value = 'Nombre del motivo actualizado con éxito'
            await fetchReasons()
            setTimeout(clearMessages, 1500)
        }
        cancelEdit(reason)
    } catch (error) {
        error_exists.value = 'Error al actualizar el nombre del motivo'
        error_details.value = JSON.stringify(error?.response?._data || error.message, null, 2)
    } finally {
        loading.value = false
    }
}

const confirmDelete = (reason) => {
    reasonToDelete.value = reason
    showDeleteConfirm.value = true
}

const deleteReason = async () => {
    if (!reasonToDelete.value) return
    
    clearMessages()
    try {
        loading.value = true
        const formData = new FormData()
        formData.append('reason_id', reasonToDelete.value.id)

        const resp = await $api('/d4E5f6-G7h8I9-J0k1L2-M3n4O5-P6q7R8/siau/delete/reasons', { 
            method: 'POST', 
            body: formData 
        })

        if (resp.message == 403) {
            warning.value = resp.message_text
        } else {
            success.value = 'Motivo eliminado con éxito'
            await fetchReasons()
            setTimeout(clearMessages, 1500)
        }
    } catch (error) {
        error_exists.value = 'Error al eliminar el motivo'
        error_details.value = JSON.stringify(error?.response?._data || error.message, null, 2)
    } finally {
        loading.value = false
        showDeleteConfirm.value = false
        reasonToDelete.value = null
    }
}

const cancelDelete = () => {
    showDeleteConfirm.value = false
    reasonToDelete.value = null
}
</script>

<style scoped>
.v-text-field,
.v-select,
.v-file-input,
.v-textarea {
    .v-field__prepend-inner {
        padding-inline-end: 8px;
        opacity: 0.7;
    }
}

.border-b {
    border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}

.error-details {
    white-space: pre-wrap;
    word-wrap: break-word;
    max-width: 100%;
    overflow-wrap: break-word;
    font-size: 0.85rem;
    background-color: rgba(var(--v-theme-on-surface), 0.05);
    padding: 8px;
    border-radius: 4px;
}
</style>
