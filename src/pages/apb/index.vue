<template>
    <div>
        <VCard title="Gestión de convenios">
            <VCardText class="d-flex flex-wrap gap-4">
                <div class="d-flex align-center justify-space-between" style="width: 100%">
                    <div>
                        <!-- 👉 Search  -->
                        <VTextField v-model="searchQuery" placeholder="Buscar concepto de servicio"
                            style="inline-size: 300px;" density="compact" clearable prepend-inner-icon="ri-search-line"
                            @update:model-value="filterData" />
                    </div>
                    <div>
                        <VBtn color="primary" prepend-icon="ri-add-line" @click="isAddServiceDialogVisible = true">
                            Añadir
                        </VBtn>
                    </div>
                </div>

                <!-- Counter pill -->
                <div class="d-flex align-center">
                    <span class="text-sm me-2">Total de registros:</span>
                    <VChip color="primary" size="small">
                        {{ filteredData.length }}
                    </VChip>
                </div>

                <!-- Indicador de carga -->
                <VProgressLinear v-if="isLoading" indeterminate color="primary" />

                <VDataTable :headers="headers" :items="filteredData" :items-per-page="5" class="text-no-wrap"
                    :expanded="expandedItem" single-expand expand-on-click @update:expanded="handleExpand">
                    <!-- Expanded Row Data -->
                    <template #expanded-row="slotProps">
                        <tr class="v-data-table__tr">
                            <td :colspan="headers.length">
                                <div class="pa-4">
                                    <div class="d-flex flex-wrap gap-2">
                                        <!-- Primera columna -->
                                        <div class="flex-grow-1">
                                            <p class="font-weight-medium mb-1">Correo electrónico:</p>
                                            <p>{{ slotProps.item.address }}</p>

                                            <p class="font-weight-medium mb-1 mt-3">Correo de facturación:</p>
                                            <p>{{ slotProps.item.billing_email }}</p>
                                        </div>

                                        <!-- Segunda columna -->
                                        <div class="flex-grow-1">
                                            <p class="font-weight-medium mb-1">Sitio web:</p>
                                            <p>{{ slotProps.item.website || 'No disponible' }}</p>

                                            <p class="font-weight-medium mb-1 mt-3">Gerente:</p>
                                            <p>{{ slotProps.item.manager_name || 'No especificado' }}</p>
                                        </div>

                                        <!-- Tercera columna -->
                                        <div class="flex-grow-1">
                                            <p class="font-weight-medium mb-1">Fecha de creación:</p>
                                            <p>{{ new Date(slotProps.item.created_at).toLocaleDateString() }}</p>

                                            <p class="font-weight-medium mb-1 mt-3">Última actualización:</p>
                                            <p>{{ new Date(slotProps.item.updated_at).toLocaleDateString() }}</p>
                                        </div>
                                    </div>

                                    <!-- Sección de acuerdos -->
                                    <div v-if="slotProps.item.agreements && slotProps.item.agreements.length > 0" class="mt-4">
                                        <p class="font-weight-medium mb-2">Convenios:</p>
                                        <div class="d-flex flex-wrap gap-2">
                                            <VChip
                                                v-for="agreement in slotProps.item.agreements"
                                                :key="agreement.id"
                                                color="primary"
                                                variant="outlined"
                                                class="ma-1"
                                                @click="viewAgreementDetails(agreement)"
                                            >
                                                {{ agreement.name }} - {{ agreement.number }}
                                            </VChip>
                                        </div>
                                    </div>
                                    <div v-else class="mt-4">
                                        <p class="font-weight-medium mb-2">Acuerdos:</p>
                                        <VChip color="warning" variant="outlined" class="ma-1">
                                            No hay convenios registrados
                                        </VChip>
                                    </div>
                                </div>
                            </td>
                        </tr>
                    </template>

                    <!-- Reemplazar la columna fullName por name -->
                    <template #item.name="{ item }">
                        <div class="d-flex align-center">
                            <VAvatar size="32" color="primary" class="v-avatar-light-bg primary--text" variant="tonal">
                                <span class="text-sm">{{ avatarText(item.name) }}</span>
                            </VAvatar>
                            <div class="d-flex flex-column ms-3">
                                <span class="d-block font-weight-medium text-high-emphasis text-truncate">{{ item.name
                                }}</span>
                                <small>{{ getTipoEmpresa(item.company_type_id) }}</small>
                            </div>
                        </div>
                    </template>

                    <!-- Mostrar estado como chip -->
                    <template #item.is_active="{ item }">
                        <VChip :color="item.is_active ? 'success' : 'error'" class="font-weight-medium" size="small">
                            {{ item.is_active ? 'Activo' : 'Inactivo' }}
                        </VChip>
                    </template>

                    <!-- Mostrar NIT con dígito de verificación -->
                    <template #item.number="{ item }">
                        {{ item.number }}-{{ item.verification_digit }}
                    </template>

                    <!-- Columna de acciones -->
                    <template #item.actions="{ item }">
                        <div class="d-flex gap-2">
                            <VBtn icon size="small" color="info" variant="text" @click="viewDetails(item)">
                                <VIcon size="20" icon="ri-article-line" />
                            </VBtn>
                            <VBtn icon size="small" color="primary" variant="text" @click="editItem(item)">
                                <VIcon size="20" icon="ri-edit-line" />
                            </VBtn>
                            <VBtn icon size="small" color="error" variant="text" @click="confirmDeleteItem(item)">
                                <VIcon size="20" icon="ri-delete-bin-line" />
                            </VBtn>
                        </div>
                    </template>

                    <template #item.status="{ item }">
                        <VChip :color="resolveStatusVariant(item.status).color" class="font-weight-medium" size="small">
                            {{ resolveStatusVariant(item.status).text }}
                        </VChip>
                    </template>
                </VDataTable>
            </VCardText>
        </VCard>

        <!-- Diálogo para añadir nuevo concepto de servicio -->
        <AddAPBDialog v-model:isDialogVisible="isAddServiceDialogVisible" @refresh="fetchData" />
        
        <!-- Diálogo para acuerdos -->
        <AddAgreementDialog v-model:isDialogVisible="isAgreementDialogVisible" :apb="currentItem" @refresh="fetchData" />

        <!-- Diálogo para ver detalles de un convenio -->
        <VDialog v-model="isAgreementDetailsDialogVisible" max-width="600px">
            <VCard>
                <VCardText v-if="currentAgreement" class="pa-4">
                    <div class="d-flex justify-space-between align-center mb-4">
                        <div class="d-flex align-center">
                            <VAvatar color="primary" class="me-3" size="42">
                                <VIcon icon="ri-file-text-line" size="24" />
                            </VAvatar>
                            <div>
                                <h3 class="text-h5 mb-0">{{ currentAgreement.name }}</h3>
                                <span class="text-caption text-medium-emphasis">
                                    Convenio #{{ currentAgreement.number }}
                                </span>
                            </div>
                        </div>
                        <VBtn icon variant="text" @click="isAgreementDetailsDialogVisible = false">
                            <VIcon>ri-close-line</VIcon>
                        </VBtn>
                    </div>
                    
                    <VDivider class="mb-3" />
                    
                    <VRow>
                        <VCol cols="12" md="6">
                            <div class="mb-3">
                                <p class="text-subtitle-2 font-weight-medium text-primary mb-1">Tipo de Convenio:</p>
                                <p class="text-body-1">
                                    <VChip size="small" color="primary" variant="tonal" class="me-1">
                                        {{ getTipoConvenio(currentAgreement.type) }}
                                    </VChip>
                                </p>
                            </div>
                        </VCol>
                        
                        <VCol cols="12" md="6">
                            <div class="mb-3">
                                <p class="text-subtitle-2 font-weight-medium text-primary mb-1">Código REPS:</p>
                                <p class="text-body-1">{{ currentAgreement.reps_code || 'No especificado' }}</p>
                            </div>
                        </VCol>
                        
                        <VCol cols="12" md="6">
                            <div class="mb-3">
                                <p class="text-subtitle-2 font-weight-medium text-primary mb-1">Fecha de inicio:</p>
                                <p class="text-body-1 d-flex align-center">
                                    <VIcon icon="ri-calendar-line" size="16" class="me-1" />
                                    {{ formatDate(currentAgreement.start_date) }}
                                </p>
                            </div>
                        </VCol>
                        
                        <VCol cols="12" md="6">
                            <div class="mb-3">
                                <p class="text-subtitle-2 font-weight-medium text-primary mb-1">Fecha de fin:</p>
                                <p class="text-body-1 d-flex align-center">
                                    <VIcon icon="ri-calendar-line" size="16" class="me-1" />
                                    {{ formatDate(currentAgreement.end_date) }}
                                </p>
                            </div>
                        </VCol>
                        
                        <VCol cols="12">
                            <div>
                                <p class="text-subtitle-2 font-weight-medium text-primary mb-1">Valor del convenio:</p>
                                <p class="text-h6 font-weight-bold d-flex align-center">
                                    <VIcon icon="ri-money-dollar-circle-line" size="20" class="me-1" />
                                    {{ formatCurrency(currentAgreement.value_agreement) }}
                                </p>
                            </div>
                        </VCol>
                        
                        <VCol cols="12">
                            <VDivider class="mb-3" />
                            <div class="mb-3">
                                <p class="text-subtitle-2 font-weight-medium text-primary mb-1">Descripción:</p>
                                <VCard variant="outlined" class="pa-3 bg-grey-lighten-5">
                                    <p class="text-body-1 mb-0">{{ currentAgreement.description || 'Sin descripción' }}</p>
                                </VCard>
                            </div>
                        </VCol>
                    </VRow>
                </VCardText>
                <VDivider />
                <VCardActions class="pa-4 d-flex justify-end">
                    <VBtn color="error" variant="tonal" prepend-icon="ri-delete-bin-6-line" @click="deleteAgreement">
                        Eliminar
                    </VBtn>
                    <VBtn color="primary" variant="tonal" prepend-icon="ri-close-line" @click="isAgreementDetailsDialogVisible = false">
                        Cerrar
                    </VBtn>
                </VCardActions>
            </VCard>
        </VDialog>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AddAPBDialog from '@/components/dialogs/settings/apb/AddAPBDialog.vue'
import AddAgreementDialog from '@/components/dialogs/settings/apb/AddAgreementDialog.vue'

// Variables para búsqueda y filtrado
const searchQuery = ref('')
const originalData = ref([])
const isLoading = ref(false)

// Función para obtener datos de la API
const fetchData = async () => {
    isLoading.value = true
    try {
        const response = await $api('a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/get/apb', {
            method: 'GET',
            onResponseError({ response }) {
                console.error('Error al obtener conceptos de servicio:', response)
            }
        })

        console.log('Respuesta de conceptos de servicio:', response)

        if (response && response.data && Array.isArray(response.data)) {
            originalData.value = response.data
        } else if (response && Array.isArray(response)) {
            originalData.value = response
        } else {
            console.warn('Formato de respuesta inesperado para conceptos de servicio:', response)
            originalData.value = []
        }

        // Aplicar filtros actuales
        filterData()
    } catch (error) {
        console.error('Error al obtener conceptos de servicio:', error)
        originalData.value = []
    } finally {
        isLoading.value = false
    }
}

// Función para filtrar datos según la búsqueda
const filterData = () => {
    // Si no hay búsqueda, mostrar todos los datos
    if (!searchQuery.value) {
        filteredData.value = originalData.value
        return
    }

    // Filtrar datos que coincidan con la búsqueda (insensible a mayúsculas/minúsculas)
    const query = searchQuery.value.toLowerCase()
    filteredData.value = originalData.value.filter(item => {
        return item.name.toLowerCase().includes(query) ||
            item.number.toLowerCase().includes(query) ||
            (item.phone && item.phone.toLowerCase().includes(query))
    })
}

// Datos filtrados (inicialmente vacíos hasta que se carguen)
const filteredData = ref([])

// Variable para el diálogo de añadir servicio
const isAddServiceDialogVisible = ref(false)
const isEditServiceDialogVisible = ref(false)
const isAgreementDialogVisible = ref(false)
const currentItem = ref(null)
const isDeleteConfirmDialogVisible = ref(false)

// Función para editar un elemento
const editItem = (item) => {
    currentItem.value = item
    isEditServiceDialogVisible.value = true
}

// Función para ver detalles de un elemento
const viewDetails = (item) => {
    currentItem.value = item
    isAgreementDialogVisible.value = true
}

// Función para confirmar la eliminación de un elemento
const confirmDeleteItem = (item) => {
    currentItem.value = item
    isDeleteConfirmDialogVisible.value = true
}

// Función para eliminar un elemento
const deleteItem = async () => {
    if (!currentItem.value) return

    try {
        // Aquí iría la llamada a la API para eliminar el elemento
        // Por ejemplo:
        // await $api(`a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/delete/apb/${currentItem.value.id}`, {
        //     method: 'DELETE',
        // })

        // Actualizar la lista después de eliminar
        fetchData()

        // Cerrar el diálogo de confirmación
        isDeleteConfirmDialogVisible.value = false
        currentItem.value = null
    } catch (error) {
        console.error('Error al eliminar el concepto de servicio:', error)
    }
}

// Headers
const headers = [
    { title: '', key: 'data-table-expand' },
    { title: 'NOMBRE', key: 'name' },
    { title: 'NIT', key: 'number' },
    { title: 'TELÉFONO', key: 'phone' },
    { title: 'ESTADO', key: 'is_active' },
    { title: 'ACCIONES', key: 'actions', sortable: false },
]

const resolveStatusVariant = (status) => {
    if (status === 1)
        return { color: 'primary', text: 'Current' }
    else if (status === 2)
        return { color: 'success', text: 'Professional' }
    else if (status === 3)
        return { color: 'error', text: 'Rejected' }
    else if (status === 4)
        return { color: 'warning', text: 'Resigned' }
    else
        return { color: 'info', text: 'Applied' }
}

// Función para obtener el tipo de empresa basado en el ID
const getTipoEmpresa = (id) => {
    switch (id) {
        case 1:
            return 'EPS'
        case 2:
            return 'IPS'
        case 3:
            return 'ARL'
        case 4:
            return 'Particular'
        default:
            return 'Otro'
    }
}

// Función para generar texto de avatar a partir del nombre
const avatarText = (name) => {
    if (!name)
        return ''

    const nameSplit = name.split(' ')
    const firstInitial = nameSplit[0].charAt(0)
    const lastInitial = nameSplit.length > 1 ? nameSplit[nameSplit.length - 1].charAt(0) : ''

    return (firstInitial + lastInitial).toUpperCase()
}

// Cargar datos cuando el componente se monta
onMounted(() => {
    fetchData()
})

// Variable para controlar la fila expandida
const expandedItem = ref([])

// Función para manejar la expansión de filas
const handleExpand = (items) => {
    expandedItem.value = items
}

// Función para añadir un convenio a un APB
const addAgreement = (item) => {
    currentItem.value = item;
    isAgreementDialogVisible.value = true;
};

// Función para manejar la creación de un convenio
const handleAgreementCreated = (convenio) => {
    if (!currentItem.value || !convenio) return;
    
    // Asegurarse de que el APB tenga un array de convenios
    if (!currentItem.value.convenios) {
        currentItem.value.convenios = [];
    }
    
    // Añadir el nuevo convenio al array
    currentItem.value.convenios.push(convenio);
    
    // Actualizar la lista completa
    fetchData();
};

// Variables para el diálogo de detalles de convenio
const isAgreementDetailsDialogVisible = ref(false)
const currentAgreement = ref(null)

// Función para ver detalles de un acuerdo
const viewAgreementDetails = (agreement) => {
    currentAgreement.value = agreement
    isAgreementDetailsDialogVisible.value = true
}

// Función para formatear fechas
const formatDate = (dateString) => {
    if (!dateString) return 'No especificada'
    
    const date = new Date(dateString)
    return date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    })
}

// Función para formatear moneda
const formatCurrency = (value) => {
    if (!value) return '$0'
    
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
    }).format(value)
}

// Función para obtener el tipo de convenio en formato legible
const getTipoConvenio = (type) => {
    const tipos = {
        'subsidiado': 'Subsidiado',
        'contributivo': 'Contributivo',
        'fuerzas_militares': 'Fuerzas Militares',
        'particular': 'Particular'
    }
    
    return tipos[type] || type
}

// Función para eliminar un convenio
const deleteAgreement = async () => {
    if (!currentAgreement.value) return

    try {
        await $api('a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/delete/agreement', {
            method: 'POST',
            body: {
                id: currentAgreement.value.id
            }
        })

        // Cerrar el diálogo y actualizar la lista
        isAgreementDetailsDialogVisible.value = false
        fetchData()
    } catch (error) {
        console.error('Error al eliminar el convenio:', error)
    }
}
</script>

<style scoped>
/* Estilos para la tabla */
:deep(.v-data-table) {
    border-radius: 8px;
    overflow: hidden;
}

h1 {
    color: #42b983;
    text-align: center;
    margin-top: 60px;
}
</style>
